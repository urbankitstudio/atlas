# @urbankitstudio/atlas

[![Socket Badge](https://badge.socket.dev/npm/package/@urbankitstudio/atlas)](https://socket.dev/npm/package/@urbankitstudio/atlas)

JS SDK for the **UrbanKit County Parcel REST API Atlas** — a curated index of public ArcGIS REST endpoints for US county parcel data, with searchable field metadata, sample queries, and license info.

Use it to:

- Look up the parcel REST endpoint for a given US county (e.g. Kane County, IL).
- Discover which fields are searchable on each endpoint (PIN, owner name, address).
- Build deep-links into the UrbanKit parcel lookup tool.

The data is the same set powering [urbankitstudio.com/parcel-atlas](https://urbankitstudio.com/parcel-atlas), bundled offline so your code does not need to make a runtime network request.

## Install

```bash
npm i @urbankitstudio/atlas
```

Works in Node.js (>=18) and modern bundlers (Vite, webpack, esbuild, Rollup, Next.js, Remix). Ships ESM + CJS with full TypeScript types. No runtime dependencies. `sideEffects: false`.

## Quick start

### 1. List populated states

```ts
import { listStates } from "@urbankitstudio/atlas";

const populated = listStates().filter((s) => s.populated);
// [{ slug: "arizona", name: "Arizona", abbrev: "AZ", countyCount: 1, ... }, ...]
```

### 2. Look up a county by slug

```ts
import { findCounty } from "@urbankitstudio/atlas";

const kane = findCounty("illinois", "kane-county");
if (kane) {
  console.log(kane.endpoints[0].url);
  // → https://gis.kanecountyil.gov/...

  const pin = kane.endpoints[0].searchFields.find((f) => f.name === "PIN");
  console.log(pin?.label);
  // → "Parcel Identification Number (PIN)"
}
```

`findState`, `findCounty` and `listCountiesByState` look a state up by its slug, and a two-letter abbreviation is also accepted, so `findCounty("IL", "kane-county")` finds Kane too. The 50 states and DC read as their slug, by the same rule as the hosted MCP server and the REST API, and any other input is read as a slug unchanged, so `"pr"` finds nothing.

### 3. Look up a county by FIPS code

```ts
import { findCountyByFips } from "@urbankitstudio/atlas";

const kane = findCountyByFips("17089"); // 5-digit county FIPS (state + county)
if (kane) {
  console.log(kane.county, kane.stateSlug);
  // → Kane illinois
}
// Unknown, malformed, or non-5-digit input returns undefined (never throws).
```

### 4. Build a parcel-lookup deep-link

```ts
import { findCounty, buildParcelLookupDeepLink } from "@urbankitstudio/atlas";

const kane = findCounty("illinois", "kane-county")!;
const link = buildParcelLookupDeepLink(kane.endpoints[0]);
// → https://urbankitstudio.com/tools/parcel-lookup?endpoint=https%3A%2F%2F...

// Pass the county record as well and its primary layer (endpoints[0]), when
// that layer refuses typed search or several counties share it, links to the
// county's own page, which scopes it. Any other endpoint keeps the generic link:
const alachua = findCounty("florida", "alachua-county")!;
buildParcelLookupDeepLink(alachua.endpoints[0], undefined, alachua);
// → https://urbankitstudio.com/tools/parcel-lookup/florida/alachua-county

For single-address owner lookups in the browser, the free [Owner Lookup](https://urbankitstudio.com/tools/owner-lookup) tool reads the same county layers this package indexes.
```

## API

| Function | Returns |
|---|---|
| `listStates()` | `StateIndexEntry[]` — all 50 states and DC + `populated` flag |
| `findState(stateSlug)` | `StateFile \| undefined` |
| `findCounty(stateSlug, countySlug)` | `CountyRecord \| undefined` |
| `findCountyByFips(fips)` | `CountyRecord \| undefined` — match by 5-digit county FIPS |
| `listCountiesByState(stateSlug)` | `CountyRecord[]` |
| `buildParcelLookupDeepLink(endpoint, base?, county?)` | URL string into the UrbanKit lookup tool; with `county`, the county route when the endpoint is that county's flagged or shared primary layer |
| `canonicalLayerUrl(url)` | one key per layer: host + path, scheme, default port, query, fragment, a trailing `/query` and case folded away |
| `offersAttributeSearch(endpoint)` | `false` when the layer refuses a `where` clause (`attributeSearch: "unsupported"`); query it by geometry instead |
| `countyOffersAttributeSearch(county)` | `true` when any of the county's layers takes a `where` clause |
| `offersPagination(endpoint)` | `false` when the layer refuses `resultRecordCount` and `resultOffset` (`supportsPagination: false`); send one request without them, see below |
| `queryFieldName(field)` | the column to send for a field, in a `where` clause or `outFields`: its `wireName` when it has one (Montgomery County, Ohio, and Los Alamos County, New Mexico), else its `name`, see below |
| `slugify(s)`, `countySlugFromName(s)` | string helpers matching the atlas slug convention |
| `statePath(slug)`, `countyPath(state, county)` | URL paths under `/parcel-atlas` |
| `listCities(filter?)` | `CitySummary[]` — every covered city, narrowed by `state`, `kind` (`violations`, `permits`, `zoning`) or `countySlug` |
| `findCity(ref, state?)` | `CitySummary[]` — by slug, name, `"Name, ST"` or alias; 0, 1 or many (an ambiguous name is a list) |
| `getCityProperty(slug)`, `getCityZoning(slug)` | `CityPropertyRecord \| undefined`, `CityZoningRecord \| undefined` — the registry records; county records' `relatedPropertyCitySlug` / `relatedZoningCitySlug` resolve here |
| `cityDatasets(slug, kind?)` | `CityDatasetDescriptor[]` — provider, endpoint, lookup mode, columns, scope `where`, field map, status buckets, freshness, query template, sample query and a query note |
| `buildCityQuery(dataset, street)` | the URL urbankitstudio.com sends for that dataset and street (on a table that splits the address into columns, the street name is derived first; see below); `null` when the lookup needs a point or a parcel id first |
| `citiesForCounty(stateSlug, countySlug)` | `CitySummary[]` — the covered cities inside one atlas county |
| `cityPath(slug, kind)` | URL path of the city's page under `/tools/property-report` or `/tools/zoning-cases` |
| `pausedAnswer(entry, record, page?)` | `CountyPausedAnswer` — the `coverage` block (`status: "paused"`) the hosted API returns for a county paused by its terms or a law; which counties are paused is live data at `GET https://urbankitstudio.com/api/atlas/status` (`paused`) |
| `accessBlocks(entry, flag)`, `flagsFor(preset)`, `pausedFlags(flags)`, `presetOf(flags)` | the seven surface flags (`ACCESS_FLAGS`: `paid_lookup`, `paid_enrich`, `paid_bulk`, `paid_lists`, `free_site_lookup`, `free_site_lists`, `free_discovery`) and the presets `paid-off`, `paid-lists-off`, `all-off` (`PRESET_FLAGS`); `accessBlocks` says whether one surface is paused for a county |

The full typed root is also exported as `atlas`:

```ts
import { atlas } from "@urbankitstudio/atlas";

atlas.version;          // string
atlas.lastUpdated;      // ISO date
atlas.totals;           // { states, counties, endpoints }
atlas.byStateSlug;      // Map<stateSlug, StateFile>
```

## City datasets: code violations, building permits, zoning cases

The package also bundles the two city registries behind
[urbankitstudio.com/tools/property-report](https://urbankitstudio.com/tools/property-report) and
[urbankitstudio.com/tools/zoning-cases](https://urbankitstudio.com/tools/zoning-cases): for each
covered city, the public open-data endpoint (Socrata, ArcGIS, CKAN or CARTO) that serves its code
violations, building permits or zoning cases, the column an address search runs against, the date
column, any filter that is part of the dataset's definition, and the field map the site renders
from. `buildCityQuery` returns the exact URL the site sends, so what you fetch is what a visitor
to the page fetches.

```ts
import { findCity, cityDatasets, buildCityQuery } from "@urbankitstudio/atlas";

const [dallas] = findCity("Dallas, TX");          // [] when not covered, many when ambiguous
for (const ds of cityDatasets(dallas.slug, "permits")) {
  const url = buildCityQuery(ds, "Commerce");      // the street line only; a name alone matches the most
  if (url) {
    const rows = await (await fetch(url)).json();  // you run the query; this package never fetches
    console.log(ds.provider, ds.freshness.lastVerified, rows.length);
  } else {
    console.log(ds.queryTemplate);                 // a point or parcel lookup: {LON},{LAT} placeholder
  }
}
```

Three lookup modes appear in `dataset.lookup`. `address` is a case-insensitive substring match
on `dataset.addressField` (the common case); the street is escaped for the provider's SQL by
`buildCityQuery`, which is why an address lookup carries no paste-in template, and the LIKE
wildcards `%` and `_` stay active as they do on the site. A dataset that sets `houseNumberSpaceRuns`
(only Orlando's, whose tables store two or three spaces after the house number: `4274  TATUM ST`)
also matches the space after a leading house number as a run of one to four spaces, or the spacing
as typed, and nothing else, so `4274 Tatum St` finds them but not `4274 OLD TATUM ST`; every other
dataset matches the spacing as typed. When `dataset.addressParts` lists more
columns than `addressField` (Dallas violations store `str_num`, `str_prefix`, `str_nam`,
`str_suffix`), the name column holds the street name alone, so `buildCityQuery` matches the
derived name: the typed house number comes off, then a leading directional when the table has a
direction column, then one trailing street type when it has a type column (a strip that would leave
a lone letter, no letter or digit, or only a direction or type word a leading directional exposed,
as `N St` would become `St`, is not applied past the house number: `100 N St` sends `N St`, `100 %` and `100 E` are sent as typed,
while `100 Court St` sends `Court`, and `2600 South Blvd` sends `South` where the table has a type column); `streetForDataset`
returns that name, and every row on the street comes back for you to filter by house number. A dataset
that keeps the house number in its own column (`streetNumberField`: Los Angeles violations, Fort Worth
permits, Scottsdale violations) matches the number on that column and the name on `addressField`; a street
typed without a number gets the same trimming, so `Funtier Ct` is matched as `Funtier` and `South St` as `South`. `location` means the docket is published on parcel
shapes with no address column (Denver, Charlotte): geocode the address yourself and put the
WGS84 point into `queryTemplate` where `{LON},{LAT}` stands. `parcel` (New York) is keyed by
parcel id; `queryNote` spells out the two joins. `scopeWhere`, when present, is part of the
dataset's definition and belongs in every query. `freshness.lastVerified` is the date the
registry entry was last checked by hand and `latestRecordDate`, when present, the newest record
seen then. Socrata throttles anonymous callers, so send your own `X-App-Token` header for volume.

Owner names: the property field maps name no owner or taxpayer column, and the zoning field maps
carry column names only (never values). Owner lookups are the atlas's county layers, not these
datasets.

## `status` is a publish-time claim, not a live signal

This package ships static JSON and makes no network calls, so `status` and
`lastVerified` on every endpoint describe what was true **when the version you
installed was published**. `status: "live"` means a check passed before publish —
not that the endpoint is up right now. A county can go down the day after a
release and every installed copy keeps saying `"live"` until the next one.

The distinction is not hypothetical: on 2026-08-04 a county was being served as
`"live"` from its registry entry while the liveness probe had it down that same
afternoon.

For the current answer, ask the health endpoint — no API key, refreshed every
two hours, except for counties whose server asks automated programs to stay
away (those answer `found: false`):

```ts
import { LIVE_STATUS_URL } from "@urbankitstudio/atlas";

const res = await fetch(`${LIVE_STATUS_URL}?fips=17089`);
const health = await res.json();
// { ok: true, found: true, county_fips: "17089",
//   status: "ok" | "degraded" | "down" | "unknown",
//   consecutive_failures, last_ok_at, checked_at }
```

Two cases to handle rather than ignore:

- **`found: false`** means no observation exists — the county may be untracked or
  never probed. It is *not* a statement that the endpoint is healthy.
- **A `503`** means the health store itself was unreachable. Also not a health
  claim.

Treat both as *unknown*. Neither should render as "up".

Omit `?fips=` to get every tracked county in one call.

## Some layers refuse pagination

An endpoint may carry `supportsPagination: false` and a `maxRecordCount`. That
layer answers any `resultRecordCount` or `resultOffset`, in any letter case,
with HTTP 200 and an error body instead of rows:

```json
{"error":{"code":400,"message":"Pagination is not supported."}}
```

Check `offersPagination(endpoint)` before adding either parameter. When it is
`false`, send one request without them. The layer returns at most
`maxRecordCount` rows and sets `exceededTransferLimit` when more matched, so
narrow the `where` clause or the geometry instead of paging. The endpoint's
`sampleQuery` already has that shape. `maxRecordCount` is what the layer
declared when it was registered; the response's `exceededTransferLimit` is the
authority on whether a result was cut.

```ts
import { findCountyByFips, offersPagination } from "@urbankitstudio/atlas";

const endpoint = findCountyByFips("17089")!.endpoints[0];
const params = new URLSearchParams({ where: "1=1", outFields: "*", f: "json" });
if (offersPagination(endpoint)) params.set("resultRecordCount", "100");
```

An absent `supportsPagination` means the layer pages; `true` is never written.

## Some services are not one county's

An endpoint may carry `sharedService: true`: one county registers a layer of the
service, but the service covers other counties or the whole state (Vermont's
VCGI service under Chittenden, Hawaii's `ParcelsZoning` under Kauai, Denver's
statewide composite). A consumer that treats an unregistered layer of
a service as the registering county's must not for a marked one: its other layers
may be any county's. UrbanKit's own free tools still ask the county access switch
about the registering county before reading such a layer, so a pause on that county
holds the service's other layers too. Absent is the other value; `false` is never
written.

## Some layers flag an owner's record confidential

An endpoint may carry `confidentialFlag: { field, values, safeValues, nullIsSafe,
markedRows }` (type `ConfidentialFlag`). Texas Tax Code §25.025 lets peace officers, judges,
family-violence victims and others have their home address kept confidential in
appraisal records, and Harris (`confidential_flag`, `"Y"`) and Collin
(`GIS_DBO_AD_Entity_confidential_`, `"T"`) publish those accounts with the owner
and a flag column beside it. A row whose flag is set must not be shown or passed
on. Request the column whenever you request the owner, and keep a row only if its
raw cell equals one of `safeValues` AND the cell, trimmed and upper-cased, contains
no listed value (Harris packs one flag per ownership slot into a ten-character
string: `"YNNNNNNNNN"` is slot 1 confidential). A row that lacks the column is
flagged, and so is a NULL cell unless the record says `nullIsSafe` (West Virginia,
below). The hosted API and MCP withhold a flagged row with
`withheld: "county-redacted"`. Ector (`conf_flg`, `"1"`) carries a forward guess:
the column was 0 on every row when measured, so the marker names a value the
county has not yet published (the record's `notes` say so).

Brown WI (`wi-brown`, since 0.8.0) carries one too: `Confidential`, `"1"`, with
`safeValues: [0]` (a small-integer column). It is not a Texas flag. On its 320
flagged rows the county publishes "NOT AVAILABLE" in the owner and mailing cells,
and the flag keeps those rows withheld if the county stops doing that. Measured
live 2026-11-10: 105,909 rows hold 0, 320 hold 1, none is NULL, and the cast
clause and the IN clause below, alone or ANDed, keep the 105,909.

West Virginia's counties (since 0.9.41) carry `{ field: "Sensitive", values: ["Y"],
nullIsSafe: true, markedRows: 48 }`. The state's layer holds `Y` on 48 rows and NULL on
the other 1,389,807 (2026-12-26). `nullIsSafe` means that a NULL cell is not flagged on
this layer, so add `AND Sensitive IS NULL` to your `where`. `markedRows` is the number of
flagged rows in the whole state on that day, and every one of the 55 records has the same
number. If you count far fewer statewide, the state may have reloaded the layer without
its flags, so stop showing owners from it until you know what happened.

`safeValues` lists the exact raw cells each layer holds for an unflagged owner,
measured 2026-10-26 with `returnDistinctValues` (complete lists): Harris
`["          ", "N         ", "NNN       ", "NNNNNNNNNN"]`, every entry ten
characters with its padding (ten spaces; `N` and nine spaces; `NNN` and seven
spaces; ten `N`s); Collin `["F"]`; Ector `[0]`, a number, because `conf_flg` is
an integer column. It is there because a contains test written in SQL cannot
match the rule above on every county backend (non-ASCII upper-casing, an embedded
NUL that stops `LIKE`, the 255-character cast, mixed encodings): a cell that is
not exactly a listed safe value drops out, whatever the backend does with text.

In a `where` clause, cast the column to text first: a one-character value needs
`CAST(<field> AS VARCHAR(255)) NOT LIKE '%<value>%'` (an equality test keeps
Harris's `"YNNNNNNNNN"` rows), and that includes Collin's `"T"`; a longer value
needs `CAST(<field> AS VARCHAR(255)) <> '<value>'`. The cast is required:
Ector's `conf_flg` is an integer, and `conf_flg NOT LIKE '%1%'` answers there
with an ArcGIS error (code 400, inside an HTTP 200 response, so a client that
checks only the HTTP status misses it), while the cast form runs on Harris,
Collin and Ector alike. Do not wrap the column in `TRIM()`: `TRIM(<field>)`
answers with the same ArcGIS error on all three layers. The SQL route compares
the untrimmed text, which `NOT LIKE '%<value>%'` does not mind; only a row
filter in your own code trims. `UPPER(CAST(<field> AS VARCHAR(255)))` also runs
on all three if you want the comparison case-blind. Measured 2026-10-25: Harris
has 470,972 blank cells that hold spaces, and the clause keeps them; it also has
5,235 NULL cells, and Collin has 15,003. A NULL cell fails the clause and the
row drops out; a missing column makes the query fail. Since 0.6.47 the hosted API,
the hosted MCP and the site's free tools keep the same rows, plus unpadded or
whitespace-wrapped forms of a safe cell, none of which can carry a marker: they
ignore trailing spaces (U+0020) on both sides of a string safe value, match an
integer safe value against text that trims (JavaScript `trim`) to its decimal
form, withhold a row whose cell holds a listed value anywhere, whatever that
value's length, and withhold every row of a layer whose flag has neither
`safeValues` nor `nullIsSafe`. On these three layers they also withhold the rows with a NULL cell.

Then AND `<field> IN (<safeValues>)`, with the column neither cast nor
upper-cased: strings single-quoted with `'` doubled, integers bare, joined by
`, ` in the listed order. Harris:
`confidential_flag IN ('          ', 'N         ', 'NNN       ', 'NNNNNNNNNN')`;
Collin: `GIS_DBO_AD_Entity_confidential_ IN ('F')`; Ector: `conf_flg IN (0)`.
Measured live 2026-10-26, the IN clause alone keeps exactly the rows the cast
clause keeps (Harris 1,541,671; Collin 435,783; Ector 77,042), and so do the two
ANDed together. The `sampleQuery` of every record with a
`confidentialFlag` requests the column and carries both clauses, or
`<field> IS NULL` where the record has `nullIsSafe` and no `safeValues`.

```ts
import { findCountyByFips } from "@urbankitstudio/atlas";

const endpoint = findCountyByFips("48201")!.endpoints[0];
const flag = endpoint.confidentialFlag; // { field: "confidential_flag", values: ["Y"], safeValues: [...] }
const cell = flag ? `CAST(${flag.field} AS VARCHAR(255))` : null;
const literal = (v: string | number) => (typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`);
const listed = flag?.safeValues?.length
  ? [
      ...flag.values.map((v) => (v.length === 1 ? `${cell} NOT LIKE '%${v}%'` : `${cell} <> '${v}'`)),
      `${flag.field} IN (${flag.safeValues.map(literal).join(", ")})`,
    ].join(" AND ")
  : null;
// A NULL cell is clear only with nullIsSafe. A flag with neither nullIsSafe nor
// safeValues cannot keep flagged rows out, so its query returns no rows.
const notFlagged = !flag
  ? null
  : flag.nullIsSafe
    ? listed ? `(${flag.field} IS NULL OR (${listed}))` : `${flag.field} IS NULL`
    : listed ?? "1=0";
const where = notFlagged ? `(${where0}) AND ${notFlagged}` : where0;
```

From 0.6.46 every flagged record carries a non-empty `safeValues`, except a record with
`nullIsSafe`. The registry's validator refuses any other flagged record that has no
`safeValues`. It also refuses a safe value that is itself flagged.

Since 0.9.37 seven more records outside Texas carry `confidentialFlag`: Posey IN,
Belmont OH, Coffee, Jefferson and Washington TN, Roanoke VA and Palm Beach FL.
Echols and Dooly GA have it since 0.9.42, Candler GA, Newton MO and Crawford PA
since 0.9.43, Cook GA since 0.9.44, and Atkinson, Clay, Irwin and Turner GA
since 0.9.45.

If a record has no `confidentialFlag`, we found no column there that marks
protected owners. An owner in that county can still be protected.

## Some counties keep owners in a separate table

Declared in 0.9.0 and carried by four records: **Sussex County, Delaware**
(`de-sussex`, FIPS 10005) from 0.9.1, and Maine's **Cumberland**, **York** and
**Kennebec** (`me-cumberland`, `me-york`, `me-kennebec`) from 0.9.13. Every other
record reads exactly as it did in 0.8.x.

An endpoint may carry `ownerJoin` (type `OwnerJoin`). Its parcel layer has the
polygons and a parcel id but no owner; the owner rows are in a table of the same
service, at `ownerJoin.url`. A parcel's owners are the table rows whose
`ownerJoin.key` column equals the parcel's `ownerJoin.parcelKey` value, or, on a
join with `places`, the key the parcel's place builds.

- The table has no geometry, so never query it spatially: an ArcGIS table
  ignores a geometry parameter and answers with arbitrary rows. The UKS engine
  and the hosted API ask the table by key only. A reader may also search it by
  owner name, as mcp-atlas does. A name search takes a name that is not empty,
  with each `'` doubled. `%` and `_` are wildcards in a LIKE pattern, so a name
  made only of them matches every row: refuse them in the name, or escape them
  with an `ESCAPE` clause. Then check that every returned row holds the
  searched name. A key query is `<key> IN ('<value>', ...)`, each `'` doubled;
  check that each returned row's key is one you asked for.
- When `ownerJoin.tableWhere` is present (since 0.9.13), the table also holds
  rows of places the record does not cover. It is always
  `<column> IN ('<value>', ...)`, one code per covered place: ask the table under
  one place's code at a time (see `places`), never under the whole list, since
  one key can belong to rows of two towns. Maine's table holds the whole state,
  and each county's `tableWhere` names the GEOCODEs of its covered towns only.
- `ownerJoin.layerScope` (since 0.9.13, present wherever `tableWhere` is) is
  the polygon side of that scope: a row is the owner only of a polygon whose
  `layerScope.field` value is one of `layerScope.values`. Read no owner for any
  other polygon, even one whose key matches a row: `tableWhere` admits a row by
  the row's own code, and a polygon of another town can carry a covered
  town's code (Maine's Alfred parcels carry Arundel's GEOCODE). Maine's field
  is `TOWN` and its values are the record's `partialCoverage.covers`.
- `ownerJoin.places` (since 0.9.15, present wherever `tableWhere` is) gives each
  `layerScope` value its place. To join a polygon, read its `layerScope.field`
  value, take that place and build the key: the place's `key` form where it has
  one, the polygon's `parcelKey` value otherwise. Ask
  `(<column> IN ('<tableCode>')) AND <key> IN (...)`, and keep a row only where
  its own value in that column is the place's `tableCode`. A `key` form's parts
  are written in order: `{ tableCode: true }` is the place's code, `{ text }` is
  written as is, and a `field` part is that column of this layer, trimmed, read
  as is (each `replace` pair's first mark written as its second) or cut at
  `split` into exactly as many pieces as `tokens`, each padded to its width and
  joined with `join`. A polygon whose form cannot be built (a blank column, a
  piece too long or of the wrong shape) has no key and no owner. Maine's Alfred:
  `{ "tableCode": "31020", "key": [{ "tableCode": true }, { "text": "_" },
  { "field": "MAP_BK_LOT" }], "mailing": null }`.
- A place's `mailing` is the table column its rows give as the owner's mailing
  street, or `null` where the town's table carries none. Read a row's mailing
  street from that column only: where it is empty, or `mailing` is `null`, the
  row has no mailing street. Several Maine towns keep the parcel's own location
  in `OWN_ADDR1` and the mailing street in `OWN_ADDR2`, so the column differs
  from town to town in one table.
- The table's columns are in `ownerJoin.fields` only, never in the endpoint's
  `searchFields`, except the key when it is also `parcelKey` (Maine joins
  `STATE_ID` to `STATE_ID`). If you ignore `ownerJoin`, you see a layer with no
  owner column, which is true of the parcel layer. Maine also registers its
  table as an endpoint of its own (scoped by `scopeWhere`) for owner-name
  search by attribute; that endpoint has no geometry.
- `orderField` is a unique, stable column of the table. Send it as
  `orderByFields` whenever you send `resultOffset`.
- `multiple: "rows"` means a key with several rows stands for several ownership
  records, up to `maxRowsPerKey` distinct rows (always present with it, at most
  the table's `maxRecordCount`), counted after de-duplication. A key with more
  distinct rows than that, or any key with several distinct rows when
  `multiple` is absent, has no owner you can state.
- `rowIdField`, when present, labels the rows of one key. It is not unique:
  de-duplicate the rows of one key by the owner and mailing content you read,
  and drop a row whose values another row of the key already carries.
- Read each table column's `label` before you use it. Sussex splits the owner's
  mailing address over four columns: `MAILINGADDRESS` is the street line, and
  the city, state and ZIP are `CITY`, `STATE` and `ZIPCODE`.
- No function in this package reads `ownerJoin.fields` for you
  (`reviewedCapability` returns reviewed records only, and
  `buildParcelLookupDeepLink` reads the layer's `searchFields`). On a joined
  record, read the owner columns from `endpoint.ownerJoin.fields` yourself.

A `SearchField` may carry `wireName`: the column's fully qualified name on a
layer that answers with `table.column` names, while `name` stays the bare last
segment. Montgomery County, Ohio (`oh-montgomery`, since 0.9.23) was the first
record with it, on every one of its fields. Its layer is a server-side join, so
`outFields=OWNER_NAME1` gets error 400 "Failed to execute query.", while
`outFields=SDE.WEB_CAMA.OWNER_NAME1` gets rows keyed by that qualified name. Los
Alamos County, New Mexico (`nm-los-alamos`, since 0.9.37) is the second. A query
with `field.name` fails on both, so call `queryFieldName(field)` for every
layer. It returns the name to use in `outFields`, `where` and `orderByFields`,
and the rows in the answer use it as their key:

```ts
import { findCountyByFips, queryFieldName } from "@urbankitstudio/atlas";

const endpoint = findCountyByFips("39113")!.endpoints[0];
const outFields = endpoint.searchFields.map(queryFieldName).join(",");
// SDE.mc_parcel_polygon.TAXPINNO,SDE.WEB_CAMA.OWNER_NAME1,...
```

On every other record `queryFieldName(field)` is `field.name`. Keep reading
`name` and `label` to decide what a column is (parcel id, owner, address).

A `SearchField` may also carry `role` (type `SearchFieldRole`, since 0.9.7). We
set it by hand, and it adds to the roles that the name and label suggest. Dooly
County, Georgia (`ga-dooly`) declares both roles below. Since 0.9.37 Ben Hill
and Echols GA (`ga-ben-hill`, `ga-echols`) and Anne Arundel MD
(`md-anne-arundel`) declare the second one, and so do Harris TX (`tx-harris`)
and Johnson IA (`ia-johnson`) since 0.9.39:

- `"mailing-fallback"` (Dooly's `address1`, and since 0.9.39 a column in Dougherty
  and Effingham GA, Douglas NE, and Bexar, Collin, Dallas and Denton TX): a second owner-mailing line. Read
  it only when the primary mailing column (Dooly's `address2`) is blank or a
  placeholder such as "N/A", never when the primary is masked (an asterisk,
  two or more "#" or a mask glyph, and no letter or digit outside a ZIP) or
  was withheld, and only when the value is a mailing line: a whole house
  number then a word, a P O Box or Drawer with its number, or a rural route
  box, with no owner-entity, share, c/o or attention word on it (LLC, CORP,
  COMPANY, TRUST, TRUSTEE, ESTATE, HEIRS, ET AL, ET UX, INT, OWNERS, PERCENT,
  PCT, "1 OF 2", C/O, C\O, C/0, CARE OF, ATTN, ATTENTION and the like) and no
  word that says a value is withheld (CONFIDENTIAL, REDACTED and the like).
  Read the words after NFKC, split on anything that is not a letter or digit,
  with a run of single letters as one word ("L.L.C." is LLC). A spelled-out
  entity word directly before a street suffix is part of a street name
  ("123 ESTATE DR", "40 TRUST RD") only when nothing follows the suffix, or
  only a unit word and its value ("123 ESTATE DR APT 5"); after anything else
  it is the owner's ("100 TEST FAMILY TRUST ST LOUIS MO", "5 TEST TRUST CT
  06001"). Bare CO is a county road ("123 CO RD 45"). A c/o line or a second
  owner name on that line is not the address. A redaction marker on the
  fallback line ("CONFIDENTIAL") withholds the whole row, whatever the primary
  holds.
- `"situs-directional"` (Dooly's `stdirect`): the directional of a site address
  split into house-number and street-name columns. Compose it between the two
  when it is a direction (N, S, E, W, NE, NW, SE, SW, or spelled out), but
  never into a house number and street that are a redaction marker
  ("0 CONFIDENTIAL" stays as it is). A redaction marker in the directional
  column itself withholds the whole row. Tag only a column whose name or label
  names a direction ("dir", "direction" or "directional" as a word of its own,
  a pre, post, st or suf prefix allowed; not DIRECTOR), never one that reads as
  the owner, the parcel id, a mailing column, the house number, the street
  name, or a unit or suffix.
- `"mailing-name"`, `"mailing-line"` and `"mailing-zip"` (Pima County, Arizona,
  since 0.9.47): a mailing address written over several columns. Pima's `MAIL1`
  nearly always holds a name, so don't show it as an address. `MAIL2` to `MAIL5`
  follow in that order. They can start with more names or a line for the
  attention of someone, and then come the street or PO box, sometimes a unit, and
  the city and state. To put the address together:
  - The owner column (`ADDRESSEE`) is all the name lines joined with a space, so
    leave out the lines it repeats, from the top. If it isn't the first lines
    joined together, the row has no mailing address you can trust.
  - If the next line is a unit, the line above it is the street, because
    `ADDRESSEE` holds the street too on such a row. `1234 S 6TH UNIT 5` is a
    street with its unit behind it, and not a unit.
  - Use the last street or PO box above the city line, the unit between them, the
    city line and the `ZIP`. A line that names a trust or a company (`1998 SAMPLE
    FAMILY TR`, `7 SAMPLE PARTNERS`) is not a street. A row without a street above
    the city line, or with any other line below it, has no mailing address.
  - A line that ends in `MD`, `PA`, `DE` or `CO` can be a name, such as `BEN
    SAMPLE MD`. If the `ZIP` belongs to a different state than the one in the
    line, don't read the line as the city and state.
  - If you can't tell whether a line is a unit, as with `210 E BLDG 5` or `J
    ROOM`, treat the row as having no mailing address.
  - On a row where the street is in `ADDRESSEE` too, you can take it off the
    owner's name. Our paid lookups do that only when they return the address
    beside it. Otherwise the owner stays as the county wrote it.
  - Withhold the whole row if `ADDRESSEE` or any of these columns has a notice such as
    `CONFIDENTIAL` or `REDACTED` instead of a name or an address. A notice can also
    run over two lines, with `NOT` in one and `DISCLOSED` in the next.
  - Withhold it too if `ADDRESSEE` or one of the name lines says only `PRIVATE`,
    `SEALED` or `UNLISTED`. The name lines are `MAIL1` and any other line that
    `ADDRESSEE` repeats. If `ADDRESSEE` isn't the first lines joined together,
    you can't tell which lines are names, so check all of them.

Every other column reads as it would without the tag.

Billing on the hosted paid paths moves only on those records: a row whose mailing
address comes from the fallback bills like any delivered row; a row withheld
on a marker in the fallback or the directional bills 0; a geocoded address
carrying the directional can match exactly. Some unbilled rows change only
their reason (a refunded "source-updating" row that a marker in the fallback
or the directional withholds, or whose fallback fills beside a marker site, or
that the directional resolves to a withheld parcel, now reads as a withheld
parcel-only row; a decline the directional now resolves to a withheld or
owner-blank parcel reads as that parcel-only row; an owner-blank row withheld
on a marker in the fallback or the directional reads as withheld, not
owner-blank), and on `radius_owners` a row with a blank parcel id and no object
id is told apart from another by its composed site and fallback mailing, so two
such rows can now count as two.

From 0.9.47, a row in Pima costs one lookup when we return an owner, a mailing
address or both. Before that, a lookup there never returned an owner, and you
were charged when it returned the text of `MAIL1`. A row with a blank `MAIL1`
used to be free, and now it can cost one lookup.

A row is free when the county hides the owner. It's also free when `ADDRESSEE`
is blank, because we don't return the address then either. If `ADDRESSEE` only
says that the owner is unknown, the row costs one lookup when we return the
address, and nothing when we can't.

`radius_owners` found no rows in Pima before. It now charges one lookup for each
row where we return an owner, a mailing address or both.

## `addedAt` is the one date that never moves

A county may carry `addedAt` (YYYY-MM-DD): the date it entered the atlas. It is
optional, because counties added before 2026-10-05 carry none, and it is the
only date here that is not re-stamped: `lastVerified` moves on every
re-verification, so a county verified yesterday can look brand new. When you
need to know whether a county is new to the atlas rather than recently checked,
read `addedAt` and fall back to the oldest `lastVerified` only when it is absent.

## `partialCoverage`: a county the record covers only in part

Since 0.9.11 a served county whose record answers for only part of the county
carries `partialCoverage`, and every other county does not:

```ts
interface PartialCoverage {
  covers: string[];     // cities and towns where the record returns parcels with owners
  notCovered: string[]; // every other city or town: the parcel layer returns no owners there
  checked: string;      // YYYY-MM-DD the two lists were read
}
```

Thirteen records carry it:

- `ri-providence`, `ri-kent` and `ri-washington` each read the layer of a single
  city or town.
- `me-cumberland`, `me-york` and `me-kennebec` read Maine's statewide service,
  which holds owners for only some of each county's towns.
- `nh-hillsborough` covers the 13 towns of its regional planning commission.
- `mi-midland` covers the whole county except the City of Midland.
- `md-anne-arundel` covers the whole county except Annapolis.
- `sd-minnehaha` covers the whole county except Sioux Falls.
- `va-prince-edward` covers the whole county except Farmville and Pamplin City,
  where it has only a few parcels.
- `va-westmoreland` covers the whole county except Colonial Beach.
- `tx-dallas` covers the City of Dallas and about one mile around it.

Most place names in `covers` and `notCovered` are the names the Census Bureau
uses for the towns and cities of a county, without "town" or "city" at the end.
You'll also find every one of them in the record's `notes`. A `notCovered` place
is one where the record's parcel layer does not return owners. If you look up an
address there, you may find no parcel, or a parcel with no owner. Some records
have another endpoint where you can search those owners by name. If so, `notes`
says which one.
Match an address to a place by its city or town, not its ZIP code. The shape is
stable. Fields may be added, never renamed or removed, within 0.x.

```ts
import { findCountyByFips } from "@urbankitstudio/atlas";

const c = findCountyByFips("44007");
if (c?.partialCoverage) {
  console.log(`Covers ${c.partialCoverage.covers.join(", ")} only`);
}
```

Since 0.9.12 the hosted radius owner list (`POST /api/atlas/radius` and the MCP
`radius_owners` tool) carries the same lists on a covered answer for such a
county, as `partial_coverage: { covers, not_covered, checked }`, with a sentence
in `note`. A ring that reaches into a `notCovered` place is missing those owners.

## Searching one county of a shared layer

Some states keep the parcels of all their counties in one layer. Each county's endpoint then has a `scopeWhere`, the filter
for that county, and every query needs it. In three of these layers the county column has no index, so a query with that
filter reads the whole state and can take several seconds.

The endpoints of those three layers also have a `rowRange`. It holds the county's row numbers, as one or more blocks with a
first and a last number, and the date when the state last loaded the layer. `countyWhere()` builds a faster filter from
`scopeWhere` and `rowRange`:

```ts
import { countyWhere, findCountyByFips } from "@urbankitstudio/atlas";

const endpoint = findCountyByFips("55141")!.endpoints[0]; // Wood County, Wisconsin
const layer = await (await fetch(`${endpoint.url}?f=json`)).json();
const where = countyWhere(endpoint, layer.editingInfo?.dataLastEditDate);
// (CONAME='WOOD') AND ((OBJECTID >= ... AND OBJECTID <= ...))
```

The row numbers are right only until the state loads the layer again. That's why the example asks the layer for its date
first. If that date isn't the one in `rowRange`, or if you leave it out, `countyWhere()` returns `scopeWhere` alone. The
search is slower then, but it still returns the right rows.

You can call it for every endpoint. Without a `rowRange` it returns `scopeWhere`, and for a county with its own layer it
returns `null`, because there is nothing to filter.

Since 0.9.48, 98 endpoints have a `rowRange`: 66 in Wisconsin, 28 in New York and 4 in New Jersey.

## `dataAsOf`: how old a county's data is

Some counties update their public parcel layer every night, and some haven't touched it in years. We list the old ones
too, because an old record can still help you, but the people who use it have to know. So every endpoint has a
`dataAsOf` with the date we found, if there was one, and `dataAge()` turns that into something you can show:

```ts
import { dataAge, findCountyByFips } from "@urbankitstudio/atlas";

const age = dataAge(findCountyByFips("36093")?.endpoints[0]);

age?.date;     // "2023-09-28"
age?.basis;    // "layer-edited"
age?.outdated; // true
age?.note;
// "When we looked on December 26, 2026, this data had last been edited on September 28, 2023. That's more than
//  18 months ago, so treat this data as outdated. Check with the county before you rely on an owner or an address."
```

Please show `note` beside owners and addresses. `outdated` is true when the data is more than 18 months old, and null
when the layer gives no date or we couldn't read one. If the data was less than six months old when we looked, we
assume that the county still updates it, so `outdated` stays false until we check the layer again.

`basis` says what the date stands for:

- `newest-sale`: the newest sale in the data. Later dates that only a few rows have don't count, because they are
  usually typing errors.
- `newest-change`: the newest date on which a row was changed
- `layer-edited`: the day the server says the data was last edited
- `state-copy`: the day a state made its copy of the county's data
- `tax-year`: the tax year that the rows are for
- `release`: the date of the version that the publisher names
- `no-date`: the layer gives no date
- `not-checked`: we have no date, because the layer didn't answer or its server doesn't allow scripts

We read these dates on the day in `checked`, so update the package from time to time. The hosted API and MCP server
return the same object as `data_age` with each layer, each looked-up address and each owner list. An owner list can also
include parcels from a neighboring county, and if that county's data is outdated, `neighbor_data_ages` says how old it is.
A neighbor isn't in that field when we don't know how old its data is.

## Coverage today

The atlas bundles **1362 counties across all 50 US states and DC** (1363 verified endpoints), covering the largest counties in each state, every county in Mississippi and all 100 of North Carolina's. Call `listStates()` to enumerate the full set.

Every state has at least one county on record, and 1263 of the 1362 carry a verified endpoint. The other 99 have `hasPublicRest: false` and an empty `endpoints` array, with a `coverage` block that gives the reason code and one sentence to show as is, `notes` with the detail, and a `contact` for the county office (its `department`, `url` and, where the county publishes them, `email` and `phone`). The reasons vary. A county sells its owner data, runs no public query service, puts one behind a login or under terms that bar us from serving it, publishes a layer without owner names or with them blank, or runs a service that is down, stale or technically unusable. They ship rather than being omitted, so `findCounty()` still resolves them, and `coverageAnswer()` turns any of them into the answer the hosted MCP server and the REST API give. **Check `hasPublicRest`** rather than assuming every county has an endpoint; `totals.countiesWithEndpoint` gives the queryable count directly.

The city registries cover 30 cities with code-violation or building-permit datasets, 19 with zoning-case datasets. Call `listCities()` for the current set.

Counties and cities are added as their public endpoints are verified. Package versions bump when data refreshes — pin to a minor range (`^0.x`) to receive new counties and cities without breaking changes.

The live, browseable atlas lives at [urbankitstudio.com/parcel-atlas](https://urbankitstudio.com/parcel-atlas).

## Socket flags `urlStrings` — that's the atlas, not a leak

[Socket](https://socket.dev/npm/package/@urbankitstudio/atlas)'s supply-chain scanner flags this package for `urlStrings`: code and data containing many literal URLs. That flag is doing its job correctly, and the answer is not to hide the URLs — **they are the product.** Every one is a public, government-run ArcGIS REST endpoint for county parcel data, plus the two `urbankitstudio.com` URLs this SDK references for live status (`LIVE_STATUS_URL`, above) and parcel-lookup deep links. The package does not call any of them itself; it hands them to you as data (`sideEffects: false`, zero runtime dependencies).

Socket also flags `unpopularPackage` — a download-count signal, not a code issue, that install growth resolves on its own.

## Attribution

The parcel layers the atlas points to belong to their publishers. These publishers require or request credit when their data is reused, and each record listed here has the same `Credit:` line in its `notes`. Where the publisher names the exact statement to show, the record also carries it verbatim and in full in `credit` (since 0.6.42: the Colorado counties, San Francisco, Greene MO, whose statement is the City of Springfield's required disclaimer, and Berks PA, whose statement the County's data agreement requires on every derived product), so a page prints it beside the county's results and on the county's page as is. A required statement is never shortened; the validator allows `credit` up to 900 characters for that reason (600 until 0.7.2, when Nevada CA's attribution plus the county's disclaimer, 782 characters, needed more).

| Records | Publisher's terms | Credit |
|---|---|---|
| `co-el-paso`, `co-jefferson`, `co-arapahoe`, `co-adams`, `co-douglas`, `co-larimer`, `co-boulder`, `co-weld`, `co-mesa`, `co-park`, `co-morgan`, `co-archuleta`, `co-broomfield`, `co-clear-creek`, `co-dolores`, `co-garfield`, `co-gilpin`, `co-grand`, `co-gunnison`, `co-lake`, `co-la-plata`, `co-logan`, `co-ouray`, `co-pitkin`, `co-rio-blanco`, `co-rio-grande`, `co-routt`, `co-san-juan`, `co-san-miguel`, `co-sedgwick`, `co-teller`, `co-yuma`, `co-custer`, `co-hinsdale`, `co-huerfano`, `co-moffat`, `co-pueblo`, `co-saguache` (21 of them since 0.9.36, and the last 6 since 0.9.43; the State of Colorado's `Colorado_Public_Parcels` service) | The service's copyright text names this statement as sufficient | State of Colorado Public parcels were accessed on 2026-10-17 from https://gis.colorado.gov/public/rest/services/Address_and_Parcel |
| `ca-san-francisco` | [PDDL](http://opendatacommons.org/licenses/pddl/1.0/) on the ArcGIS item and the DataSF source dataset; attribution not required, given as the other CA records do | City and County of San Francisco (DataSF, SFGIS) |
| `mo-greene` | The City of Springfield's [disclaimer](https://www.springfieldmo.gov/disclaimer), "Use of Data": anyone using data from the City's open data systems must include this disclaimer wherever the data is distributed | This site provides data that has been modified for use from its original source, www.springfieldmo.gov, the official website of the City of Springfield, Missouri. The City of Springfield makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one's own risk. |
| `pa-berks` | The County of Berks' data agreement, clause 4: this sentence on every product derived from the County's data | Information is based on geospatial data from the County of Berks. |
| `ca-san-mateo` (0.6.48) | The County's [GIS terms of use](https://www.smcgov.org/planning/gis-terms-use): the data is as-is, and the statement that SMC Data and San Mateo County cannot vouch for analyses derived from it | County of San Mateo GIS. The data is provided as-is, and San Mateo County makes no representations or warranties of any kind with respect to it. SMC Data and San Mateo County cannot vouch for the data or analyses derived from these data. |
| `wa-pierce` (0.6.48) | The County's [GIS Data Terms of Use](https://matterhorn.piercecountywa.gov/Disclaimer/PierceCountyGISDataTermsofUse.pdf): pass its disclaimers to end users, no county logo, not a county product | Pierce County GIS data (Pierce County Assessor-Treasurer). Pierce County does not warrant the Data in any way and makes each of the disclaimers set out in its GIS Data Terms of Use (https://matterhorn.piercecountywa.gov/Disclaimer/PierceCountyGISDataTermsofUse.pdf). This is not a Pierce County product. |
| `ca-nevada` (0.7.0, disclaimer 0.7.2) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the county's Parcel Information item, credited to Nevada County GIS; the county's Digital Data Download Agreement says parcel boundaries do not represent legal boundaries; the county's GIS Division asked us to show its disclaimer (2026-11-02) | Nevada County GIS. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). Parcel boundaries do not represent legal boundaries. Every reasonable effort has been made to assure the accuracy of the maps and data provided; nevertheless, some information may not be accurate. The County of Nevada assumes no responsibility arising from use of this information. THE MAPS AND ASSOCIATED DATA ARE PROVIDED WITHOUT WARRANTY OF ANY KIND, either expressed or implied, including but not limited to, the implied warranties of merchantability and fitness for a particular purpose. Before making decisions using the information provided on this map, contact the Nevada County Public Counter staff to confirm the validity of the data provided. |
| `sc-york` (0.7.0, 30-2-50 notice 0.8.0) | The Parcels item's licence is the county's no-warranty, not-a-legal-survey disclaimer; the county's [GIS Data Download](https://www.yorkcountysc.gov/239/GIS-Data-Download) page offers the data at no cost; the S.C. Code 30-2-50 notice follows it | York County, SC GIS (Open Data). York County Government South Carolina and its mapping contractors do not warrant the accuracy of the displayed information and specifically disclaim any warranty for merchantability or fitness for a particular purpose. This map is not a legal survey. S.C. Code 30-2-50 makes it a misdemeanor to knowingly obtain or use personal information obtained from a state agency, a local government, or other political subdivision for commercial solicitation directed to any person in South Carolina. |
| `md-baltimore-city` (2026-11-10) | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), named by the city's data.gov record for Real Property Information | Baltimore City, Open Baltimore: Real Property Information, licensed under Creative Commons Attribution 3.0 (https://creativecommons.org/licenses/by/3.0). |
| `ca-tuolumne` (2026-11-10) | [ODbL 1.0](http://opendatacommons.org/licenses/odbl/1.0/) on the county's Parcels_WithSiteAddress item, credited to Tuolumne County GIS | Tuolumne County GIS. Contains information from Parcels_WithSiteAddress (TUOLUMNE.CDD.Parcels_Secured_Asmts_Formatted), which is made available under the Open Database License (ODbL) 1.0, http://opendatacommons.org/licenses/odbl/1.0/. |
| `ok-creek` (0.8.0) | INCOG's Parcels_CreekCo [item](https://map11.incog.org/arcgis11wa/rest/services/Parcels_CreekCo/MapServer/0/iteminfo) credits the Creek County Assessor and carries INCOG's use-of-this-information disclaimer | Creek County Assessor; published by INCOG. USE OF THIS INFORMATION: This dataset has been created for illustrative purposes only. Although every effort has been made to produce the most current, correct and clearly expressed data possible, all geographic information has limitations due to scale, resolution, date and interpretation of the original source materials. This dataset is based on data collected from various sources that can change over time and without notice. Therefore, the dataset provided is not intended to replace any official source. You should not act or refrain from acting based upon this feature class without independently verifying the information and, if necessary, obtaining professional advice. The burden of determining the accuracy, completeness, timeliness of information rest solely on the user. Copyright © 2016 INCOG |
| `mo-jasper` (0.8.0) | The City of Joplin's JascoParcels52626 [item](https://www.arcgis.com/home/item.html?id=5d47528e4f1c42dc806a55e28b7e1c19) licence text: informational and general mapping use, no warranty, verify with Jasper County | Jasper County, Missouri parcel data, published by the City of Joplin GIS. This dataset is provided for informational and general mapping purposes only. It is not intended for use as a legal survey, title record, deed description, or authoritative determination of property boundaries or ownership. The City of Joplin makes no warranty regarding the accuracy, completeness, currency, or fitness of the data for a particular purpose. Users assume responsibility for independently verifying information with Jasper County or another appropriate authoritative source. The City of Joplin and Jasper County are not responsible for decisions, damages, or losses resulting from use of this dataset. |
| `mi-muskegon` (0.8.0) | The county's [GIS Data Download / Use Agreement](https://gis.muskegoncountygis.com/open_data/documents/MCGIS_Data_Download_Use_Agreement_v2026.pdf) (v2026), clause 8: this notice on every derivative work. Clause 5 also requires its disclaimer in the use agreement of any application of the Data, and the license is revocable (clause 9: the county may charge in future); see the record's `notes` | Reproduced with permission granted Muskegon County, Michigan. Some information has been provided subject to a non-exclusive, limited, and revocable license granted by Muskegon County, Michigan. |
| `de-sussex` (0.9.1) | The Parcels_PIN service's copyright text names the county; the service states no licence, so `license` is `unknown` | Sussex County Government |
| `il-dupage` (0.9.8) | The [Open Geo-Spatial Data License - DuPage County 1.0](https://videos.dupagecounty.gov/gis/Open%20Geo-Spatial%20Data%20License%201.0%20Final%202015.pdf) on the county's ParcelsRealEstate Open Data item: commercial use allowed, with this attribution statement on every use | Contains information licensed under the Open Geo-Spatial Data License – DuPage County. |
| `in-lake` (0.9.14) | The Lake County Parcels [item](https://www.arcgis.com/home/item.html?id=18b6b08c8c7e403cbd9451360c8f5a61)'s licence: any redistribution must credit the Lake County Surveyor's Office, and the data may not be used for commercial purposes. The county gave UrbanKit written permission on 2026-11-23; that permission is UrbanKit's, so the endpoint's `license` is `restricted` for anyone else. The item says the Auditor's Office maintains the layer | Lake County Surveyor's Office, Lake County, Indiana. The parcel layer is maintained by the Lake County Auditor's Office. |
| `md-allegany`, `md-calvert`, `md-caroline`, `md-carroll`, `md-cecil`, `md-charles`, `md-frederick`, `md-garrett`, `md-harford`, `md-howard`, `md-kent`, `md-queen-annes`, `md-st-marys`, `md-talbot`, `md-wicomico`, `md-worcester` (0.9.43, MD iMAP's statewide Parcel Boundaries layer; `md-st-marys` and `md-howard` used the state's Parcel Points layer before, and Howard keeps it as its second endpoint) | The terms on the layer's [item](https://www.arcgis.com/home/item.html?id=b33e5f03d50844b8819a4046ecfe0d97): the data is provided as is and may be distributed freely, and data derived from it has to acknowledge the State of Maryland | State of Maryland: MD iMAP Maryland Property Data, Parcel Boundaries, from the Maryland Department of Planning and the State Department of Assessments and Taxation. |
| `nc-buncombe` (0.9.16) | The county's map site says users may not sell its data or sell access to it except as NC General Statutes Chapter 132 allows; the county GIS office gave UrbanKit written permission for paid lookups on 2026-11-24, crediting the office | Buncombe County GIS, Buncombe County, North Carolina. |
| `ia-pottawattamie` (0.9.17) | The county's GIS Data Use Disclaimer (no warranty, with an indemnity) states no commercial-use or redistribution term; the credit is the layer's copyright text | Pottawattamie County GIS |
| `mo-clay` (0.9.17) | The county's [GIS disclaimer](https://www.claycountymo.gov/428/Maps-GIS) (as is, not an official record) states no use or redistribution term; the credit names the county's GIS division as the source | Clay County, Missouri GIS |
| `ca-monterey` (0.9.17) | The county's GIS disclaimer, the item's licence (as is, use at the user's own risk), states no commercial-use or redistribution term; credited to County of Monterey GIS with the disclaimer | County of Monterey GIS. This GIS data is provided "AS IS." Since the GIS data is dynamic, it will by its nature be inconsistent with the official COUNTY assessment roll file, surveys, maps and/or other documents produced by the County Office of the Assessor, the County Surveyor, and/or other relevant County Offices. Any use of COUNTY's GIS data is done exclusively at the risk of the party making such use. |
| `ca-san-benito` (0.9.17) | The county's no-warranty statement with an indemnity, the item's licence, states no commercial-use or redistribution term; credited to County of San Benito GIS with that statement | County of San Benito GIS. Although every reasonable effort has been made to assure the accuracy of this data, the County of San Benito makes no warranty, representation or guaranty as to the content, sequence, accuracy, timeliness or completeness of any of the data provided herein. |
| `ca-santa-cruz` (0.9.17) | The item's licence (a liability limit and an indemnity) states no commercial-use or redistribution term; the credit is the layer's copyright text | County of Santa Cruz, Assessor's Office, Information Services Department. |
| `hi-honolulu` (0.9.17) | The city's GIS disclaimer, the item's licence, states no use term, and the City's [website policy](https://www.honolulu.gov/policy/) lets anyone copy or distribute its information; credited to HoLIS with the not-a-survey sentence | Honolulu Land Information System (HoLIS), Department of Planning and Permitting, City and County of Honolulu. Information shown on these maps are derived from public records that are constantly undergoing change and do not replace a site survey, and is not warranted for content or accuracy. |
| `wa-jefferson` (0.9.17) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the county's Public Parcels item, credited to Jefferson County GIS, with the county's accuracy statement | Jefferson County GIS. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). Jefferson County does not attest to the accuracy of the data contained herein and makes no warranty with respect to its correctness or validity. |
| `or-polk` (0.9.17) | The county's [On-Line Data License Agreement](https://www.arcgis.com/home/item.html?id=0ed9d751cfab4078bd0d18d51d05f05f), section 2.1: read-only internet access is allowed provided this Polk County disclaimer is shown | Polk County, Oregon. The information provided by Polk County, Oregon has been developed to support county business. This product is for informational purposes and may not have been prepared for, or be suitable for legal, engineering, or surveying purposes. Polk County is not responsible for possible errors, omissions, misuse, or misinterpretation. |
| `va-augusta` (0.9.18) | The county's viewer [disclaimer](https://augustacountyva.maps.arcgis.com/apps/webappviewer/index.html?id=3e10ba78e6be4ce2936a3be2955b1a45) (a public information resource, not a legal description, not guaranteed) states no use, redistribution or fee term, so `license` is `unknown`; the credit names the county's GIS as the source | Augusta County, Virginia GIS |
| `ak-anchorage` (0.9.19) | The Municipality of Anchorage's [GIS Terms and Conditions of Use](https://experience.arcgis.com/experience/62736e6a03fd4747bd6bfd53c5e27fcc) (September 2024): this legend, prominently displayed, on any use of the Municipality's data | Data provided courtesy of MOA |
| `va-lynchburg` | The City's [GIS Data Sharing and Distribution Policy](https://www.lynchburgva.gov/399/GIS-Data-Sharing-Distribution-Policy) states a copyright and offers the REST endpoint for use in GIS and mapping applications, with no use, redistribution or fee term, so `license` is `unknown`; the credit names the City's GIS Office as the source | City of Lynchburg, Virginia GIS Office |
| `tx-brazoria` | The county service and layer carry no licence text; the county's GIS page and the appraisal district's site state no use, redistribution or fee term (the district calls its information public domain, distributed without warranty), so `license` is `unknown`; the credit names the county and the district | Brazoria County, Texas, with parcel data from the Brazoria Central Appraisal District |
| `in-marion` | The City of Indianapolis/Marion County's written authorization of 2026-12-03 for single-parcel lookups: results and data-sources documentation credit the City-County, with no endorsement and no implication of an official record | City of Indianapolis/Marion County, IN. This is not an endorsement by, and not an official record of, the City of Indianapolis or Marion County. |
| `nh-hillsborough` (0.9.22) | NRPC's open data item: 'These GIS data are public records subject to NH RSA 91-A. NRPC kindly requests that users credit NRPC GIS Program on maps or other derivative works' | NRPC GIS Program |
| `wi-winnebago` (0.9.26) | The Wisconsin statewide parcel item's licence text, 'This data free for public consumption as of: 06/30/2026', so `license` is `public`; the item's credit line names the State Cartographer's Office V12 project and the Wisconsin Land Information Program | Product of the Version 12 Statewide Parcel Map Database Project (V12). Created by: The Wisconsin State Cartographer's Office, Administrated by: The Wisconsin Land Information Program (WLIP) at the Department of Administration (DOA) |
| `wi-adams`, `wi-ashland`, `wi-barron`, `wi-bayfield`, `wi-buffalo`, `wi-burnett`, `wi-calumet`, `wi-chippewa`, `wi-clark`, `wi-columbia`, `wi-crawford`, `wi-dodge`, `wi-door`, `wi-douglas`, `wi-dunn`, `wi-eau-claire`, `wi-florence`, `wi-fond-du-lac`, `wi-forest`, `wi-grant`, `wi-green`, `wi-green-lake`, `wi-iowa`, `wi-iron`, `wi-jackson`, `wi-jefferson`, `wi-juneau`, `wi-kewaunee`, `wi-la-crosse`, `wi-lafayette`, `wi-langlade`, `wi-lincoln`, `wi-manitowoc`, `wi-marathon`, `wi-marinette`, `wi-marquette`, `wi-menominee`, `wi-monroe`, `wi-oconto`, `wi-oneida`, `wi-outagamie`, `wi-ozaukee`, `wi-pepin`, `wi-pierce`, `wi-polk`, `wi-portage`, `wi-price`, `wi-richland`, `wi-rock`, `wi-rusk`, `wi-st-croix`, `wi-sauk`, `wi-sawyer`, `wi-shawano`, `wi-sheboygan`, `wi-taylor`, `wi-trempealeau`, `wi-vernon`, `wi-vilas`, `wi-walworth`, `wi-washburn`, `wi-washington`, `wi-waupaca`, `wi-waushara`, `wi-wood` (0.9.30) | The same Wisconsin statewide parcel item as `wi-winnebago`, read again 2026-12-20: its licence text, 'This data free for public consumption as of: 06/30/2026', so `license` is `public`, and the same credit line; each record is scoped to its county by CONAME | Product of the Version 12 Statewide Parcel Map Database Project (V12). Created by: The Wisconsin State Cartographer's Office, Administrated by: The Wisconsin Land Information Program (WLIP) at the Department of Administration (DOA) |
| `nd-adams`, `nd-barnes`, `nd-benson`, `nd-billings`, `nd-bottineau`, `nd-bowman`, `nd-burke`, `nd-burleigh`, `nd-cavalier`, `nd-dickey`, `nd-divide`, `nd-dunn`, `nd-eddy`, `nd-emmons`, `nd-foster`, `nd-golden-valley`, `nd-grand-forks`, `nd-grant`, `nd-griggs`, `nd-hettinger`, `nd-kidder`, `nd-lamoure`, `nd-logan`, `nd-mchenry`, `nd-mcintosh`, `nd-mckenzie`, `nd-mclean`, `nd-mercer`, `nd-morton`, `nd-mountrail`, `nd-nelson`, `nd-oliver`, `nd-pembina`, `nd-pierce`, `nd-ramsey`, `nd-ransom`, `nd-renville`, `nd-richland`, `nd-rolette`, `nd-sargent`, `nd-sheridan`, `nd-sioux`, `nd-slope`, `nd-stark`, `nd-steele`, `nd-stutsman`, `nd-towner`, `nd-traill`, `nd-walsh`, `nd-ward`, `nd-wells`, `nd-williams` (0.9.30) | The North Dakota GIS Hub's NDGISHUB_Parcels item, read 2026-12-20: released to the public domain under CC0 1.0, 'Although attribution is not required, users are encouraged to credit the source of this data as a professional courtesy', so `license` is `public` and each record credits the source | North Dakota GIS Hub, State Parcel Program (North Dakota Information Technology) |
| `mt-yellowstone`, `mt-missoula`, `mt-cascade`, `mt-flathead`, `mt-gallatin` (0.9.32, the Montana State Library's statewide parcel layer) | The Montana State Library told UrbanKit in writing on 2026-12-21 that the parcel data in its web services is public and may be used commercially, and asked to be credited | Parcel data courtesy of the Montana State Library |
| `az-navajo` (0.9.36) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the county's [Parcels item](https://www.arcgis.com/home/item.html?id=eea9c80f2ca24d67a1280f9a9e48ffea), credited to the Navajo County Assessor and IT GIS, with the county's general-reference statement | Navajo County Assessor, IT GIS. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). For general reference only and not suitable for legal, engineering, or surveying purposes. |
| `ga-clarke` (0.9.37) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the county's [Parcels dataset](https://data-athensclarke.opendata.arcgis.com/datasets/c27812795a3a46cdb95819d05df7d8e9/about) | Athens-Clarke County, Georgia (Unified Government of Athens-Clarke County). Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). |
| `md-anne-arundel` (0.9.37) | The county's [GIS Data Disclaimer](https://gis.aacounty.org/portal/apps/experiencebuilder/experience/?id=1cf5858e54ff4b9e888ee8c9fbaf34a1): the material is in the public domain and may be copied without permission, and the county asks for a citation | Anne Arundel County, Maryland, Office of Planning and Zoning |
| `mi-ottawa` (0.9.37) | The county's license on its [parcels item](https://www.arcgis.com/home/item.html?id=507876aecff547d9ad902f3ae611eeed): any use, commercial applications included. You have to give the credit and the date of retrieval, and add a note if you altered, filtered or combined the data with other sources. You must not imply that the county endorses you. Put your own retrieval date in the credit | Data provided by Ottawa County, Michigan (Geospatial Insights & Solutions). Retrieved 2026-12-24. This is a filtered selection of the county's columns, not a live or official County record. |
| `nv-lincoln` (0.9.37) | The notice on the county's [Tax Parcel Viewer](https://experience.arcgis.com/experience/ccf138160c3841bbab71a6c0020cc15d/): the information is in the public domain and may be copied without permission, and citations are appreciated | Lincoln County, Nevada GIS |
| `va-charlottesville` (0.9.37) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the city's [Parcel Owner Points item](https://www.arcgis.com/home/item.html?id=d11cb8b656164c85bce532cd2f2809ea) | City of Charlottesville, Virginia. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). |
| `va-winchester` (0.9.40) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the city's [Parcels item](https://www.arcgis.com/home/item.html?id=ac5bf0f241864124a4ed112864d94d4b) | City of Winchester, Virginia. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). |
| `in-benton`, `in-blackford`, `in-brown`, `in-carroll`, `in-cass`, `in-clark`, `in-clay`, `in-crawford`, `in-daviess`, `in-decatur`, `in-dekalb`, `in-dubois`, `in-elkhart`, `in-fayette`, `in-floyd`, `in-franklin`, `in-fulton`, `in-gibson`, `in-grant`, `in-greene`, `in-hancock`, `in-harrison`, `in-henry`, `in-howard`, `in-jackson`, `in-jasper`, `in-jay`, `in-jefferson`, `in-jennings`, `in-johnson`, `in-kosciusko`, `in-lagrange`, `in-laporte`, `in-lawrence`, `in-madison`, `in-martin`, `in-miami`, `in-monroe`, `in-montgomery`, `in-morgan`, `in-newton`, `in-ohio`, `in-orange`, `in-owen`, `in-parke`, `in-perry`, `in-pike`, `in-pulaski`, `in-putnam`, `in-rush`, `in-scott`, `in-shelby`, `in-spencer`, `in-starke`, `in-steuben`, `in-sullivan`, `in-switzerland`, `in-tippecanoe`, `in-union`, `in-vanderburgh`, `in-vermillion`, `in-wabash`, `in-warren`, `in-warrick`, `in-washington`, `in-wayne`, `in-wells`, `in-white`, `in-whitley` (0.9.43, the Indiana Geographic Information Office's statewide layer) | The layer's [item](https://www.arcgis.com/home/item.html?id=ce78e8017fcb479c81a06a6255cfcfa6) asks for this citation but doesn't require it. The data is provided as is and is not a survey product | Parcel Boundaries of Indiana 2026: Parcel Boundaries Maintained by County Agencies in Indiana, (Indiana Geographic Information Office, File Geodatabase, Polygon Feature Class), 20261216 |
| `ut-beaver`, `ut-box-elder`, `ut-cache`, `ut-carbon`, `ut-daggett`, `ut-duchesne`, `ut-emery`, `ut-garfield`, `ut-grand`, `ut-iron`, `ut-juab`, `ut-kane`, `ut-millard`, `ut-morgan`, `ut-piute`, `ut-rich`, `ut-san-juan`, `ut-tooele`, `ut-uintah`, `ut-wasatch`, `ut-washington`, `ut-wayne` (0.9.43, the Utah Geospatial Resource Center's statewide layer) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) on the layer's [item](https://www.arcgis.com/home/item.html?id=9df536b0835e4ee78e34d7cf6fe132c2). You also agree to hold the State harmless for your use of the data | Utah Geospatial Resource Center (UGRC), Utah Statewide Parcels. Licensed under Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/). |
| `nm-cibola` (0.9.43) | Public domain, with a citation requested, on the county's [maps page](https://cibolacountynm.com/departments/planning_and_rural_addressing/maps.php) | Cibola County, New Mexico. |
| `nm-luna` (0.9.43) | Public domain, with a citation requested, on the county's [GIS page](https://lunacountynm.maps.arcgis.com/apps/instant/sidebar/index.html?appid=a8b7f09ee46649ed8d2ff88b5b91504d) | Luna County, New Mexico, GIS department. |
| `ca-mono` (0.9.45) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) on the county's [parcels item](https://www.arcgis.com/home/item.html?id=d2af6617c12e4c769ddb1e1c4c3f3fe2), so anything you make from the data has to be shared under the same license. The county also says that nobody may change the data and pass it on as an original Mono County product | Geographic Data by Mono County GIS. Licensed under Creative Commons Attribution-ShareAlike 4.0 International (https://creativecommons.org/licenses/by-sa/4.0/). |
| `ca-shasta` (0.9.45) | The county's [data disclaimer](https://www.shastacounty.gov/1032/Data-Disclaimer-and-Data-License) gives the data as is, for general information, and asks for this credit | County of Shasta GIS. |
| `ca-yuba` (0.9.45) | The county's notice on its [parcels item](https://www.arcgis.com/home/item.html?id=47678c53ae574e218d3a45f0c22c4d0e): the data may be dated or have errors, and anyone who uses it has to pass this notice on | Yuba County. This data may be dated or have errors. Before you act on it, check with the Yuba County Assessor's office or a licensed surveyor. |
| `ks-butler` (0.9.45) | The county's disclaimer on its [parcels item](https://www.arcgis.com/home/item.html?id=038da1ad08734ea08a18e11b07e45c29): the data is given as is, for general information, planning and reference, and the county asks for this credit | Butler County GIS Department and Butler County Appraiser's Office, Butler County, Kansas. |
| `ks-dickinson` (0.9.45) | The county's terms on its [parcels item](https://www.arcgis.com/home/item.html?id=d1605938082a42e8add4df2852a5d744): any lawful use, with the county named as the source and the date you got the data. Put your own date in the credit | Dickinson County, Kansas (GIS). |
| `md-montgomery` | Reuse allowed, attribution requested | Montgomery County Planning Department (M-NCPPC) |
| `md-prince-georges` | Reuse allowed, attribution requested | Prince George's County Planning Department (M-NCPPC) |
| `nc-wake` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Wake County (Wake County GIS, Wake County Revenue) |
| `ca-sonoma` | [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/legalcode) | County of Sonoma |
| `ca-sacramento` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) in the county's catalog (the item itself says public domain) | Sacramento County GIS |
| `dc-district-of-columbia` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | District of Columbia |

## License

MIT — see [LICENSE](./LICENSE). © 2026 UrbanKit Studio LLC.

This package's atlas dataset (the open **discovery layer** — county → REST endpoint
mappings and field metadata) is provided under MIT. Live, always-fresh and enriched
data — geocoding, address→parcel resolution, bulk enrichment, and the data-availability
SLA — are the paid [UrbanKit Studio API](https://urbankitstudio.com/pricing).
