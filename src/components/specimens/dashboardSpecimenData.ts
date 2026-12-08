import type { FontAwesomeIconName } from "../icons/FontAwesomeIcon";

/**
 * Catalog style ids that have a dedicated Dashboard specimen treatment in
 * `src/styles/specimens.css`. Any other id renders the neutral baseline
 * treatment, so a new catalog style never borrows another style's look.
 */
export const DASHBOARD_SPECIMEN_STYLE_IDS = [
  "modern-saas",
  "minimal-clean",
  "enterprise-admin",
  "editorial-portfolio",
  "glassmorphism",
  "neo-brutalism",
  "material-fluent",
  "neumorphism",
  "flat-design",
  "skeuomorphism",
  "claymorphism",
  "dark-futuristic",
  "web20-gloss",
  "ibm-carbon",
  "apple-hig",
] as const;

export type DashboardSpecimenStyleId = (typeof DASHBOARD_SPECIMEN_STYLE_IDS)[number];

export type DashboardDateRangeOption = {
  value: string;
  label: string;
};

/** Options of the "Change date range" required action. */
export const DASHBOARD_DATE_RANGE_OPTIONS: readonly DashboardDateRangeOption[] = Object.freeze([
  Object.freeze({ value: "last-7-days", label: "Last 7 days" }),
  Object.freeze({ value: "last-30-days", label: "Last 30 days" }),
  Object.freeze({ value: "last-90-days", label: "Last 90 days" }),
  Object.freeze({ value: "year-to-date", label: "Year to date" }),
]);

export const DASHBOARD_DEFAULT_DATE_RANGE = "last-30-days";

export type SpecimenTransactionStatus = "paid" | "pending" | "refunded" | "failed";

export type SpecimenTransaction = {
  id: string;
  customer: string;
  amount: string;
  status: SpecimenTransactionStatus;
  /** ISO 8601 calendar date for the `<time>` element. */
  date: string;
  dateLabel: string;
};

/**
 * The one transaction list every style renders. Specimens may restyle these
 * rows but never filter, reorder, or rewrite them, so a comparison always
 * shows the same data (EVALUATION_AND_TESTING_RULES.md section 3).
 */
export const DASHBOARD_SPECIMEN_TRANSACTIONS: readonly SpecimenTransaction[] = Object.freeze([
  Object.freeze({
    id: "TX-4821",
    customer: "Juniper Supply",
    amount: "$2,480.00",
    status: "paid",
    date: "2026-09-28",
    dateLabel: "Sep 28",
  }),
  Object.freeze({
    id: "TX-4820",
    customer: "Atlas Outdoor",
    amount: "$1,125.50",
    status: "pending",
    date: "2026-09-28",
    dateLabel: "Sep 28",
  }),
  Object.freeze({
    id: "TX-4819",
    customer: "Kestrel Labs",
    amount: "$860.00",
    status: "refunded",
    date: "2026-09-27",
    dateLabel: "Sep 27",
  }),
  Object.freeze({
    id: "TX-4818",
    customer: "Meridian Cafe",
    amount: "$3,200.00",
    status: "paid",
    date: "2026-09-26",
    dateLabel: "Sep 26",
  }),
  Object.freeze({
    id: "TX-4817",
    customer: "Harbor Goods",
    amount: "$540.25",
    status: "failed",
    date: "2026-09-25",
    dateLabel: "Sep 25",
  }),
] satisfies SpecimenTransaction[]);

/** Status is always shown as text plus a distinct icon shape, never by color alone. */
export const SPECIMEN_STATUS_PRESENTATION: Readonly<
  Record<SpecimenTransactionStatus, { label: string; icon: FontAwesomeIconName }>
> = Object.freeze({
  paid: { label: "Paid", icon: "circle-check" },
  pending: { label: "Pending", icon: "hourglass-half" },
  refunded: { label: "Refunded", icon: "arrows-rotate" },
  failed: { label: "Failed", icon: "circle-exclamation" },
});
