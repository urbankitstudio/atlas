/**
 * Capability tests, run against the DATA THIS PACKAGE ACTUALLY SHIPS.
 *
 * The point of these is not the two-line accessor. It is that the reviewed
 * assertions survive the pipeline: they are authored in the urbankitstudio
 * registry, copied here by the atlas sync step, bundled into the published
 * package, and only then read by a consumer with no network access. Any link in
 * that chain can quietly drop a field, and a consumer would see "no restriction
 * recorded" rather than an error.
 */
import { describe, it, expect } from "vitest";
import { findCounty } from "../src/findCounty.js";
import { reviewedCapability, isReviewedUnservable, offersPagination, queryFieldName } from "../src/capability.js";
import * as pkgEntry from "../src/index.js";
import { atlas } from "../src/data.js";
import type { CountyRecord, EndpointRecord } from "../src/types.js";

describe("reviewed capability survives into the published bundle", () => {
  it("carries San Bernardino's owner-name restriction, attributed and cited", () => {
    const county = findCounty("california", "san-bernardino-county");
    expect(county, "San Bernardino missing from the bundled atlas").toBeTruthy();

    const owner = reviewedCapability(county!, "owner_name");
    expect(owner, "the reviewed record did not survive the sync into this package").toBeTruthy();
    expect(owner!.status).toBe("restricted");
    expect(owner!.basis.type).toBe("county_cited_statute");
    // Attribution is the load-bearing part: the county makes this claim, we report it.
    expect(owner!.basis.attributedTo).toBe("San Bernardino County");
    expect(owner!.basis.citation).toContain("7928.205");
    expect(owner!.lawfulAlternativeUrl).toBeTruthy();
  });

  it("tells a consumer not to promise the field", () => {
    const county = findCounty("california", "san-bernardino-county")!;
    expect(isReviewedUnservable(county, "owner_name")).toBe(true);
    // ...and says nothing about a field nobody reviewed, rather than guessing.
    expect(isReviewedUnservable(county, "apn")).toBe(false);
    expect(reviewedCapability(county, "apn")).toBeNull();
  });

  it("returns null rather than throwing for a county with no reviewed records", () => {
    // Los Angeles publishes no owner column and carries no reviewed record; the
    // fallback for it is derived, not reviewed. (San Diego played this part until
    // 2026-09-03, when its move to the county layer added a reviewed record.)
    const county = findCounty("california", "los-angeles-county");
    expect(county).toBeTruthy();
    expect(reviewedCapability(county!, "owner_name")).toBeNull();
    expect(isReviewedUnservable(county!, "owner_name")).toBe(false);
  });

  it("Fresno: owner name and owner mailing address both survive as restricted, attributed to the county", () => {
    // Fresno's server returns the owner columns; the county says it does not
    // publish ownership online. A consumer of the bundle (the stdio MCP reads
    // this through search-policy.ts) must see both fields refused.
    const county = findCounty("california", "fresno-county");
    expect(county, "Fresno missing from the bundled atlas").toBeTruthy();
    for (const field of ["owner_name", "owner_mailing_address"] as const) {
      const record = reviewedCapability(county!, field);
      expect(record?.status, field).toBe("restricted");
      expect(record?.basis.type, field).toBe("county_cited_statute");
      expect(record?.basis.attributedTo, field).toBe("County of Fresno");
      expect(record?.basis.citation, field).toContain("7928.205");
      expect(record?.lawfulAlternativeUrl, field).toBeTruthy();
      expect(isReviewedUnservable(county!, field), field).toBe(true);
    }
    // The parcel fields it does publish are not refused.
    expect(isReviewedUnservable(county!, "apn")).toBe(false);
    // And no owner or mailing column is documented on its layer.
    const names = county!.endpoints.flatMap((e) => e.searchFields.map((f) => f.name));
    expect(names).toContain("APN");
    expect(names.filter((n) => /^(NAME[12]|ADDRESS[1-4])$/.test(n))).toEqual([]);
  });

  it("Hamilton IN: owner name and mailing address survive as restricted, the county's cited ordinance attributed to it, not pending", () => {
    const county = findCounty("indiana", "hamilton-county");
    expect(county, "Hamilton missing from the bundled atlas").toBeTruthy();
    for (const field of ["owner_name", "owner_mailing_address"] as const) {
      const record = reviewedCapability(county!, field);
      expect(record?.status, field).toBe("restricted");
      expect(record?.basis.type, field).toBe("county_cited_statute");
      expect(record?.basis.attributedTo, field).toBe("Hamilton County, Indiana");
      expect(record?.basis.citation, field).toContain("11-26-07-B");
      expect(record?.basis.note, field).toMatch(/pay service/);
      expect(record?.lawfulAlternativeUrl, field).toBeTruthy();
      expect(isReviewedUnservable(county!, field), field).toBe(true);
    }
  });

  it("San Diego: the reviewed not_published record survives into the bundle", () => {
    const county = findCounty("california", "san-diego-county");
    expect(county).toBeTruthy();
    const record = reviewedCapability(county!, "owner_name");
    expect(record?.status).toBe("not_published");
    expect(record?.basis?.type).toBe("endpoint_schema");
    expect(isReviewedUnservable(county!, "owner_name")).toBe(true);
  });

  it("Boone: the permission_pending records are exactly the expected set and survive into the bundle; York (switched on 2026-11-10), Nevada's mailing address (switched on in 0.7.2) and Hamilton (declined, 0.7.2) are not among them", () => {
    const counties: CountyRecord[] = [...atlas.byStateSlug.values()].flatMap((s) => s.counties);
    const pending: string[] = [];
    for (const county of counties) {
      for (const [field, entry] of Object.entries(county.capabilityOverrides ?? {})) {
        if (entry.basis.type === "permission_pending") pending.push(`${county.id}:${field}`);
      }
    }
    expect(pending.sort()).toEqual(["in-boone:owner_mailing_address", "in-boone:owner_name"]);
    const boone = findCounty("indiana", "boone-county");
    expect(boone, "Boone missing from the bundled atlas").toBeTruthy();
    expect(boone!.id).toBe("in-boone");
    const record = reviewedCapability(boone!, "owner_name");
    expect(record?.status).toBe("restricted");
    expect(record?.basis?.type).toBe("permission_pending");
    expect(isReviewedUnservable(boone!, "owner_name")).toBe(true);
    // York's owner roles are served, and the bundle carries the S.C. Code 30-2-50 notice on both.
    const york = findCounty("south-carolina", "york-county");
    expect(york, "York missing from the bundled atlas").toBeTruthy();
    for (const field of ["owner_name", "owner_mailing_address"] as const) {
      const served = reviewedCapability(york!, field);
      expect(served?.status, field).toBe("available");
      expect(served?.basis?.type, field).toBe("statute");
      expect(served?.basis?.citation, field).toBe("S.C. Code 30-2-50");
      expect(isReviewedUnservable(york!, field), field).toBe(false);
    }
    const nevada = findCounty("california", "nevada-county");
    expect(nevada, "Nevada missing from the bundled atlas").toBeTruthy();
    expect(reviewedCapability(nevada!, "owner_mailing_address"), "the mailing role carries no reviewed record").toBeNull();
    expect(isReviewedUnservable(nevada!, "owner_mailing_address")).toBe(false);
    expect(isReviewedUnservable(nevada!, "owner_name"), "the owner name stays unpublished").toBe(true);
  });
});

