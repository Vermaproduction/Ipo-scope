"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatIpoDate, formatRupees, type IpoRecord } from "../lib/ipos";

type Tab = "all" | "open" | "upcoming" | "closed";
type Props = { issues: IpoRecord[]; updated: string };

const display = (value: unknown) => value == null || value === "" ? "—" : String(value);
const number = (value: unknown) => typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : display(value);

function Gmp({ ipo }: { ipo: IpoRecord }) {
  const history = ipo.gmp?.history || [];
  return <div className="dash-gmp">
    <strong>{ipo.gmp?.value == null ? "Not reported" : formatRupees(ipo.gmp.value)}</strong>
    <small>{ipo.gmp?.source ? "Source: " + ipo.gmp.source : "No verified source record"}</small>
    <details><summary>GMP history & disclaimer</summary>
      {history.length ? <ul>{history.slice().sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()).map((item,i)=><li key={i}><span>{formatIpoDate(item.date)}</span><b>{formatRupees(item.value)}</b></li>)}</ul> : <p>No dated GMP history is available. No value is estimated.</p>}
      <small>{ipo.gmp?.updated_at ? "Updated: "+new Date(ipo.gmp.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST" : "Update time unavailable"}</small>
      <p>GMP is an unofficial grey-market indication, not an exchange price, guaranteed outcome or recommendation.</p>
    </details>
  </div>;
}

function IpoCard({ ipo }: { ipo: IpoRecord }) {
  const [expanded, setExpanded] = useState(false);
  const status = ipo.status === "awaiting" ? "Closed" : ipo.status === "listed" ? "Listed" : ipo.status || "Status unavailable";
  return <article className="ipo-mobile-card">
    <div className="ipo-mobile-top"><div><span className="ipo-board">{ipo.board || "IPO"}</span><span className={"ipo-status status-"+(ipo.status || "unknown")}>{status}</span></div><span className="ipo-mobile-date">{formatIpoDate(ipo.dates?.open)}</span></div>
    <h3>{ipo.brand || ipo.name}</h3><p className="ipo-legal-name">{ipo.name}</p>
    <div className="ipo-mobile-stats">
      <div><small>Price band</small><b>{ipo.price_band?.text || (ipo.price_band?.min != null && ipo.price_band?.max != null ? "₹"+ipo.price_band.min+" – ₹"+ipo.price_band.max : "Not announced")}</b></div>
      <div><small>Lot size</small><b>{ipo.lot_size ? ipo.lot_size+" shares" : "Not announced"}</b></div>
      <div><small>Issue size</small><b>{ipo.issue_size ? display(ipo.issue_size) : "See offer document"}</b></div>
    </div>
    <div className="ipo-mobile-bottom"><Gmp ipo={ipo}/><button type="button" className="ipo-expand" onClick={()=>setExpanded(v=>!v)}>{expanded ? "Hide details" : "View details"} <span>{expanded ? "−" : "+"}</span></button></div>
    {expanded && <div className="ipo-expanded">
      <div><small>Open / Close</small><b>{formatIpoDate(ipo.dates?.open)} – {formatIpoDate(ipo.dates?.close)}</b></div>
      <div><small>Allotment / Listing</small><b>{formatIpoDate(ipo.dates?.allotment)} / {formatIpoDate(ipo.dates?.listing)}</b></div>
      <div><small>Minimum investment</small><b>{ipo.min_investment != null ? formatRupees(ipo.min_investment) : ipo.lot_size && ipo.price_band?.max ? formatRupees(ipo.lot_size*ipo.price_band.max) : "Not announced"}</b></div>
      <div><small>Subscription</small><b>QIB {display(ipo.subscription?.qib)} · NII {display(ipo.subscription?.nii)} · Retail {display(ipo.subscription?.retail)} · Total {display(ipo.subscription?.total)}</b></div>
      {ipo.about ? <p>{ipo.about}</p> : null}
      {ipo.prospectus?.rhp || ipo.prospectus?.drhp ? <a className="textlink" href={ipo.prospectus.rhp || ipo.prospectus.drhp || "#"} target="_blank" rel="noopener noreferrer">Open offer document ↗</a> : <span className="ipo-no-doc">Offer document link not available in source</span>}
    </div>}
  </article>;
}

export default function IpoDashboard({ issues, updated }: Props) {
  const [tab,setTab] = useState<Tab>("all");
  const [query,setQuery] = useState("");
  const [board,setBoard] = useState("all");
  const [sort,setSort] = useState("name");
  const counts = useMemo(()=>({
    all: issues.length,
    open: issues.filter(x=>x.status==="open").length,
    upcoming: issues.filter(x=>x.status==="upcoming").length,
    closed: issues.filter(x=>x.status==="awaiting" || x.status==="listed" || x.status==="closed").length
  }),[issues]);
  const filtered = useMemo(()=>{
    const q=query.trim().toLowerCase();
    return issues.filter(x=>{
      const state = tab==="all" || (tab==="closed" ? ["awaiting","listed","closed"].includes(x.status || "") : x.status===tab);
      const boardOk = board==="all" || (x.board || "").toLowerCase().includes(board);
      const searchOk = !q || [x.name,x.brand,x.symbol?.nse,x.symbol?.bse].some(v=>(v||"").toLowerCase().includes(q));
      return state && boardOk && searchOk;
    }).sort((a,b)=>sort==="name" ? (a.brand||a.name).localeCompare(b.brand||b.name) : sort==="gmp" ? (b.gmp?.value ?? -Infinity)-(a.gmp?.value ?? -Infinity) : new Date(a.dates?.open || "2999-12-31").getTime()-new Date(b.dates?.open || "2999-12-31").getTime());
  },[issues,tab,query,board,sort]);
  const tabs: {id:Tab;label:string}[] = [{id:"all",label:"All IPOs"},{id:"open",label:"Open"},{id:"upcoming",label:"Upcoming"},{id:"closed",label:"Closed / Listed"}];
  return <section className="ipo-dashboard">
    <div className="ipo-dashboard-head"><div><span className="section-kicker">LIVE IPO TRACKER</span><h2 className="section-title">Find an IPO, fast.</h2><p>Browse issue details, reported GMP and subscription information in one place.</p></div><span className="ipo-updated"><i/> Source update<br/><b>{updated} IST</b></span></div>
    <div className="ipo-counts">{tabs.map(t=><button key={t.id} type="button" className={tab===t.id?"selected":""} onClick={()=>setTab(t.id)}><span>{t.label}</span><b>{counts[t.id]}</b></button>)}</div>
    <div className="ipo-controls"><label className="ipo-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search company or symbol..." aria-label="Search IPOs"/></label>
      <label><span className="sr-only">Board filter</span><select value={board} onChange={e=>setBoard(e.target.value)}><option value="all">All boards</option><option value="mainboard">Mainboard</option><option value="sme">SME</option></select></label>
      <label><span className="sr-only">Sort IPOs</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Sort: Name</option><option value="date">Sort: Opening date</option><option value="gmp">Sort: Reported GMP</option></select></label>
    </div>
    <div className="ipo-results-line"><b>{filtered.length} IPO records</b><span>Missing values stay blank; no figures are guessed.</span></div>
    {filtered.length ? <div className="ipo-mobile-list">{filtered.map(ipo=><IpoCard key={ipo.id || ipo.name} ipo={ipo}/>)}</div> : <div className="panel"><div className="empty-state"><strong>No matching IPO records</strong><p>Try another search or change the selected filters.</p><button className="ipo-reset" type="button" onClick={()=>{setQuery("");setBoard("all");setTab("all");}}>Clear filters</button></div></div>}
    <div className="ipo-source-foot">Source refresh is cached for up to 30 minutes. Subscription coverage may vary by exchange and issue. GMP is unofficial and may be delayed or unavailable. <Link href="/methodology">Read data methodology →</Link></div>
  </section>;
}
