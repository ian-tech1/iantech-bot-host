
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { db,id,now } from './sqlite.js';
export const SESSION_COOKIE='session';
const hashPw=(pw,salt=randomBytes(16).toString('hex'))=>salt+':'+scryptSync(pw,salt,64).toString('hex');
function verify(pw,stored){ const [salt,h]=stored.split(':'); const a=Buffer.from(hashPw(pw,salt).split(':')[1],'hex'),b=Buffer.from(h,'hex'); return a.length===b.length&&timingSafeEqual(a,b); }
export function rateLimit(key,limit=10,windowMs=15*60e3){
 const d=db(),t=Date.now(),r=d.prepare('SELECT * FROM auth_attempts WHERE key=?').get(key);
 if(!r||t-r.window_start>windowMs){d.prepare('INSERT OR REPLACE INTO auth_attempts VALUES(?,?,?)').run(key,1,t);return true;}
 if(r.count>=limit) return false;
 d.prepare('UPDATE auth_attempts SET count=count+1 WHERE key=?').run(key); return true;
}
export function register(email,password,name=''){
 email=String(email||'').trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Enter a valid email');
 if(String(password||'').length<8) throw new Error('Password must be at least 8 characters');
 const d=db(); if(d.prepare('SELECT id FROM users WHERE email=?').get(email)) throw new Error('Account already exists — sign in');
 const u={id:id('usr'),email,name:String(name||email.split('@')[0]).slice(0,60),plan:'Free',coins:100};
 d.prepare('INSERT INTO users(id,email,name,pass,plan,coins,created_at) VALUES(?,?,?,?,?,?,?)').run(u.id,email,u.name,hashPw(password),u.plan,u.coins,now());
 d.prepare('INSERT INTO transactions VALUES(?,?,?,?,?)').run(id('tx'),u.id,'Free plan welcome coins',100,now());
 d.prepare('INSERT INTO activity VALUES(?,?,?,?)').run(id('act'),u.id,'Account created — Free plan active',now());
 return u;
}
export function login(email,password){
 const u=db().prepare('SELECT * FROM users WHERE email=?').get(String(email||'').trim().toLowerCase());
 if(!u||!verify(String(password||''),u.pass)) throw new Error('Invalid email or password');
 return publicUser(u);
}
export const publicUser=u=>({id:u.id,email:u.email,name:u.name,plan:u.plan,coins:u.coins});
export function createSession(userId){
 const token=randomBytes(32).toString('base64url');
 db().prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(createHash('sha256').update(token).digest('hex'),userId,Date.now()+30*864e5,now());
 return token;
}
export function sessionCookie(token,maxAge=30*86400){
 const secure=process.env.NODE_ENV==='production'&&process.env.COOKIE_SECURE!=='0';
 return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure?'; Secure':''}`;
}
export function userFromRequest(req){
 const cookie=req.headers.get('cookie')||'';
 const token=cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(SESSION_COOKIE+'='))?.slice(SESSION_COOKIE.length+1);
 if(!token) return null;
 const h=createHash('sha256').update(token).digest('hex');
 const r=db().prepare('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').get(h,Date.now());
 return r?publicUser(r):null;
}
export function destroySession(req){
 const cookie=req.headers.get('cookie')||'';
 const token=cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(SESSION_COOKIE+'='))?.slice(SESSION_COOKIE.length+1);
 if(token) db().prepare('DELETE FROM sessions WHERE token_hash=?').run(createHash('sha256').update(token).digest('hex'));
}
export const unauthorized=()=>Response.json({error:'Sign in required'},{status:401});

// Interim API-key guard (kept for admin/script access; user auth is sessions above)
export const apiKeyConfigured=()=>Boolean(process.env.PANEL_API_KEY);
export function requireApiKey(req){
  const expected=process.env.PANEL_API_KEY;
  if(!expected) return null;
  const provided=req.headers.get('x-api-key')||'';
  const a=Buffer.from(provided),b=Buffer.from(expected);
  if(a.length===b.length&&timingSafeEqual(a,b)) return null;
  return Response.json({error:'unauthorized: valid x-api-key header required'},{status:401});
}

