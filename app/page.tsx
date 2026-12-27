import Link from "next/link";
import { getIpoFeed, formatIpoDate, type IpoRecord } from "../lib/ipos";

export const revalidate = 1800;

function Metric({label,value,detail}:{label:string;value:string|number;detail:string}) {
  return <div className="metric"><div className="metric-top"><span>{label}</span></div><strong>{value}</strong><small className="pending">{detail}</small></div>;
}

export default async function Home() {
  const feed = await getIpoFeed();
  const issues = (feed.issues || []).filter((item) => item && item.name);
  const open = issues.filter((x) => x.status === "open");
  const upcoming = issues.filter((x) => x.status === "upcoming");
  const awaiting = issues.filter((x) => x.status === "awaiting");
  const updated = feed.meta?.updated_at ? new Date(feed.meta.updated_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "Unavailable";
  const preview = [...open, ...upcoming].slice(0, 4);
  return <>
    <div className="topbar"><div className="shell"><span><strong>IPOSCOPE INDIA</strong> &nbsp;Independent IPO information workspace</span><span>Research clearly. Verify every number.</span></div></div>
    <header className="header"><div className="shell navrow">
      <Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link>
      <nav className="navlinks"><Link className="active" href="/">Overview</Link><Link href="/ipos">IPO Calendar</Link><Link href="/ipo-gmp">GMP</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></nav>
      <div className="navright"><span className="searchpill">⌕ &nbsp; IPO data</span><Link className="btn" href="/ipos">Explore IPOs <span>↗</span></Link></div>
    </div></header>
    <main>
      <section className="hero"><div className="shell hero-grid">
        <div><div className="eyebrow"><i className="dot"/> India's IPO market, with source links</div>
          <h1>Clarity before<br/>the <em>IPO noise.</em></h1>
          <p>Explore Mainboard and SME IPOs with issue terms, subscription updates, source-labelled reported GMP history, subscription updates and company research notes.</p>
          <div className="hero-actions"><Link className="btn" href="/ipos">Explore IPO calendar <span>→</span></Link><Link className="btn secondary" href="/methodology">How our data works</Link></div>
          <div className="hero-note">Independent information platform · No application or investment recommendations</div>
        </div>
        <aside className="insight-card"><div className="card-head"><strong>IPO market snapshot</strong><span className="live-tag">{issues.length ? "SOURCE CONNECTED" : "SOURCE UNAVAILABLE"}</span></div>
          <div className="insight-main"><div className="insight-label">Tracked issue records</div><div className="insight-value">{issues.length}</div><div className="insight-sub">Latest source update: {updated} IST</div>
            <div className="mini-bars"><i style={{height:"25%"}}/><i style={{height:"38%"}}/><i style={{height:"31%"}}/><i style={{height:"54%"}}/><i style={{height:"46%"}}/><i style={{height:"67%"}}/><i style={{height:"58%"}}/><i style={{height:"82%"}}/><i style={{height:"70%"}}/></div>
          </div><div className="card-foot"><span>Exchange / filing sourced</span><span>Not a forecast</span></div>
        </aside>
      </div></section>

      <section className="section"><div className="shell"><div className="section-head"><div><div className="section-kicker">At a glance</div><h2 className="section-title">Current IPO activity</h2><div className="section-desc">Counts reflect the latest source feed, not future estimates.</div></div><Link className="textlink" href="/ipos">Full calendar →</Link></div>
        <div className="metrics"><Metric label="Open IPOs" value={open.length} detail="Bidding status in source"/><Metric label="Upcoming IPOs" value={upcoming.length} detail="Announced in source"/><Metric label="Awaiting listing" value={awaiting.length} detail="Post-close status"/><Metric label="Total records" value={issues.length} detail="Feed coverage window"/></div>
      </div></section>

      <section className="section"><div className="shell"><div className="section-head"><div><div className="section-kicker">LATEST SOURCE RECORDS</div><h2 className="section-title">Open and upcoming issues</h2><div className="section-desc">Check original documents before relying on any date or price band.</div></div><Link className="textlink" href="/ipos">View all →</Link></div>
        {preview.length ? <div className="feature-grid">{preview.map((ipo: IpoRecord)=><article className="feature" key={ipo.id || ipo.name}><span className="outline-note">{ipo.board || "IPO"} · {ipo.status || "Status unavailable"}</span><h3>{ipo.brand || ipo.name}</h3><p>Bid window: {formatIpoDate(ipo.dates?.open)} – {formatIpoDate(ipo.dates?.close)}</p><p>Price band: {ipo.price_band?.text || (ipo.price_band?.min != null && ipo.price_band?.max != null ? `₹${ipo.price_band.min}–₹${ipo.price_band.max}` : "Not announced")}</p></article>)}</div> : <div className="panel"><div className="empty-state"><strong>No open or upcoming issue in the current source feed</strong><p>Check the complete calendar for recently closed or listed issues.</p></div></div>}
      </div></section>

      <section className="section"><div className="shell content-grid">
        <div className="panel"><div className="panel-head"><strong>Data coverage</strong><Link className="textlink" href="/methodology">Methodology →</Link></div><div className="source-list">
          <div className="source-row"><span className="source-icon">N</span><span className="source-copy"><strong>NSE disclosures</strong><small>IPO issue dates and terms</small></span><span className="status">ATTRIBUTED</span></div>
          <div className="source-row"><span className="source-icon">B</span><span className="source-copy"><strong>BSE public issues</strong><small>IPO issue information</small></span><span className="status">ATTRIBUTED</span></div>
          <div className="source-row"><span className="source-icon">S</span><span className="source-copy"><strong>SEBI filings</strong><small>DRHP / RHP document links</small></span><span className="status">LINKED WHERE AVAILABLE</span></div>
          <div className="source-row"><span className="source-icon">G</span><span className="source-copy"><strong>Reported GMP & estimated gain</strong><small>Unofficial values shown only with source and timestamp</small></span><span className="status">SOURCE LABELLED</span></div>
        </div></div>
        <div className="panel"><div className="panel-head"><strong>Research workspace</strong><span>Evidence first</span></div><div className="empty-state"><strong>Research-led company review</strong><p>Research notes are based on offer documents, audited financials, business history, valuation and disclosed risks. Unverified conclusions remain unpublished.</p><Link className="textlink" href="/research">Open research desk →</Link></div></div>
      </div></section>

      <section className="section"><div className="shell"><div className="trustband"><div><strong>Numbers should come with evidence.</strong><p>IPO data is refreshed from the upstream daily dataset and cached on this site for up to one hour. Original exchange and issuer documents prevail.</p></div><Link className="btn secondary" href="/methodology">Read our standards ↗</Link></div></div></section>
    </main>
    <footer className="footer"><div className="shell"><div className="footer-top"><div><Link className="brand" href="/"><span className="brandmark">I</span><span><span className="brandname">IPO<span>Scope</span></span><span className="brandtag">INDIA · MARKET INTELLIGENCE</span></span></Link><p className="footer-copy">IPOScope India is an independent information platform. Data is attributed to public sources and may change; verify with original disclosures. This site provides educational market information, not personal investment recommendations. Reported GMP is unofficial and any estimated gain is an uncertain calculation, never a guaranteed return.</p></div><div className="footer-links"><Link href="/ipos">IPO Calendar</Link><Link href="/research">Research</Link><Link href="/methodology">Methodology</Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} IPOScope India. All rights reserved.</span><span>Information only</span></div></div></footer>
  </>;
}
