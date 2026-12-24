
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes, createHash, createCipheriv, createDecipheriv } from 'node:crypto';
function resolveDataDir(){
 const wanted = process.env.DATA_DIR || join(process.cwd(),'data');
 try { mkdirSync(wanted,{recursive:true}); writeFileSync(join(wanted,'.write-test'),'ok'); return wanted; }
 catch { const fallback='/tmp/iantech-bot-host-data'; mkdirSync(fallback,{recursive:true}); return fallback; }
}
export const DATA_DIR = resolveDataDir();
let _db;
export function db(){
 if(_db) return _db;
 _db=new DatabaseSync(join(DATA_DIR,'iantech-bot-host.db'));
 _db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT,pass TEXT NOT NULL,plan TEXT NOT NULL DEFAULT 'Free',coins INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS bots(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,name TEXT NOT NULL,template TEXT NOT NULL,platform TEXT,runtime TEXT,status TEXT NOT NULL,desired TEXT NOT NULL,node TEXT,repo TEXT,env_enc TEXT NOT NULL DEFAULT '',ram_limit INTEGER NOT NULL DEFAULT 512,auto_restart INTEGER NOT NULL DEFAULT 1,restarts INTEGER NOT NULL DEFAULT 0,pairing_code TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,bot_id TEXT NOT NULL REFERENCES bots(id) ON DELETE CASCADE,action TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',payload TEXT NOT NULL DEFAULT '{}',error TEXT,created_at TEXT NOT NULL,claimed_at TEXT,finished_at TEXT);
 CREATE TABLE IF NOT EXISTS logs(id INTEGER PRIMARY KEY AUTOINCREMENT,bot_id TEXT NOT NULL REFERENCES bots(id) ON DELETE CASCADE,line TEXT NOT NULL,at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS activity(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,text TEXT NOT NULL,at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS transactions(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,label TEXT NOT NULL,amount INTEGER NOT NULL,at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS workers(id TEXT PRIMARY KEY,name TEXT,last_seen INTEGER NOT NULL,info TEXT);
 CREATE TABLE IF NOT EXISTS auth_attempts(key TEXT PRIMARY KEY,count INTEGER NOT NULL,window_start INTEGER NOT NULL);
 `);
 return _db;
}
export const id=(p)=>p+'_'+randomBytes(9).toString('base64url');
export const now=()=>new Date().toISOString();
function secret(){
 if(process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
 const f=join(DATA_DIR,'.auth-secret');
 if(existsSync(f)) return readFileSync(f,'utf8').trim();
 const s=randomBytes(32).toString('hex'); writeFileSync(f,s,{mode:0o600}); return s;
}
const key=()=>createHash('sha256').update(secret()).digest();
export function encryptEnv(env={}){
 const iv=randomBytes(12), c=createCipheriv('aes-256-gcm',key(),iv);
 const enc=Buffer.concat([c.update(JSON.stringify(env),'utf8'),c.final()]);
 return [iv.toString('base64url'),c.getAuthTag().toString('base64url'),enc.toString('base64url')].join('.');
}
export function decryptEnv(s){
 if(!s) return {};
 const [iv,tag,enc]=s.split('.').map(x=>Buffer.from(x,'base64url'));
 const d=createDecipheriv('aes-256-gcm',key(),iv); d.setAuthTag(tag);
 return JSON.parse(Buffer.concat([d.update(enc),d.final()]).toString('utf8'));
}
