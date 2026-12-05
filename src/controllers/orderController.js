import prisma from '../config/prisma.js';
import { problem } from '../utils/problem.js';

const VALID_STATUSES = ['pendente', 'preparacao', 'concluido', 'entregue', 'cancelado'];

export const createOrder = async (req, res) => {
  try {
    const { customer, phone, address = '', items, total } = req.body;
    const parsedTotal = Number(total);
    if (!customer?.trim() || !items || !Number.isFinite(parsedTotal) || parsedTotal <= 0) {
      return problem(res, 400, 'Dados inválidos', 'Informe cliente, itens e um total maior que zero.');
    }
    const order = await prisma.order.create({
      data: {
        customer: customer.trim(),
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        items: typeof items === 'string' ? items : JSON.stringify(items),
        total: parsedTotal,
      },
    });
    return res.status(201).json(order);
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    return problem(res, 500, 'Erro ao criar pedido', 'Não foi possível salvar o pedido.');
  }
};

export const getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const orders = await prisma.order.findMany({
      where: status ? { status: String(status) } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return res.json(orders);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    return problem(res, 500, 'Erro ao buscar pedidos', 'Não foi possível consultar os pedidos.');
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return problem(res, 400, 'Status inválido', `Use um destes status: ${VALID_STATUSES.join(', ')}.`);
    }
    const exists = await prisma.order.findUnique({ where: { id } });
    if (!exists) return problem(res, 404, 'Pedido não encontrado', 'O pedido informado não existe.');
    const updated = await prisma.order.update({ where: { id }, data: { status } });
    return res.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    return problem(res, 500, 'Erro ao atualizar pedido', 'Não foi possível atualizar o status.');
  }
};

export const deleteAllOrders = async (req, res) => {
  try {
    await prisma.order.deleteMany({});
    return res.json({ message: 'Histórico de pedidos apagado.' });
  } catch (error) {
    console.error('Erro ao apagar pedidos:', error);
    return problem(res, 500, 'Erro ao apagar pedidos', 'Não foi possível limpar o histórico.');
  }
};


export const deleteOrder = async (req, res) => {
  const { id } = req.params;
  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return problem(res, 404, 'Pedido não encontrado', 'O pedido informado não existe.');
    await prisma.order.delete({ where: { id } });
    return res.json({ message: 'Pedido excluído do histórico.', id });
  } catch (error) {
    console.error('Erro ao excluir pedido:', error);
    return problem(res, 500, 'Erro ao excluir pedido', 'Não foi possível excluir o pedido.');
  }
};
