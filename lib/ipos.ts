export type IpoRecord = {
  id: string;
  name: string;
  brand?: string | null;
  board?: string | null;
  exchanges?: string[] | string | null;
  status?: string | null;
  symbol?: { nse?: string | null; bse?: string | null } | null;
  price_band?: { min?: number | null; max?: number | null; text?: string | null; currency?: string | null } | null;
  issue_price?: { min?: number | null; max?: number | null; text?: string | null } | null;
  lot_size?: number | null;
  min_investment?: number | null;
  issue_size?: string | number | null;
  dates?: { open?: string | null; close?: string | null; allotment?: string | null; listing?: string | null; listing_expected?: boolean; allotment_expected?: boolean } | null;
  industry?: string | null;
  about?: string | null;
  prospectus?: { rhp?: string | null; drhp?: string | null } | null;
  documents?: Array<{ kind?: string; title?: string; filed_on?: string; url?: string }> | null;
  subscription?: { qib?: number | string; nii?: number | string; retail?: number | string; total?: number | string; updated_at?: string; source?: string; history?: Array<{ date: string; total?: number | string }> } | null;
  gmp?: { value?: number; source?: string; updated_at?: string; history?: Array<{ date: string; value: number; source?: string }> } | null;
  listing_price?: number | null;
  listing_gain_percent?: number | null;
};

export type IpoFeed = {
  meta?: { updated_at?: string; count?: { issues?: number }; terms?: string };
  issues?: IpoRecord[];
};

const IPO_FEED_URL = "https://rahulgokhale.in/api/v1/ipos/latest.json";
const EJI_BASE = "https://fin.ejiapi.com";
const API_KEY = process.env.EJI_API_KEY;

type EjiEnvelope<T> = { status?: string; data?: T; message?: string };
type EjiIssue = {
  symbol?: string | null; company?: string; segment?: string; status?: string;
  openDate?: string; closeDate?: string; allotmentDate?: string; listingDate?: string;
  priceBandLow?: number; priceBandHigh?: number; issuePrice?: number;
  lotSize?: number; minInvestment?: number; issueSizeCr?: number; issueSizeText?: string; subscriptionTimes?: number;
  source?: string; onNse?: boolean; asOf?: string; documents?: { rhp?: string; drhp?: string };
};
type EjiCategory = { code?: string; times?: number | null };
type EjiSubscriptionSnapshot = { asOf?: string; totalTimes?: number; categories?: EjiCategory[] };
type EjiSubscription = EjiSubscriptionSnapshot | EjiSubscriptionSnapshot[];
type EjiGmp = { symbol?: string | null; name?: string; gmp?: number | null; asOf?: string; source?: string };
type EjiGmpHistory = { latest?: { gmp?: number | null; asOf?: string; source?: string }; history?: Array<{ gmp?: number | null; asOf?: string; source?: string }> };

