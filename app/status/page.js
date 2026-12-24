import {listNodes,metrics} from '../../lib/store.js';
export const dynamic='force-dynamic';
export default function Page(){ const ns=listNodes(); const m=metrics(null); return <main>
 <h1>System status</h1><div className="stats">
 <div><b>{m.nodesOnline}/{m.nodes}</b><span>Workers online</span></div>
 <div><b>{m.workerConfigured?'Yes':'No'}</b><span>Worker token configured</span></div></div>
 {!m.workerConfigured&&<p>⚠️ WORKER_TOKEN is not set on the panel — bots will queue but no worker can run them. Set WORKER_TOKEN on panel + worker (same value).</p>}
 <div className="grid">{ns.map(n=><article className="card" key={n.id}><h3>{n.name}</h3>
 <p className={'status '+(n.status==='online'?'running':'stopped')}>● {n.status}</p>
 <p>{n.region} · {n.bots} bots running{n.lastSeen?' · last seen '+n.lastSeen:''}</p></article>)}</div></main>;}
