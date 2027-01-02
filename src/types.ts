// Types for the County Parcel REST API Atlas.
// Mirrors the source-of-truth shape under public/data/atlas/*.json in the
// urbankitstudio repo.

import type { CountyCoverage } from "./coverage.js";
import type { DataAsOf } from "./data-age.js";
import type { RowRange } from "./row-range.js";

export type ServiceType = "FeatureServer" | "MapServer";
export type LicenseType = "public" | "open-data" | "restricted" | "unknown";

/**
 * The registry's curation stamp for an endpoint, AS OF THE MOMENT THIS PACKAGE
 * WAS PUBLISHED. It is not a live signal and cannot be — this package ships
 * static JSON and makes no network calls.
 *
 * So `"live"` here means "a check passed before publish", not "this endpoint is
 * up right now". A county can go down the day after a release and every
 * installed copy will keep reporting `"live"` until the next one.
 *
 * For the current answer, query the public health endpoint, which reports what
 * the liveness probe last observed (every two hours) and requires no API key:
 *
 *     GET https://urbankitstudio.com/api/atlas/status?fips=17089
 *
 * A `found: false` there means no observation exists — which is not the same as
 * healthy. See LIVE_STATUS_URL below.
 */
export type EndpointStatus = "live" | "stale" | "unreachable" | "unverified";
export type VerifiedBy = "manual" | "arcgis-hub-seed" | "automated";

/**
 * Where to ask whether an endpoint is actually up right now. Keyless.
 * Omit the query string for every tracked county.
 */
export const LIVE_STATUS_URL = "https://urbankitstudio.com/api/atlas/status";

