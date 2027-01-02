// How to search one county of a shared layer without making its server read every other county.
//
// Most statewide layers have no index on the column that names the county. A search with
// `scopeWhere` alone then reads the whole state (3.5 million rows in Wisconsin) and takes
// seconds, or runs out of time. Where a county's rows were loaded one after the other, their
// row numbers form a block, or a few of them, and every ArcGIS layer has an index on the row
// number. So the same search with the blocks added reads that county alone.
//
// The blocks are right only for the load we read them from: when the publisher loads the layer
// again, the numbers change. `layerEdited` is that load's own date, and countyWhere() adds the
// blocks only while the layer still gives the same one. `scopeWhere` is always part of the
// clause, so a row of another county can't come back either way.
//
// Everything between the two markers is copied into src/lib/row-range-core.ts by
// scripts/sync-coverage-core.mjs. Edit it here.

// CORE-COPY-BEGIN (canonical: packages/atlas/src/row-range.ts; scripts/sync-coverage-core.mjs writes the copy)
/** The row numbers a county's parcels have in a shared layer, and the load they were read from. */
export interface RowRange {
  /** The layer's row number column, such as `OBJECTID`. */
  column: string;
  /** The first and last row number of each run of the county's rows, in order. Most counties have one. */
  blocks: Array<[number, number]>;
  /** The layer's `editingInfo.dataLastEditDate` when we read the numbers, in milliseconds. */
  layerEdited: number;
}

/**
 * The `where` clause that picks the endpoint's county out of its layer, or null when the layer
 * is the county's own. Pass the `editingInfo.dataLastEditDate` that the layer gives today
 * (`<url>?f=json`). Without it, or when it isn't the date in `rowRange`, the answer is
 * `scopeWhere` alone, which is slower and always right.
 */
export function countyWhere(
  endpoint: { scopeWhere?: string | null; rowRange?: RowRange | null },
  layerEdited?: number | null,
): string | null {
  const scope = endpoint.scopeWhere || null;
  const range = endpoint.rowRange;
  if (scope === null || !range || layerEdited !== range.layerEdited) return scope;
  const rows = range.blocks.map(([from, to]) => `(${range.column} >= ${from} AND ${range.column} <= ${to})`);
  return `(${scope}) AND (${rows.join(" OR ")})`;
}
// CORE-COPY-END
