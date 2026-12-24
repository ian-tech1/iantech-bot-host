import './globals.css';
export const metadata={title:'IanTech Bot Host — Deploy bots in minutes',description:'Advanced WhatsApp, Telegram and Discord bot hosting: templates, GitHub deploys, pairing codes, live logs, metrics, wallet and always-on workers.'};
export default function RootLayout({children}){return <html lang="en"><body>
<header className="nav"><a className="brand" href="/">⚡ IanTech <span>Bot Host</span></a>
<nav><a href="/templates">Templates</a><a href="/servers">Servers</a><a href="/pricing">Pricing</a><a href="/wallet">Wallet</a><a href="/docs">Docs</a><a href="/status">Status</a><a href="/dashboard">Dashboard</a><a className="btn small" href="/login">Sign in</a></nav></header>
<div className="demo">Preview panel — demo data, bots do not run yet. Do not paste real bot tokens or WhatsApp session IDs until auth + worker are connected (see README).</div>
{children}
<footer>© 2026 IanTech Bot Host · WhatsApp · Telegram · Discord · API · Built for creators in Kenya &amp; beyond</footer>
</body></html>;}