export interface SearchField {
  name: string;
  label: string;
  searchable: boolean;
  /**
   * The column's fully qualified name on a layer that answers with one (a
   * server-side join publishes `table.column`, as in
   * `SDE.mc_parcel_polygon.TAXPINNO`), while `name` stays the bare last
   * segment. Declared since 0.9.0 and first carried by a record in 0.9.23
   * (Montgomery County, Ohio, `oh-montgomery`). On such a record every field
   * carries one, and the layer answers a `name` in `outFields` or
   * `orderByFields` with error 400: send `queryFieldName(field)`, exported by
   * this package, in `outFields`, in a `where` clause and in `orderByFields`,
   * and read each returned row by the same qualified name.
   */
  wireName?: string;
  /**
   * An opt-in role the column plays. Absent on almost every field; since 0.9.7
   * Dooly County, Georgia (`ga-dooly`) is the first record that declares any.
   * A tag adds a role: read every other column as you would without it.
   *
   * - `"mailing-fallback"`: a second owner-mailing line. Read it ONLY when the
   *   endpoint's primary mailing column holds nothing (a blank cell, or a
   *   placeholder such as "N/A"; never when the primary is masked, like
   *   `"*, *, * #####"`, `"#####-####"`, `"(***)"` or `"#, #, #"`: no letter
   *   or digit outside one trailing ZIP, and an asterisk, two or more "#", or a
   *   mask glyph such as a bullet or a block; nor when it was withheld from
   *   you; a lone "#", "-", "?", "." or "~" is no mask), and ONLY
   *   when the value, with invisible characters ignored, is a mailing line: a
   *   whole house number then a word (`"123 MAIN ST"`, `"123 1/2 MAIN ST"`;
   *   not `"1/2 INT ..."`, not numbers only), a P O Box or P O Drawer with its
   *   number (`"P O BOX 77"`, `"PO BOX 77"`, `"POST OFFICE BOX 77"`), or a
   *   rural route box (`"RR 2 BOX 15"`, `"HC 63 BOX 1"`), and carries no
   *   owner-entity, share, c/o or attention word (LLC, INC, INCORPORATED,
   *   CORP, CORPORATION, COMPANY, LTD, LP, LLP, TRUST, TRUSTEE(S), ESTATE,
   *   HEIRS, ET AL, ET UX, INT, INTEREST, OWNER(S), PERCENT, PER CENT, PCT,
   *   "%", "1 OF 2", C/O, C\O, C/0, CARE OF, ATTN, ATTENTION) and no word
   *   that says a value is withheld
   *   (CONFIDENTIAL, CONFIDENTIALITY, REDACTED, WITHHELD, PROTECTED,
   *   SUPPRESSED, RESTRICTED, UNDISCLOSED, UNPUBLISHED, or NOT or NON right
   *   before DISCLOSED, PUBLIC or PUBLISHED). Read the words after Unicode NFKC, split on anything
   *   that is not a letter or digit (a control or zero-width character too),
   *   with a run of single letters as one word ("L.L.C." is LLC). One
   *   exception: a spelled-out entity word (INCORPORATED, CORPORATION,
   *   COMPANY, TRUST, TRUSTEE(S), ESTATE, HEIRS) directly before a street
   *   suffix is part of a street name (`"123 ESTATE DR"`, `"40 TRUST RD"`)
   *   only when nothing follows the suffix, or only one unit word (APT, UNIT,
   *   STE, SUITE, FL, FLOOR, RM, ROOM) and its value, a letter or up to four
   *   digits or the two together (`"123 ESTATE DR APT 5"`); after any other
   *   tail it is the owner's (`"100 TEST FAMILY TRUST ST LOUIS MO"`,
   *   `"5 TEST TRUST CT 06001"`, `"7 TEST ESTATE PT 2"`). Bare CO is no entity
   *   word (`"123 CO RD 45"`). Anything else on that
   *   line (a c/o line, a second owner name) is not the address.
   *   A county REDACTION MARKER on the fallback line ("CONFIDENTIAL",
   *   "REDACTED PER KRS 61.878") withholds the whole row, owner included,
   *   whatever the primary holds, exactly as one in the primary would.
   *   Dooly's primary is `address2`; `address1` is its fallback.
   * - `"situs-directional"`: the street directional of a split site address
   *   (house number + street name columns, no single address column). Compose
   *   the site address as house number, directional, street name, and use the
   *   value only when it is a direction (N, S, E, W, NE, NW, SE, SW, or the
   *   word spelled out); Dooly's `stdirect` holds one "Q" that is not. Never
   *   compose it into a house number and street that together are a
   *   redaction marker ("0 CONFIDENTIAL" stays as it is, and the row is
   *   withheld). A redaction marker in the directional column itself
   *   ("CONFIDENTIAL") withholds the whole row. The tagged column is never
   *   itself the house number, the street name, the owner, the parcel id, a
   *   mailing column or a unit or suffix qualifier, and its name or label
   *   names a direction ("dir", "direction" or "directional" as a word of
   *   its own, a pre, post, st or suf prefix allowed: `PRE_DIR`, "Street
   *   Direction"; not `DIRECTOR` or "Direct Bill Flag"). A geocoded address without
   *   the directional still names the parcel when only one parcel at that
   *   number shares the street name; with it, the directional counts only
   *   beside a shared street-name word that is not itself a direction, and a
   *   parcel it alone singles out does not win over one at the same number
   *   and street whose directional is blank.
   *
   * - `"mailing-name"`, `"mailing-line"` and `"mailing-zip"` (since 0.9.47, Pima
   *   County, Arizona, `az-pima`): the owner's mailing block is written over several
   *   columns. The `"mailing-name"` column nearly always holds a name, so never show it as
   *   an address. The `"mailing-line"` columns follow it in the order they are
   *   listed, and hold, from the top: further names or a care-of or attention line
   *   on some rows, then the street or PO box, then a unit on some rows, then the
   *   city and state. `"mailing-zip"` holds the ZIP. Pima's owner column
   *   (`ADDRESSEE`) is all the name lines joined with a space, so leave out the
   *   lines it repeats from the top: one of them can read as a street
   *   (`"2004 SAMPLE FAMILY TR"`). If the next line is a unit, keep the line above
   *   it, because the owner column holds the street too on such a row. If the owner
   *   column is not the first lines joined together, the row has no mailing address
   *   you can trust. Then take the last street or PO box above the
   *   city line, with the unit beside it. If there is no such line, or another
   *   line follows the city, the row has no mailing address. A county REDACTION
   *   MARKER in the owner column or in any of these columns withholds the whole
   *   row, also when it runs over two lines (NOT, then DISCLOSED). So does an owner
   *   column or a name line that says only PRIVATE, SEALED or UNLISTED. If the owner
   *   column is not the first lines joined together, check every line for those
   *   three words. Never show, store or pass on such a row.
   *
   * At most one field per role on an endpoint, except `"mailing-line"`, and never
   * on `ownerJoin.fields`.
   */
  role?: SearchFieldRole;
}

/** The opt-in column roles a record may declare ({@link SearchField.role}). Since 0.9.7. */
export type SearchFieldRole = "mailing-fallback" | "situs-directional" | "mailing-name" | "mailing-line" | "mailing-zip";

