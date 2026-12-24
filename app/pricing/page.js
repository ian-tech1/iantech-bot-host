import { plans } from '../../lib/catalog.js';
const compare=[
 ['Free plan','✅ 1 bot forever','❌','Login required','❌ trial coins'],
 ['Weekly plan','KES 30 / 7 days','KES 40 / 7 days','—','8 GRT / 3 days'],
 ['Monthly','KES 130 / 31 days','KES 130 / 31 days','—','68 GRT / 30 days'],
 ['WhatsApp + Telegram + Discord','✅ all','✅','✅','WhatsApp only'],
 ['GitHub repo deploy','✅ + app.json','✅','✅ templates','❌ session only'],
 ['Pairing code','✅','—','✅','Session ID'],
 ['Live logs + metrics','✅','✅ logs','✅','Keep-alive only'],
 ['Wallet / M-Pesa / referrals','✅ all','✅','—','✅ bonuses'],
 ['Nodes / regions choice','✅ Nairobi + EU','—','✅ servers','—'],
 ['API + docs','✅','—','—','—'],
];
export default function Page(){ return <main>
  <h1>Pricing &amp; wallet</h1>
  <p className="lead">Start free. Cheaper weekly than the rest, more power included. Top up coins via M-Pesa when payments are enabled.</p>
  <div className="grid">{plans.map(p=><article className="card" key={p.name}>
    <h3>{p.name}</h3><p className="price">KES {p.price}<small>/{p.period} · {p.coins} coins</small></p>
    <p>{p.bots} bots · {p.ram} · {p.cpu} · {p.disk}</p>
    <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul>
    <a className="btn" href="/wallet">Get {p.name}</a></article>)}</div>
  <section className="card"><h2>How we compare</h2>
    <table className="table"><thead><tr><th>Feature</th><th>IanTech</th><th>SilvaTech</th><th>Junex/Nodex</th><th>GuruTech</th></tr></thead>
    <tbody>{compare.map(r=><tr key={r[0]}>{r.map((c,i)=><td key={i}>{i===0?<b>{c}</b>:c}</td>)}</tr>)}</tbody></table>
    <small>Competitor details from their public pages, 24 Dec 2026. Junex templates are login-gated; Nodex servers page is app-only.</small>
  </section>
</main>; }
