/**
 * How old an endpoint's data is, as every answer says it: dataAge() turns the
 * endpoint's `dataAsOf` into the date, whether it is outdated, and one or more
 * plain sentences.
 *
 * Leo's rule of 2026-12-26: a county with old data is listed, and every answer
 * says how old the data is. scripts/sync-coverage-core.mjs copies everything
 * between the CORE-COPY markers to src/lib/data-age-core.ts (site and API) and
 * packages/cli/src/data-age-core.ts, and coverage-core-parity.test.ts holds the
 * three equal. No imports.
 */

// CORE-COPY-BEGIN (canonical: packages/atlas/src/data-age.ts; scripts/sync-coverage-core.mjs writes the copies)

/**
 * What the date is read from:
 *
 * - `newest-sale`: the newest sale, transfer or deed in the county's rows (a later date on only a few rows is usually a typing error and doesn't count)
 * - `newest-change`: the newest "last changed" value in the county's rows
 * - `state-copy`: the date a statewide layer gives for its copy of this county's rows
 * - `layer-edited`: the server's own "data last edited" date
 * - `tax-year`: the tax or roll year written on the rows
 * - `release`: the release the publisher names
 * - `no-date`: the layer gives no date at all
 * - `not-checked`: we couldn't read the layer, or its server asks automated checks to stay away
 */
export const DATA_AGE_BASES = [
  "newest-sale",
  "newest-change",
  "state-copy",
  "layer-edited",
  "tax-year",
  "release",
  "no-date",
  "not-checked",
] as const;

export type DataAgeBasis = (typeof DATA_AGE_BASES)[number];

/** An endpoint's `dataAsOf`: the date we read from the layer, and the day we read it. */
export interface DataAsOf {
  /** `YYYY-MM-DD`, `YYYY-MM` or `YYYY`; null for `no-date` and `not-checked`. */
  date: string | null;
  basis: DataAgeBasis;
  /** The day we looked (YYYY-MM-DD). */
  checked: string;
}

/** The answer's `data_age`. */
export interface DataAge extends DataAsOf {
  /** True when the data is more than 18 months old, null when there is no date. False until the next check
   *  when the data was less than six months old at `checked`. */
  outdated: boolean | null;
  /** The same in plain sentences, to show beside the data. */
  note: string;
}

/** Data older than this is marked outdated. It is still served. */
export const OUTDATED_AFTER_MONTHS = 18;

/**
 * A layer whose date was within this many months of our check is one the county
 * keeps current, so the date we read then says nothing about its data today: it
 * is not called outdated until a new check finds it behind.
 */
const KEPT_CURRENT_MONTHS = 6;

const DATA_DATE = /^(\d{4})(?:-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?)?$/;
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** [year, month, day] of the LAST day a date can mean: "2023" is December 31, 2023. Null when it is no date. */
function lastDay(date: unknown): [number, number, number] | null {
  const m = typeof date === "string" ? DATA_DATE.exec(date) : null;
  if (!m) return null;
  const year = Number(m[1]);
  const month = m[2] ? Number(m[2]) : 12;
  const inMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const day = m[3] ? Number(m[3]) : inMonth;
  return day <= inMonth ? [year, month, day] : null;
}

/** Whether the whole of the day `months` after `day` is over at the moment `at`. */
function olderThan(day: [number, number, number], months: number, at: number): boolean {
  // August 31 plus 18 months is the last day of February, not March 3.
  const inMonth = new Date(Date.UTC(day[0], day[1] + months, 0)).getUTCDate();
  return Date.UTC(day[0], day[1] - 1 + months, Math.min(day[2], inMonth) + 1) <= at;
}

/** "December 23, 2026", "December 2026" or "2026". */
function inWords(date: string): string {
  const [year = "", month, day] = date.split("-");
  if (!month) return year;
  const name = MONTHS[Number(month) - 1];
  return day ? `${name} ${Number(day)}, ${year}` : `${name} ${year}`;
}

/** "on December 23, 2026", "in December 2026" or "in 2026". */
function onOrIn(date: string): string {
  return `${date.length === 10 ? "on" : "in"} ${inWords(date)}`;
}

/** What the date is, after "When we looked on <day>, ", and what a reader can wrongly take from it. */
function dateSentences(basis: DataAgeBasis, date: string): [string, string] {
  switch (basis) {
    case "newest-sale":
      return [`the newest sale in this data was from ${inWords(date)}.`, "Some recent sales may still be missing."];
    case "newest-change":
      return [`this data had last been changed ${onOrIn(date)}.`, "The owners and addresses in it can be older."];
    case "state-copy":
      return [`the state's copy of this county's data was from ${inWords(date)}.`, "The county may have newer records."];
    case "tax-year":
      return [`this data was from tax year ${date.slice(0, 4)}.`, "Its owners can be from the year before."];
    case "release":
      return [`the newest version of this data was from ${inWords(date)}.`, "The owners and addresses in it can be older."];
    default:
      return [`this data had last been edited ${onOrIn(date)}.`, "The owners and addresses in it can be older."];
  }
}

const ASK_THE_COUNTY = "Check with the county before you rely on an owner or an address.";

/**
 * The age of one endpoint's data, or null when its record carries none (an
 * endpoint from a package before 0.9.44, or a malformed value). `now` is for
 * tests and for a caller with its own clock.
 */
export function dataAge(endpoint: object | null | undefined, now: Date = new Date()): DataAge | null {
  const asOf = (endpoint as { dataAsOf?: Partial<DataAsOf> | null } | null | undefined)?.dataAsOf;
  if (!asOf || typeof asOf !== "object") return null;
  const basis = asOf.basis as DataAgeBasis;
  const checked = asOf.checked;
  if (!DATA_AGE_BASES.includes(basis) || typeof checked !== "string" || checked.length !== 10 || lastDay(checked) === null) return null;
  const dateless = basis === "no-date" || basis === "not-checked";
  const last = lastDay(asOf.date);
  if (dateless !== (last === null)) return null;
  if (last === null) {
    const unknown =
      basis === "no-date"
        ? `We found no date in the county's data when we looked on ${inWords(checked)}, so we can't say how old it is.`
        : "We don't know how old this data is.";
    return { date: null, basis, checked, outdated: null, note: `${unknown} ${ASK_THE_COUNTY}` };
  }
  // More than six months behind when we looked: nobody keeps this layer current, so it goes on ageing.
  const behind = olderThan(last, KEPT_CURRENT_MONTHS, Date.parse(checked));
  const outdated =
    olderThan(last, OUTDATED_AFTER_MONTHS, Date.parse(checked)) || (behind && olderThan(last, OUTDATED_AFTER_MONTHS, now.getTime()));
  const date = asOf.date as string;
  const [what, caution] = dateSentences(basis, date);
  const sentences = [
    `When we looked on ${inWords(checked)}, ${what}`,
    outdated ? `That's more than ${OUTDATED_AFTER_MONTHS} months ago, so treat this data as outdated.` : caution,
  ];
  // The advice comes long before 18 months. A tax year counts from its first day here, because many rolls are fixed then.
  const from: [number, number, number] = basis === "tax-year" ? [last[0], 1, 1] : last;
  if (olderThan(from, KEPT_CURRENT_MONTHS, now.getTime())) sentences.push(ASK_THE_COUNTY);
  return { date, basis, checked, outdated, note: sentences.join(" ") };
}

// CORE-COPY-END