/**
 * Owner rows that live in a separate TABLE of the same service, joined to the
 * endpoint's parcel polygons by a key: the polygons carry `parcelKey`, the
 * table carries `key`, and a parcel's owners are the table rows whose `key`
 * equals its `parcelKey` value. Declared since 0.9.0; Sussex County, Delaware
 * (0.9.1) is the first record that carries one.
 *
 * The table has no geometry, so never query it spatially: an ArcGIS table
 * ignores a geometry parameter, so a spatial query would answer with arbitrary
 * rows. The UKS engine and the hosted API ask the table by key only. A reader
 * may also search it by owner name, as mcp-atlas does. A name search takes a
 * name that is not empty, with each `'` doubled. `%` and `_` are wildcards in
 * a LIKE pattern, so a name made only of them matches every row: refuse them
 * in the name, or escape them with an `ESCAPE` clause. Then check that every
 * returned row holds the searched name. A key query is
 * `<key> IN ('<value>', ...)`, each `'` doubled, and where the join carries a
 * `tableWhere` under one place's code at a time, see `places`. Check that every
 * returned row's `key` is one you asked for, and, where the join carries
 * `layerScope`, attach rows only to the polygons it admits.
 *
 * The table's columns live ONLY in `fields`, never in the endpoint's
 * `searchFields`. So a reader that ignores `ownerJoin` sees a layer with a
 * parcel id and no owner, which is the safe reading: it cannot ask the polygon
 * layer for a column that is not on it.
 */
export interface OwnerJoin {
  /** The table's layer URL: another layer of the endpoint's own service (the
   *  same host and service path; `MapServer` and `FeatureServer` are one
   *  service). No endpoint `url` in the registry names this layer, under
   *  either service type, except an endpoint of the same county whose
   *  `scopeWhere` holds this join's `tableWhere` (Maine, since 0.9.13: the
   *  table is also registered for owner-name search). */
  url: string;
  layerName: string;
  /** The key column on the table. */
  key: string;
  /** The matching column on the endpoint's layer; one of its `searchFields`.
   *  It may have the key's name (Maine: `STATE_ID` on both). */
  parcelKey: string;
  /** Since 0.9.13. The table's scope, always of the form
   *  `<column> IN ('<value>', ...)`. Ask the table under ONE place's code at a
   *  time (see `places`), `(<column> IN ('<tableCode>')) AND <key> IN ('<value>', ...)`,
   *  never under the whole list: one key can belong to rows of two towns. Present where the polygon layer is shared
   *  (the endpoint carries `scopeWhere`), because the table then holds other
   *  counties' rows too; Maine's records list their covered towns' `GEOCODE`s,
   *  so rows of a town the record does not cover are never joined. */
  tableWhere?: string;
  /** Since 0.9.13. The polygon side of the scope: attach a table row only to a
   *  polygon whose `field` (one of the endpoint's `searchFields`) is exactly one
   *  of `values`, and read every other polygon as having no owner, even where its
   *  key matches a row. Present wherever `tableWhere` is: a table scope admits a
   *  row by the row's own code, and a polygon of another town can carry a
   *  covered town's code (Maine: Alfred's parcels carry Arundel's `GEOCODE`).
   *  Where the record has `partialCoverage`, `values` are its `covers`. Maine:
   *  `TOWN`. */
  layerScope?: { field: string; values: string[] };
  /** Since 0.9.15. Each `layerScope` value's table code and, where it needs one, its key form.
   *  Present wherever `tableWhere` is, one entry per `layerScope` value, and every
   *  `tableWhere` value is some place's `tableCode`. To join a polygon: read its
   *  `layerScope.field` value (trimmed), take that place, build the key (its `key`
   *  form, or the polygon's `parcelKey` value trimmed), and ask the table
   *  `(<tableWhere column> IN ('<tableCode>')) AND <key> IN (...)`. Keep a row only
   *  where its own value in the `tableWhere` column is that `tableCode` and its
   *  `key` is the built key. A polygon whose form cannot be built has no owner.
   *  Maine's Alfred: `{ "tableCode": "31020", "key": [{ "tableCode": true },
   *  { "text": "_" }, { "field": "MAP_BK_LOT" }], "mailing": null }` (its polygons carry Arundel's
   *  `GEOCODE`, its rows sit under 31020). The hosted radius serves a built key as
   *  the parcel id, and no parcel id for a polygon whose form cannot be built (never
   *  its own `parcelKey` value, which in Alfred carries Arundel's code). */
  places?: Record<string, OwnerJoinPlace>;
  /** The table's documented columns: `key`, `rowIdField` and the owner columns. */
  fields: SearchField[];
  /** A column that labels the rows of one key (an assessment unit, say). It is
   *  NOT unique: several rows can share one value and differ only in columns
   *  that are not served. De-duplicate the rows of one key by the owner and
   *  mailing content you read, never by this column. */
  rowIdField?: string;
  /** `"rows"`: a key with several rows stands for several ownership records,
   *  up to `maxRowsPerKey` of them. Absent: treat a key with several rows as
   *  having no single owner rather than picking one. */
  multiple?: "rows";
  /** The most distinct ownership rows one key may hold and still be read as its
   *  ownership records: an integer from 1 to `maxRecordCount`, present exactly
   *  when `multiple` is `"rows"`. Count a key's rows after de-duplicating them
   *  by the owner and mailing content you read and dropping any row that says
   *  nothing another row of the key does not. Treat a key with more than that
   *  as having no owner you can state (a single key can hold more rows than one
   *  query returns). */
  maxRowsPerKey?: number;
  /** A unique, stable column to order the table's pages by: send it as
   *  `orderByFields` whenever you send `resultOffset`, or a paged read can
   *  repeat a row or skip one. */
  orderField: string;
  /** The most rows the table returns to one query, as its metadata declares;
   *  `exceededTransferLimit` on the response is the authority. */
  maxRecordCount: number;
  /** ISO date the table and its key were last verified before publish. */
  lastVerified: string;
}

