import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const products = [
  { name: 'Monstro X-Flash', price: 28.9, description: 'Hambúrguer artesanal 180g, queijo duplo, bacon crocante, salada e molho especial.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60' },
  { name: 'Combo Super Flash', price: 34.9, description: 'X-Flash + Batata Rústica Pequena + Refrigerante Lata.', image: 'https://images.unsplash.com/photo-1610614819513-58e34989848b?w=500&auto=format&fit=crop&q=60' },
  { name: 'Batata Rústica Suprema', price: 18.5, description: 'Batatas rústicas fritas com cheddar cremoso e bacon em cubos.', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop&q=60' },
  { name: 'Milkshake de Morango', price: 14, description: 'Milkshake cremoso de 400ml com calda de morango artesanal.', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop&q=60' },
];
try {
  for (const product of products) {
    const exists = await prisma.product.findFirst({ where: { name: product.name } });
    if (!exists) await prisma.product.create({ data: product });
  }
  console.log('Produtos iniciais conferidos/cadastrados.');
} finally {
  await prisma.$disconnect();
}
