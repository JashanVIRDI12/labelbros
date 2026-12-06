import { CLOSED_DAYS, SHIP_DAYS } from "./facts";

/*
 * "Ships by" dates for the product page, from the service facts alone: the proof arrives within a
 * day, so the earliest approval is the next business day; the parcel then leaves SHIP_DAYS business
 * days later. Business days skip weekends and CLOSED_DAYS, counted on the shop's clock (Toronto).
 * No transit time is promised: that depends on the carrier.
 */

const TZ = "America/Toronto";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const open = (d: Date) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !CLOSED_DAYS.includes(ymd(d));

/** Today's date at the shop, as noon UTC (so adding days never crosses a clock change). */
function shopToday(now: Date) {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return new Date(`${s}T12:00:00Z`);
}

function addBusinessDays(from: Date, n: number) {
  const d = new Date(from);
  for (let left = n; left > 0; ) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (open(d)) left--;
  }
  return d;
}

const day = (d: Date) => `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
const span = (a: Date, b: Date) =>
  a.getUTCMonth() === b.getUTCMonth() ? `${MONTHS[a.getUTCMonth()]} ${a.getUTCDate()}–${b.getUTCDate()}` : `${MONTHS[a.getUTCMonth()]} ${a.getUTCDate()}–${MONTHS[b.getUTCMonth()]} ${b.getUTCDate()}`;

/** For an order placed now: the day to approve the proof by, and the window it ships in. */
export function shipWindow(now = new Date()) {
  const approve = addBusinessDays(shopToday(now), 1);
  const from = addBusinessDays(approve, SHIP_DAYS[0]);
  const to = addBusinessDays(approve, SHIP_DAYS[1]);
  return { approve: day(approve), ships: span(from, to) };
}
