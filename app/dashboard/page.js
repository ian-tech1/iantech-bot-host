'use client';
import { useEffect, useState } from 'react';
export default function Dashboard(){
  const [bots,setBots]=useState([]); const [templates,setTemplates]=useState([]);
  const [nodes,setNodes]=useState([]); const [activity,setActivity]=useState([]);
  const [selected,setSelected]=useState(null); const [name,setName]=useState('My WhatsApp Bot');
  const [template,setTemplate]=useState('whatsapp-baileys'); const [repo,setRepo]=useState('');
  const [node,setNode]=useState('ke-nairobi-1'); const [env,setEnv]=useState('OWNER_NUMBER=\nPREFIX=.\nBOT_NAME=IAN TECH');
  const [q,setQ]=useState(''); const [msg,setMsg]=useState(''); const [user,setUser]=useState(null);
  const load=async()=>{ try{ const r=await fetch('/api/bots',{cache:'no-store'}); if(r.status===401){location.href='/login';return;} const b=await r.json().catch(()=>({})); const list=Array.isArray(b.bots)?b.bots:[]; setBots(list); if(b.user) setUser(b.user);
    setSelected(s=>list.find(x=>x.id===s?.id)||list[0]||null); }catch(e){} };
  useEffect(()=>{ load();
    fetch('/api/templates',{cache:'no-store'}).then(r=>r.json()).then(d=>setTemplates(Array.isArray(d?.templates)?d.templates:[])).catch(()=>setTemplates([]));
    fetch('/api/nodes',{cache:'no-store'}).then(r=>r.json()).then(d=>setNodes(Array.isArray(d?.nodes)?d.nodes:[])).catch(()=>setNodes([]));
    fetch('/api/activity',{cache:'no-store'}).then(r=>r.json()).then(d=>setActivity(Array.isArray(d?.activity)?d.activity:[])).catch(()=>setActivity([]));
    const t=new URLSearchParams(location.search).get('template'); if(t) setTemplate(t); const iv=setInterval(load,10000); return ()=>clearInterval(iv);
  },[]);
  const create=async e=>{ e.preventDefault(); setMsg('');
    const envObj=Object.fromEntries(env.split('\n').map(l=>l.trim()).filter(l=>l.includes('='))
      .map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(),l.slice(i+1).trim()];}));
    const r=await fetch('/api/bots',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({name,template,repo:repo||undefined,node,env:envObj})});
    const d=await r.json().catch(()=>({})); if(!r.ok){ setMsg(d.error||'Deploy failed'); return; }
    setMsg('Queued: '+(d.bot?.name||name)+(d.bot?.platform==='WhatsApp'?' · waiting for worker pairing code…':'')); load(); };
  const act=async action=>{ if(!selected) return;
    await fetch('/api/bots/'+selected.id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({action})}); load(); };
  const del=async()=>{ if(!selected||!confirm('Delete '+selected.name+'?')) return;
    await fetch('/api/bots/'+selected.id,{method:'DELETE'}); setSelected(null); load(); };
  const shown=(Array.isArray(bots)?bots:[]).filter(b=>((b?.name||'')+(b?.platform||'')+(b?.status||'')).toLowerCase().includes(q.toLowerCase()));
  return <main><h1>Dashboard</h1>
  <p>{user?<>Signed in as <b>{user.email}</b> · Plan {user.plan} · </>:null}Wallet: <a href="/wallet">coins</a> · <a href="/wallet">Top up</a> · <a href="/servers">Nodes</a></p>
  <div className="stats">
    <div><b>{bots.length}</b><span>Bots</span></div>
    <div><b>{bots.filter(b=>b.status==='running').length}</b><span>Running</span></div>
    <div><b>{bots.reduce((a,b)=>a+(Number(b.ram)||0),0)} MB</b><span>RAM used</span></div>
    <div><b>{bots.reduce((a,b)=>a+(Number(b.cpu)||0),0)}%</b><span>CPU</span></div>
  </div>
  <section className="card"><h2>Deploy new bot</h2>
    <form onSubmit={create}>
      <label>Bot name</label><input value={name} onChange={e=>setName(e.target.value)} required maxLength={60}/>
      <label>Template</label>
      <select value={template} onChange={e=>setTemplate(e.target.value)}>
        {templates.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <label>GitHub repo URL (optional, for custom deploy)</label>
      <input placeholder="https://github.com/owner/repo" value={repo} onChange={e=>setRepo(e.target.value)}/>
      <label>Node / region</label>
      <select value={node} onChange={e=>setNode(e.target.value)}>
        {nodes.filter(n=>n.status==='online').map(n=><option key={n.id} value={n.id}>{n.name} — {n.region}</option>)}
      </select>
      <label>Environment variables (KEY=value, one per line) — encrypted at rest, masked in UI</label>
      <textarea rows="4" value={env} onChange={e=>setEnv(e.target.value)}/>
      <button className="btn">Deploy bot</button> {msg&&<span>{msg}</span>}
    </form></section>
  <section className="card"><h2>Your bots</h2>
    <input placeholder="Search bots…" value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:320}}/>
    <table className="table"><thead><tr><th>Name</th><th>Platform</th><th>Status</th><th>Node</th><th>RAM</th><th>Uptime</th></tr></thead>
    <tbody>{shown.map(b=><tr key={b.id} onClick={()=>setSelected(b)} style={{cursor:'pointer'}}>
      <td>{b.name}</td><td>{b.platform}</td><td className={'status '+b.status}>● {b.status}</td>
      <td>{b.node}</td><td>{b.ram}/{b.ramLimit} MB</td><td>{b.uptime}</td></tr>)}</tbody></table>
  </section>
  {selected&&<section className="card"><h2>{selected.name}</h2>
    <p>{selected.platform} · {selected.runtime} · Node {selected.node} · Restarts {selected.restarts}</p>
    {selected.platform==='WhatsApp'&&(selected.pairingCode
      ? <div className="card"><h3>WhatsApp pairing code: {selected.pairingCode}</h3>
          <p>On your phone open WhatsApp &gt; Linked devices &gt; Link a device &gt; Link with phone number instead, then enter this code. It expires quickly — redeploy/restart the bot for a fresh code if needed.</p></div>
      : <p>⏳ Waiting for worker pairing code… (the worker reports the real code WhatsApp issues; this page refreshes automatically)</p>)}
    <p>RAM {selected.ram}/{selected.ramLimit} MB</p>
    <div className="bar"><i style={{width:Math.min(100,(Number(selected.ram)||0)/(Number(selected.ramLimit)||1)*100)+'%'}}/></div>
    <p>CPU {selected.cpu}%</p><div className="bar"><i style={{width:(Number(selected.cpu)||0)+'%'}}/></div><br/>
    <div className="row" style={{justifyContent:'flex-start'}}>
      <button className="btn" onClick={()=>act('start')}>Start</button>
      <button className="btn ghost" onClick={()=>act('restart')}>Restart</button>
      <button className="btn ghost" onClick={()=>act('redeploy')}>Redeploy</button>
      <button className="btn ghost" onClick={()=>act('stop')}>Stop</button>
      <button className="btn ghost" onClick={del}>Delete</button>
    </div>
    <h3>Logs</h3><div className="logs">{(Array.isArray(selected.logs)?selected.logs:[]).join('\n')}</div>
    <h3>Environment (masked)</h3>
    <div className="logs">{Object.entries(selected.env||{}).map(([k,v])=>k+'='+v).join('\n')||'No env vars'}</div>
  </section>}
  <section className="card"><h2>Activity</h2>
    {activity.map(a=><p key={a.id}>{a.text} <small>· {a.at}</small></p>)}
  </section>
  </main>;
}
