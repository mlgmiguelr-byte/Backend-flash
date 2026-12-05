import prisma from '../config/prisma.js';
import { problem } from '../utils/problem.js';

export async function listCustomers(req, res) {
  try {
    return res.json(await prisma.customer.findMany({ orderBy: { createdAt: 'desc' } }));
  } catch (error) {
    console.error(error);
    return problem(res, 500, 'Erro ao listar clientes', 'Não foi possível consultar os clientes.');
  }
}

export async function createCustomer(req, res) {
  const { name, phone, address } = req.body;
  if (!name?.trim() || !phone?.trim()) return problem(res, 400, 'Dados inválidos', 'Nome e telefone são obrigatórios.');
  try {
    return res.status(201).json(await prisma.customer.create({
      data: { name: name.trim(), phone: phone.trim(), address: address?.trim() || null },
    }));
  } catch (error) {
    console.error(error);
    return problem(res, 500, 'Erro ao cadastrar cliente', 'Não foi possível salvar o cliente.');
  }
}


export async function deleteCustomer(req, res) {
  const { id } = req.params;
  try {
    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) return problem(res, 404, 'Cliente não encontrado', 'O cliente informado não existe.');
    await prisma.customer.delete({ where: { id } });
    return res.json({ message: 'Cliente excluído com sucesso.', id });
  } catch (error) {
    console.error('Erro ao excluir cliente:', error);
    return problem(res, 500, 'Erro ao excluir cliente', 'Não foi possível excluir o cliente.');
  }
}
