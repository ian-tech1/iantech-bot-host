'use client';
import {useState} from 'react';
export default function Page(){
 const [mode,setMode]=useState('login'); const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
 const [name,setName]=useState(''); const [msg,setMsg]=useState('');
 const submit=async e=>{e.preventDefault();setMsg('');
  const r=await fetch('/api/auth/'+(mode==='login'?'login':'register'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password,name})});
  const d=await r.json(); if(!r.ok){setMsg(d.error||'Failed');return;} location.href='/dashboard';};
 return <main><div className="card form"><h1>{mode==='login'?'Sign in':'Create account'}</h1>
 <p>Real account — your bots, wallet and env secrets are private to you.</p>
 <form onSubmit={submit}>
 {mode==='register'&&<><label>Name</label><input value={name} onChange={e=>setName(e.target.value)}/></>}
 <label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
 <label>Password</label><input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/>
 {msg&&<p role="alert">{msg}</p>}
 <button className="btn" type="submit">{mode==='login'?'Sign in':'Create free account'}</button></form>
 <p>{mode==='login'?<>New here? <a href="#" onClick={e=>{e.preventDefault();setMode('register');}}>Create free account</a></>
 :<>Already have an account? <a href="#" onClick={e=>{e.preventDefault();setMode('login');}}>Sign in</a></>}</p>
 </div></main>;}