/** One place of a scoped join ({@link OwnerJoin.places}): a `layerScope` value. */
export interface OwnerJoinPlace {
  /** The code this place's table rows carry in the `tableWhere` column. */
  tableCode: string;
  /** How this place's polygons build their key, the parts joined in order. Absent:
   *  the polygon's `parcelKey` value, trimmed. */
  key?: OwnerJoinKeyPart[];
  /** The table column this place's rows give as the owner's mailing
   *  street (one of {@link OwnerJoin.fields}), or `null` where the town's table
   *  carries no owner mailing address (Maine: Alfred, Dayton, Readfield). Always
   *  present: towns that share one table can write the mailing street in different
   *  columns (several Maine towns put the property's own street on OWN_ADDR1 and the
   *  mailing street on OWN_ADDR2). Where this column is empty, or it is `null`, the
   *  row has no mailing street; read no other column in its place. */
  mailing: string | null;
}

/**
 * One part of a place's key form:
 * - `{ tableCode: true }`: the place's `tableCode`;
 * - `{ text }`: that text (1 to 8 of letters, digits and `_ - / . *`);
 * - `{ field, replace? }`: the polygon's value in `field`, trimmed, with each character
 *   that is the first of a `replace` pair `[from, to]` written as its `to`. One way only:
 *   a `to` already in the value stays as it is (Kennebunk's `[["-", "_"]]` writes
 *   `12-34` and `12_34` alike as `12_34`);
 * - `{ field, split, tokens, join? }`: the value cut at `split` into exactly as many
 *   pieces as `tokens`, each piece written as its {@link OwnerJoinKeyToken} says,
 *   joined with `join` (none when absent).
 * A field with no value, or a value that does not fit, means the polygon has no key.
 */
export type OwnerJoinKeyPart =
  | { tableCode: true }
  | { text: string }
  | { field: string; replace?: Array<[string, string]> }
  | { field: string; split: string; tokens: OwnerJoinKeyToken[]; join?: string };

/** One piece of a split field: 1 to `digits` digits, zero-padded on the left to
 *  `digits`; or 1 to `letters` capital letters, space-padded on the right to
 *  `letters`; or, with `suffix`, 1 to `digits` digits then 1 to `suffix` capital
 *  letters, the digits padded and the letters kept, with a piece of digits alone
 *  ending in `noSuffix`. Any other piece does not fit. */
export interface OwnerJoinKeyToken {
  digits?: number;
  letters?: number;
  suffix?: number;
  noSuffix?: string;
}

