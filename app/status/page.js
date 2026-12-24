import { nodes, metrics } from '../../lib/store.js';
export default function Page(){ const m=metrics(); return <main>
  <h1>System status</h1>
  <div className="stats">
    <div><b>{m.nodesOnline}/{m.nodes}</b><span>Nodes online</span></div>
    <div><b>{m.running}/{m.bots}</b><span>Demo bots running</span></div>
    <div><b>99.9%</b><span>Target uptime</span></div>
  </div>
  <div className="grid">{nodes.map(n=><article className="card" key={n.id}>
    <h3>{n.name}</h3><p className={'status '+(n.status==='online'?'running':'stopped')}>● {n.status}</p>
    <p>{n.region} · load {n.load}% · {n.pingMs} ms</p></article>)}</div>
</main>; }
