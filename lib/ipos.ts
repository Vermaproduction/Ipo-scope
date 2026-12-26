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
  dates?: { open?: string | null; close?: string | null; allotment?: string | null; listing?: string | null; listing_expected?: boolean; allotment_expected?: boolean } | null;
  industry?: string | null;
  about?: string | null;
  prospectus?: { rhp?: string | null; drhp?: string | null } | null;
  documents?: Array<{ kind?: string; title?: string; filed_on?: string; url?: string }> | null;
  subscription?: { qib?: number | string; nii?: number | string; retail?: number | string; total?: number | string; updated_at?: string } | null;
  gmp?: { value?: number; source?: string; updated_at?: string; history?: Array<{ date: string; value: number; source?: string }> } | null;
  listing_price?: number | null;
  listing_gain_percent?: number | null;
};

export type IpoFeed = {
  meta?: { updated_at?: string; count?: { issues?: number }; terms?: string };
  issues?: IpoRecord[];
};

const IPO_FEED_URL = "https://rahulgokhale.in/api/v1/ipos/latest.json";

export async function getIpoFeed(): Promise<IpoFeed> {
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