/**
 * The county's own "this owner's record is confidential" column on a layer, the
 * values that say so, and the raw cells measured as safe. Texas Tax Code §25.025
 * lets peace officers, judges, family-violence victims and others have their
 * home address kept confidential in appraisal records; Harris (HCAD) and Collin
 * publish the owner anyway with a flag column beside it (`confidential_flag`
 * "Y", `GIS_DBO_AD_Entity_confidential_` "T"); Ector's (`conf_flg` "1") is the
 * recorded guess, since no flagged row had been observed when it was measured.
 * A row whose flag is set must not be shown or passed on.
 *
 * The rule: keep a row only if its raw cell equals one of `safeValues` AND the
 * cell, trimmed and upper-cased, contains no listed value. A row that lacks the
 * column is flagged, and so is a NULL cell unless the record says `nullIsSafe`
 * (below). In SQL that is two clauses ANDed to every query against the
 * layer. First, one per value: for a ONE-character value
 * `AND CAST(<field> AS VARCHAR(255)) NOT LIKE '%<value>%'` (HCAD packs one flag
 * per ownership slot into a ten-character string, so "YNNNNNNNNN" is slot 1
 * confidential and an equality test would keep it; Collin's "T" takes this
 * form too), for a longer value `AND CAST(<field> AS VARCHAR(255)) <> '<value>'`.
 * The CAST is required: Ector's `conf_flg` is an integer and an un-cast LIKE
 * answers there with an ArcGIS error (code 400, inside an HTTP 200 response).
 * Never TRIM the column in SQL: `TRIM(<field>)` answers with the same error on
 * all three layers, so the SQL route compares the untrimmed text
 * (`UPPER(CAST(<field> AS VARCHAR(255)))` does run). Then
 * `AND <field> IN (<safeValues>)`: a contains test written in SQL cannot match
 * the rule on every county backend (non-ASCII upper-casing, an embedded NUL
 * that stops LIKE, the 255-character cast, mixed encodings), so a cell that is
 * not exactly a known-safe value drops out whatever the backend does with
 * text. Each record's `sampleQuery` carries both clauses, or `<field> IS NULL`
 * where it has `nullIsSafe` and no `safeValues`. Harris's 470,972
 * blank cells hold spaces and both clauses keep them; Harris also has 5,235
 * NULL cells and Collin 15,003 (2026-10-25). A NULL cell fails both clauses
 * and the row drops out; a missing column makes the query fail. That is
 * fail-closed. Since 0.6.47 the hosted reader (the hosted API, the hosted MCP
 * and the site's free tools) keeps the same rows, plus unpadded or
 * whitespace-wrapped forms of a safe cell, none of which can carry a marker: it
 * ignores trailing spaces (U+0020) on both sides of a string safe value,
 * matches an integer safe value against text that trims (JavaScript `trim`) to
 * its decimal form, withholds a cell that holds a listed value anywhere in it,
 * whatever that value's length, and withholds every row of a layer whose flag
 * has neither `safeValues` nor `nullIsSafe`. Or apply the rule to each row yourself. Request the
 * column whenever you request the owner. The hosted API and MCP withhold a
 * flagged row with `withheld: "county-redacted"`.
 */
export interface ConfidentialFlag {
  field: string;
  values: string[];
  /**
   * The exact raw cells the layer holds for an UNFLAGGED owner, strings with
   * their padding and integers for an integer column (measured 2026-10-26 with
   * returnDistinctValues: Harris `["          ", "N         ", "NNN       ",
   * "NNNNNNNNNN"]`, each ten characters; Collin `["F"]`; Ector `[0]`). In SQL,
   * `<field> IN ('          ', 'N         ', ...)`: strings single-quoted with
   * `'` doubled, integers bare, in the listed order, the column neither cast
   * nor upper-cased. validate-atlas requires it on every record that carries a
   * confidentialFlag (since 0.6.46), except one with `nullIsSafe`; it is optional
   * in the type so data older than that still type-checks.
   */
  safeValues?: Array<string | number>;
  /**
   * True on a layer that leaves the column NULL on every row that isn't flagged
   * (since 0.9.41). A NULL cell is then clear, so the SQL clause is
   * `<field> IS NULL`, with `OR (<the clauses above>)` when the record also lists
   * `safeValues`. A row that lacks the column is still flagged. Never `false`.
   * Carried by the West Virginia counties (`Sensitive`, `"Y"`).
   */
  nullIsSafe?: true;
  /**
   * With `nullIsSafe` only: how many rows of the whole layer were flagged when
   * the record was checked, not how many in this county. If you count far fewer
   * on the whole layer, the publisher may have reloaded it without its flags, and
   * an empty cell no longer means that the owner isn't protected.
   */
  markedRows?: number;
}

