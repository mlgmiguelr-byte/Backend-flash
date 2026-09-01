import prisma from '../config/prisma.js';

// 1. Criar um novo pedido
export const createOrder = async (req, res) => {
  try {
    const { customer, phone, address, items, total } = req.body;

    if (!customer || !address || !items || !total) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }

    const newOrder = await prisma.order.create({
      data: {
        customer,
        phone,
        address,
        items: typeof items === 'object' ? JSON.stringify(items) : items,
        total: parseFloat(total),
        status: 'pendente'
      }
    });

    return res.status(201).json(newOrder);
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    return res.status(500).json({ error: 'Erro ao criar pedido.', details: error.message });
  }
};

// 2. Listar todos os pedidos
export const getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return res.json(orders);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    return res.status(500).json({ error: 'Erro ao buscar pedidos.' });
  }
};

// 3. Atualizar status do pedido
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status }
    });

    return res.json(updatedOrder);
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    return res.status(500).json({ error: 'Erro ao atualizar status do pedido.' });
  }
};

// 4. Apagar todos os pedidos
export const deleteAllOrders = async (req, res) => {
  try {
    await prisma.order.deleteMany({});
    return res.json({ message: 'Todos os pedidos foram apagados com sucesso.' });
  } catch (error) {
    console.error('Erro ao deletar pedidos:', error);
    return res.status(500).json({ error: 'Erro ao limpar histórico.' });
  }
};