async function eji<T>(path: string): Promise<T | null> {
  if (!API_KEY) return null;
  try {
    const response = await fetch(`${EJI_BASE}${path}`, {
      headers: { Accept: "application/json", "x-api-key": API_KEY },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      console.error("EJI API returned", response.status, path);
      return null;
    }
    const body = (await response.json()) as EjiEnvelope<T>;
    return body.status === "success" ? (body.data ?? null) : null;
  } catch (error) {
    console.error("EJI API request failed:", path, error);
    return null;
  }
}

const normalizeName = (value: string) => value.toLowerCase().replace(/\blimited\b|\bltd\b|\bprivate\b|\bpvt\b/g, "").replace(/[^a-z0-9]/g, "");

async function getEjiFeed(): Promise<IpoFeed | null> {
  const issues = await eji<EjiIssue[]>("/api/ipo?limit=500");
  if (!issues?.length) return null;

  const gmpRows = await eji<EjiGmp[]>("/api/ipo/gmp?days=90") ?? [];
  const activeOrRecent = issues
    .filter((x) => x.symbol && (x.status === "open" || x.status === "upcoming" || x.status === "closed" || x.status === "listed"))
    .slice(0, 16);

  const detailRows = await Promise.all(activeOrRecent.map(async (issue) => {
    const [subscription, gmpDetail] = await Promise.all([
      eji<EjiSubscription>(`/api/ipo/${encodeURIComponent(issue.symbol!)}/subscription?history=true${issue.openDate ? `&openDate=${encodeURIComponent(issue.openDate)}` : ""}`),
      eji<EjiGmpHistory>(`/api/ipo/${encodeURIComponent(issue.symbol!)}/gmp${issue.openDate ? `?openDate=${encodeURIComponent(issue.openDate)}` : ""}`),
    ]);
    const subscriptionRows = (Array.isArray(subscription) ? subscription : subscription ? [subscription] : [])
      .slice()
      .sort((a, b) => new Date(a.asOf ?? 0).getTime() - new Date(b.asOf ?? 0).getTime());
    const latestSubscription = subscriptionRows.at(-1) ?? null;
    return { symbol: issue.symbol, subscription: latestSubscription, subscriptionHistory: subscriptionRows, gmpDetail };
  }));

  const details = new Map(detailRows.map((x) => [x.symbol, x]));
  const gmpBySymbol = new Map(gmpRows.filter((x) => x.symbol).map((x) => [x.symbol!, x]));
  const gmpByName = new Map(gmpRows.filter((x) => x.name).map((x) => [normalizeName(x.name!), x]));

  const mapped: IpoRecord[] = issues.map((x, index) => {
    const detail = x.symbol ? details.get(x.symbol) : undefined;
    const listGmp = (x.symbol ? gmpBySymbol.get(x.symbol) : undefined) ?? gmpByName.get(normalizeName(x.company ?? ""));
    const latestGmp = detail?.gmpDetail?.latest;
    const gmpValue = latestGmp?.gmp ?? listGmp?.gmp ?? undefined;
    const gmpAsOf = latestGmp?.asOf ?? listGmp?.asOf;
    const history = detail?.gmpDetail?.history?.filter((h) => h.gmp != null).map((h) => ({
      date: h.asOf ?? "",
      value: h.gmp as number,
      source: h.source ?? "investorgain.com",
    })).filter((h) => h.date);
    const categories = detail?.subscription?.categories ?? [];
    const category = (code: string) => categories.find((c) => c.code === code)?.times;
    const subscriptionHistory = (detail?.subscriptionHistory ?? []).map((row) => ({
      date: row.asOf ?? "",
      total: row.totalTimes,
    })).filter((row) => row.date);
    const status = x.status === "closed" ? "awaiting" : x.status;
    return {
      id: x.symbol ?? `${normalizeName(x.company ?? "ipo")}-${index}`,
      name: x.company ?? "IPO name unavailable",
      brand: x.company ?? undefined,
      board: x.segment === "sme" ? "SME" : "Mainboard",
      exchanges: ["NSE"],
      status,
      symbol: { nse: x.symbol ?? null },
      price_band: { min: x.priceBandLow ?? null, max: x.priceBandHigh ?? null },
      issue_price: { max: x.issuePrice ?? x.priceBandHigh ?? null },
      lot_size: x.lotSize ?? null,
      min_investment: x.minInvestment ?? null,
      issue_size: x.issueSizeCr ?? null,
      dates: { open: x.openDate ?? null, close: x.closeDate ?? null, allotment: x.allotmentDate ?? null, listing: x.listingDate ?? null },
      prospectus: { rhp: x.documents?.rhp ?? null, drhp: x.documents?.drhp ?? null },
      subscription: detail?.subscription ? {
        qib: category("1"), nii: category("2"), retail: category("3"),
        total: detail.subscription.totalTimes ?? x.subscriptionTimes,
        updated_at: detail.subscription.asOf,
        source: "NSE",
        history: subscriptionHistory,
      } : (x.subscriptionTimes != null ? { total: x.subscriptionTimes, source: "NSE" } : null),
      gmp: gmpValue == null ? null : {
        value: gmpValue,
        source: latestGmp?.source ?? listGmp?.source ?? "investorgain.com",
        updated_at: gmpAsOf,
        history: history?.length ? history : (listGmp?.gmp != null && listGmp.asOf ? [{ date: listGmp.asOf, value: listGmp.gmp, source: listGmp.source }] : []),
      },
    };
  });

  return {
    meta: { updated_at: [...mapped.flatMap((x) => [x.subscription?.updated_at, x.gmp?.updated_at]), ...issues.map((x) => x.asOf)].filter((x): x is string => Boolean(x)).sort().at(-1), count: { issues: mapped.length }, terms: "EJI API; issue and subscription data sourced from NSE. GMP is unofficial and sourced from InvestorGain." },
    issues: mapped,
  };
}

export async function getIpoFeed(): Promise<IpoFeed> {
  const ejiFeed = await getEjiFeed();
  if (ejiFeed) return ejiFeed;
  try {
    const response = await fetch(IPO_FEED_URL, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`IPO source returned HTTP ${response.status}`);
    const data = (await response.json()) as IpoFeed;
    if (!Array.isArray(data.issues)) throw new Error("IPO source response did not contain an issues list");
    return data;
  } catch (error) {
    console.error("IPOScope feed error:", error);
    return { issues: [], meta: {} };
  }
}

export function formatIpoDate(value?: string | null): string {
  if (!value) return "Not announced";
  const date = new Date(`${value}T00:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return "Not announced";
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
}

export function formatRupees(value?: number | null): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "Not announced";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
}