export interface EndpointRecord {
  url: string;
  serviceType: ServiceType;
  layerIndex: number;
  layerName: string;
  supportsQuery: boolean;
  corsEnabled: boolean | null;
  searchFields: SearchField[];
  /** ANDed into every ATTRIBUTE search against this endpoint. Only needed when
   *  one endpoint serves several counties - NYC's MAPPLUTO layer carries all
   *  five boroughs, so without this a Brooklyn owner search returns Queens
   *  parcels. Spatial lookups do not need it: the buffer already sits on the
   *  address, which is why the paid enrichment path is unaffected. */
  scopeWhere?: string;
  /**
   * The row numbers this county has in a shared layer that has no index on the column
   * in `scopeWhere`. A search with `scopeWhere` alone reads the whole state there.
   * Build the clause with `countyWhere()`, which adds the row numbers only while the
   * layer is still the load they were read from. Since 0.9.48.
   */
  rowRange?: RowRange;
  /**
   * How old this layer's data is: the date we read from the layer, what the date is
   * (the newest sale, the tax year, the layer's last edit) and the day we read it.
   * Read it through `dataAge()`, which adds whether the data is outdated (more than
   * 18 months old) and the sentence to show beside it. Per endpoint, because a
   * county's second layer can be older than its first. Since 0.9.44.
   */
  dataAsOf?: DataAsOf;
  /**
   * Declares that the SERVICE this layer sits on is not this county's alone: a
   * statewide service one county registers (Vermont's VCGI by Chittenden,
   * Hawaii's ParcelsZoning by Kauai, Denver's statewide
   * composite), whose other layers may be any county's. A consumer that maps
   * an unregistered layer of a service to the county registering it must not
   * for a marked one. Only `true` is written; absent is the other value.
   */
  sharedService?: true;
  /**
   * Declares that this layer CANNOT serve an ATTRIBUTE search - a `where`-clause
   * query on a column, which is what "search by owner name / APN / address text"
   * means everywhere on the site. Absent (the default, and true of every
   * registration except 67: the 66 Florida counties on the shared FDOR layer,
   * see below, and Orleans Parish LA, whose own layer never finishes a table
   * scan) means an attribute search IS offered.
   *
   * Read it through `offersAttributeSearch` / `countyOffersAttributeSearch`,
   * exported by this package, rather than comparing the string yourself.
   *
   * THIS IS THE ONE FLAG. Do not add a second field, and do not express this
   * with `searchable: false` on every column: `searchable` is a FIELD-level
   * record of whether a `where` clause may name that column (the generator sets
   * it from the column's type), it is set inconsistently by hand, and six
   * different owner-capability rules already read it. This says something
   * different and says it once, at the level where it is true - the endpoint.
   *
   * Honoured by `offersAttributeSearch` / `countyOffersAttributeSearch` in
   * capability-core.ts, which every surface that DESCRIBES a search must go
   * through. Field-availability functions deliberately do NOT read it: a layer
   * flagged here still answers owner and address fields SPATIALLY, which is
   * what the billed lookup, bulk enrichment and radius paths use, so flipping
   * owner_name to not_published would be a false claim about data we do serve
   * and do bill for. Search and availability are different questions.
   *
   * THE SHARED-LAYER CASE, and what would retire it. Florida's FDOR statewide
   * cadastral layer carries all 67 counties and 10.8M parcels, and CO_NO - the
   * county code, the only column identifying a county, and therefore every
   * Florida registration's scopeWhere - is NOT INDEXED. Its declared indexes
   * are OBJECTID, Shape, Shape__Area, Shape__Length and PARCEL_ID. A
   * county-scoped attribute search therefore scans the roll from the top:
   * measured across all 67 counties on 2026-09-20, only 4 answered inside 12s
   * and the rest hit the service's ~55s ceiling. The conjunct poisons an
   * indexed predicate too - PARCEL_ID LIKE '00%' alone answers in 0.9s, and
   * `CO_NO=77 AND PARCEL_ID LIKE '00%'` times out - so there is no cheaper
   * column to scope on. Dropping the scope is not an option either: an unscoped
   * attribute search on a shared layer answers with every other county's
   * parcels, which is exactly what shared-endpoint-scope.test.ts forbids.
   * Scoped is unaffordable and unscoped is wrong, so attribute search is not
   * offered at all.
   *
   * IF FDOR EVER INDEXES CO_NO, delete the flag from those 67 endpoint records
   * and every surface re-offers the search on its own. Nothing else changes.
   */
  attributeSearch?: "unsupported";
  /**
   * Declares that this layer REFUSES pagination: any `resultRecordCount` or
   * `resultOffset` in a query (in any letter case) gets HTTP 200 with
   * `{"error":{"code":400,"message":"Pagination is not supported."}}`. Only the
   * literal `false` is allowed; absent (true of every other registration) means
   * the layer pages. Named after Esri's own
   * `advancedQueryCapabilities.supportsPagination`.
   *
   * On a flagged layer send ONE request with neither parameter. It returns at
   * most `maxRecordCount` rows and sets `exceededTransferLimit` when more
   * matched, so narrow the `where` clause or the geometry instead of paging.
   * The layer's `sampleQuery` already has that shape.
   *
   * Read it through `offersPagination`, exported by this package, rather than
   * comparing the value yourself.
   */
  supportsPagination?: false;
  /** The most rows the layer returns to one query, as its metadata declares.
   *  Present on every layer flagged `supportsPagination: false`. A declared
   *  value: the server's real cap can change, and `exceededTransferLimit` on
   *  the response is the authority on whether a result was cut. */
  maxRecordCount?: number;
  /** The layer's own confidential-owner flag column (see {@link ConfidentialFlag}).
   *  Present on tx-harris, tx-collin and tx-ector (Ector's marker is the
   *  recorded guess: no flagged row observed yet), each with its measured
   *  `safeValues`. Absent means the layer publishes no
   *  such column, not that no owner there is protected. */
  confidentialFlag?: ConfidentialFlag;
  /** The table that holds this layer's owner rows (see {@link OwnerJoin}).
   *  Declared since 0.9.0; carried by Sussex County, Delaware since 0.9.1 and
   *  absent on every other record. */
  ownerJoin?: OwnerJoin;
  sampleQuery: string | null;
  license: LicenseType;
  licenseUrl: string | null;
  /** Publish-time claim, NOT live. See {@link EndpointStatus}. */
  status: EndpointStatus;
  /** ISO date this entry was last verified before publish — a human curation
   *  date, not a probe result, and always at least as old as this release. */
  lastVerified: string;
  verifiedBy: VerifiedBy;
}