describe("every reviewed record in the bundle is well formed", () => {
  it("never asserts a restriction without a citation or an attribution", () => {
    // The same rule the source registry enforces at build time. Asserted again
    // here because this package is what a consumer installs: a record that lost
    // its citation somewhere in the sync would be an unsourced legal claim
    // shipped to third parties.
    const counties: CountyRecord[] = [...atlas.byStateSlug.values()].flatMap((s) => s.counties);
    expect(counties.length, "the bundled atlas did not load").toBeGreaterThan(100);

    let reviewedCount = 0;
    for (const county of counties) {
      for (const [field, entry] of Object.entries(county.capabilityOverrides ?? {})) {
        reviewedCount++;
        expect(entry.basis, `${county.countySlug}/${field} has no basis`).toBeTruthy();
        expect(entry.basis.note.length, `${county.countySlug}/${field} note too short`).toBeGreaterThan(20);
        if (entry.status === "restricted" && entry.basis.type !== "permission_pending") {
          expect(
            Boolean(entry.basis.citation) || Boolean(entry.basis.attributedTo),
            `${county.countySlug}/${field} claims restricted with neither citation nor attribution`,
          ).toBe(true);
        }
        if (entry.basis.type === "permission_pending") {
          // Not a legal claim but ours: we asked the county and withhold the field until it answers.
          // The source registry's rule: always restricted, a sourceUrl, and no attributedTo.
          expect(entry.status, `${county.countySlug}/${field} permission_pending must be restricted`).toBe("restricted");
          expect(entry.basis.sourceUrl, `${county.countySlug}/${field} permission_pending has no sourceUrl`).toBeTruthy();
          expect(entry.basis.attributedTo, `${county.countySlug}/${field} permission_pending names an attribution`).toBeUndefined();
        }
        if (entry.basis.type === "county_cited_statute") {
          expect(
            entry.basis.attributedTo,
            `${county.countySlug}/${field} repeats a county's citation without naming the county`,
          ).toBeTruthy();
        }
      }
    }
    // Guards the guard: if the sync ever ships zero reviewed records, the loop
    // above passes vacuously and this line is what notices.
    expect(reviewedCount, "no reviewed capability records in the bundle at all").toBeGreaterThan(0);
  });
});

