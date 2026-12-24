'use client';
import { useState } from 'react';
import { templates } from '../../lib/catalog.js';
export default function Page(){
  const [q,setQ]=useState(''); const [platform,setPlatform]=useState('All');
  const platforms=['All',...new Set(templates.map(t=>t.platform))];
  const shown=templates.filter(t=>(platform==='All'||t.platform===platform)&&(t.name+t.desc+t.tags.join(' ')).toLowerCase().includes(q.toLowerCase()));
  return <main><h1>Bot templates</h1>
  <p className="lead">Pick one, add env variables, deploy. Or bring your own GitHub repo.</p>
  <div className="row" style={{justifyContent:'flex-start'}}>
    <input style={{maxWidth:340}} placeholder="Search templates…" value={q} onChange={e=>setQ(e.target.value)}/>
    {platforms.map(p=><button key={p} className={'btn small '+(p===platform?'':'ghost')} onClick={()=>setPlatform(p)}>{p}</button>)}
  </div>
  <div className="grid">{shown.map(t=><article className="card" key={t.id}>
    <span className="pill">{t.platform}</span><h3>{t.name}</h3><p>{t.desc}</p>
    <p>{t.tags.map(x=>'#'+x).join(' ')}</p>
    <small>{t.runtime} · ★ {t.stars}{t.env.length?(' · Required: '+t.env.join(', ')):''}</small>
    <br/><br/><a className="btn" href={`/dashboard?template=${t.id}`}>Use template</a>
  </article>)}</div>
  {!shown.length&&<p>No templates match “{q}”.</p>}
  </main>;
}