export interface ContactInfo {
  department: string;
  url: string | null;
  email: string | null;
  /** The office's published phone number, when the record carries one. */
  phone?: string | null;
}

/** A short curated caveat about a county, written by a human. */
export interface CountyAdvisory {
  body: string;
  source?: { label: string; url: string };
}

/**
 * A served county whose record answers for only PART of the county. Since
 * 0.9.11; absent means the record answers for the whole county.
 *
 * Four records carry it in 0.9.11: Providence County, Rhode Island (the City of
 * Providence's own layer, none of the county's other 15 cities and towns) and
 * Cumberland, York and Kennebec counties, Maine (the statewide service holds
 * owners for only some towns).
 *
 * Both lists are place names, the county's cities and towns as the Census
 * Bureau names its county subdivisions, without a "town" or "city" suffix:
 *
 * - `covers`: where the record returns parcels WITH their owners.
 * - `notCovered`: every other city or town of the county, where the record's
 *   parcel layer does not return owners. An address there may find no parcel,
 *   or a parcel with no owner. Owners there may still be searchable by name on
 *   another of the record's endpoints: read `notes`.
 *
 * Every name in both lists is also in `notes`.
 *
 * Match an address to a place by its city or town, not by ZIP code: a ZIP can
 * cross a town line.
 */
export interface PartialCoverage {
  covers: string[];
  notCovered: string[];
  /** YYYY-MM-DD the two lists were read. */
  checked: string;
}

/** The fields a caller can ask a county about. */
export type CapabilityField =
  | "apn"
  | "owner_name"
  | "owner_mailing_address"
  | "situs_address"
  | "geometry"
  | "land_use"
  | "zoning";

export type CapabilityStatus = "available" | "not_published" | "restricted" | "unverified";

/**
 * Where a non-available status comes from. The type matters more than the
 * prose, because it tells you whether you are reading a fact about a service, a
 * claim the COUNTY makes, or a claim we make.
 *
 * `county_cited_statute` is the one to read carefully. It means the county
 * publishes that citation as its own reason, reported here attributed to them
 * rather than adopted as our reading of the law. San Bernardino County returns
 * the literal string "Protected Per CA Gov Code 7928.205" in every owner-name
 * row; that section protects the home address of elected and appointed
 * officials, and San Diego County publishes owner names on its public layer.
 * One statute, different county behaviour, so the attribution is not a
 * formality.
 *
 * `permission_pending` is a claim we make about ourselves: the county publishes
 * this field; we have asked it for permission to use it and withhold the field
 * until it answers. It says nothing about the law or the county's policy. It
 * always comes with status `restricted`, on a field the layer documents, and
 * the `note` says when we asked. Expect it to flip to `available` (no basis)
 * when the county says yes.
 */
