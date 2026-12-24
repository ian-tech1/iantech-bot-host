'use client';
import {useEffect,useState} from 'react';
import {plans} from '../../lib/catalog.js';
export default function Page(){
 const [w,setW]=useState(null); const [msg,setMsg]=useState('');
 const load=async()=>{const r=await fetch('/api/wallet'); if(r.status===401){location.href='/login';return;} setW((await r.json()).wallet);};
 useEffect(()=>{load();},[]);
 const checkin=async()=>{const r=await fetch('/api/wallet/checkin',{method:'POST'}); const d=await r.json();
  if(!r.ok){setMsg(d.error);return;} setW(d.wallet); setMsg('+10 coins claimed');};
 if(!w) return <main><h1>Wallet & coins</h1><p>Loading…</p></main>;
 return <main><h1>Wallet & coins</h1>
  <div className="stats"><div><b>{w.coins.toLocaleString()}</b><span>Coins balance</span></div>
  <div><b>{w.plan}</b><span>Current plan</span></div></div>
  <section className="card"><h2>Top up</h2>
   <p>M-Pesa top-up activates when Daraja keys are configured by the admin. Daily check-in and plan coins are real ledger entries.</p>
   <div className="row" style={{justifyContent:'flex-start'}}>
    <button className="btn" onClick={checkin}>Daily check-in +10</button></div>
   {msg&&<p>{msg}</p>}</section>
  <section className="card"><h2>Transactions</h2><table className="table"><tbody>
   {w.transactions.map(t=><tr key={t.id}><td>{t.label}</td><td>{String(t.at).slice(0,10)}</td>
   <td className={t.amount>0?'status running':'status stopped'}>{t.amount>0?'+':''}{t.amount}</td></tr>)}
   {!w.transactions.length&&<tr><td>No transactions yet</td></tr>}</tbody></table></section>
  <section><h2>Plans</h2><div className="grid">{plans.map(p=><article className="card" key={p.name}>
   <h3>{p.name}</h3><p className="price">KES {p.price}<small>/{p.period}</small></p>
   <p>{p.bots} bots · {p.ram} · {p.cpu} · {p.disk}</p>
   <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul></article>)}</div></section></main>;}
