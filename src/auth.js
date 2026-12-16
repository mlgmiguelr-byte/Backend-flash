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
const safe=({id,name,email,role,active})=>({id,name,email,role,active});
authRoutes.post('/login',wrap(async(req,res)=>{const {email,password}=req.body||{}; if(typeof email!=='string'||typeof password!=='string'||email.length>254||password.length>128) return res.status(400).json({detail:'Dados inválidos.'}); const key=req.ip; let a=attempts.get(key); if(!a||a.until<Date.now()){a={count:0,until:Date.now()+15*60000}; attempts.set(key,a);} if(a.count>=5)return res.status(429).json({detail:'Limite de tentativas. Aguarde 15 minutos.'}); a.count++; const user=await prisma.user.findUnique({where:{email:email.trim().toLowerCase()}}); if(!user||!user.active||!verify(password,user.passwordHash))return res.status(401).json({detail:'E-mail ou senha incorretos.'}); attempts.delete(key); const token=randomBytes(32).toString('hex'); await prisma.session.create({data:{id:hash(token),userId:user.id,expiresAt:new Date(Date.now()+8*3600000)}}); res.json({token,user:safe(user)}); }));
authRoutes.get('/me',auth,(req,res)=>res.json(safe(req.user)));
authRoutes.post('/logout',auth,wrap(async(req,res)=>{await prisma.session.deleteMany({where:{id:req.session.id}});res.status(204).end();}));
authRoutes.get('/users',auth,allow('ADMIN'),wrap(async(req,res)=>res.json((await prisma.user.findMany()).map(safe))));
authRoutes.post('/users',auth,allow('ADMIN'),wrap(async(req,res)=>{const {name,email,password,role}=req.body||{}; if(typeof name!=='string'||!name.trim()||name.length>120||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<12||password.length>128||!['ADMIN','ATENDENTE','COZINHA'].includes(role))return res.status(400).json({detail:'Preencha os dados e use senha de 12 a 128 caracteres.'}); try{res.status(201).json(safe(await prisma.user.create({data:{name:name.trim(),email:email.trim().toLowerCase(),passwordHash:passwordHash(password),role}})));}catch(e){if(e.code==='P2002')return res.status(409).json({detail:'E-mail já cadastrado.'});throw e;}}));

// Acesso de avaliação: conta dedicada, sem senha reutilizável conhecida.
authRoutes.post('/professor',wrap(async(req,res)=>{
 const key='professor:'+req.ip; let a=attempts.get(key);
 if(!a||a.until<Date.now()){a={count:0,until:Date.now()+15*60000};attempts.set(key,a);}
 if(a.count>=5)return res.status(429).json({detail:'Aguarde 15 minutos.'}); a.count++;
 const secret=process.env.PROFESSOR_ACCESS_CODE, code=req.body?.code;
 if(!secret||secret.length<16||typeof code!=='string'||code.length>256||!timingSafeEqual(Buffer.from(hash(code),'hex'),Buffer.from(hash(secret),'hex')))return res.status(403).json({detail:'Acesso do professor indisponível ou código inválido.'});
 const email='professor@flash-lanches.invalid';
 const user=await prisma.user.upsert({where:{email},update:{},create:{email,name:'Professor',role:'ADMIN',passwordHash:passwordHash(randomBytes(32).toString('hex'))}});
 if(!user.active||user.role!=='ADMIN')return res.status(403).json({detail:'Conta do professor desativada ou sem permissão.'});
 const token=randomBytes(32).toString('hex'); await prisma.session.create({data:{id:hash(token),userId:user.id,expiresAt:new Date(Date.now()+8*3600000)}}); attempts.delete(key);res.json({token,user:safe(user)});
}));
// Transação serializável impede exclusões simultâneas do último administrador.
async function manageUser(req,res,remove){
 if(req.params.id===req.user.id)return res.status(400).json({detail:'Não é possível alterar ou excluir a própria conta.'});
 if(!remove&&typeof req.body?.active!=='boolean')return res.status(400).json({detail:'Informe active como booleano.'});
 try{
 const result=await prisma.$transaction(async tx=>{
 const target=await tx.user.findUnique({where:{id:req.params.id}});
 if(!target)return {status:404,detail:'Usuário não encontrado.'};
 if(target.role==='ADMIN'&&target.active&&(remove||!req.body.active)&&await tx.user.count({where:{role:'ADMIN',active:true}})<=1)return {status:409,detail:'Mantenha pelo menos um administrador ativo.'};
 if(remove||!req.body.active)await tx.session.deleteMany({where:{userId:target.id}});
 if(remove)await tx.user.delete({where:{id:target.id}});else await tx.user.update({where:{id:target.id},data:{active:req.body.active}});
 return {status:204};
 },{isolationLevel:'Serializable'});
 if(result.status===204)return res.status(204).end();return res.status(result.status).json({detail:result.detail});
 }catch(e){if(e.code==='P2034')return res.status(409).json({detail:'Alteração concorrente. Tente novamente.'});throw e;}
}
authRoutes.delete('/users/:id',auth,allow('ADMIN'),wrap((req,res)=>manageUser(req,res,true)));
authRoutes.patch('/users/:id',auth,allow('ADMIN'),wrap((req,res)=>manageUser(req,res,false)));