export type CapabilityBasisType =
  | "endpoint_schema"
  | "county_cited_statute"
  | "statute"
  | "county_policy"
  | "permission_pending";

export interface CapabilityBasis {
  type: CapabilityBasisType;
  /** One sentence you could show a user without editing. */
  note: string;
  citation?: string;
  sourceUrl?: string;
  /** Who makes the claim, when it is not us. Always set for county_cited_statute. */
  attributedTo?: string;
}

/**
 * REVIEWED capability assertions, per field. Only entries a human entered and
 * checked appear here, which is exactly the knowledge you cannot compute from
 * the bundled data yourself.
 *
 * What is NOT here is the mechanical half. Whether a field is simply absent
 * from an endpoint's documented `searchFields` is derivable, and this package
 * deliberately does not derive it: a second implementation of that
 * classification would drift from the one the API bills against, and you would
 * have no way to tell which was right. Read `endpoints[].searchFields` for the
 * mechanical answer, plus `endpoints[].ownerJoin.fields` on a layer whose owner
 * rows sit in a joined table (see {@link OwnerJoin}), and treat an entry here
 * as outranking it.
 */
export type CapabilityOverrides = Partial<
  Record<
    CapabilityField,
    {
      status: CapabilityStatus;
      basis: CapabilityBasis;
      lawfulAlternativeUrl?: string | null;
    }
  >
>;

export interface CountyRecord {
  id: string;
  state: string;
  stateName: string;
  stateSlug: string;
  county: string;
  countySlug: string;
  countyFips: string | null;
  endpoints: EndpointRecord[];
  contact: ContactInfo | null;
  hasPublicRest: boolean;
  notes: string | null;
  /**
   * The statement the publisher's terms require or request wherever its data is
   * shown, verbatim and never shortened: a credit line (0.6.42: the ten Colorado
   * counties on the State's service, San Francisco CA) or a required disclaimer
   * (Greene MO, the City of Springfield's "Use of Data" clause). Show it beside
   * the county's results and on the county's page as is; the record's `notes`
   * carry the same text after "Credit:". Absent when the terms name none.
   */
  credit?: string;
  /**
   * The date (YYYY-MM-DD) this county entered the atlas. Optional: records
   * added before 2026-10-05 carry no date. Unlike `lastVerified` on each
   * endpoint, which moves on every re-verification, this never moves.
   */
  addedAt?: string | null;
  /** Curated caveat about owner data on this county's public layer. */
  ownerFieldNote?: CountyAdvisory | null;
  /** Curated caveat about how old the county's published data is. */
  dataVintage?: CountyAdvisory | null;
  /** Reviewed, per-field capability assertions. See {@link CapabilityOverrides}. */
  capabilityOverrides?: CapabilityOverrides | null;
  /**
   * Why we cannot index this county, as a reason code and one sentence. Set on
   * every record with `hasPublicRest: false` from 0.6.38; read it through
   * `coverageAnswer()`.
   */
  coverage?: CountyCoverage | null;
  /** The record answers for only part of the county (see {@link PartialCoverage}). Since 0.9.11. */
  partialCoverage?: PartialCoverage;
  relatedZoningCitySlug?: string | null;
  relatedPropertyCitySlug?: string | null;
}

export interface StateFile {
  stateSlug: string;
  stateName: string;
  stateAbbrev: string;
  counties: CountyRecord[];
  lastUpdated: string;
}

export interface StateIndexEntry {
  slug: string;
  name: string;
  abbrev: string;
  countyCount: number;
  endpointCount: number;
  populated: boolean;
}

export interface AtlasIndex {
  version: string;
  lastUpdated: string;
  states: StateIndexEntry[];
  totals: {
    states: number;
    counties: number;
    endpoints: number;
    /** Counties that publish at least one endpoint, i.e. the ones you can
     *  actually query. Distinct from BOTH fields above: counties counts every
     *  indexed county, endpoints counts endpoint RECORDS (a few counties
     *  publish two). Those two coincided at 155/155 while four counties
     *  published none, which is how published copy came to claim 155 verified
     *  endpoints. Prefer this when the sentence is about queryable coverage. */
    countiesWithEndpoint: number;
    /** Counties that publish endpoints the liveness cron can never reach,
     *  because it keys its worklist by countyFips and skips records without
     *  one. SHOULD BE ZERO. Computed over the state files at generation time
     *  and checked by validate-atlas, rather than derived by subtracting a
     *  live health count from this static file - that subtraction let a stale
     *  row cancel a real gap to zero. */
    countiesUnprobeable: number;
  };
}
