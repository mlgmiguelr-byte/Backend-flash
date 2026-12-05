import prisma from '../config/prisma.js';
import { problem } from '../utils/problem.js';

export async function listProducts(req, res) {
  try {
    const products = await prisma.product.findMany({
      where: req.query.all === 'true' ? undefined : { active: true },
      orderBy: { name: 'asc' },
    });
    return res.json(products);
  } catch (error) {
    console.error(error);
    return problem(res, 500, 'Erro ao listar produtos', 'Não foi possível consultar os produtos.');
  }
}

export async function createProduct(req, res) {
  const { name, description, price, image, active = true } = req.body;
  const numericPrice = Number(price);
  if (!name?.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
    return problem(res, 400, 'Dados inválidos', 'Informe o nome e um preço maior que zero.');
  }
  try {
    const product = await prisma.product.create({
      data: { name: name.trim(), description: description?.trim() || null, price: numericPrice, image: image?.trim() || null, active: Boolean(active) },
    });
    return res.status(201).json(product);
  } catch (error) {
    console.error(error);
    return problem(res, 500, 'Erro ao cadastrar produto', 'Não foi possível salvar o produto.');
  }
}

export async function updateProduct(req, res) {
  const { name, description, price, image, active } = req.body;
  const data = {};
  if (name !== undefined) data.name = String(name).trim();
  if (description !== undefined) data.description = description?.trim() || null;
  if (image !== undefined) data.image = image?.trim() || null;
  if (active !== undefined) data.active = Boolean(active);
  if (price !== undefined) {
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) return problem(res, 400, 'Preço inválido', 'O preço deve ser maior que zero.');
    data.price = numericPrice;
  }
  try {
    const current = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!current) return problem(res, 404, 'Produto não encontrado', 'O produto informado não existe.');
    return res.json(await prisma.product.update({ where: { id: req.params.id }, data }));
  } catch (error) {
    console.error(error);
    return problem(res, 500, 'Erro ao atualizar produto', 'Não foi possível atualizar o produto.');
  }
}

export async function deleteProduct(req, res) {
  try {
    const current = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!current) return problem(res, 404, 'Produto não encontrado', 'O produto informado não existe.');
    const product = await prisma.product.update({ where: { id: req.params.id }, data: { active: false } });
    return res.json({ message: 'Produto desativado.', product });
  } catch (error) {
    console.error(error);
    return problem(res, 500, 'Erro ao desativar produto', 'Não foi possível desativar o produto.');
  }
}
