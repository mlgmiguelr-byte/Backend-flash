import 'dotenv/config';
import prisma from '../src/config/prisma.js';
import { passwordHash } from '../src/auth.js';
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(), password=process.env.ADMIN_PASSWORD;
try {if(!email||!password||password.length<12||password.length>128)throw Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (12 a 128 caracteres).'); await prisma.user.create({data:{name:'Administrador',email,passwordHash:passwordHash(password),role:'ADMIN'}}); console.log('Administrador criado.');} finally {await prisma.$disconnect();}
