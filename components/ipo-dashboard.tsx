"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatIpoDate, formatRupees, type IpoRecord } from "../lib/ipos";

type Tab = "open" | "upcoming" | "closed";
type Props = { issues: IpoRecord[]; updated: string };
const value = (v: unknown) => v == null || v === "" ? "—" : String(v);
const statusLabel = (s?: string | null) => s === "awaiting" ? "Closed" : s === "listed" ? "Listed" : s === "open" ? "Open" : s === "upcoming" ? "Upcoming" : value(s);

function Subscription({ ipo }: { ipo: IpoRecord }) {
  const sub = ipo.subscription;
  return <div className="ipo-sub-cell">
    <b>{sub?.total != null ? Number(sub.total).toFixed(2)+"x" : "—"}</b>
    <small>QIB {value(sub?.qib)} · NII {value(sub?.nii)} · Retail {value(sub?.retail)}</small>
    <small>{sub?.source || "Source unavailable"}{sub?.updated_at ? " · "+new Date(sub.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST" : ""}</small>
    {sub?.history?.length ? <details><summary>Subscription history ({sub.history.length})</summary><ul>{sub.history.slice().reverse().map((h,i)=><li key={i}>{new Date(h.date).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})} IST — {h.total == null ? "—" : Number(h.total).toFixed(2)+"x"}</li>)}</ul></details> : null}
  </div>;
}
function Gmp({ ipo }: { ipo: IpoRecord }) {
  const g = ipo.gmp;
  return <div className="ipo-gmp-cell">
    <b>{g?.value == null ? "Not reported" : formatRupees(g.value)}</b>
    <small>{g?.source || "No source value"}</small>
    <small>{g?.updated_at ? new Date(g.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST" : "Timestamp unavailable"}</small>
    {g?.history?.length ? <details><summary>History ({g.history.length})</summary><ul>{g.history.slice().sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()).map((h,i)=><li key={i}>{formatIpoDate(h.date)} — {formatRupees(h.value)}</li>)}</ul></details> : null}
  </div>;
}
function Detail({ ipo }: { ipo: IpoRecord }) {
  return <div className="ipo-detail-grid">
    <div><small>Open / Close</small><b>{formatIpoDate(ipo.dates?.open)} / {formatIpoDate(ipo.dates?.close)}</b></div>
    <div><small>Allotment / Listing</small><b>{formatIpoDate(ipo.dates?.allotment)} / {formatIpoDate(ipo.dates?.listing)}</b></div>
    <div><small>Minimum investment</small><b>{ipo.min_investment != null ? formatRupees(ipo.min_investment) : "Not announced"}</b></div>
    <div><small>Issue size</small><b>{ipo.issue_size != null ? "₹"+value(ipo.issue_size)+" Cr" : "Not announced"}</b></div>
    <div><small>Data notes</small><b>Subscription may be unavailable for SME category splits. GMP is unofficial.</b></div>
    <div>{ipo.prospectus?.rhp || ipo.prospectus?.drhp ? <a href={ipo.prospectus.rhp || ipo.prospectus.drhp || "#"} target="_blank" rel="noopener noreferrer">Open offer document ↗</a> : <b>Offer document link unavailable</b>}</div>
  </div>;
}
export default function IpoDashboard({ issues, updated }: Props) {
  const [tab,setTab] = useState<Tab>("open");
  const [query,setQuery] = useState("");
  const [board,setBoard] = useState("all");
  const [sort,setSort] = useState("date");
  const [expanded,setExpanded] = useState<string|null>(null);
  const active = issues.filter(x=>x.status==="open" || x.status==="upcoming");
  const closed = issues.filter(x=>x.status==="awaiting" || x.status==="closed" || x.status==="listed")
    .sort((a,b)=>new Date(b.dates?.listing || b.dates?.close || "").getTime()-new Date(a.dates?.listing || a.dates?.close || "").getTime()).slice(0,4);
  const base = tab==="open" ? active.filter(x=>x.status==="open") : tab==="upcoming" ? active.filter(x=>x.status==="upcoming") : closed;
  const rows = useMemo(()=>{
    const q=query.trim().toLowerCase();
    return base.filter(x=>{
      const boardOk=board==="all" || (board==="sme" ? (x.board||"").toLowerCase().includes("sme") : !(x.board||"").toLowerCase().includes("sme"));
      const searchOk=!q || [x.name,x.brand,x.symbol?.nse,x.symbol?.bse].some(v=>(v||"").toLowerCase().includes(q));
      return boardOk && searchOk;
    }).sort((a,b)=>sort==="name" ? (a.brand||a.name).localeCompare(b.brand||b.name) : sort==="gmp" ? (b.gmp?.value ?? -Infinity)-(a.gmp?.value ?? -Infinity) : new Date(a.dates?.open || "2999-12-31").getTime()-new Date(b.dates?.open || "2999-12-31").getTime());
  },[base,query,board,sort]);
  const counts={open:issues.filter(x=>x.status==="open").length,upcoming:issues.filter(x=>x.status==="upcoming").length,closed:closed.length};
  return <section className="ipo-dashboard">
    <div className="ipo-dashboard-head"><div><span className="section-kicker">LIVE IPO TRACKER</span><h2 className="section-title">IPO data at a glance</h2><p>One row per IPO. Select a row for dates, investment size and offer documents.</p></div><span className="ipo-updated"><i/> Data timestamp<br/><b>{updated} IST</b></span></div>
    <div className="ipo-counts">{([{id:"open",label:"Open IPOs"},{id:"upcoming",label:"Upcoming"},{id:"closed",label:"Last 4 Closed / Listed"}] as const).map(t=><button key={t.id} type="button" className={tab===t.id?"selected":""} onClick={()=>{setTab(t.id);setExpanded(null);}}><span>{t.label}</span><b>{counts[t.id]}</b></button>)}</div>
    <div className="ipo-controls"><label className="ipo-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search company / symbol..." aria-label="Search IPOs"/></label>
      <label><span className="sr-only">Board</span><select value={board} onChange={e=>setBoard(e.target.value)}><option value="all">All boards</option><option value="mainboard">Mainboard</option><option value="sme">SME</option></select></label>
      <label><span className="sr-only">Sort</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Opening date</option><option value="name">Company name</option><option value="gmp">Reported GMP</option></select></label>
    </div>
    <div className="ipo-results-line"><b>{rows.length} records shown</b><span>— means the provider did not supply a value.</span></div>
    {rows.length ? <>
      <div className="ipo-table-wrap"><table className="ipo-table"><thead><tr><th>Company / Status</th><th>Price band</th><th>Lot</th><th>Subscription</th><th>Reported GMP</th><th>Dates</th></tr></thead><tbody>{rows.map(ipo=><><tr key={ipo.id} className="ipo-main-row" onClick={()=>setExpanded(expanded===ipo.id?null:ipo.id)} aria-expanded={expanded===ipo.id}><td><b>{ipo.brand||ipo.name}</b><small>{ipo.symbol?.nse || ipo.board || "IPO"} · <span className={"ipo-pill "+(ipo.status==="open"?"pill-open":ipo.status==="upcoming"?"pill-upcoming":"pill-closed")}>{statusLabel(ipo.status)}</span></small></td><td>{ipo.price_band?.text || (ipo.price_band?.min!=null && ipo.price_band?.max!=null ? formatRupees(ipo.price_band.min)+" – "+formatRupees(ipo.price_band.max) : ipo.issue_price?.text || "—")}</td><td>{ipo.lot_size ? ipo.lot_size+" shares" : "—"}</td><td><Subscription ipo={ipo}/></td><td><Gmp ipo={ipo}/></td><td>{formatIpoDate(ipo.dates?.open)}<small>Close: {formatIpoDate(ipo.dates?.close)}</small><button type="button" className="ipo-row-expand" onClick={e=>{e.stopPropagation();setExpanded(expanded===ipo.id?null:ipo.id);}}>{expanded===ipo.id?"Hide":"Details"} {expanded===ipo.id?"−":"+"}</button></td></tr>{expanded===ipo.id?<tr key={ipo.id+"-detail"} className="ipo-detail-row"><td colSpan={6}><Detail ipo={ipo}/></td></tr>:null}</>)}</tbody></table></div>
      <div className="ipo-mobile-list">{rows.map(ipo=><article className="ipo-mobile-card" key={ipo.id}>
        <div className="ipo-mobile-top"><div><span className="ipo-board">{ipo.board || "IPO"}</span><span className={"ipo-status "+(ipo.status==="open"?"status-open":ipo.status==="upcoming"?"status-upcoming":"status-closed")}>{statusLabel(ipo.status)}</span></div><span className="ipo-mobile-date">{formatIpoDate(ipo.dates?.open)}</span></div>
        <h3>{ipo.brand || ipo.name}</h3><p className="ipo-legal-name">{ipo.symbol?.nse || "Exchange symbol not supplied"}</p>
        <div className="ipo-mobile-stats">
          <div><small>Price band</small><b>{ipo.price_band?.text || (ipo.price_band?.min!=null && ipo.price_band?.max!=null ? formatRupees(ipo.price_band.min)+" – "+formatRupees(ipo.price_band.max) : ipo.issue_price?.text || "Not supplied")}</b></div>
          <div><small>Lot size</small><b>{ipo.lot_size ? ipo.lot_size+" shares" : "Not supplied"}</b></div>
          <div><small>Total subscription</small><b>{ipo.subscription?.total != null ? Number(ipo.subscription.total).toFixed(2)+"x" : "Not supplied"}</b></div>
          <div><small>Close date</small><b>{formatIpoDate(ipo.dates?.close)}</b></div>
        </div>
        <div className="ipo-mobile-bottom"><div className="dash-gmp"><small>Reported unofficial GMP</small><strong>{ipo.gmp?.value == null ? "Not reported" : formatRupees(ipo.gmp.value)}</strong><small>{ipo.gmp?.source || "No verified source value"}{ipo.gmp?.updated_at ? " · "+new Date(ipo.gmp.updated_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST" : ""}</small></div>
          <button type="button" className="ipo-expand" onClick={()=>setExpanded(expanded===ipo.id?null:ipo.id)}>{expanded===ipo.id?"Hide":"Details"} <span>{expanded===ipo.id?"−":"+"}</span></button>
        </div>
        {expanded===ipo.id?<div className="ipo-expanded"><Detail ipo={ipo}/><div><small>Subscription breakdown & history</small><Subscription ipo={ipo}/></div><div><small>GMP source & history</small><Gmp ipo={ipo}/></div></div>:null}
      </article>)}</div>
    </> : <div className="panel"><div className="empty-state"><strong>No matching IPOs</strong><p>Try another search or board filter.</p><button className="ipo-reset" onClick={()=>{setQuery("");setBoard("all");}}>Clear filters</button></div></div>}
    <div className="ipo-source-foot">Issue data and subscription: NSE-sourced EJI API. GMP: InvestorGain via EJI API, unofficial and potentially delayed. NSE subscription snapshots may not include BSE-only bids; SME category splits may be unavailable. Data can be incomplete or corrected by the source. <Link href="/methodology">Read methodology →</Link></div>
  </section>;
}
