import Link from "next/link";

const features = [
  { icon: "◷", title: "IPO calendar", text: "Upcoming, open and closed issues in one clean timeline." },
  { icon: "▤", title: "Company fundamentals", text: "Understand revenue, profitability, debt and cash flows from filings." },
  { icon: "⌁", title: "IPO GMP explained", text: "Learn what grey market premium means, why it is unofficial and why it cannot predict listing performance." },
  { icon: "✦", title: "AI-assisted research", text: "Plain-language summaries grounded in documents and cited facts." },
  { icon: "◈", title: "Subscription tracking", text: "Track category-wise demand with update time and source context." },
  { icon: "⇩", title: "Research reports", text: "Readable company briefs with clear limitations and source references." },
];

function Metric({label,icon,detail}:{label:string;icon:string;detail:string}) {
  return <div className="metric"><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><strong>—</strong><small className="pending">{detail}</small></div>;
}

export default function Home() {
  return <>
    <div className="topbar"><div className="shell"><span><strong>IPOSCOPE INDIA</strong> &nbsp;Independent IPO information workspace</span><span>Research clearly. Verify every number.</span></div></div>
    <header className="header"><div className="shell navrow">
      <Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link>
      <nav className="navlinks"><Link className="active" href="/">Overview</Link><Link href="/ipos">IPO Calendar</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></nav>
      <div className="navright"><span className="searchpill">⌕ &nbsp; Search IPOs</span><Link className="btn" href="/ipos">Explore IPOs <span>↗</span></Link></div>
    </div></header>
    <main>
      <section className="hero"><div className="shell hero-grid">
        <div><div className="eyebrow"><i className="dot"/> A clearer view of India's IPO market</div>
          <h1>Clarity before<br/>the <em>IPO noise.</em></h1>
          <p>One thoughtful workspace for Mainboard and SME IPO research. Explore company fundamentals, issue details, subscription trends and educational IPO GMP context — with sources, timestamps and clear risk labels.</p>
          <div className="hero-actions"><Link className="btn" href="/ipos">Explore IPO calendar <span>→</span></Link><Link className="btn secondary" href="/methodology">How our research works</Link></div>
          <div className="hero-note">Independent information platform · Not investment advice · Verify details from official filings</div>
        </div>
        <aside className="insight-card"><div className="card-head"><strong>IPO market snapshot</strong><span className="live-tag">DATA CONNECTOR PENDING</span></div>
          <div className="insight-main"><div className="insight-label">Verified live IPO data</div><div className="insight-value">Coming soon</div><div className="insight-sub">Live figures will appear after source validation is connected.</div>
            <div className="mini-bars"><i style={{height:"25%"}}/><i style={{height:"38%"}}/><i style={{height:"31%"}}/><i style={{height:"54%"}}/><i style={{height:"46%"}}/><i style={{height:"67%"}}/><i style={{height:"58%"}}/><i style={{height:"82%"}}/><i style={{height:"70%"}}/></div>
          </div><div className="card-foot"><span>Illustrative visual only</span><span>No live values displayed</span></div>
        </aside>
      </div></section>

      <section className="section"><div className="shell"><div className="section-head"><div><div className="section-kicker">At a glance</div><h2 className="section-title">The IPO market, without the guesswork</h2><div className="section-desc">Live metrics will populate only when a reliable source is connected and verified.</div></div><Link className="textlink" href="/methodology">Data standards →</Link></div>
        <div className="metrics"><Metric label="Upcoming IPOs" icon="◷" detail="Awaiting verified calendar feed"/><Metric label="Currently open" icon="↗" detail="Awaiting exchange / registrar data"/><Metric label="Mainboard issues" icon="▥" detail="No unverified count shown"/><Metric label="SME issues" icon="▦" detail="No unverified count shown"/></div>
      </div></section>

      <section className="section"><div className="shell content-grid">
        <div className="panel"><div className="panel-head"><strong>IPO calendar</strong><Link className="textlink" href="/ipos">View calendar →</Link></div><div className="empty-state"><div className="empty-icon">◷</div><strong>Your IPO watchlist starts here</strong><p>IPO schedules, price bands, lot sizes and issue dates will be listed here after the official-data pipeline is connected.</p><span className="outline-note">No sample or fabricated IPO listings</span></div></div>
        <div className="panel"><div className="panel-head"><strong>Source verification</strong><span>Our priority</span></div><div className="source-list">
          <div className="source-row"><span className="source-icon">N</span><span className="source-copy"><strong>NSE & BSE disclosures</strong><small>Primary exchange information</small></span><span className="status">TO CONNECT</span></div>
          <div className="source-row"><span className="source-icon">S</span><span className="source-copy"><strong>SEBI filings</strong><small>Offer documents and regulatory disclosures</small></span><span className="status">TO CONNECT</span></div>
          <div className="source-row"><span className="source-icon">R</span><span className="source-copy"><strong>Registrar updates</strong><small>Issue status and subscription data</small></span><span className="status">TO CONNECT</span></div>
          <div className="source-row"><span className="source-icon">G</span><span className="source-copy"><strong>GMP sources</strong><small>Unofficial third-party context; subject to regulatory review</small></span><span className="status">TO VERIFY</span></div>
        </div></div>
      </div></section>

      <section className="section"><div className="shell"><div className="section-head"><div><div className="section-kicker">Built for better understanding</div><h2 className="section-title">Everything important, in one place</h2><div className="section-desc">A research-first toolkit for exploring public IPO information.</div></div></div>
        <div className="feature-grid">{features.map((f)=><article className="feature" key={f.title}><span className="feature-icon">{f.icon}</span><h3>{f.title}</h3><p>{f.text}</p></article>)}</div>
      </div></section>

      <section className="section"><div className="shell"><div className="trustband"><div><strong>Numbers should come with evidence.</strong><p>Every important data point is designed to carry its source, reporting period, last-updated time and verification status. If information cannot be confirmed, it will be marked unavailable.</p></div><Link className="btn secondary" href="/methodology">Read our standards ↗</Link></div></div></section>
    </main>
    <footer className="footer"><div className="shell"><div className="footer-top"><div><Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link><p className="footer-copy">IPOScope India is an independent information and research platform. Data availability depends on source access, publication timing and verification. IPO GMP (grey market premium) is unofficial, may be unreliable and is not a guaranteed listing outcome or investment signal.</p></div><div className="footer-links"><Link href="/ipos">IPO Calendar</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} IPOScope India. All rights reserved.</span><span>For information only · Not investment advice</span></div></div></footer>
  </>;
}
