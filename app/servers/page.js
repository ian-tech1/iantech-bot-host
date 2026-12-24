import {listNodes} from '../../lib/store.js';
import {addons} from '../../lib/store.js';
export const dynamic='force-dynamic';
export default function Page(){ const ns=listNodes(); return <main>
 <h1>Servers & workers</h1>
 <p className="lead">Bots run on worker machines connected to this panel. Live worker list below — no fake nodes.</p>
 <div className="grid">{ns.map(n=><article className="card" key={n.id}><span className="pill">{n.region}</span>
 <h3>{n.name}</h3><p className={'status '+(n.status==='online'?'running':'stopped')}>● {n.status}</p>
 <p>{n.bots} bots running{n.capacity?' · capacity '+n.capacity:''}</p></article>)}</div>
 <section><h2>Add-ons</h2><div className="grid">{addons.map(a=><article className="card" key={a.id}>
 <h3>{a.name}</h3><p>{a.desc}</p><span className="pill">{a.price}</span></article>)}</div></section></main>;}
