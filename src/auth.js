import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { Router } from 'express';
import prisma from './config/prisma.js';
const hash = t => createHash('sha256').update(t).digest('hex');
export function passwordHash(password) { const salt=randomBytes(16).toString('hex'); return salt+':'+scryptSync(password,salt,64).toString('hex'); }
function verify(password, stored) { const [salt,key]=stored.split(':'); return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(password,salt,64)); }
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export const auth=wrap(async(req,res,next)=>{ const token=req.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]; const session=token && await prisma.session.findUnique({where:{id:hash(token)},include:{user:true}}); if(!session || session.expiresAt<=new Date() || !session.user.active) return res.status(401).json({detail:'Sessão inválida ou expirada.'}); req.user=session.user; req.session=session; next(); });
export const allow=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({detail:'Acesso não permitido.'});
export const authRoutes=Router();
const attempts=new Map();
const timer=setInterval(()=>{for(const [k,v] of attempts) if(v.until<Date.now()) attempts.delete(k);},60000); timer.unref();
const safe=({id,name,email,role})=>({id,name,email,role});
authRoutes.post('/login',wrap(async(req,res)=>{const {email,password}=req.body||{}; if(typeof email!=='string'||typeof password!=='string'||email.length>254||password.length>128) return res.status(400).json({detail:'Dados inválidos.'}); const key=req.ip; let a=attempts.get(key); if(!a||a.until<Date.now()){a={count:0,until:Date.now()+15*60000}; attempts.set(key,a);} if(a.count>=5)return res.status(429).json({detail:'Limite de tentativas. Aguarde 15 minutos.'}); a.count++; const user=await prisma.user.findUnique({where:{email:email.trim().toLowerCase()}}); if(!user||!user.active||!verify(password,user.passwordHash))return res.status(401).json({detail:'E-mail ou senha incorretos.'}); attempts.delete(key); const token=randomBytes(32).toString('hex'); await prisma.session.create({data:{id:hash(token),userId:user.id,expiresAt:new Date(Date.now()+8*3600000)}}); res.json({token,user:safe(user)}); }));
authRoutes.get('/me',auth,(req,res)=>res.json(safe(req.user)));
authRoutes.post('/logout',auth,wrap(async(req,res)=>{await prisma.session.deleteMany({where:{id:req.session.id}});res.status(204).end();}));
authRoutes.get('/users',auth,allow('ADMIN'),wrap(async(req,res)=>res.json((await prisma.user.findMany()).map(safe))));
authRoutes.post('/users',auth,allow('ADMIN'),wrap(async(req,res)=>{const {name,email,password,role}=req.body||{}; if(typeof name!=='string'||!name.trim()||name.length>120||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<12||password.length>128||!['ADMIN','ATENDENTE','COZINHA'].includes(role))return res.status(400).json({detail:'Preencha os dados e use senha de 12 a 128 caracteres.'}); try{res.status(201).json(safe(await prisma.user.create({data:{name:name.trim(),email:email.trim().toLowerCase(),passwordHash:passwordHash(password),role}})));}catch(e){if(e.code==='P2002')return res.status(409).json({detail:'E-mail já cadastrado.'});throw e;}}));