describe("offersPagination", () => {
  const flagged = { supportsPagination: false } as const;

  it("is exported from the package entry point", () => {
    expect(pkgEntry.offersPagination).toBe(offersPagination);
  });

  it("is false only on an explicit supportsPagination: false", () => {
    expect(offersPagination(flagged)).toBe(false);
    expect(offersPagination({})).toBe(true);
    expect(offersPagination({ supportsPagination: undefined })).toBe(true);
    // Only the LITERAL false refuses pagination. A `true`, the string "false"
    // or a 0 are not the flag, and a reader written as Boolean(x ?? true)
    // would read 0 as refusing; the validator rejects all three anyway.
    for (const notTheFlag of [true, "false", 0]) {
      expect(offersPagination({ supportsPagination: notTheFlag as never }), String(notTheFlag)).toBe(true);
    }
    // No endpoint, no claim that a query may page it (same as offersAttributeSearch).
    expect(offersPagination(null)).toBe(false);
    expect(offersPagination(undefined)).toBe(false);
  });

  it("every bundled endpoint that refuses pagination says how many rows it returns, and its sample does not page", () => {
    const endpoints: EndpointRecord[] = [...atlas.byStateSlug.values()]
      .flatMap((s) => s.counties)
      .flatMap((c) => c.endpoints);
    expect(endpoints.length, "the bundled atlas did not load").toBeGreaterThan(100);
    // Only the literal false is ever written; `true` would be a second spelling of "absent".
    expect(endpoints.filter((e) => "supportsPagination" in e && e.supportsPagination !== false)).toEqual([]);
    for (const e of endpoints.filter((x) => !offersPagination(x))) {
      expect(Number.isInteger(e.maxRecordCount) && e.maxRecordCount! > 0, e.url).toBe(true);
      expect(e.sampleQuery, e.url).toBeTruthy();
      expect(e.sampleQuery!, e.url).not.toMatch(/[?&](resultRecordCount|resultOffset)=/i);
    }
  });
});

