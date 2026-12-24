import { getWallet, plans } from '../../lib/store.js';
export default function Page(){ const w=getWallet(); return <main>
  <h1>Wallet & coins</h1>
  <div className="stats">
    <div><b>{w.coins.toLocaleString()}</b><span>Coins balance</span></div>
    <div><b>{w.plan}</b><span>Current plan</span></div>
    <div><b>{w.renews}</b><span>Renews</span></div>
  </div>
  <section className="card"><h2>Top up</h2>
    <p>Pay with M-Pesa STK push, card, or earn coins: referrals (+150), daily check-in (+10), deposit bonus 15% on 500+ coins.</p>
    <div className="row" style={{justifyContent:'flex-start'}}>
      <button className="btn">Top up with M-Pesa</button>
      <button className="btn ghost">Daily check-in +10</button>
      <button className="btn ghost">Copy referral link</button>
    </div>
    <small>Demo panel: payments activate when Daraja keys are set (see README). No money moves in demo mode.</small>
  </section>
  <section className="card"><h2>Transactions</h2>
    <table className="table"><tbody>{w.transactions.map(t=><tr key={t.id}>
      <td>{t.label}</td><td>{t.at}</td><td className={t.amount>0?'status running':'status stopped'}>{t.amount>0?'+':''}{t.amount}</td>
    </tr>)}</tbody></table>
  </section>
  <section><h2>Plans</h2><div className="grid">{plans.map(p=><article className="card" key={p.name}>
    <h3>{p.name}</h3><p className="price">KES {p.price}<small>/{p.period}</small></p>
    <p>{p.bots} bots · {p.ram} · {p.cpu} · {p.disk}</p>
    <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul>
  </article>)}</div></section>
</main>; }
