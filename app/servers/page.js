import { nodes, addons } from '../../lib/store.js';
export default function Page(){ return <main>
  <h1>Servers & nodes</h1>
  <p className="lead">Pick the closest node when you deploy. Bots are isolated containers with RAM/CPU limits, health checks and auto-restart.</p>
  <div className="grid">{nodes.map(n=><article className="card" key={n.id}>
    <span className="pill">{n.region}</span><h3>{n.name}</h3>
    <p className={'status '+(n.status==='online'?'running':'stopped')}>● {n.status}</p>
    <p>{n.bots}/{n.capacity} bots · {n.pingMs} ms ping</p>
    <div className="bar"><i style={{width:n.load+'%'}}/></div><small>Load {n.load}%</small>
  </article>)}</div>
  <section><h2>Add-ons</h2><div className="grid">{addons.map(a=><article className="card" key={a.id}>
    <h3>{a.name}</h3><p>{a.desc}</p><span className="pill">{a.price}</span></article>)}</div></section>
</main>; }