describe("queryFieldName", () => {
  it("is exported from the package entry point", () => {
    expect(pkgEntry.queryFieldName).toBe(queryFieldName);
  });

  it("is the wire name when the field carries one, and the name otherwise", () => {
    expect(queryFieldName({ name: "TAXPINNO" })).toBe("TAXPINNO");
    expect(queryFieldName({ name: "TAXPINNO", wireName: undefined })).toBe("TAXPINNO");
    expect(queryFieldName({ name: "TAXPINNO", wireName: "SDE.mc_parcel_polygon.TAXPINNO" })).toBe("SDE.mc_parcel_polygon.TAXPINNO");
  });

  // The CHANGELOG's claims, held to the data. 0.9.0 declared both shapes with no
  // record using either. 0.9.1 ships the first ownerJoin (Sussex County,
  // Delaware); 0.9.13 adds Maine's three, each keyed on STATE_ID (also the
  // layer's parcel id) and scoped to its covered towns by tableWhere. 0.9.23
  // ships the first wireName record (Montgomery County, Ohio) and 0.9.37 the
  // second (Los Alamos County, New Mexico), both held in the test below; on every other record, the join tables' columns included, `name` is
  // still the literal query column. When another record ships a wireName, or
  // another join, these tests go red and are rewritten with it.
  it("58 bundled records carry an ownerJoin (Sussex DE, Maine's three, North Dakota's 52, Hillsborough NH, Deschutes OR), and every field outside Montgomery OH and Los Alamos NM queries by its name", () => {
    const records = [...atlas.byStateSlug.values()]
      .flatMap((s) => s.counties)
      .flatMap((c) => c.endpoints.map((e: EndpointRecord) => ({ id: c.id, e })));
    const endpoints: EndpointRecord[] = records.map((r) => r.e);
    expect(endpoints.length, "the bundled atlas did not load").toBeGreaterThan(100);
    const joined = records.filter((r) => "ownerJoin" in r.e);
    // North Dakota's joined records (statewide layers, 2026-12-20), sorted.
    const nd = [
      "nd-adams", "nd-barnes", "nd-benson", "nd-billings", "nd-bottineau", "nd-bowman", "nd-burke", "nd-burleigh",
      "nd-cavalier", "nd-dickey", "nd-divide", "nd-dunn", "nd-eddy", "nd-emmons", "nd-foster", "nd-golden-valley",
      "nd-grand-forks", "nd-grant", "nd-griggs", "nd-hettinger", "nd-kidder", "nd-lamoure", "nd-logan", "nd-mchenry",
      "nd-mcintosh", "nd-mckenzie", "nd-mclean", "nd-mercer", "nd-morton", "nd-mountrail", "nd-nelson", "nd-oliver",
      "nd-pembina", "nd-pierce", "nd-ramsey", "nd-ransom", "nd-renville", "nd-richland", "nd-rolette", "nd-sargent",
      "nd-sheridan", "nd-sioux", "nd-slope", "nd-stark", "nd-steele", "nd-stutsman", "nd-towner", "nd-traill",
      "nd-walsh", "nd-ward", "nd-wells", "nd-williams",
    ];
    expect(nd).toHaveLength(52);
    expect(joined.map((r) => r.id).sort()).toEqual(["de-sussex", "me-cumberland", "me-kennebec", "me-york", ...nd, "nh-hillsborough", "or-deschutes"]);
    const sussex = joined.find((r) => r.id === "de-sussex")!.e;
    expect(sussex.url).toBe("https://map.sussexcountyde.gov/trdserver/rest/services/Geographic_Information_Office/Parcels_PIN/MapServer/0");
    const join = sussex.ownerJoin!;
    expect([join.parcelKey, join.key, join.multiple, join.maxRowsPerKey, join.orderField]).toEqual(["Name", "PIN", "rows", 1000, "OBJECTID_1"]);
    expect(join.tableWhere).toBeUndefined();
    // The owner columns are the table's alone: the layer's own list has the parcel id and nothing else.
    expect(sussex.searchFields.map((f) => f.name)).toEqual(["Name"]);
    expect(join.fields.map((f) => f.name)).toEqual(["PIN", "PINWASSEMENTUNIT", "FULLNAME", "Second_Owner_Name", "MAILINGADDRESS", "CITY", "STATE", "ZIPCODE"]);
    for (const { id, e } of joined.filter((r) => r.id.startsWith("me-"))) {
      const j = e.ownerJoin!;
      expect([j.key, j.parcelKey, j.multiple], id).toEqual(["STATE_ID", "STATE_ID", undefined]);
      expect(j.tableWhere, id).toMatch(/^GEOCODE IN \('\d{5}'(,'\d{5}')*\)$/);
      // The key is the one column the layer and the table share.
      const own = new Set(e.searchFields.map((f) => f.name));
      expect(j.fields.filter((f) => own.has(f.name)).map((f) => f.name), id).toEqual(["STATE_ID"]);
    }
    const fields = records.filter((r) => !["oh-montgomery", "nm-los-alamos"].includes(r.id)).flatMap(({ e }) => [...e.searchFields, ...(e.ownerJoin?.fields ?? [])]);
    expect(fields.length).toBeGreaterThan(endpoints.length);
    expect(fields.filter((f) => "wireName" in f || queryFieldName(f) !== f.name)).toEqual([]);
  });

  it("two bundled records carry wire names (Los Alamos NM, Montgomery OH): each field queries by its qualified name, and so does its sampleQuery", () => {
    const wired = [...atlas.byStateSlug.values()]
      .flatMap((s) => s.counties)
      .filter((c) => c.endpoints.some((e: EndpointRecord) => e.searchFields.some((f) => "wireName" in f)));
    expect(wired.map((c) => c.id)).toEqual(["nm-los-alamos", "oh-montgomery"]);
    for (const c of wired) expect(c.endpoints, c.id).toHaveLength(1);
    const [losAlamos, endpoint] = wired.map((c) => c.endpoints[0]);
    expect(endpoint.url).toBe("https://gis.mcohio.org/server/rest/services/VantagePoints/AUDGIS_B1/MapServer/7");
    // The short column stays in `name`, which is what a consumer reads to decide what a column is.
    expect(endpoint.searchFields.map((f) => f.name)).toEqual(["TAXPINNO", "OWNER_NAME1", "OWNER_NAME2", "PARLOC", "MAILING_ADDR1", "MAILING_ADDR2", "MAILING_ADDR3"]);
    expect(endpoint.searchFields.map(queryFieldName)).toEqual([
      "SDE.mc_parcel_polygon.TAXPINNO",
      "SDE.WEB_CAMA.OWNER_NAME1",
      "SDE.WEB_CAMA.OWNER_NAME2",
      "SDE.WEB_CAMA.PARLOC",
      "SDE.WEB_CAMA.MAILING_ADDR1",
      "SDE.WEB_CAMA.MAILING_ADDR2",
      "SDE.WEB_CAMA.MAILING_ADDR3",
    ]);
    expect(losAlamos.searchFields.slice(0, 3).map(queryFieldName)).toEqual([
      "LAC_GIS.LACGIS.Parcels.PIN",
      "LAC_GIS.LACGIS.Parcels.ACCT",
      "LAC_GIS.LACGIS.Eagle_PARCEL_CURRENT_YEAR_SUM.OWNERNAME",
    ]);
    for (const [e, owner] of [[endpoint, "SDE.WEB_CAMA.OWNER_NAME1"], [losAlamos, "LAC_GIS.LACGIS.Eagle_PARCEL_CURRENT_YEAR_SUM.OWNERNAME"]] as const) {
      for (const f of e.searchFields) expect(queryFieldName(f).endsWith(`.${f.name}`), f.name).toBe(true);
      // The layer answers a short name with error 400, so the sample asks for qualified names only.
      const sample = new URL(e.sampleQuery!).searchParams;
      const declared = new Set(e.searchFields.map(queryFieldName));
      const asked = sample.get("outFields")!.split(",");
      expect(asked.length).toBeGreaterThan(0);
      expect(asked.filter((f) => !declared.has(f))).toEqual([]);
      expect(sample.get("where")).toContain(owner);
    }
    expect(endpoint.license).toBe("unknown");
    expect("ownerJoin" in endpoint || "scopeWhere" in endpoint || "confidentialFlag" in endpoint).toBe(false);
  });
});
