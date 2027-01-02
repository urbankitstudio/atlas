# @urbankitstudio/atlas Changelog

## 0.9.48 (2027-01-02)

Please update if you use Wyoming, Malheur County in Oregon or Mobile County in Alabama. With an earlier version, queries
fail in 22 of Wyoming's 23 counties and in Malheur, and in Mobile they fail when they ask for the owner.

You have to change your own code in two cases:

- Your queries name columns in Laramie County (Wyoming), Malheur or Mobile. The columns that changed are listed below.
- You want the faster searches in Wisconsin, New York and New Jersey. They need a call to the new `countyWhere()`.

What changed:

- **Wyoming**: all 23 counties have a new endpoint. The state server behind 22 of them stopped answering on December 25,
  2026, and lookups there have failed since then. The new layer comes from the Wyoming Department of Revenue. It has tax
  year 2026, one year newer than before, and the column names of those 22 counties are the same.
- **Laramie County, Wyoming** (`wy-laramie`) had an endpoint of its own, which left out Cheyenne, Pine Bluffs and Burns.
  The record now uses the state layer, which covers the whole county, so `partialCoverage` is gone. The state layer has its
  own column names:

  | Before | Now |
  | --- | --- |
  | `statepidn` | `parcelnb` |
  | `owner_name1`, `owner_name2` | `ownername1`, `ownername2` |
  | `site_address1` | `locationad` |
  | `owner_address`, `owner_town`, `owner_state`, `owner_zip` | `mailaddres`, `mailcity`, `mailstate`, `mailzipcod` |
  | `site_address2`, `site_town`, `site_state`, `site_zip`, `trsec`, `fema_zone`, `latitude` | no longer available, so take them out of your queries |

  `accountno` stays the same.
- **Malheur County, Oregon** (`or-malheur`): the county replaced its map service on December 31, 2026. The new one has the
  tax lots of December 2026, but no longer the owner's mailing address or the acreage. Take `ADD1`, `ADD2`, `CITYSTATE`,
  `ZIP` and `TOTACRE` out of your queries. The owner's name, the tax lot number, the site address and the zoning have the
  same columns as before.
- **Mobile County, Alabama** (`al-mobile`): the county took the owner names out of its public layer on December 31, 2026, so
  you can't search by owner there any more. Take `Name1` and `Name2` out of your queries, because a query that names them
  fails. Searches by address and by parcel number still work.
- **Faster searches in shared layers**: Wisconsin loaded its statewide layer again on December 23, 2026, and since then a
  search inside one county reads the whole state. On January 2, 2027, an owner search in Wisconsin took us about 4 to 7
  seconds the old way and less than half a second with `countyWhere()`. Queries you already have still return the right
  rows, but they stay slow until you use it. It helps on 98 endpoints in Wisconsin, New York and New Jersey. See "Searching
  one county of a shared layer" in the README.

## 0.9.47 (2026-12-30)

Pima County, Arizona (`az-pima`) now says which of its columns make up the owner's mailing address. If you saved mailing
addresses from Pima, load them again, because `MAIL1` nearly always holds a name and not an address.

Our paid lookups made the same mistake. Until this version, a lookup of one address or a list of addresses in Pima returned
no owner and showed the name from `MAIL1` as the mailing address, and each such row was charged as one lookup. They now
return the owner, and the mailing address as well on rows where we can tell the street from the names. A row that gives only
the owner still costs one lookup. Owner lists by radius had no rows in Pima and cost nothing there. They now work, at the
usual price per row.

- **How to read it**: `MAIL1` has the new role `mailing-name`, `MAIL2` to `MAIL5` have `mailing-line`, and `ZIP` has
  `mailing-zip`. `MAIL3`, `MAIL4`, `MAIL5` and `ZIP` are new in the record.
- **Where the address starts**: on most rows `MAIL2` is the street or PO box and `MAIL3` is the city and state. About one
  row in five has more names or a line for the attention of someone first, and the street comes after them.
- **Names that look like a street**: the owner column, `ADDRESSEE`, is all the name lines joined together. Leave out the
  lines it repeats before you look for the street, because a name such as `2004 SAMPLE FAMILY TR` can look like one.
- **Suites and units**: on a few rows the suite or unit has a line of its own. `ADDRESSEE` then ends with the street, so on
  those rows the line above the unit is the street and not a name. Take the street off the owner's name before you print a
  label. Our paid lookups do that only when they return the address beside it. Otherwise the owner stays as the county
  wrote it.
- **Other names that look like an address**: a line that starts with a number can be the name of a trust or a company, such
  as `1998 SAMPLE FAMILY TR` or `7 SAMPLE PARTNERS`. Don't use a line like that as the street. `BEN SAMPLE MD` can be a name
  too, so don't read it as the city and state when the `ZIP` isn't in Maryland.
- **When the lines don't fit**: if `ADDRESSEE` isn't the first lines joined together, you can't tell a name from a street, so
  treat the row as having no mailing address.
- **Rows to withhold**: withhold the whole row if any of these columns has a notice such as `CONFIDENTIAL` or `REDACTED`
  instead of a name or an address. Do the same if `ADDRESSEE` or one of the name lines says only `PRIVATE`, `SEALED` or
  `UNLISTED`. If you can't tell which lines are names, check all of them.
- **Types**: `SearchFieldRole` has the three new values. No other county uses them.

## 0.9.46 (2026-12-30)

Please update if you use Chicago's building violations. In 0.9.45 and older, the filter on that dataset stops at January 1,
2027, so you won't get any violation dated after that.

The filter now stops at the current time on the city's server. That still leaves out the 94 records that have a date in
the future, in years from 2028 to 6111. If you saved the query, replace its filter with the new one, which is
`getCityProperty("chicago").datasets.violations.where`. The other cities don't have an end date in their filters.

## 0.9.45 (2026-12-29)

Sixty-four more counties have an endpoint. The data of 43 of them is more than 18 months old, so call
`dataAge(endpoint)` and show its `note` beside the owner. The owner data of two counties you already have, Overton TN and
Echols GA, changes too.

**Counties you already have**

- **Overton TN**: we no longer give owner names or mailing addresses here. The data is from 2018, so it can't show which
  owners have asked the assessor since 2023 to be shown as UNLISTED. The parcel number and the property address are still
  in the record. If you saved owners from Overton, please check them with the county before you show them.
- **Echols GA**: our record had the two mailing lines in the wrong order. `ADDRESS2` is now the mailing column and
  `ADDRESS1` has the role `mailing-fallback`. If you saved mailing addresses from Echols, load them again.
- **New Jersey**: Camden, Morris, Ocean, Passaic and Sussex now have `maxRecordCount: 1000`, because the state's layer
  returns at most 1,000 rows for each request.

**Rows and owners you have to hide**

- **Marked rows**: Atkinson, Clay, Irwin and Turner GA mark rows that aren't for release in a column called `NO_RELEASE` or
  `no_release`. Show an owner only when that column is 0, because we found 1 and -1 on marked rows. The record's
  `confidentialFlag` names the column.
- **CONFIDENTIAL as the owner**: Bear Lake, Boise, Jerome, Minidoka and Valley ID write this on 31 rows in all.
- Our website and API hide the owner and both addresses on all of these rows. Please do the same when you read the layers
  yourself.

**Counties without owner names**

- The eight California counties, Early GA, and Canyon and Lincoln ID don't publish them.
- In the ten New Jersey counties we leave out owner names and mailing addresses because of Daniel's Law, which protects the
  home addresses of judges, police officers and others.
- We also leave them out in Cumberland and Hickman TN. Since January 1, 2023, Tennessee homeowners can ask the assessor to
  list the home they live in under UNLISTED instead of their name, and our data for these two counties is from
  December 2022 and May 2023, so it can't show who has asked since.
- The other 41 counties give the owner's name.

**What else to know before you use them**

- **No property address**: Chattahoochee and Lee GA and Oneida ID. Search there by owner or parcel number.
- **Two mailing lines**: in Atkinson, Clay, Irwin and Turner GA the street is in `ADDRESS2` when both lines are filled, and
  `ADDRESS1` then holds a name or a care-of line. `ADDRESS2` is the mailing column, and `ADDRESS1` has the role
  `mailing-fallback`, so read it only when `ADDRESS2` is empty.
- **One layer for many counties**: the state's Idaho layer holds many counties, so each of these records has a `scopeWhere`,
  such as `County = 'Bear Lake'`. Add it to every query you write.
- **House number last**: Grayson KY and Cumberland and Hickman TN write `MAIN ST 123`, so put the street name first in your
  own queries and in our Parcel Lookup tool. On our page Find My Parcel Number you can type `123 Main St`.
- **Only part of the county**: the Prince Edward layer leaves out most parcels in Farmville and Pamplin City. The
  record names both towns in `partialCoverage.notCovered`, so you can tell your users.
- **Paging**: Henry AL and Butler KS have `supportsPagination: false`. Henry's server refuses a query that has
  `resultOffset` or `resultRecordCount` in it. Butler's ignores `resultOffset` and sends the first page again each time, so
  a loop over the pages never ends there.
- **Browsers**: Atkinson and Irwin GA have `corsEnabled: false`, so read those two layers from your own backend.

**The 64 counties, with the date of their data**

- Alabama: Henry (`al-henry`, May 2023)
- California: Alpine (`ca-alpine`, 2022), Calaveras (`ca-calaveras`, 2023), Colusa (`ca-colusa`, 2026), Mono (`ca-mono`,
  no date), Shasta (`ca-shasta`, December 2026), Sutter (`ca-sutter`, December 2026), Trinity (`ca-trinity`, August 2026)
  and Yuba (`ca-yuba`, December 2026)
- Georgia: Atkinson (`ga-atkinson`, March 2026), Chattahoochee (`ga-chattahoochee`, May 2023), Clay (`ga-clay`, September
  2023), Early (`ga-early`, January 2024), Fayette (`ga-fayette`, May 2019), Harris (`ga-harris`, November 2026), Houston
  (`ga-houston`, March 2025), Irwin (`ga-irwin`, September 2026), Lee (`ga-lee`, July 2024), Turner (`ga-turner`, February
  2024) and Twiggs (`ga-twiggs`, August 2024)
- Idaho, from the state's layer: Bear Lake (`id-bear-lake`), Camas (`id-camas`), Gooding (`id-gooding`), Jerome
  (`id-jerome`), Teton (`id-teton`) and Valley (`id-valley`), all April 2025, Washington (`id-washington`, February 2025),
  Minidoka (`id-minidoka`, April 2025), Boise (`id-boise`, December 2024), Oneida (`id-oneida`, November 2024), Lincoln
  (`id-lincoln`, September 2024) and Nez Perce (`id-nez-perce`, August 2024)
- Idaho, from a layer of their own: Bonner (`id-bonner`, December 2026), Canyon (`id-canyon`, no date), Clearwater
  (`id-clearwater`, November 2022) and Madison (`id-madison`, December 2026)
- Indiana: Randolph (`in-randolph`, May 2024)
- Iowa: Jackson (`ia-jackson`, July 2019) and Mills (`ia-mills`, April 2019)
- Kansas: Butler (`ks-butler`) and Dickinson (`ks-dickinson`), both December 2026
- Kentucky: Grayson (`ky-grayson`, tax year 2025) and Hardin (`ky-hardin`, January 2025)
- Minnesota: Freeborn (`mn-freeborn`, April 2021)
- Missouri: Saline (`mo-saline`, August 2023) and Stone (`mo-stone`, 2015)
- New Jersey: Atlantic (`nj-atlantic`), Cape May (`nj-cape-may`), Cumberland (`nj-cumberland`), Hudson (`nj-hudson`), Salem
  (`nj-salem`) and Warren (`nj-warren`), all December 2024, Burlington (`nj-burlington`, November 2024), Gloucester
  (`nj-gloucester`, October 2024), Hunterdon (`nj-hunterdon`, October 2026) and Mercer (`nj-mercer`, November 2026)
- Ohio: Harrison (`oh-harrison`, December 2026)
- South Dakota: Yankton (`sd-yankton`, April 2025)
- Tennessee: Cumberland (`tn-cumberland`, December 2022) and Hickman (`tn-hickman`, May 2023)
- Virginia: Covington (`va-covington`, April 2025), Dinwiddie (`va-dinwiddie`, December 2026), Prince Edward
  (`va-prince-edward`, 2026) and Radford (`va-radford`, August 2026)

`totals` now show 1362 counties (was 1300), 1363 endpoints (was 1299) and 1263 counties with an endpoint (was 1199).
Two of the new ones, Hardin KY and Cumberland TN, were already on record without an endpoint. Today 176 of the 1363
endpoints are outdated, 39 give no date, and 21 couldn't be read when we checked.

**Pauses on our hosted API and website**

These don't change the records in this package. In the new counties the pauses start with this release. In Connecticut,
Arizona, and Sedgwick and Shawnee KS they began on December 29, except that owner lists and bulk lookups were already off in
Sedgwick and Shawnee. Paid lookups of a single parcel still work wherever the list doesn't say otherwise.

- **Idaho and Kansas**: we chose to pause owner lists, bulk lookups and our free download of the whole layer in Butler,
  Dickinson, Sedgwick and Shawnee KS and in the 14 new Idaho counties that publish names. Both states limit what a list of
  people from public records may be used for. In Lincoln ID only the download is off, because it reads the same state layer
  as eleven of the others.
- **Kentucky**: paid lookups are off in Grayson and Hardin while we review KRS 61.874, which lets a county ask for a contract
  and a fee when its records are used commercially.
- **Connecticut**: in the nine planning regions, owner lists, bulk lookups, and the free lookups and downloads on our website
  are off while we ask the state about its new data broker law (Public Act 26-64).
- **Arizona**: paid lookups are off in Coconino and Pinal until each county confirms that they're allowed.

## 0.9.44 (2026-12-29)

You can now see how old each county's data is, and eighteen more counties have an endpoint. Seventeen of them have data
from more than 18 months ago, and the last one gives no date. Until now we kept such counties out. The new dates also
show that 116 endpoints you already have are outdated.

**How old the data is**

- Every endpoint has a new field `dataAsOf`, with the date we read from the layer (`date`), what the date stands for
  (`basis`, such as `newest-sale` or `tax-year`) and the day we looked (`checked`). `date` is null when the layer gives
  none or when we couldn't read it.
- The new function `dataAge(endpoint)` turns that into an answer you can show. `outdated` is true when the data is more
  than 18 months old and null when there is no date, and `note` says the same in plain sentences. If the data was
  less than six months old when we looked, we assume that the county still updates it, so `outdated` stays false until
  we check the layer again. Please show the `note` beside owners and addresses.
- With the new counties, 133 of the 1299 endpoints are outdated today. Of those, 81 read Mississippi's two statewide
  layers, nine read Connecticut's and nine read New Jersey's. Another 37 give no date, and 21 couldn't be read when
  we checked.
- The hosted API and the MCP server at urbankitstudio.com give the same answer in a field called `data_age`. When an
  owner list includes parcels from a neighboring county and that county's data is outdated, you'll find its age in
  `neighbor_data_ages`. A neighbor isn't in that field when we don't know how old its data is.
- New exports are `dataAge`, `DATA_AGE_BASES` and `OUTDATED_AFTER_MONTHS`, with the types `DataAge`, `DataAgeBasis` and
  `DataAsOf`. Nothing was removed or renamed.

**Eighteen counties**

`totals` now show 1300 counties (was 1282), 1299 endpoints (was 1281) and 1199 counties with an endpoint (was 1181).
All eighteen new ones give the owner's name. Here they are, with the date of their data:

- Georgia: Cook (`ga-cook`, 2023) and Tift (`ga-tift`, no date)
- Maryland: Somerset (`md-somerset`, 2018)
- Michigan: Roscommon (`mi-roscommon`, March 2025)
- Nevada: Lander (`nv-lander`, 2023)
- Ohio: Columbiana (`oh-columbiana`, December 2024) and Highland (`oh-highland`, January 2025)
- Tennessee: Bledsoe (`tn-bledsoe`), Marion (`tn-marion`), McMinn (`tn-mcminn`), Meigs (`tn-meigs`) and Rhea
  (`tn-rhea`), all February 2025, Sequatchie (`tn-sequatchie`, November 2024), Smith (`tn-smith`, September 2024), Polk
  (`tn-polk`, March 2024) and Overton (`tn-overton`, 2018)
- Virginia: Charles City (`va-charles-city`, October 2024) and Shenandoah (`va-shenandoah`, 2016)

A few of them need care:

- **House number last**: every Tennessee county here except Overton writes the street name first, as in `MAIN ST 123`.
  McMinn puts a hyphen before the number, as in `MAIN ST-123`. Our paid lookup, our API and two of our free pages (Find
  My Parcel Number and Property Owner Lookup) find the parcel when you type the address the usual way. In the Parcel
  Lookup tool, and in your own queries, put the street name first.
- **No property address**: Lander has a house number on only 221 of its 7,777 rows, so its record lists the property
  address as `not_published`. Search there by owner or parcel number.
- **No mailing address**: Tift, Columbiana, Smith and Charles City don't give the owner's mailing address. Charles City
  gives the town, state and ZIP.
- **Hidden owners**: Tift writes `[Confidential]` as the owner and the address on 57 rows. Don't show that as a name.
  Cook has a column called `no_release`, which we read as a mark for owners the county wants hidden. It was 0 on all
  10,432 rows when we looked. If a row isn't 0, our website and API hide the owner, the mailing address and the
  property address, so please do the same when you read the layer yourself.
- **Several rows for one parcel**: Somerset, Meigs, Rhea, Sequatchie and Charles City repeat some parcel numbers, so
  expect repeats in a list.
- **Terms**: Columbiana and Highland ask you to indemnify the county, which means that you carry the cost if your use of
  the data leads to a claim against it.
- **Browsers**: Cook and Tift have `corsEnabled: false`, because the server they are on refuses requests from web pages.
  Read those two layers from your own backend.

## 0.9.43 (2026-12-27)

You can now look up parcels in 1181 counties, 197 more than before. In 67 of the new counties the data includes owner
names. We also changed 13 counties that were already in the package. In most of them the data was old, wrong or mixed with
other counties. `totals` now show 1282 counties (was 1099), 1281 endpoints (was 1083) and 1181 counties with
an endpoint (was 984). Of those 1181, 890 have an owner search (was 823). No type or function changed.

### If you already use the package

Thirteen counties have a new endpoint or a new filter. If you stored rows from one of them, delete those rows first. Then
take `url`, `sampleQuery`, `scopeWhere` and `searchFields` from the new record and load the county again.

- **Wrong property address in El Paso TX and Erie NY**: the column that we listed as the property address held the
  owner's mailing address.
  - In Erie, `ADDRESS` is the property address, and `STREET` is now listed as the mailing address.
  - In El Paso, the house number is in `SITUS_NUM`, the street name in `SITUS_STRE` and the street type in `SITUS_DIR`,
    so compare all three columns. The name `SITUS_DIR` suggests a direction, but the column does hold the street
    type.
- **Other counties' parcels in Dallas TX and Chittenden VT**: both layers cover more than the county, and our records
  didn't say so. Both now have a `scopeWhere`, so load them with that filter. In Dallas, only 419,249 of the 500,156
  rows belong to the county.
- **Newer data in seven counties**: the dates below are the layer's last edit or its newest sale.

  | County | Now | Before |
  |---|---|---|
  | Wayne MI, with Detroit (`mi-wayne`) | December 2026 | August 2018 |
  | Santa Clara CA (`ca-santa-clara`) | December 2026 | June 2020 |
  | Coos OR (`or-coos`) | December 2026 | May 2024 |
  | Washington TN (`tn-washington`) | December 2026 | January 2025 |
  | Pulaski VA (`va-pulaski`) | December 2026 | April 2025 |
  | Northampton NC (`nc-northampton`) | November 2026 | June 2025 |
  | Franklin KY (`ky-franklin`) | October 2025 | January 2019 |

  Most owner names in Wayne are older than the last edit. They are from about the end of 2025.
- **Parcel shapes in Howard and St. Mary's MD**: both used the state's point layer and now use its layer of parcel
  shapes. Howard keeps the points as its second endpoint, because they have about 11,000 more addresses.
- **Mailing addresses in Wayne and Northampton**: both now have the owner's mailing address, which they didn't have
  before.
- **Washington TN**: use `PARID` as the parcel number. `PARCELID` ends in the tax year, so it changes every year. On the
  new layer the county marks 39 rows as unlisted in `UNLISTOWN`, and the record's `confidentialFlag` still covers them.
  If you write your own query, hide the owner, the mailing address and the property address on those rows.
- **Addresses in Wayne and Santa Clara**: most addresses in Wayne leave out the street type, so look for `123 MAIN` and
  not `123 MAIN ST`. In Santa Clara the whole address is in `AGOL_Situs_Search`, with the city at the end.

### The new counties

153 of them are on a layer that their state puts together from the counties' data. One layer holds many counties, so
always add the record's `scopeWhere` to your query.

| State | Counties | Owner name | Mailing address | Property address |
|---|---|---|---|---|
| Indiana | 69 | no | no | yes |
| Washington | 25 | no | no | yes |
| Utah | 22 | no | no | yes |
| New York | 17 | yes | yes | yes |
| Maryland | 14 | no | yes | yes |
| Colorado | 6 | yes | yes | only in Hinsdale |

The other 44 are on a layer that the county publishes itself, or that a city or a regional office publishes for it. All
44 have owner names:

- **Alabama**: Bullock, Greene and Hale
- **Alaska**: Kenai Peninsula, and Lake and Peninsula
- **Georgia**: Candler
- **Illinois**: Bond, Brown, Douglas, Fayette, Hamilton, Henry, Iroquois, Lawrence, Macoupin, Schuyler, Shelby and
  Woodford
- **Minnesota**: Todd
- **Missouri**: Newton
- **Nevada**: Humboldt
- **New Mexico**: Cibola and Luna
- **New York**: Clinton
- **Ohio**: Clinton, Coshocton, Fairfield, Perry, Seneca and Williams
- **Oklahoma**: Cleveland
- **Oregon**: Clatsop, Gilliam and Wheeler
- **Pennsylvania**: Crawford, Fulton and Northumberland
- **Tennessee**: Cannon
- **Virginia**: Lunenburg and Westmoreland, and the cities of Hopewell, Lexington, Poquoson and Richmond

What to know before you use them:

- **Owners you shouldn't show**: Candler GA, Newton MO and Crawford PA mark some parcels (35, 90 and 183 rows), and we
  read that mark as a request to keep the owner off the internet. These records have a `confidentialFlag` with the
  column and its mark. The package only gives you the flag and doesn't hide anything itself. Our website and API hide the owner, the mailing
  address and the property address on those rows, so please do the same.
- **Text in place of an owner**: some counties write a few words where the name would be, and those records have no
  `confidentialFlag`. Pueblo CO writes `NOT PUBLISHED` on 630 rows, and all of them still have a mailing address.
  Hinsdale and Saguache CO write `CONFIDENTIAL OWNER` on 25 and 32 rows, and Poquoson VA writes `Not Available` on 22.
  Don't show the text as an owner, and hide the mailing address and the property address on those rows too.
- **A town that's missing**: the layer for Westmoreland VA has almost no parcels in the town of Colonial Beach. The
  record says so in `partialCoverage`.
- **No property address in 14 counties**: Greene and Hale AL, Lake and Peninsula AK, Custer, Huerfano, Moffat, Pueblo and
  Saguache CO, Humboldt NV, Coshocton and Seneca OH, Wheeler OR, and Poquoson and Richmond VA. You can search there by
  owner or parcel number, but not by address.
- **Few property addresses in seven more**: less than a third of the rows have one in Luna NM (5%), Hinsdale CO (9%),
  Bullock AL (24%), Juab UT (26%), Garfield WA (28%), Millard UT (29%) and Duchesne UT (30%). The notes give the share
  for the other counties.
- **No mailing address in 11 of the counties with owner names**: Lake and Peninsula AK, Iroquois IL, Todd MN, Humboldt
  NV, Clinton NY, Coshocton, Perry and Seneca OH, Cleveland OK, Fulton PA and Cannon TN.
- **Points in New York**: the state's layer has one point for each parcel. On a large lot the point can be far from the
  street address, so a search close to the address can miss it.
- **House number last**: Cannon TN writes an address as `MAIN ST 123`.
- **Several rows for one parcel**: many of these layers repeat a parcel number, so expect repeats in a list. The notes
  give the count for each county.
- **How old the data is**: the notes of each record give the date we found. Custer CO and Todd MN give no date at all.
  Humboldt NV, Coshocton OH and Richmond VA were edited in November or December 2026, but they have no sale dates, so
  their owner names can be older. Cannon TN was last edited in July 2025.
- **No direct browser calls**: Todd MN refuses requests from web pages on other sites, so call it from a server.
- **Credit**: 113 of the new records have a `credit` line. Show it with the results. The README's Attribution table gives
  each publisher's terms.

### Other changes

- **House number last in Kentucky and Tennessee**: Franklin and Shelby KY write an address as `MAIN ST 123`, and the
  label of the column now says so. Humphreys and Marshall TN do the same. Their notes used to say that our paid address
  lookup can't read this order. It can since December 26, 2026, and the notes now say that.
- **License of five older records**: `tx-el-paso` and `va-salem` are now `restricted`. The City of El Paso says that its
  information may not be sold, or copied for a commercial purpose, without written permission. The City of Salem doesn't
  allow anyone to distribute its data without permission. `ca-santa-clara` is now `open-data`. `mi-wayne` and
  `nc-northampton` are now `unknown`, because their new layers don't name a license.
- **Phone numbers**: 50 older records now have the office's number in `contact.phone`. 49 of the 101 counties without an
  endpoint now have one, so you can tell people whom to call. Stevens MN and Lewis NY are new in the package for that
  reason, and they have no endpoint.

## 0.9.42 (2026-12-26)

Echols County, Georgia marks two parcels whose owners shouldn't be shown, and versions 0.9.37 to 0.9.41 didn't tell
you. If you stored owners from Echols, delete all of the county's rows and load them again with the condition below.
Updating the rows you have isn't enough, because the two marked parcels would stay in your copy. `totals` stay the
same, and no type or function changed.

- **Echols GA (`ga-echols`)**: the column `NO_RELEASE` is 1 on 2 of the 2,206 parcels and 0 on the others (read on
  December 26). The record now has a `confidentialFlag` for this column, and `sampleQuery` leaves the marked parcels
  out. If you write your own query, add `AND NO_RELEASE IN (0)`.
- **Dooly GA (`ga-dooly`)**: the layer has the same column, and it's 0 on all 7,362 parcels. The record and its
  `sampleQuery` now have the same condition, so add it to your own query here too. If the county marks a parcel later,
  your next full load leaves it out.

## 0.9.41 (2026-12-26)

West Virginia's 55 counties move to newer data. They now use the statewide parcel layer of the West Virginia Department
of Transportation, which is current for Tax Year 2025. Until now they used West Virginia University's copy, which is
from Tax Year 2023. `totals` stay the same.

- **Same columns at a new address**: the parcel number, owner, property address and mailing address keep their column
  names. `url`, `layerIndex`, `sampleQuery` and `scopeWhere` are different, because the new layer has the county number
  in `CountyID` and no `COUNTY` column. If you saved any of these, take the new values from the record.
- **Protected records**: the state marks 48 of its 1,389,855 parcels with `Y` in the column `Sensitive`, and the column
  is empty on all the others. If you write your own query for West Virginia, add `AND Sensitive IS NULL` to it, so that
  the marked parcels are left out. The 55 records now have a `confidentialFlag` for this column.
- **Two new optional fields on `ConfidentialFlag`**: `nullIsSafe: true` means that a parcel with an empty cell isn't
  protected. West Virginia's records have it and leave out `safeValues`. On every other flagged layer an empty cell still
  counts as protected. `markedRows: 48` is the number of marked parcels in the whole state on the day we checked. If you
  count far fewer statewide, the state may have reloaded the layer without its marks, so stop showing owners from it until
  you know what happened.
- **Update your MCP server**: use version 0.5.1 or newer of `@urbankitstudio/mcp-atlas` with this data. Older versions
  don't know `nullIsSafe` and won't offer an owner query for West Virginia.
- **How complete the new layer is**: 98.8% of the parcels have an owner name, 94.1% a property address and 95.9% a
  mailing address. In 17 of the 55 counties the share of parcels with a mailing address is more than one percentage
  point lower than in the 2023 copy, and in nine of those it is more than five points lower. The largest drop is in
  Mingo, from 96.5% to 72.6%. In Harrison, the share with a property address fell from 85.2% to 78.1%.
- **Raleigh County**: in `searchFields`, the label of `CountyID` said that Raleigh is `'40'`, which is Putnam County's
  number. It now says `'41'`. The queries already used the right number.

## 0.9.40 (2026-12-26)

Twenty-one more counties have an endpoint, each on a public layer with the owner and the property address that we checked
this month. Six of them (Ketchikan Gateway, Noble, Putnam, Crook, Botetourt and Grayson) had only older layers before,
which were years out of date or held no owner names. `totals` now show 1099 counties (was 1078), 1083 endpoints (was 1062) and 984 counties with an endpoint (was 963).
No type, function or existing record changed.

- **The new counties**:
  - Alaska: Ketchikan Gateway Borough (`ak-ketchikan-gateway`) and Kodiak Island Borough (`ak-kodiak-island`)
  - Arizona: Coconino (`az-coconino`)
  - Colorado: Las Animas (`co-las-animas`)
  - Delaware: Kent (`de-kent`)
  - Georgia: Jackson (`ga-jackson`)
  - Iowa: Woodbury (`ia-woodbury`)
  - Minnesota: Meeker (`mn-meeker`)
  - Nevada: Pershing (`nv-pershing`)
  - Ohio: Ashtabula (`oh-ashtabula`), Auglaize (`oh-auglaize`), Jackson (`oh-jackson`), Knox (`oh-knox`), Lawrence
    (`oh-lawrence`), Noble (`oh-noble`) and Putnam (`oh-putnam`)
  - Oregon: Crook (`or-crook`)
  - Virginia: Botetourt (`va-botetourt`), Grayson (`va-grayson`), Warren (`va-warren`) and the city of Winchester
    (`va-winchester`)
- **House number and street in separate columns**: in Ketchikan Gateway, Kodiak Island, Jackson GA, Woodbury, Meeker,
  Auglaize and Grayson, compare both when you match an address. Three of them use a third column too: Kodiak and Meeker
  for the direction, such as N or SW, and Ketchikan for the street type, such as AVE or ST.
- **Street first, house number last**: Noble writes the street name first and then the house number with leading zeros,
  so 123 is `00123`, or `OH00123` on about a quarter of the rows. Our address searches can't read that yet. The paid
  lookup usually finds nothing there and doesn't charge. On a numbered street such as 5TH AVE it can mistake the 5 for
  the house number, and then it returns the wrong parcel and charges for it. Check the address in the answer, or search
  by owner or parcel number.
- **Town and ZIP code in the address**: Jackson OH writes the whole line in one column, with the town, state and ZIP
  code. Knox and Lawrence do that on some rows.
- **Few street addresses**: in Pershing, about 40% of the rows have an address with a house number. Most of the others
  give a township, range and section.
- **No mailing address**: the layers of Ashtabula, Auglaize, Lawrence and Noble have no column for it.
- **Several rows for one parcel**: Kodiak Island, Las Animas, Meeker, Jackson OH, Lawrence, Putnam and Warren can list a
  parcel number more than once, so expect repeats in a list.
- **How old the data is**: the Crook layer gives no date. Each of the other twenty has a sale, a transfer, a survey, an
  edit or an assessment year from 2026. Kodiak's assessed values are from the 2025 roll.
- **Credit**: Winchester's layer is licensed under CC BY 4.0, so show the record's `credit` with its results.
- **No direct browser calls**: the servers of Auglaize and Putnam refuse requests from web pages on other sites, so call
  them from a server.

## 0.9.39 (2026-12-26)

We checked the columns of our live layers again and corrected 77 records. Five counties have a new layer URL, three
records now say which part of their county they leave out, and many more tell you which column holds the property
address or the owner's mailing address. The numbers of counties and endpoints in `totals` are the same as in 0.9.38, and
no type or function changed.

- **Five new URLs.** Replace the old URL if you have saved it. All five new layers are on public servers and need no
  key. We read the row counts on 2026-12-26.
  - Tarrant TX (`tx-tarrant`, Fort Worth): the old layer has only 110 parcels left. The new one has 758,632, with the
    2026 appraisal. The parcel number is now `ACCOUNT`, because several accounts can share one `TAXPIN`. `ZIPCODE`, the
    property's ZIP, is empty in the new layer, so the record doesn't list it anymore. `OWNER_ZIP` is new and belongs to the
    owner's mailing address. The other names are the same.
  - Lucas OH (`oh-lucas`, Toledo): 1,402 parcels before and 202,333 now. The columns are the same, but their names are
    in capital letters now.
  - Ramsey MN (`mn-ramsey`, St. Paul): 1,208 parcels before and 167,853 now, with the same column names.
  - Dallas TX (`tx-dallas`): the owners in the old layer were from 2019. The new one has the certified roll of 2026.
    Like the old one, it covers only the City of Dallas and about one mile around it. The parcel number is still
    `ACCT`. `ST_TYPE`, `BUSNAME` and `TAXPANAME2` are gone from the record, and `UNITID` (unit) and `TAXPAADD2` (the
    owner's mailing street) are new.
  - Shelby AL (`al-shelby`): tax year 2025 in place of 2022. The parcel number is now `PROPERTY_NUM`. The old column,
    `Parcel_Num`, holds only the last part of the number, so many parcels share the same value. The other names are the
    same.
- **Three layers leave out part of the county.** Besides Dallas TX, these are Minnehaha SD (`sd-minnehaha`), which has
  no parcels in Sioux Falls, and Laramie WY (`wy-laramie`), which has none in Cheyenne, Pine Bluffs or Burns. All three
  now carry `partialCoverage`, so check it before you tell someone that a property isn't there.
- **Property address** (9 records): these records now list the columns that hold it. Sarasota FL, DuPage IL and
  Williamson TX have it in one column. Sacramento CA, Marion IN, Johnson IA, Dallas and Harris TX, and Prince William
  VA split it into a house number and a street name, so compare both. In Harris and Johnson the direction has a column
  of its own with `role: "situs-directional"`. Our paid address lookup needs these columns, so until now it couldn't
  find any address in these nine counties.
- **Owner's mailing address** (55 records): these records now list its column with a label that says so. Before, the
  column was missing or its label didn't say that it was a mailing address. 30 of them are the Colorado counties on the
  state's layer (`ownerAdd`). The others are Shelby AL; Palm Beach and Sarasota FL; DuPage and Lake IL; East Baton
  Rouge LA; Ramsey MN; DeSoto MS; St. Louis County MO; Douglas NE; Monroe NY; Cass ND; Franklin OH; Lane, Marion and
  Multnomah OR; Minnehaha SD; Davidson TN; Collin and Denton TX; Prince William VA; Brown, Milwaukee and Waukesha WI;
  and Laramie WY.
- **A name where the address should be**: in Johnson IA, DeKalb IL, and Cuyahoga and Stark OH, the first mailing column
  in the record held a name, so our tools returned that name as the mailing address. The street now comes first.
- **Mailing address in the second column**: in Dougherty GA, Douglas NE, Malheur OR, and Bexar, Collin, Dallas and
  Denton TX, the street is usually in the second address column, and the first is empty or holds a second name or a
  care-of line. The first column now has `role: "mailing-fallback"`, so read it only when the second one is empty. In
  Effingham GA it is the other way round, and `address2` has the role.
- **Parcel number**: the labels in Denton and Fort Bend TX, Waukesha WI and the five boroughs of New York City now say
  which column is the parcel number.
- **Empty columns**: Shelby AL's property address column is empty on every row, and `capabilityOverrides` now says so.
  In El Paso CO the owner and both addresses are empty on all 277,007 rows of the state's layer, so that record can
  only confirm a parcel number.
- **Notices in place of an owner**: some counties hide an owner's name and write a notice there. If you query the
  layers yourself, hide the addresses on those rows too, as our tools do. The notices we found on 2026-12-26 are
  ASSESSOR INFORMATION WITHHELD (St. Louis County MO), WITHHELD AT REQUEST OF OWNER (Prince William VA), NOT PUBLIC
  RECORD (Mahoning OH), Private Owner (Hamilton TN), NAMES WITHHELD (Alexandria VA), Non-Disclosed Owner Name
  (York ME), private owners (Milwaukee WI), PRIVATE NAME AND PRIVATE NAME (Waukesha WI), SEALED OWNER (Montgomery PA) and
  PROTECTED PER FLORIDA STATUTE 119 (Manatee FL). Stark OH writes its notice twice in one cell, without a space between
  them: "Name withheld by request.Name withheld by request." In Los Alamos NM, Yakutat AK and Racine WI, an owner cell
  that says only PRIVATE means the same.

## 0.9.38 (2026-12-26)

Hamilton County, Ohio (`oh-hamilton`), which includes Cincinnati, has a new layer URL, and its record now includes the
property address. Counts, types and functions are unchanged.

- **New URL**: use `COUNTYWIDE/Cadastral/MapServer/0` in place of `HCE/Cadastral/MapServer/0`. The old service started
  returning errors on 2026-12-25. The new one is on the same server and has the same 99 columns. On 2026-12-26 it had
  420,154 parcels, and 419,671 of them had an owner name.
- **Property address**: it's split into `ADDRNO` (house number), `ADDRST` (street name with the direction in front, such
  as E FIFTH), `ADDRSF` (street type) and `UNIT` (condo unit), so compare all four when you match an address. About 77%
  of the parcels have a house number. Our paid address lookup needs these columns, so until now it couldn't find any
  address in this county.
- **Mailing address**: to write to the owner, use `OWNAD1`, `OWNAD1A` and `OWNAD2`. `MLNM1` and `MLADR1` are for the tax
  bill, which often goes to someone other than the owner.

## 0.9.37 (2026-12-24)

53 more counties in 19 states have an endpoint. Each endpoint reads a parcel layer that the county or another public
body publishes openly, and each layer has an owner column you can search. `totals` now show 1078 counties (was 1025),
1062 endpoints (was 1010) and 963 counties with an endpoint (was 910). Of those 963, 802 have an owner search (was 749).
The other 115 counties still ship without an endpoint. We read the row counts in the notes on 2026-12-24. The only
change to an older record is in Palm Beach FL (see the protected owners below). No type or function changed.

- **The new counties**: Montrose CO; Ben Hill, Clarke and Echols GA; Adams, Clinton, Hancock, Morgan and Randolph IL;
  Posey IN; Acadia, De Soto and St. James Parish LA; Anne Arundel and Dorchester MD; Midland and Ottawa MI; Beltrami MN;
  Adams NE; Lincoln NV; Los Alamos and Otero NM; Saratoga NY; Belmont, Butler, Erie, Fayette, Holmes, Lake, Morgan,
  Muskingum, Pickaway, Tuscarawas and Wayne OH; Wagoner OK; Josephine OR; Coffee, Humphreys, Jefferson, Marshall and
  Washington TN; Smith TX; Sevier UT; Franklin, King and Queen, King George, Mathews, Middlesex, Pulaski and Roanoke VA;
  and the Virginia cities of Charlottesville, Colonial Heights and Harrisonburg.
- **Two layers leave out a city**: Anne Arundel's has no parcels in Annapolis (`md-anne-arundel`), and Midland's has
  none in the City of Midland (`mi-midland`). Both records carry `partialCoverage`, so check it before you tell someone
  that a property isn't there.
- **Owners the county protects**: Posey IN, Belmont OH, Coffee, Jefferson and Washington TN, and Roanoke VA mark some
  rows as private, unlisted, redacted or protected. Those records carry `confidentialFlag` with the column and its
  marker. Palm Beach FL (`fl-palm-beach`), which was already in the package, now carries it too. That record has one
  endpoint now instead of two, because Florida's statewide layer doesn't mark protected owners. Our tools hide the
  owner, the mailing address and the site address on the marked rows, so do the same if you query one of these layers
  yourself.
- **House number and street in separate columns** (7 records): Ben Hill and Echols GA, De Soto LA, Anne Arundel MD, and
  Coffee, Jefferson and Washington TN. Compare both columns when you match an address. In Ben Hill, Echols and Anne
  Arundel the direction, such as N or SW, has a column of its own with `role: "situs-directional"`, so compare that one
  as well. The three Tennessee layers have spaces in front of the house number, so use `LIKE '% 123'` to find number
  123.
- **Extra spaces in the address** (7 records): in Montrose CO, Adams, Hancock, Morgan and Randolph IL, Holmes OH and
  Roanoke VA, most addresses have more than one space after the house number. Search for a whole address with a wildcard
  after the first space, for example `LIKE '123 %MAIN%'`.
- **Street first, house number last**: Humphreys and Marshall TN write an address as "MAIN ST 101". Our paid address
  lookup can't read that yet, so it usually finds no parcel there and doesn't charge. On a numbered street such as 5TH
  AVE it can mistake the 5 for the house number, and then it returns the wrong parcel and charges for it. Always check
  that the address in the answer is the one you asked for. The free address search on our website does find these
  addresses, and you can also search by owner or parcel number.
- **Few house numbers**: in Hancock IL, De Soto LA, Beltrami MN, Lincoln NV, Morgan OH, Wagoner OK, and King and Queen
  VA, fewer than half the rows have one. Many address lookups there will find nothing, and we don't charge for those.
- **No mailing address**: the layers for Clinton IL, Morgan OH, Josephine OR, Marshall TN and Smith TX give the owner's
  name without a mailing address.
- **Data from June 2025 or earlier**: Humphreys TN's newest sale is from January 2025 and Pulaski VA's is from April
  2025. Washington TN's newest row was updated in January 2025. ArcGIS shows the last edit to Ben Hill GA's layer in
  March 2025 and to Colonial Heights VA's in June 2025.
- **No date in the layer**: the layers for Montrose CO, Ottawa MI, Adams NE, Josephine OR and Harrisonburg VA don't say
  how old their rows are. For every other new county, the notes give the date or year we found.
- **Full column names**: the Los Alamos NM server (`nm-los-alamos`) accepts only full column names, such as
  `LAC_GIS.LACGIS.Parcels.PIN` for `PIN`. Each column in the record has its full name in `wireName`, and
  `queryFieldName(field)` returns the name to send, as with `oh-montgomery`.
- **No direct browser calls**: Smith TX refuses requests from web pages on other sites, so call it from a server.
- **Credit lines**: Clarke GA, Ottawa MI and Charlottesville VA require a credit, Anne Arundel MD asks for a citation,
  and Lincoln NV appreciates one. The line to show is in `credit`. For Ottawa, put your own retrieval date in it. The
  README's Attribution table gives each publisher's terms.

## 0.9.36 (2026-12-24)

99 more counties have an endpoint, most of them on a layer their state publishes, and 29 more are recorded without one.
`totals` now show 1025 counties (was 897), 1010 endpoints (was 892) and 910 counties with an endpoint (was 811), so 115
counties ship without one. 749 of the 910 have an owner column you can search (was 673). No type, function or
existing record changed. The row counts in the notes were read on 2026-12-24.

In 26 of the new counties (18 in Minnesota, five in Colorado, Haines and Yakutat AK, and Okanogan WA), under half the
parcels have a house number, so many address lookups there will find nothing. Each record's `notes` say how many parcels
have an address. UrbanKit Studio's hosted address lookup has two more limits, given under Minnesota and Cowlitz below.

- **Minnesota** (50 records): the state's layer of counties that opted in to open parcel data,
  `plan_parcels_open` MapServer layer 0, scoped with `co_name='Becker'` and so on. The site address is split, as in
  `mn-washington`: house number `anumber`, street name `st_name`, type `st_pos_typ` (or `st_pre_typ` when it comes
  first, as in County Road), and the direction before or after the name in `st_pre_dir` or `st_pos_dir`. Compare all of
  them when you match an address. UrbanKit Studio's hosted address lookup compares only the number and the name. It
  finds no parcel for an address with a direction, such as 101 1st St NE, or for one such as 1234 County Road 14.
- **Minnesota counties without owners**: 21 of the 50 leave the layer's owner column empty on most or all of their rows,
  so their records list no owner column: Benton, Big Stone, Carver, Clay, Clearwater, Grant, Houston, Itasca, Lake of the
  Woods, Marshall, McLeod, Pope, Red Lake, Renville, Rice, Scott, Stearns, Traverse, Waseca, Wilkin and Yellow Medicine.
  17 of them fill a taxpayer column. A taxpayer is not always the owner, so the notes mention that column but the record
  doesn't list it. Rice and Stearns publish the owner's mailing address without the name.
- **New York** (19 records): the state's `NYS_Tax_Parcels_Public` layer, which holds the counties that let the state share
  their parcel data. Each record has the same two endpoints as `ny-cayuga`, scoped with `COUNTY_NAME='Broome'` and so on,
  but the state's own server comes first. The copy on ArcGIS Online was much slower on 2026-12-24 when we searched a whole
  county by owner name.
- **Colorado** (21 records): the state's `Colorado_Public_Parcels` layer, scoped with `countyName = 'Archuleta'` and so
  on. The state allows commercial use with credit and forbids resale of the data, so each record carries the State's
  credit statement in `credit`. Show it beside the results.
- **Okanogan and Stevens WA** (`wa-okanogan`, `wa-stevens`): the Washington State Geoportal's `Current_Parcels` layer,
  scoped with `COUNTY_NM='47'` and `COUNTY_NM='65'`, because that column holds the county code. The layer has addresses,
  land use and values, and no owners.
- **Haines and Yakutat AK** (`ak-haines`, `ak-yakutat`): each borough's own layer, marked public domain. In Yakutat's
  layer the owner's name is in `FirstOwner`, and the column called `Owner` holds the type of owner, not a name.
- **Navajo AZ** (`az-navajo`): the county's own `Parcels` layer, licensed CC BY 4.0. `credit` holds the line to show.
- **Taney MO** (`mo-taney`): the county's parcels, hosted by the Missouri Spatial Data Information Service. The parcel id
  is `uniformparcel_key`; `PropertyNumber` is the same id padded with spaces.
- **York PA** (`pa-york`): the parcel service behind the county's open data portal.
- **Alexandria VA** (`va-alexandria`): the city's own layer, CC0. For a condominium, the address includes the unit.
- **Cowlitz WA** (`wa-cowlitz`): the Assessor's own layer. The house number and the street name are in separate columns,
  and the record lists only the street name as the site address, so UrbanKit Studio's hosted address lookup can't check
  the house number and returns no owner there. Search by owner or parcel id.
- **Without an endpoint, few or no house numbers in the public layer** (9 records): Fillmore and Norman MN; Custer, Eagle,
  Hinsdale, Huerfano, Moffat and Washington CO; Lake and Peninsula Borough AK. The notes say what each layer does hold.
- **The other 20 records without an endpoint**: Barrow GA, Vermilion IL, Tippecanoe IN, Page IA, Riley KS,
  Otsego, Sanilac and Van Buren MI, Blue Earth MN, Carson City NV, Rockland NY, Clarion PA, Spartanburg SC, Cumberland TN,
  Bell and Montgomery TX, and Arlington, Giles, Spotsylvania and Chesapeake VA.
  The public layers we found for Barrow, Carson City and Giles have no property addresses either.
- Each of the 29 records without an endpoint has a `coverage` block with the reason and the date we checked, and the
  county office's name, web page and phone number in `contact`.

## 0.9.35 (2026-12-24)

Three counties whose parcel layer went away point at layers that answer. If you use one of these three, update to this
version, because the column names changed with the layer. The county and endpoint counts, the types and the functions are
unchanged. One county fewer has an owner column (673, was 674), because Stafford's new layer has none.

- **Pinellas FL** (`fl-pinellas`): the county's own `Pinellas_ParcelPropertyInfo` on ArcGIS Online, layer 0, read
  2026-12-24: 437,290 parcels, 437,257 with an owner. The old layer on `egis.pinellas.gov` has been stopped since
  2026-12-15. `OWNER1`, `OWNER2`, `SITE_ADDRESS`, `PARCELID` and `STRAP` keep their names; the mailing address is now
  `MAILING_ADDRESS_1` to `MAILING_ADDRESS_3`. The state tax roll stays the second endpoint.
- **Washington MN** (`mn-washington`): layer 6 of the Metropolitan Council's regional parcel service, the service the Anoka
  record already uses, public domain. 119,454 parcels, 119,435 with an owner. The county's own `TaxParcel` layer has asked
  for a sign-in since 2026-12-23. The parcel id is now `COUNTY_PIN`. The site address is
  split, with the house number in `ANUMBER`, the street name in `ST_NAME`, its type in `ST_POS_TYP` and its direction in
  `ST_POS_DIR`. Compare all four when you match an address.
- **Stafford VA** (`va-stafford`): the county's public `Parcels` layer on ArcGIS Online: 63,021 rows with parcel numbers,
  site addresses and shapes, and **no owner or mailing address**. The county's server, which has the owners, has not
  answered since 2026-12-13.

## 0.9.34 (2026-12-23)

Ten records describe their site address columns correctly. Counts, endpoints, types and functions are unchanged. If you
choose an address column by its label, update to this version. Each column was read on the live layer on 2026-12-23.

- **A whole address, now labelled "Site Address"**: Jefferson AL (`al-jefferson`) `ADDR_PSPR` was called "Address
  (Street Number+Prefix)", and Snohomish WA (`wa-snohomish`) `SITUSLINE1` was called "Situs Street Name". Milwaukee WI
  (`wi-milwaukee`) gains `ADDRESS`. Jefferson pads the value with trailing spaces.
- **Santa Clara CA** (`ca-santa-clara`): `situs_stre` holds the direction (N, S, E, W) and was labelled "Situs Street
  Name". The street name is `situs_st_1` and its type `situs_st_2`; both are added.
- **Street type and direction columns added** beside the house number and street name: Umatilla OR (`or-umatilla`, with
  its unit column), Madison IL (`il-madison`, with its house-number suffix), Montgomery MD (`md-montgomery`), Prince
  George's MD (`md-prince-georges`) and Anoka MN (`mn-anoka`). Without them, Oak St and Oak Ct look the same.
- **Umatilla OR**: `M_ADDRESS`, the mailing address, now comes before `MAILING_NA`, which holds the owner's name.
- **Curry NM** (`nm-curry`): the record said that `GACOM` pads the house number with spaces. It does not (0 of 22,263
  rows), and most rows leave out the street type, so search on the house number and the street name.
- **README**: the hosted status check skips counties whose server asks automated programs to stay away; they answer
  `found: false`.

## 0.9.33 (2026-12-22)

The other 64 Arkansas counties are added with an endpoint, so all 75 have one. `totals` move from 833 counties, 828
endpoints and 747 counties with an endpoint to 897, 892 and 811; 86 counties still ship without an endpoint. No type or
function changed.

- **Arkansas** (64 records, `ar-arkansas` to `ar-yell`): the Arkansas GIS Office's statewide `Planning_Cadastre`
  FeatureServer layer 6 (`PARCEL_POLYGON_CAMP`), the layer the eleven existing Arkansas records already use, scoped with
  `countyfips = 'NNN'`, the 3-digit county code. Read 2026-12-22: each code and county name pair matches the Census, the
  extent of each county's rows contains its internal point in the Census 2024 gazetteer, and the 64 hold 1,279,597 parcels,
  1,279,579 of them with an owner name. Owner (`ownername`), parcel ID (`parcelid`) and site address (`adrlabel` and its
  parts); **no owner mailing address**. The server returns at most 200 rows per request, with pagination. `license` is
  `public`, with the state's metadata page as `licenseUrl`: "This dataset may be downloaded and utilized in any manner."
- **Arkansas correction, all 75 records**: the house-number column `adrnum` is now labelled "House Number". The eleven
  existing records (`ar-pulaski`, `ar-benton`, `ar-washington`, `ar-clay`, `ar-saline`, `ar-garland`, `ar-faulkner`,
  `ar-sebastian`, `ar-craighead`, `ar-randolph`, `ar-carroll`) called it "Address Number", so code that picks columns by
  label could take a bare house number for the whole site address and match a lot with the same number on another
  street. The site address is `adrlabel`. If you choose an address column by label, update to this version. Nothing else
  in the eleven records changed.

## 0.9.32 (2026-12-22)

Two Nebraska counties refused our request to use their parcel data and lose their endpoint, and the five Montana
records credit the Montana State Library. `totals` stay at 833 counties and move from 830 endpoints and 749 counties
with an endpoint to 828 and 747; 86 counties ship without an endpoint. No type changed; `coverageAnswerText()` drops one
line for a county that is not requestable.

- **Washington NE** (`ne-washington`, 31177) and **Saunders NE** (`ne-saunders`, 31155): `hasPublicRest` is `false` and
  `endpoints` is empty. Each carries `coverage.reason` `licence-restricted` with `requestable: false`, and its `contact`
  names the county assessor's office with its page and phone. We asked both counties on 2026-12-19. The Saunders County
  Assessor answered on 2026-12-21 that we may not use its data at this time, and the Washington County Assessor's Office
  answered on 2026-12-22 that it does not give permission. `ownerFieldNote` and `capabilityOverrides` leave both
  records, since they described the endpoint. The other Nebraska records on the statewide layer are unchanged.
- **Montana** (`mt-yellowstone`, `mt-missoula`, `mt-cascade`, `mt-flathead`, `mt-gallatin`): each record gains `credit`,
  "Parcel data courtesy of the Montana State Library". The Library told us on 2026-12-21 that the parcel data in its web
  services is public and may be used commercially, and asked to be credited. Show the line wherever you show the rows.
- **`coverageAnswerText()`** (and so `coverageAnswer().message`) no longer prints `COUNTY_OFFICE_ASK`, "You can ask this
  office to publish a public parcel map service or to let UrbanKit Studio use its parcel data.", when `requestable` is
  `false`: the county refused us, or we declined its terms, so the line must not send people to ask for us. Six records
  set it (Coweta GA, Charleston SC, Lexington SC, Thurston WA, Saunders NE, Washington NE). Their text still names the
  county office and ends "For these records, contact the county office above." Every other answer is byte for byte the same.

## 0.9.31 (2026-12-20)

Two endpoint records are corrected from the 2026-12-20 liveness board. No counts, types or functions changed: `totals`
stay at 833 counties, 830 endpoints and 749 counties with an endpoint.

- **Harris TX** (`tx-harris`): the HCAD parcel layer's metadata says it pages, but it answers any `resultRecordCount` or
  `resultOffset` with `{"error":{"code":400,"message":"Pagination is not supported."}}` (2026-12-20: an offset query,
  and the record's own sampleQuery with `resultRecordCount=10`). The endpoint now carries `supportsPagination: false`
  and `maxRecordCount: 1000`, so `offersPagination()` returns false for it, and its `sampleQuery` drops
  `resultRecordCount=10`; the query is otherwise unchanged, confidential-owner clauses included. `lastVerified` is
  2026-12-20.
- **Pottawattamie IA** (`ia-pottawattamie`): the county's parcel layer no longer has a `DEEDDATE` column, so the `Deed
  Date` entry leaves `searchFields`. Every other field is unchanged. `lastVerified` is 2026-12-20.

## 0.9.30 (2026-12-20)

Two hundred and one counties are added with an endpoint, each a county record on its state's shared statewide
parcel layer, scoped with `scopeWhere`: the other 49 West Virginia counties, 22 Wyoming counties, 65 Wisconsin counties,
52 North Dakota counties and 13 Vermont counties; Kenosha, Wisconsin, is recorded without one. `totals` move from 631
counties, 577 endpoints and 548 counties with an endpoint to 833 counties, 830 endpoints and 749 counties with an
endpoint; 84 counties ship without an endpoint. No type or function changed.

- **West Virginia** (49 records, `wv-barbour` to `wv-wyoming`): the WV GIS Technical Center's statewide `WV_Parcels`
  MapServer layer 0, the layer the six existing West Virginia records already use, scoped with `COUNTY = 'NN'`. The
  code is the state's own alphabetical county number as a zero-padded string, in plain alphabetical order (Marion 24,
  Marshall 25, Mason 26, McDowell 27). Each code was tied to its county on 2026-12-20: the extent of its rows contains the
  county's internal point in the Census 2024 gazetteer. The data is for **Tax Year 2023** (the layer's own description),
  so ownership can trail the county's roll by years. Owner (`FullOwnerName`), owner mailing address (`FullOwnerAddress`,
  one string) and site address (`FullPhysicalAddress`). The six existing records are unchanged.
- **Wyoming** (22 records; `wy-laramie` keeps its own county layer): the Office of State Lands and Investments'
  `oslisde/Parcels2025` MapServer layer 0, its copy of the county assessors' parcel data, scoped with
  `jurisdicti='<COUNTY>'` (the county name in capitals with no space, e.g. `jurisdicti='HOTSPRINGS'`). Its 23 values are
  the 23 counties and sum to the layer's 373,048 rows, all tax year 2025. Owner (`ownername1`, `ownername2`), owner mailing
  address (`mailaddres`, `mailcity`, `mailstate`, `mailzipcod`) and site address (`locationad`). The layer stores a
  missing owner as an empty string, not NULL. `license` is `unknown`: the layer carries no licence text, and the state
  office's data page gives a disclaimer only.
- **Wisconsin** (65 records; `wi-dane`, `wi-milwaukee`, `wi-waukesha`, `wi-brown` and `wi-racine` keep their own
  layers): the State Cartographer's Office V12 statewide layer, `Wisconsin_Statewide_Parcels_DB` FeatureServer layer 0,
  the layer `wi-winnebago` already uses, scoped with `CONAME='<COUNTY>'` (the county name in capitals, e.g.
  `CONAME='ST CROIX'`), with Winnebago's fields, licence and credit. Owner (`OWNERNME1`, `OWNERNME2`), owner mailing
  address (`PSTLADRESS`, one string) and site address (`SITEADRESS`). Some counties write a placeholder such as NOT
  AVAILABLE for some owners; each record's notes give the count. The State Cartographer's Office asks every user of the
  data to complete its parcel feedback form; each record's notes quote the request. **Kenosha** (`wi-kenosha`) has no
  endpoint: a placeholder stands in for the owner name on 64,144 of its 68,499 rows, so it carries `coverage.reason`
  `owner-blank`.
- **North Dakota** (52 records; `nd-cass` keeps its own county layer): the North Dakota GIS Hub's statewide
  `NDGISHUB_Parcels` FeatureServer. Layer 0 holds the parcel polygons, scoped with `CountyName = '<County>'` (e.g.
  `CountyName = 'Golden Valley'`); table 1 (`Parcels_TaxRoll`, no geometry) holds the owner (`OwnerName`, `Owner2Name`)
  and the owner mailing address (`OwnerMailingAddress`, `OwnerCity`, `OwnerState`, `OwnerZip`). Each polygon endpoint
  carries an `ownerJoin` on `UniqueGISID` in Maine's scoped shape (`tableWhere`, `layerScope` and one `places` entry,
  the county itself), and each record registers the table as its second endpoint under the same scope, so each record
  adds two endpoints. A key with several tax-roll rows is withheld by the join, which serves one row per key. Grant
  County's tax roll names an owner on 43.2% of its rows and gives a mailing address on 86; its notes say so. The item is
  CC0 1.0 and encourages crediting the source, so each record carries a credit. Because each join has `places`, the
  notice-list gate treats these counties as it treats Maine's three: they take no entries until the follow-up. The
  state's pages stay noindexed under vercel.json's state-level rule.
- **Vermont** (13 records; `vt-chittenden` keeps its own record): the Vermont Center for Geographic Information's
  statewide standardized parcels layer, `FS_VCGI_OPENDATA_Cadastral_VTPARCELS_poly_standardized_parcels_SP_v1`
  FeatureServer layer 0. The layer has no county column, so each record is scoped with `TOWN IN (...)`, the county's
  towns, cities, gores and grants as the Census 2024 Gazetteer lists them, by the layer's own TOWN values. All 256 TOWN
  values map to a county, each county's scoped count equals the sum of its towns' counts, and the 14 counties sum to the
  layer's 344,249 rows. Owner (`OWNER1`, `OWNER2`), owner mailing address (`ADDRGL1`, `ADDRGL2`, `CITYGL`, `STGL`,
  `ZIPGL`), site address (`E911ADDR`) and the parcel key `SPAN`. `license` is `open-data`: the Vermont Open Geodata
  Policy prohibits only direct, non-value-added reproduction with intent to sell, and each record's notes quote it.

## 0.9.29 (2026-12-20)

The county office now reaches the person on every answer for a county we do not serve, by phone as well, with what to
ask it.

- **`contact.phone`** (optional, string or null): a county record's contact may carry the office's published phone
  number, in US format (`618-658-8010` or `(603) 994-3500`). `ContactInfo` gains the optional field. Records without one
  are unchanged and carry no `phone` key.
- **`coverageAnswer()`**: `county_office` gains `phone` (null when the record has none), so the block is
  `{department, url, email, phone}`. `CoverageRecordLike.contact` reads it.
- **`coverageAnswerText()`**: the `County office:` line lists the phone after the email. For a county the atlas records
  (`status: "no-public-data"`) with an office to show, the line after it is new: "You can ask this office to publish a
  public parcel map service or to let UrbanKit Studio use its parcel data." (exported as `COUNTY_OFFICE_ASK`). Every
  other line, and their order, is unchanged; a county the atlas has no record for, or a record with no contact, gets no
  such line. An agent printing `message` now tells the person whom to ask and what to ask for.
- **`coverageAnswerText()` input `requested`**: true in the answer to a request already accepted. The text then ends at
  the recheck line, with no offer to request the county again. The hosted `POST /api/atlas/request` and `request_county`
  use it (below); `coverageAnswer()` never sets it.
- **`pausedAnswer()`**: `county_office` gains `phone` (filtered under `free_discovery` like the other values), and the
  block gains `office_ask`: the same sentence (`PAUSED_OFFICE_ASK`) when `county_office` has a value to show, null when
  it has none, and for a reason where asking is wrong (`NO_OFFICE_ASK_REASONS`): the county's own server is down
  (`upstream-broken`), the county asked us to stop (`county-request`), or a state law bars the use (`state-law`). The
  block's other wording (`why`, `citation_url`) is unchanged.
- **Hosted API** (not this package's code, but what it now returns): an accepted `POST /api/atlas/request`, and the
  `request_county` MCP tool, carry a `coverage` block for ANY county the atlas records without an endpoint, so the
  requester learns which office to ask. A record with `coverage.requestable: false` keeps its block, now with
  `county_office.phone` and the ask line above, on every access view; every other record's block has `request: null`
  and text ending at the recheck line. A county with an endpoint, or one the atlas does not record, still gets the plain
  `{accepted, id}`. A licence-restricted county gets the block built from the same filtered record as the paid answers
  when the access switch pauses it under `free_discovery`, and also when the access view is not live or cannot be read
  (it may miss a runtime pause): the generic `why`, not the record's summary, unless the record is
  `requestable: false`, whose coverage the filtered record keeps, its summary and office filtered like every withheld
  value. Coweta GA, Charleston SC, Lexington SC and Thurston WA name no service there, so they answer byte for byte the
  same on every view.
- **Five counties recorded without an endpoint**, each with its office's contact and a summary that names the office
  and how to reach it: Johnson IL (`il-johnson`, `no-public-service`, phone only: the Supervisor of Assessments),
  Lawrence SD (`sd-lawrence`, `no-public-service`), Benton WA (`wa-benton`, `licence-restricted`: non-commercial
  licence), Washington PA (`pa-washington`, `licence-restricted`: an indemnity clause on passing the data on; we asked
  the county) and Strafford NH (`nh-strafford`, `licence-restricted`: the regional planning commission's town layers
  are for planning purposes only). Totals move from 626 counties to 631, and 83 counties now ship without an endpoint
  (from 78); endpoints (577) and counties with an endpoint (548) are unchanged.

## 0.9.28 (2026-12-20)

Two counties are added with an endpoint, each with owner names, and two are recorded without one. `totals` move from
622 counties, 575 endpoints and 546 counties with an endpoint to 626 counties, 577 endpoints and 548 counties with an
endpoint; 78 counties now ship without an endpoint (from 76). No type or function changed.

- **Anoka MN** (`mn-anoka`, FIPS 27003) is the Metropolitan Council's regional parcel service (MetroGIS),
  `parcels/Parcels` FeatureServer layer 0, which holds Anoka County alone (140,343 parcels on 2026-12-20, the current
  quarter's export). It lists the owner (`OWNER_NAME`) and taxpayer (`TAX_NAME`) names and the owner's mailing address
  (`OWN_ADD_L1`). **The site address is split**, with no combined column: `ANUMBER` (house number) and `ST_NAME` (street
  name) are listed as the composite pair, as on `mn-hennepin`, with `ANUMBERSUF` and `SUB_ID1` as qualifiers. Its
  `license` is `public`: the Metropolitan Council item says the dataset is public domain under the Minnesota Government
  Data Practices Act. The service advertises edit capabilities to anonymous callers; the atlas only reads it.
- **Washington MN** (`mn-washington`, FIPS 27163) is the county's own ArcGIS Online `TaxParcel` FeatureServer layer 0
  (118,461 rows, 18 of them blank). It lists the owner and taxpayer names, the owner's mailing address and the site
  address (`SITUS_ADDRESS`, on 101,436 rows). The item is marked deprecated in ArcGIS Online although its data was
  edited on 2026-12-14; no successor was found. Its `license` is `unknown` (an as-is disclaimer; the county provides
  the data free of charge).
- **Two counties are recorded without an endpoint**, each with a `coverage` block and a noindexed page: Champaign IL
  (`il-champaign`, 17019), `owner-data-sold` (the Champaign County GIS Consortium sells the parcel and owner data under
  a license that forbids redistribution, and its services need a token); and Saguache CO (`co-saguache`, 08109),
  `attributes-missing` (Colorado's statewide layer carries its 14,388 parcels and owners with every site-address field
  empty, as for `co-pueblo`).

## 0.9.27 (2026-12-19)

The eight Nebraska records added in 0.9.26 on the statewide layer (`ne-saunders`, `ne-dodge`, `ne-seward`,
`ne-platte`, `ne-otoe`, `ne-lincoln`, `ne-washington`, `ne-richardson`) were copied from `ne-phelps`, and the basis notes
under their `capabilityOverrides.owner_name` and `capabilityOverrides.owner_mailing_address` still named Phelps County.
Each now names its own county. The notes say what the field list shows (the statewide `StatewideParcelsExternal` layer
carries the county's parcels and has no owner-name or owner mailing-address column) and no longer claim that it is the
only public REST layer carrying the county's attributes, which was not checked county by county. The owner-name note also
dropped its second sentence, that the county's gWorks vendor server exposes only a parcel key and acreage and only to a
browser: that was observed on Phelps only, and three of the eight counties (Seward, Washington, Richardson) use Schneider
Beacon, not gWorks. `ne-phelps` is unchanged. No counts, endpoints, types or functions changed: `totals` stay at 622
counties, 575 endpoints and 546 counties with an endpoint.

## 0.9.26 (2026-12-19)

Eleven counties are added with an endpoint (three with owner names, eight on Nebraska's statewide layer with none) and
eight are recorded without one. `totals` move from 603 counties, 564 endpoints and 535 counties with an endpoint to 622
counties, 575 endpoints and 546 counties with an endpoint; 76 counties now ship without an endpoint (from 68). No type
or function changed.

- **Cass NE** (`ne-cass`, FIPS 31025) is the county's own ArcGIS Online parcel layer (`Tax_Parcels_(Cass_County)`
  FeatureServer layer 0, 20,484 parcels, last modified 2025-12-23). It lists the owner name (`OwnerName1`,
  `OwnerName2`), the owner's mailing address and the site address, and carries sale dates through 2026-12-16. Its
  `license` is `unknown`: the public item has no licence text.
- **Yakima WA** (`wa-yakima`, FIPS 53077) is the county's own `Assessor/Taxlots` layer 2 (99,260 parcels). **The
  owner is split across columns**: `LAST_NAME` (with `FIRST_NAME`) on 75,629 rows when the owner is a person, and
  `ORG_NAME` on 23,590 rows when the owner is an organization, with no row carrying both. A search on `LAST_NAME`
  does not find organization-owned parcels; search those on `ORG_NAME`. `LAST_NAME` is declared first because
  readers that take the first owner-matching field would otherwise search given names. It lists the mailing address
  and the site address, and no sale date. Its `license` is `unknown`.
- **Winnebago WI** (`wi-winnebago`, FIPS 55139) is the Wisconsin statewide V12 parcel layer
  (`Wisconsin_Statewide_Parcels_DB` layer 0) scoped with `CONAME='WINNEBAGO'`, 80,772 parcels. It lists the owner
  names (`OWNERNME1`, `OWNERNME2`), the full mailing address as one string (`PSTLADRESS`) and the site address. Its
  `license` is `public` (the item reads "This data free for public consumption as of: 06/30/2026"), and the record
  carries the item's credit line in `credit` and in `notes`: the Wisconsin State Cartographer's Office V12 project,
  administered by the Wisconsin Land Information Program at the Department of Administration.
- **Eight Nebraska counties are added on the statewide layer, with no owner** (`ne-saunders`, `ne-dodge`,
  `ne-seward`, `ne-platte`, `ne-otoe`, `ne-lincoln`, `ne-washington`, `ne-richardson`; FIPS 31155, 31053, 31159,
  31141, 31131, 31111, 31177 and 31147). Each is the `StatewideParcelsExternal` MapServer layer 0 scoped with
  `County_ID`, exactly as `ne-phelps`: parcel id, site address, legal description and values, no owner name and no
  owner mailing address (`capabilityOverrides` mark both `not_published`, and `ownerFieldNote` says where the county
  keeps its owner records). Rows on 2026-12-19: Saunders 17,923, Dodge 21,049, Seward 11,461, Platte 19,851, Otoe
  12,548, Lincoln 23,404, Washington 13,248 and Richardson 9,616 (only 1,141 of them with a site address). `license`
  is `unknown`, as on Phelps.
- **Eight counties are recorded without an endpoint**, each with a `coverage` block, a county office as its contact,
  and a noindexed page: Audubon IA (`ia-audubon`, 19009) and Harrison IA (`ia-harrison`, 19085), `no-public-service`
  (a Beacon site that refuses automated access, and a deprecated statewide layer with owners about nine years old);
  Brown KS (`ks-brown`, 20013) and Sumner KS (`ks-sumner`, 20191), `login-required` (a login page, and for Brown a
  state service host that disallows all crawlers); Jefferson TX (`tx-jefferson`, 48245), `no-public-service` (a
  downloadable appraisal-district file only); Lawrence IN (`in-lawrence`, 18093), `no-public-service` (a legacy vendor
  map with no REST layer); Yavapai AZ (`az-yavapai`, 04025), `technical` (the GIS REST host answers with a bot
  challenge, HTTP 403); and Saginaw MI (`mi-saginaw`, 26145), `no-public-service` (the map vendor disallows all
  crawlers, and the area GIS authority sells bulk data).

## 0.9.25 (2026-12-15)

Three counties that told us no now carry `coverage.requestable: false`. `totals` do not move: 603 counties, 564
endpoints, 535 counties with an endpoint; 68 without.

- **Charleston SC** (`sc-charleston`, County GIS told us it does not authorize sites like ours to use its parcel data),
  **Lexington SC** (`sc-lexington`, its Planning & GIS Department told us it can't give permission) and **Thurston WA**
  (`wa-thurston`, its data terms don't allow sites like ours) each declined, or their terms bar sites like ours, so a
  request cannot change the answer. `coverageAnswer()` for each now returns `requestable: false` and `request: null`,
  and `coverageAnswerText()` (and so `message`) prints the county office and "For these records, contact the county
  office above.", with no recheck line and no request line. Their `coverage.summary` and `contact` are unchanged. The
  answer for every other county is unchanged from 0.9.24 byte for byte. `ga-coweta` was the only record that set the
  field before; the set is now those four.

## 0.9.24 (2026-12-15)

Coweta County, Georgia is recorded without an endpoint, and a record can now say that a request cannot change the answer.
`totals` move from 602 counties, 564 endpoints and 535 counties with an endpoint to 603 counties, 564 endpoints and 535
counties with an endpoint; 68 counties now ship without an endpoint (from 67).

- **Coweta GA** (`ga-coweta`, FIPS 13077) is added with `hasPublicRest: false`, an empty `endpoints` array and
  `coverage.reason` `licence-restricted`: the County lets services like ours use its parcels only under a data agreement
  that would have us cover any claim against the County over the data, with no limit, and we declined those terms for
  now. `findCounty()` resolves it and `coverageAnswer()` returns the record's own `coverage.summary` as `why`, so the
  hosted MCP server and the REST API tell an agent why the county is not served. The summary reads: "Coweta County lets
  services like ours use its parcels only under an agreement that would have us cover any claim against the County over
  the data, with no limit, so we've declined it for now. For parcel and owner records, contact the County GIS Department
  at GIS@coweta.ga.us." The record's `contact` names that office too.
- **`coverage.requestable`** is a new optional field of `CountyCoverage`, and only ever `false`: set it when a request
  cannot change our answer (we declined the county's terms). **`CoverageAnswer.requestable`** is the new optional key on
  the answer, `requestable?: false`: present, and false, only when the record sets `coverage.requestable: false`. Every
  other answer omits the key, so the answer for every other recorded county, and for a county the atlas has no record
  for, is unchanged from 0.9.23 byte for byte. When it is false, `request` is null and `coverageAnswerText()` (and so
  `message`) prints the county office, then "For these records, contact the county office above.", with no recheck line
  and no request line. `validate-atlas` accepts the field only as `false`, only on a record with no endpoint, and only
  with a county office email or url to point to. `ga-coweta` is the only record that sets it.
- **Where the switch is honoured.** This package's `coverageAnswer()` and `coverageAnswerText()`. The hosted REST API and
  the hosted MCP server, whose coverage blocks come from the same core: the `CoverageAnswer` schema documents the
  optional key (OpenAPI 1.19.0; the schema is `additionalProperties: false`, so it now admits the key), and the radius
  answer (`/api/atlas/radius` and the `radius_owners` tool) carries no top-level `request` for such a county. On the
  site, the county atlas page shows the county office in place of the request line, the layer-URL help and the request
  form, and the find-my-parcel-number and owner-lookup tools show the summary and the county office with no request
  form. The `uks` CLI's copy of the core is synced and honours the field (CLI 0.1.10), but the CLI still depends on
  `@urbankitstudio/atlas` ^0.6.30 for its data, so `uks` gives Coweta's answer only after that dependency moves to
  ^0.9.24.

## 0.9.23 (2026-12-14)

Montgomery County, Ohio gets an endpoint, and it is **the first record in the registry whose fields carry a
`wireName`**. `totals` move from 602 counties, 563 endpoints and 534 counties with an endpoint to 602 counties, 564
endpoints and 535 counties with an endpoint; 67 counties now ship without an endpoint (from 68). No type or function
changed: `SearchField.wireName` and `queryFieldName` have shipped since 0.9.0, and only their doc comments move.

**Build queries with `queryFieldName(field)` (`field.wireName ?? field.name`), not with `field.name`.** Until this
release no record carried a `wireName`, so the two were the same string and code that sent `name` worked on every
county. On Montgomery it does not: a request that names `OWNER_NAME1` in `outFields` is answered with error 400.
Send `queryFieldName(field)` in `outFields`, `where` and `orderByFields`, and read each row by the same string
(`feature.attributes[queryFieldName(field)]`). Keep reading `name` and `label` to decide what a column is. For every
other record `queryFieldName(field)` is still `field.name`, so the change is safe to make everywhere.

- **Montgomery OH** (`oh-montgomery`, FIPS 39113) is added on the County Auditor's own server: `VantagePoints/AUDGIS_B1`
  MapServer layer 7 at gis.mcohio.org, 273,174 parcels. The layer is a server-side join of the parcel polygons to the
  Auditor's CAMA table, so it lists every column under a qualified name (`SDE.mc_parcel_polygon.TAXPINNO`,
  `SDE.WEB_CAMA.OWNER_NAME1`) and refuses the short ones. Measured on 2026-12-14: `outFields=TAXPINNO,OWNER_NAME1`
  gets error 400 "Failed to execute query.", one short name beside qualified ones gets the same 400, a short name in
  `orderByFields` gets a 400 too, and the rows come back keyed by the qualified names. Each of the record's seven
  fields carries the short column in `name` and the qualified one in `wireName`: the parcel number, two owner name
  columns, the site address and three mailing address lines. Its `sampleQuery` uses the qualified names. Licence
  unknown: the service, its item info and the layer publish no licence text. The record had carried no endpoint
  since 0.6.37, when the layer it pointed at turned out to be Montgomery County, New York's; 0.9.22 recorded it as
  `technical` (the layer waited for joined-layer field names), and that coverage block is gone.
- **What a `wireName` record is held to**, on every build of the registry: every field of the endpoint carries a
  `wireName` or none does; a `wireName` ends in `.` and the field's `name`; names and wire names are each unique on
  the endpoint; the endpoint carries no `ownerJoin`, `scopeWhere` or `confidentialFlag`; and its `sampleQuery` asks
  for declared wire names only, never `*`.
- **On the hosted service**, the REST API's `searchable_fields` and the MCP tools' `fields` and `searchable_fields`
  name each of Montgomery's columns by its qualified name, and the endpoint's `search_note` says to send and read the
  qualified names. The enrichment and radius answers keep their shape. The CSV and JSON directory and
  `llms-full.txt` print the qualified names too.

## 0.9.22 (2026-12-14)

Six counties are added with an endpoint (three of them for part of the county), one is recorded without one, five
counties change their reason, and thirty-five are re-checked. `totals` move from 599 counties, 557 endpoints and 528
counties with an endpoint to 602 counties, 563 endpoints and 534 counties with an endpoint; 68 counties now ship
without an endpoint (from 71). No type or function changed.

- **Wood OH is added** (`oh-wood`, FIPS 39173). The county's Vision parcel layer (`Vision_Parcels`, MapServer
  layer 0) lists the owner name, the owner's mailing address and the site address. Its `license` is `unknown`: the
  county publishes no terms for the layer.
- **Johnson TX is added** (`tx-johnson`, FIPS 48251). The appraisal district's `Public_Map_Parcels` layer 1 lists the
  owner name and the site address, and no mailing address. Its `license` is `restricted`: the district's property
  search terms bar commercial use without approval, so the hosted service holds the county at paid-off (free
  lookups stay on). **The layer carries a confidential-owner flag** (Texas Tax Code 25.025), `OwnerConf`, which reads
  "Confidential Owner" on 548 rows that still publish the owner's name, so the endpoint carries a `confidentialFlag`
  (`field` `OwnerConf`, `values` `["CONFIDENTIAL"]`, `safeValues` `[""]`) and its sample query ends with the clause
  that excludes flagged rows. A row is clear only when `OwnerConf` is blank; the 1,206 rows where it is null are
  withheld too. **Anything you build on this layer must withhold those rows**, exactly as for Harris, Collin and
  Ector. `validate-atlas` accepts the field name `OwnerConf` as the one flag column whose name contains "owner"; every
  other owner-reading name is still refused.
- **Deschutes OR is added** (`or-deschutes`, FIPS 41017). The county's ArcGIS Online open data has the taxlot
  polygons (`Taxlots` FeatureServer layer 0, the map and taxlot number only) and the assessor's mailing table (table 4,
  `GIS_MAILING`), so the endpoint carries an `ownerJoin` on `MAP_TAXLOT`: the owner name and the mailing address,
  one row per distinct owner and mailing address for a taxlot with several accounts. There is no site address. Its
  `license` is `public` (the item reads "Free to download and use"). It replaces the `technical` record, which waited
  for joined-layer field names.
- **Kent RI and Washington RI are added for one town each** (`ri-kent`, `ri-washington`, FIPS 44003 and 44009), with
  `partialCoverage`. Kent answers for Warwick and Washington for South Kingstown, from the towns' own AxisGIS parcel
  layers (PiledParcels), which carry the owner name, the owner mailing address and the property address. A condominium
  has one row per unit, so a parcel number can repeat, and a radius owner list keeps one row per parcel number: where
  units share one it serves one unit's owner and leaves the others out, unbilled (4,241 of Warwick's 41,380 rows and
  2,442 of South Kingstown's 14,560 repeat a parcel number). Their `license` is `unknown`: no terms are published.
  Their `coverage` blocks are gone.
- **Hillsborough NH is added for 13 of its 31 towns** (`nh-hillsborough`, FIPS 33011), with `partialCoverage`. The
  Nashua Regional Planning Commission's open data has the parcel polygons (layer 2) and a CAMA owner table (table 8),
  joined on `COMPOSITE_PID` (the table spells it `composite_pid`), one row per distinct owner for a parcel with
  several accounts (up to 497 accounts on one parcel; `maxRowsPerKey` is 600). It carries the owner name and no mailing
  address. Its `license` is `public` (NH RSA 91-A), with the credit `NRPC GIS Program` the item asks for.
  **`composite_pid` is now one of the id column names the notice check may send** (`REAL_ID_COLUMN_RE`, an exact name
  like `PIN`); a name that merely holds it beside "site" or "situs" is still refused. `validate-atlas` now lets a join
  key and the layer's parcel key differ in letter case alone.
- **Johnson KY is recorded without an endpoint** (`ky-johnson`, FIPS 21115). The county's PVA publishes a qPublic
  search and sells its GIS data through the Kentucky Department of Revenue, so the coverage reason is
  `no-public-service`. Its `contact` is the PVA's own office and website, from the Department of Revenue's PVA
  Directory 2022-2026.
- **Knox TN and Iron MI are now `login-required`** (`tn-knox`, `mi-iron`). Knox's KGIS map service needs a login and
  its data is sold under a licence; Iron's only parcel layer on ArcGIS Online needs a login.
- **Winnebago IL is now `licence-restricted`** (`il-winnebago`). WinGIS licenses its parcel data under terms that
  forbid redistribution; a member agency's open web map carries the same parcels with owner names, and it is named in
  the notes and not registered. **Hardin KY is now `data-stale`** (`ky-hardin`): the county's own layer with owner
  names is a January 2025 copy, about 23 months old, so it is named in the notes and not served.
- **Garfield OK is now `data-stale`** (`ok-garfield`). The City of Enid's copy of the county's parcels carries owner
  names from early 2025, so it is named in the notes and not served.
- **Harris TX's and Collin TX's notes name the release** (`tx-harris`, `tx-collin`). They said the stdio MCP server
  (`@urbankitstudio/mcp-atlas`) adds the confidential-owner exclusion to its own owner query "in its next release";
  they now say "since its 0.3.11 release".
- **Re-checked with no other change** on 2026-12-14. DeKalb, White, Sullivan, Vigo, Wabash and Fayette IN; Casey,
  Laurel and Edmonson KY; Henry VA; Columbia PA (its `recheck` date is kept); Alcona MI; Johnston OK. Webb TX's notes gain one
  sentence about the City of Laredo's layer, and Shelby TN's contact now carries the ReGIS email address. Also
  re-checked, with no change to the reason: Montgomery OH, Warren, Bates MO, Kent MI, Gordon and Catoosa GA, Scott and
  Montgomery KY, Williamson TN, Loudoun VA, Plymouth and Norfolk MA, Lawrence PA. Corrected notes: Trimble KY (the
  summary names KIPDA's parcel layers), Spalding GA (the layer's new publisher and its site address field), Forsyth GA
  (the layer's new path), Dutchess NY (the county's REST root moved), Pueblo CO (the state layer's current name) and
  Montgomery TN (the layer answers a home connection and another cloud network's fetcher, so the 403 is specific to
  our hosted servers' network). Rockingham NH's summary says that only a few towns (Salem, Windham) publish owners, and
  its notes agree.
 

Laurel KY's anonymous ArcGIS Online copy and Sullivan IN's Indiana University copy are not registered.

## 0.9.21 (2026-12-13)

One record's note is reworded. `totals` stay at 599 counties, 557 endpoints and 528 counties with an endpoint, and no
type, function or field changed.

- **Lake IN's note says what the county's permission covers** (`in-lake`, FIPS 18089). The county's GIS Administrator
  answered on 2026-11-23 "You have our permission to use the parcel data within your app", to a request that described
  one parcel at a time. The note now says single-parcel lookups are served on free and paid plans, and that **Lake's paid
  owner lists and bulk files are paused** on the hosted service (the county access floor holds it at `paid-lists-off`;
  paid single-parcel lookups stay on), as they are for Linn IA. The endpoint's `license` was already `restricted`:
  the permission is UrbanKit's, and the layer's own licence (no commercial use) governs anyone else's use. The hosted
  API and MCP carry the county's reason in the paused answer's `why` when they refuse a list for Lake.

## 0.9.20 (2026-12-13)

Nine counties are added with an endpoint, nine more are recorded without one, and nine existing records change:
six move to a different layer or lose or rename a column, and three have their notes rewritten from the county's
answer. `totals` move from 581 counties, 548 endpoints and 519 counties with an endpoint to 599
counties, 557 endpoints and 528 counties with an endpoint; 71 counties now ship without an endpoint (from 62). No
type or function changed.

Read these records again instead of reusing saved column names or URLs: Mobile AL, DeSoto MS, Isle of Wight VA,
Madison VA, Cook IL and Marion IN changed their endpoint `url` or `searchFields`.

- **Isle of Wight VA lost situs search** (`va-isle-of-wight`, FIPS 51093). The county republished `IOW_Parcels` on
  2026-12-03 without `ParclAddre`, `ParcelAddr`, `ParcelCity` and `ParcelZip`, so the record no longer lists a site
  address field and the sample query no longer asks for one. Owner and parcel number search are unchanged.
- **Cook IL moved to the county's hosted copy** (`il-cook`, FIPS 17031). The county's own server (gis12) has
  answered nothing since 2026-11-26, and the county's CookViewer reads a copy of the parcels it published on
  2026-11-30 into its ArcGIS Online organisation (`CookViewer3_Parcel`, a FeatureServer, 1,866,920 parcels). The
  endpoint `url` changed, and the layer item calls itself a temporary service for the viewer, so the URL may move
  again. **Cook still has no owner fields:** the layer lists the parcel number (`PIN10`, `PIN14_dash`) and the street
  address only. The old gis12 address is kept as a former layer.
- **Mobile AL is back on layer 0** (`al-mobile`, FIPS 01097). The county dropped the road centerlines layer from
  `MCRC_Public_Parcels`, so the parcels sit at index 0 again (the endpoint was layer 1), and the acreage search field
  is now `StatedArea` (it was `Acreage`).
- **DeSoto MS moved to the county's hosted Parcels 2026 layer** (`ms-desoto`, FIPS 28033). The county's own server
  answers a maintenance page for every request. The endpoint is now `Parcels_2026` FeatureServer layer 11 on the
  county GIS account (85,089 parcels), with the same owner, mailing address and acreage fields.
- **Madison VA's house-number field is `AMPST`** (`va-madison`, FIPS 51113). The record listed `AMPST_`, which the
  layer does not have.
- **Marion IN is on the City-County's own parcel layer** (`in-marion`, FIPS 18097). The record moves from a base-map
  layer to `AGIS_INDIANAPOLIS` MapServer layer 15, under the City-County's written authorization of 2026-12-03 for
  single-parcel lookups. **Marion carries no owner fields**: the layer lists the parcel numbers, the street address,
  city and ZIP, the estimated square footage and the township, and no owner name or mailing address. `credit` is set, and the authorization requires it wherever the record's rows are shown: "City of
  Indianapolis/Marion County, IN. This is not an endorsement by, and not an official record of, the City of
  Indianapolis or Marion County." **Marion's paid owner lists and bulk files are paused** on the hosted service
  (the county access floor holds it at `paid-lists-off`; paid single-parcel lookups stay on), credited to the City-County.
  The endpoint's `license` is now `restricted`: the permission is UrbanKit's, and the City-County's own terms govern
  anyone else's use.
- **Polk OR's note records the county's 12-month permission** (`or-polk`, FIPS 41053), granted 2026-11-30 and
  expiring 2027-11-30. No field of the endpoint changed. On the hosted service, Polk's county access floor moves from
  `paid-off` to `paid-lists-off`: paid single-parcel lookups resume under the 12-month permission, while paid owner
  lists and bulk files stay paused.
- **San Benito CA's note records the county's answer** (`ca-san-benito`, FIPS 06069). The record still points to the
  Open Data Parcels layer, which has no owner.
- **LaSalle IL** (`il-lasalle`, FIPS 17099) is added: the county's TaxParcels MapServer layer 0, with the tax
  bill name and mailing address, the site address and the sale fields. Licence unknown.
- **Marin CA and Siskiyou CA are APN-only** (`ca-marin`, FIPS 06041; `ca-siskiyou`, FIPS 06093). Each is added with
  a hosted county layer that publishes the parcel number (APN) and the parcel boundary, with no owner, no mailing
  address and no site address; each is declared not published from the layer's schema. They are recorded the way
  Tulare CA is.
- **Morgan CO** (`co-morgan`, FIPS 08087) is added on the State of Colorado's statewide parcel composite, scoped to the
  county, as Weld and Park are.
- **Lynchburg VA** (`va-lynchburg`, FIPS 51680) is added: the City GIS Office's ODPDynamic MapServer layer 41 (32,622
  parcels), with owner names and mailing addresses. Licence unknown; the City's data sharing policy states a copyright
  and offers the REST endpoint with no use or fee term. `credit` names the City's GIS Office.
- **Brazoria TX has no owner mailing address** (`tx-brazoria`, FIPS 48039). The county's `general/Parcels` MapServer
  layer 1 (280,226 rows from the appraisal district roll) lists the owner name, site address, legal description,
  acreage and appraised value, and no mailing address. Owners the district marks CONFIDENTIAL under Texas Tax Code
  25.025 are read as withheld, and `prop_id` repeats across rows, which the notes say. `credit` names the county and
  the Brazoria Central Appraisal District.
- **Clayton GA** (`ga-clayton`, FIPS 13063) is added: the county's TaxAssessor Parcels MapServer layer 0 (92,100
  parcels), with owner names, the owner's mailing address and the site address. The county confirmed by email on
  2026-11-30 that the REST endpoint is free to use.
- **Linn IA** (`ia-linn`, FIPS 19113) is added: the county's Open Data Real Estate Parcel layer (105,958 parcels),
  with owner names, mailing addresses and site addresses. The layer's licence reads as restricted, and the record
  quotes the county GIS manager's reply of 2026-12-02 consenting to a per-lookup service that keeps no copy. The
  consent covers that use only, so the hosted service pauses paid owner lists and bulk files for Linn (the county
  access floor holds it at `paid-lists-off`; paid single-parcel lookups stay on).
- **Lubbock TX is single-parcel lookup only** (`tx-lubbock`, FIPS 48303). The Lubbock Central Appraisal District's
  layer is added with owner names and mailing addresses, and the district asked that it be used for one parcel at a
  time. The record's `license` is `restricted`, and the hosted API holds it to single-parcel lookups.
- **Nine counties are recorded without an endpoint**, each with the reason and what was searched:
  Beaufort SC (`sc-beaufort`, licence-restricted: its Data Distribution and Exchange Policy bars resale and
  redistribution), Washington AL (`al-washington`) and Shelby IN (`in-shelby`) and Montgomery MO (`mo-montgomery`,
  no public query service), Middlesex MA (`ma-middlesex`, technical), Winneshiek IA (`ia-winneshiek`) and Washington
  OH (`oh-washington`, a public layer with no owner names or mailing addresses), Codington SD (`sd-codington`, login
  required) and Franklin MO (`mo-franklin`, the county sells its owner data).
- **Kent RI's note cites the state's answer** (`ri-kent`, FIPS 44003). It stays without an endpoint: the state told us
  on 2026-11-30 that its statewide layer's Kent parcels carry plat-lot numbers only and are stale.

## 0.9.19 (2026-11-29)

One record moves to its publisher's own layer, one record's note is reworded, and so is the owner table's
documentation; five owner mailing ZIP columns are no longer marked searchable. `totals` stay at 581 counties,
548 endpoints and 519 counties with an endpoint, and no type or function changed.

- **Anchorage AK** (`ak-anchorage`, FIPS 02020) now reads the Municipality of Anchorage's own parcel layer,
  PropertyInformation, which its item describes as updated daily except weekends. The endpoint `url`, every
  `searchFields` name and the `sampleQuery` changed, so a query built on the record's columns in 0.9.18 or earlier does not fit
  this one: read the record again instead of reusing saved column names.
  - The record now lists the owner's mailing address (`Owner_Address`, with `Owner_City`, `Owner_State` and
    `Owner_Zip`), the site address (`Parcel_Address`), and the appraised land, building and total values.
    `Parcel_ID` is the 11-digit parcel number as text.
  - `credit` is set. The Municipality's GIS Terms and Conditions of Use (September 2024) require the legend
    "Data provided courtesy of MOA", prominently displayed, on any use of its data, so show it wherever you show
    this record's rows. `license` is `public`, and `licenseUrl` is the terms.
  - The layer's 13 exemption and taxable-value columns are left out of `searchFields`. They say which owners hold
    a senior, disabled-veteran, surviving-spouse or primary-residence exemption and for how much, and the two
    taxable values give the exemption total back when read beside the appraised total. The notes name all 13.
  - The endpoint no longer carries `sharedService: true`. Three records carry it now: `vt-chittenden`, `hi-kauai`
    and `co-denver`.
- **Sussex DE's note words both ways the owner table is asked** (the `de-sussex` record, FIPS 10005). The county `notes` said
  the joined owner table is "asked by key only"; the stdio server (`@urbankitstudio/mcp-atlas`, since 0.4.0) also asks it
  by owner name. The note now says the table is never asked by location, that a parcel or radius lookup asks it by
  key (`PIN IN` a list of parcel PINs), and that an owner-name search asks it by name
  (`UPPER(FULLNAME) LIKE '%<name>%'`), where every row it returns must hold the searched name in `FULLNAME` or the
  whole response is discarded. The offers sentence adds the owner-name search. Two sentences of the notes changed
  and no other field of the record did.
- **Montgomery PA's `ZIP1_ZIP2` is `searchable: false`** (the `pa-montgomery` record, FIPS 42091). The column is the
  owner's mailing ZIP (its label says so), and the free tools no longer search or filter on an owner's mailing ZIP
  column: the county's server matches a filter against all nine digits while the tools serve five. The column is
  still listed in `searchFields`, still in `sampleQuery`'s `outFields`, and still served; it drops out of the hosted
  API's `searchable_fields` for that endpoint. No other field of the record changed.
- **Four more owner mailing ZIP columns are `searchable: false`**, for the same reason: Prince George's MD's
  `MAIL_ZIP5` (`md-prince-georges`), St. Louis County MO's `OWN_ZIP` (`mo-st-louis`), Douglas NE's `OWNER_ZIP`
  (`ne-douglas`) and Bernalillo NM's `OWNZIPCODE` (`nm-bernalillo`). Each stays listed and served and drops out of
  `searchable_fields`; no other field of those records changed. No column the free tools refuse to search or filter
  on is now marked searchable in any record.
- **The owner table's documentation** (the `OwnerJoin` type's comment and this README) said to query the table by key
  only. It now says the UKS engine and the hosted API ask it by key only, and a reader may also search it by owner
  name, as mcp-atlas does, checking that every returned row holds the searched name. It also says what a name search
  needs: a name that is not empty, each `'` doubled, and `%` and `_` refused or escaped, because they are wildcards
  in a LIKE pattern and a name made only of them matches every row. No type changed.

## 0.9.18 (2026-11-29)

Five counties join the atlas: Augusta County VA with an endpoint, and Catoosa County GA, Wabash County IN, Fayette
County IN and Lawrence County PA as records without one. Totals move to 581 counties, 548 endpoints and 519
counties with an endpoint (from 576, 547 and 518); 62 counties now ship without an endpoint (from 58). **Patch.**
No type or function changes; five records are added.

- **Augusta County, Virginia** (`va-augusta`, FIPS 51015): the county GIS server's
  `Augusta_GIS_Map/MapServer/1` ("Parcels"), 43,017 parcels (read 2026-11-29), with the owner (`OWNERNAME`, on
  42,061), the owner's mailing address (`MAILADDRESS` with city, state and the five-digit `MAILZIP5`, on 42,056)
  and the site address (`PROPADDRESS`, on 41,691, a street address with no city). The ZIP+4 suffix fields
  (`MAILZIP4`, `PROPZIP4`) are not listed. Parcel id `GPIN`, in the form 9999-99-9999; one GPIN can return more
  than one row (42,398 values, 40,979 distinct). Also acreage, land, improvement and total assessed values and year
  built. The county writes the single word SUPPRESSED as the owner on 6 parcels, and a lookup withholds those rows
  whole. The layer holds no parcels of the independent Cities of Staunton and Waynesboro. The county's viewer
  disclaimer calls the data a public information resource and states no use, redistribution or fee term, so
  `license` is `unknown`; `credit` is "Augusta County, Virginia GIS". Not the "Augusta Parcels" item on ArcGIS
  Online, which is not the county's.
- **Catoosa County, Georgia** (`ga-catoosa`, FIPS 13047), no endpoint, `coverage.reason` `attributes-missing`: the
  county's only public parcel layer is its zoning layer (24,007 unincorporated parcels, read 2026-11-29), with a
  parcel number, a street address and a zoning code and no owner name or mailing address. Owners are on the Tax
  Assessor's qPublic site one parcel at a time. Not the City of Catoosa, Oklahoma.
- **Wabash County, Indiana** (`in-wabash`, FIPS 18169), no endpoint, `coverage.reason` `no-public-service`: the
  county publishes parcels through a Schneider Beacon portal with no query service, and the statewide IndianaMap
  layer (19,595 Wabash parcels) has no owner name or mailing address. Not Wabasha County, Minnesota.
- **Fayette County, Indiana** (`in-fayette`, FIPS 18041), no endpoint, `coverage.reason` `no-public-service`: the
  county publishes parcels through a WTH Technology ThinkGIS web map with no query service, and the statewide
  IndianaMap layer (14,216 Fayette parcels) has no owner name or mailing address. Not Fayette County, Pennsylvania.
- **Lawrence County, Pennsylvania** (`pa-lawrence`, FIPS 42073), no endpoint, `coverage.reason` `technical`: the
  county publishes parcels with owner names on its own ArcGIS Server (58,723 parcels, read 2026-11-29), but the
  layer answers only on port 6443. The paid lookups run on hosted servers where a request to a non-standard port
  may be ignored, so the layer is not registered until a test from those servers confirms the port is kept or the
  county offers the layer on port 443.

For an agent: show an Augusta answer with its `credit`, and expect a withheld row where the county suppresses the
owner. For Catoosa, Wabash, Fayette and Lawrence, `coverageAnswer()` gives the sentence to show and the county
office to send the person to; each record's `notes` say what was searched and when.

## 0.9.17 (2026-11-28)

Eight counties join the atlas, each with an endpoint, and Polk County OR gains a `credit`. Totals move to 576
counties, 547 endpoints and 518 counties with an endpoint (from 568, 539 and 510). **Patch.** No type or function
changes; eight records are added and one changes.

- **Pottawattamie County, Iowa** (`ia-pottawattamie`, FIPS 19155): the county GIS server's open
  `PublicDataEnterprise/PublicData_Parcels/FeatureServer/0` ("Parcels"), 53,892 parcels (read 2026-11-28), with
  owner names (`OWNER`, on every parcel) and the owner's mailing address (`TaxAddress`, on 53,878). The site address
  (`ADDRESS`) is blank on 18,834 parcels (35%), mostly rural and vacant ones, so an address search misses those
  while a parcel-number or owner search still finds them. Parcel id `PIN`, a 12-digit string. The county's terms are
  a no-warranty disclaimer with an indemnity and state no commercial-use or redistribution term; `credit` is the
  layer's copyright text, "Pottawattamie County GIS". Owner names an Address Confidentiality Program participant
  asked the assessor to redact (Iowa Code 9E.7(5)) come through redacted.
- **Clay County, Missouri** (`mo-clay`, FIPS 29047): the county's `Clay_County_Parcel_Service/MapServer/0`
  ("Parcels"), 99,130 parcels (read 2026-11-28), with the owner (`current_owner`, on 99,037), a co-owner on 29,653,
  the owner's mailing address (`owner_addr_1` with city, state and ZIP) and the site address (`situs_display`).
  `situs_display` holds two lines, the street, then a CR LF, then a second line that is usually only "MO" (no city, no
  zip, on 93,082 of its 99,036 values), and answers carry it as the county publishes it. No assessed values in this layer. The county's GIS disclaimer is an as-is statement that states no
  use or redistribution term; `credit` is "Clay County, Missouri GIS". Not Clay County, Minnesota.
- **Howard County, Maryland** (`md-howard`, FIPS 24027): MD iMAP's statewide Parcel Points layer scoped with
  `scopeWhere` `JURSCODE = 'HOWA'`, 111,791 points (read 2026-11-28), registered as St. Mary's is. **No owner
  name**: the layer has no owner-name column, so `capabilityOverrides.owner_name` is `not_published`. It carries the
  owner's mailing address, the site address (on 104,104), the SDAT account and the appraised values. The state's
  terms require derived data to acknowledge the State of Maryland, so `credit` is the St. Mary's credit. The county's
  own Property layer carries owner names but stopped updating in 2019 and is not used.
- **Monterey County, California** (`ca-monterey`, FIPS 06053): the county's own
  `Land_Records/Parcels/FeatureServer/0` ("Parcels"), scoped with `scopeWhere` `Data_Status = 'A'` to the 123,417
  active parcels of its 124,400 rows (read 2026-11-28). **No owner name, no mailing address and no site address**: no
  public county layer carries an owner, and the site address is in a separate APN-keyed table the atlas does not
  join, so search by APN. Land use, zoning, jurisdiction, legal description, acreage and assessed values. `credit` is
  "County of Monterey GIS" with the county's as-is disclaimer.
- **San Benito County, California** (`ca-san-benito`, FIPS 06069): the county's authoritative open data layer
  `Open_Data_Parcels/FeatureServer/0` ("Parcels Open Data"), 26,163 parcels (read 2026-11-28). **No owner name and
  no mailing address**: the county strips both from this layer. Parcel number (`APN`, 10 digits), site address
  (`Situs1`, on 25,139), use code, zoning, general plan and acreage. `credit` is "County of San Benito GIS" with the
  county's no-warranty sentence.
- **Santa Cruz County, California** (`ca-santa-cruz`, FIPS 06087): the Assessor's
  `Assessor_Parcels/FeatureServer/10` (layer index 10, not 0), 97,183 parcels (read 2026-11-28). **No owner name and
  no mailing address**: the county's GIS viewer help says "State law prohibits the County from posting owner names on
  the web", and the Assessor sells an ownership list instead. Parcel number, site address (`SITEADD`, on 82,199), use
  code, zoning, general plan and acreage. `credit` is the layer's copyright text, "County of Santa Cruz, Assessor's
  Office, Information Services Department."
- **Honolulu County, Hawaii** (`hi-honolulu`, FIPS 15003): the city's HoLIS `Cadastral_2020/FeatureServer/1`
  ("Tax"), 171,990 tax parcels keyed by the Tax Map Key (`tmk`, 8 digits; read 2026-11-28). **Parcel only**: the
  layer has no owner, mailing or site address column. The city publishes owners in a separate service
  (`CadastralTables/FeatureServer/5`), which an `ownerJoin` cannot reach because the owner table must be a layer of
  the endpoint's own service. `credit` names HoLIS with the city's not-a-survey sentence.
- **Jefferson County, Washington** (`wa-jefferson`, FIPS 53031): the county's `OpenData/OpenData/MapServer/4` ("Tax
  Parcels"), 32,830 parcels (read 2026-11-28), licensed CC BY 4.0. **No owner name**: the county replaces every
  individual owner's name with the words INDIVIDUAL OWNER, a value the atlas does not treat as withheld, so the
  owner columns are not registered and `capabilityOverrides.owner_name` is `not_published`; the layer has no mailing
  street address either. Parcel number (`PIN_STRING`), site address (`Situs_Addr`, on 20,396), land use, acreage,
  market values and the last sale. `credit` carries the CC BY 4.0 attribution and licence link with the county's
  accuracy statement.
- **Polk County, Oregon** (`or-polk`, FIPS 41053) now carries a `credit`: "Polk County, Oregon." followed by the
  disclaimer that section 2.1 of the county's On-Line Data License Agreement requires on any read-only internet
  access, verbatim. The county replaced the item's short licence notice with that agreement on 2026-11-06; the
  record's notes now describe it, and the endpoint was re-verified 2026-11-28 (36,413 taxlots). Paid lookups for
  Polk stay paused while we ask the county about sections 2.2(a) and 5.

For an agent: show each of these answers with its `credit`. A Howard answer has a mailing address and no owner
name; send owner questions to SDAT's Real Property search with the account number. Monterey, San Benito, Santa Cruz,
Honolulu and Jefferson answers carry no owner name; the record's `ownerFieldNote` or `notes` say where ownership is
held.

## 0.9.16 (2026-11-24)

Buncombe County NC answered our permission request. Totals do not move (568 counties, 539 endpoints, 510 counties
with an endpoint). **Patch.** No type or function changes; one record changes.

- **Buncombe County NC** (`nc-buncombe`, FIPS 37021) now carries a `credit`, "Buncombe County GIS, Buncombe County, North Carolina." The county's map
  site says users may not sell its data or sell access to it, except as NC General Statutes Chapter 132 allows, so
  paid lookups for Buncombe were paused while we asked. The county GIS office gave UrbanKit written permission for
  paid use on 2026-11-24, so paid lookups come back on, crediting the office. That permission is UrbanKit's: for
  anyone else the map site's terms apply.

## 0.9.15 (2026-11-23)

Maine owner lists now use the owner's mailing street, not the property street, in the towns listed (in the
`OWN_ADDR1` towns, 1,621 of 74,301 rows still give a care-of line or a name where the street should be; see below).
Each covered Maine town is now joined under its own code, five more towns join their owners, and totals do not move
(568 counties, 539 endpoints, 510 counties with an endpoint). **Patch.** One optional field is added to `OwnerJoin`
and three types are exported; no existing type, function or field changed.

- **`OwnerJoin.places?: Record<string, OwnerJoinPlace>`**, present wherever `tableWhere` is, one entry per
  `layerScope` value: `tableCode` (the place's code in the `tableWhere` column), `key?` (how its polygons build the
  table's key, where it is not their `parcelKey` value) and `mailing` (the table column its rows give as the owner's
  mailing street, or `null` where the town's table carries none). New exported types: `OwnerJoinPlace`,
  `OwnerJoinKeyPart`, `OwnerJoinKeyToken`. The hosted capability answers carry it as `owner_join.places`, null on a
  join without one (OpenAPI 1.18.0).
- **One code per request.** A scoped join's table is now asked `(<column> IN ('<tableCode>')) AND <key> IN (...)`,
  one place at a time, never under the whole `tableWhere` list, and a row is read as a polygon's owner only where
  the row's own code is that polygon's place's. On the full live data of the three counties (305,923 polygons,
  read 2026-11-23) no polygon is joined to another town's row. A row under another town's code that carries the
  very key asked is never a polygon's owner, and its arrival fails the answer's key echo (a unit test on one planted
  row, `radius-join-core.test.ts`), where matching on the key alone would attach it.
- **Key forms.** A place's `key` builds the table's key from the polygon's own columns: the place's code, a literal
  text, and a column read as is (with `replace` pairs) or cut at `split` into fixed-width `tokens`. A polygon whose
  form cannot be built has no key and no owner, is not billed, and is served with no parcel id (never its own
  `parcelKey` value, which in Alfred carries Arundel's code). The radius serves a built key as the parcel id, and a
  notice-list entry names that id.
- **Older readers.** Alfred is one of York's `layerScope.values`, and its polygons carry Arundel-form ids
  (`31030_...`), so a reader that joins by `parcelKey` under the whole `tableWhere` gets Arundel's owners for
  Alfred's parcels. Read `places` and ask one code per request. mcp-atlas 0.4.9 reads none of the three fields and
  refuses any join on an endpoint with a `scopeWhere`, which every Maine join has (J16 below), so it is safe.
- **Coverage.** Cumberland now covers Freeport (3,583 of its 4,356 parcels join one owner) and South Portland
  (6,972 of 8,822), 22 towns of 28. York now covers Kennebunk (5,503 of 7,183), Acton (2,990 of 3,056) and Alfred
  (1,596 of 1,634: layer 10 codes Alfred's parcels with Arundel's GEOCODE, and its rows sit under 31020), 17 towns
  of 29. Kennebec is unchanged. Each record's notes give the form and the no-key counts. A polygon has no key
  when its `MAP_BK_LOT` is blank or does not fit its town's form (read 2026-11-24): Freeport 470 (none blank),
  South Portland 149 (46 blank, 103 outside the form), Kennebunk 39 (all blank), Acton and Alfred none.
- **Mailing street, town by town** (measured 2026-11-23; the notes give each town's counts). Several towns keep the
  parcel's own location in `OWN_ADDR1` and the mailing street in `OWN_ADDR2`. A row whose column is empty serves
  no mailing address, and no other column stands in.
  - `OWN_ADDR2`: Arundel, Biddeford, Buxton, Kennebunk, Kennebunkport, Limington, Lyman, Ogunquit, Old Orchard
    Beach, Saco, Sanford, Cape Elizabeth, Casco, Cumberland, Falmouth, Freeport, Gray, Naples, New Gloucester,
    North Yarmouth, Portland, Pownal, Raymond, Sebago, Standish, Westbrook, Windham and Yarmouth. Kennebunkport's
    table holds the property location in `OWN_ADDR1` and a mailing street in `OWN_ADDR2` on only 53 of its 1,532
    out-of-state rows, so most of its lists give the owner and the property address.
  - `OWN_ADDR1`: Acton, Eliot, Lebanon, South Berwick, Bridgton, Brunswick, Harpswell, Scarborough, South
    Portland, Augusta, Gardiner, Manchester, Oakland, Sidney, Waterville and Wayne. In these towns 1,621 of 74,301
    rows hold a care-of line or a name in `OWN_ADDR1` (1,234 open with C/O or ATTN) and the street in `OWN_ADDR2`,
    which lists do not serve yet, so those rows' mailing address names no street: Augusta 686 (7.3%), South
    Portland 363 (4.7%), Bridgton 320 (6.0%), Brunswick 91, Lebanon 68, Eliot 50, Gardiner 24 and Acton 19. These
    rows served the same line before this release. Among the rows whose owner's mailing state is not Maine
    (`OWN_STATE` filled and not `ME`; read 2026-11-24) the share is higher: 630 of 9,527 (6.6%), South Portland
    263 of 569 (46.2%), Augusta 145 of 688 (21.1%) and Bridgton 135 of 1,861 (7.3%).
  - None (`mailing: null`): Alfred, Dayton and Readfield, whose tables carry no owner mailing address, so their
    lists give the owner and the property address only.
- **The table's registration.** Each Maine county's registration of the assessor table (layer 9) now lists
  `OWN_ADDR2` beside `OWN_ADDR1`, labels both as each town writes them, and its sample query returns both lines
  with `GEOCODE`, the row's town code: `places[town].mailing` names which line is that town's mailing street.
- **Validation.** `validate-atlas` ties every `layerScope` town to one code of the `tableWhere` and every code to a
  town (J13), bounds every key form (J14), and requires every place's `mailing`: a column of `ownerJoin.fields`
  that reads as a mailing street and not a city, state or ZIP one, or `null` (J15). It refuses a join with a
  `tableWhere`, `layerScope` or `places` on an endpoint without a `scopeWhere` (J16), the one guard readers before
  0.9.13 act on. CI refuses a record in any of these states. The hosted radius itself refuses a join whose
  `places`, `layerScope` or `tableWhere` is deleted, or that does not stand beside its own county's registration of
  the table.
- **Notice list.** The id rule (in the site and in the list generator) now also accepts a Maine id whose lot id
  carries one word of at most six letters glued to a digit, joined by a hyphen to a piece with a digit, or a range
  word between two numbers (`99999_9999-9999-AAAA`). Every id the rule accepted before is still accepted. Of the
  202,584 ids the radius serves with an owner (read 2026-11-24), the rule still cannot list 2, in New Gloucester
  and Ogunquit: those owners cannot be opted out of the radius yet. Of the 203,144 served ids that match any table
  row, 85 more cannot be listed, and none of their rows carries an owner. In a county that joins per town, an
  entry names its town in `place`, and its id must open with that town's `tableCode` and `_` and name a parcel
  after it: the parcel id the radius serves. So a polygon-form Alfred id (`31030_...`, Arundel's code) is refused,
  and so, in a key-form town, is an id holding a character the form consumes and never writes (`/` in Freeport,
  `-` in South Portland and Kennebunk) or a lot written twice (Acton). For now the list takes no entry at all in
  Cumberland, Kennebec or York: it matches ids with their punctuation removed, so one entry could withhold a
  different parcel whose id differs only in punctuation, and enrich serves a key-form town's polygon under the
  polygon's own id. A follow-up lifts that. On the county route and in FindMyParcelNumber the free tools check a
  key-form town's polygon under the same built key, and one whose key cannot be built fails closed.
- **St. Mary's MD.** `DESCLU` is removed from md-st-marys `searchFields`: with `LU` it gives back Maryland's
  disabled-veteran exemption on owner-occupied homes, and 1,812 of the 1,970 exempt-land-use parcels in St. Mary's
  are owner-occupied.

## 0.9.14 (2026-11-23)

Four counties answered our permission requests. Totals move to 568 counties, 539 endpoints and 510 counties with an
endpoint (from 566, 538 and 509). **Patch.** No type or function changes; one record is added with an endpoint, one
without, and two records change.

- **Lake County IN** (`in-lake`, FIPS 18089), added with its endpoint, owner names and mailing addresses. The
  Surveyor's Office Lake County Parcels layer (245,171 parcels, read on 2026-11-23) carries a licence that requires
  credit to the Lake County Surveyor's Office and bars commercial use. The county's GIS Administrator gave UrbanKit
  written permission on 2026-11-23 for the lookups we described, free and paid. That permission is UrbanKit's, so
  the endpoint's `license` is `restricted`: for anyone else the layer's own licence applies. The record's `credit`
  names the Surveyor's Office first, then the Auditor's Office, which the item says maintains the layer. The layer
  also carries deduction columns (`mdeduction`, `mdeduction1` to `mdeduction3`, `mhasmoredeductions`) whose values
  name veteran deductions, which Indiana grants only with a disability: none is listed in `searchFields`, and the
  free tools now drop every column whose name or alias contains "deduction", in any case, as they drop exemption
  lists (never requested, offered, searched or shown). `PARCELID` repeats on some rows: 245,171 rows carry 244,165
  distinct values, so a lookup by number can return several rows for one parcel.
- **Lexington County SC** (`sc-lexington`, FIPS 45063), `coverage.reason` `licence-restricted`, no endpoint. The
  county publishes a public parcel layer with owner names, and its Planning & GIS Department told us on 2026-11-23
  that it cannot give permission for our use of that service. The notes say what the county publishes and quote its
  answer. Once the county-access migration of 2026-11-23 is applied, the hosted answers pause the county on every
  surface; until then only the built-in floor pauses it, and only while the county-access table cannot be read.
- **Fairfax County VA** (`va-fairfax`): the endpoint stays, and its `license` moves from `public` to `restricted`.
  The county told us on 2026-11-23 that it will not authorize commercial use of its data, and its disclaimer grants
  reproduction only for internal or personal use; the notes quote both. Paid hosted lookups stay paused; free
  lookups continue. The notes' property-search link moves from realestate.fairfaxcounty.gov, which no longer
  resolves, to the county's Property Search at icare.fairfaxcounty.gov, which searches by address or tax map number.
- **Kent County MI** (`mi-kent`): the notes add the Bureau of Equalization's 2026 fee schedule for parcel exports
  ($0.025 or $0.05 per record, 227,169 real parcels), and the `coverage.summary` names the per-record price. The
  reason stays `login-required`.

For an agent: show a Lake County answer with its `credit`, as for every record that carries one. Read `license`
as the layer's terms for you, not as UrbanKit's permission.

## 0.9.13 (2026-11-23)

Maine's three county records now join their parcel polygons to the statewide assessor table, so a paid radius ring
returns Maine owners. Totals do not move (566 counties, 538 endpoints, 509 counties with an endpoint). **Patch.** Two
optional fields are added to `OwnerJoin`, and no existing type, function or field changed.

- **`OwnerJoin.tableWhere?: string`.** A scope sent on every request to the join's table, as
  `(<tableWhere>) AND <key> IN (...)`. It is always `<column> IN ('<value>', ...)`, and a join beside a layer's
  `scopeWhere` needs one: a shared layer's scope does not scope its table. The hosted capability answers carry it as
  `owner_join.table_where`, null on a join without one (OpenAPI 1.17.0), and the `owner_join` note says to send it.
- **`OwnerJoin.layerScope?: { field: string; values: string[] }`.** The polygon side of that scope, present wherever
  `tableWhere` is: a row is the owner only of a polygon whose `field` value is one of `values`, and any other polygon
  has no owner, even where its key matches a row. `tableWhere` admits a row by the row's own code, and a polygon of
  an uncovered town can carry a covered town's code: 1,634 of Alfred's polygons carry Arundel's GEOCODE, and York's
  `tableWhere` admits Arundel's rows. Maine's field is `TOWN`, with the record's `partialCoverage.covers` as the
  values, spelled as layer 10 writes them (read live on 2026-11-23). The capability answers carry it as
  `owner_join.layer_scope`, null without one (OpenAPI 1.17.0), and the `owner_join` note says to read it.
- **Maine, owners through the join** (`me-cumberland`, `me-york`, `me-kennebec`). Layer 10, the polygons, now carries
  `ownerJoin` to layer 9, the assessor table with no geometry, keyed `STATE_ID` to `STATE_ID`, with a `tableWhere`
  that names the GEOCODEs of the record's covered towns only. Read on the full live data on 2026-11-23:
  - Owners joined in covered towns: Cumberland 104,237, York 53,685, Kennebec 25,784. Rows with a mailing address
    and no owner: 6, 6 and 0.
  - No parcel joined another town's row (0 in all three counties; the same check on `MAP_BK_LOT` alone matched
    104,864), and no row of a town the record lists as not covered can be reached.
  - Keys with several distinct assessor rows are served without an owner: Cumberland 1,599 (Westbrook 1,116), York
    3,786 (Old Orchard Beach 2,824), Kennebec 6.
  - **Billing.** A Maine ring used to ask layer 9, which refuses a geometry query that carries no where clause, as
    a ring's does (beside a where clause it ignores the geometry), and came back with no rows, refunded. It now charges one unit per returned row with an owner name or a mailing address, as on any ring,
    which here means a joined row in a covered town. A parcel whose
    key has several rows is not charged, and neither is a parcel in a town the answer lists as not covered: its
    `TOWN` is outside the join's `layerScope`, so it comes back with no owner and no mailing address. A
    `count_only` preview of a Maine ring (MCP `radius_owners`) moves the same way: 1 unit where it was 0 when the
    ring holds a row with an owner or a mailing address, and still nothing when it holds none.
  - **Parcel id.** `STATE_ID` (GEOCODE and MAP_BK_LOT, e.g. `11100_037143`) is now layer 10's parcel id, so a Maine
    `parcel_id` in a radius row, an MCP `enrich_address` answer and a `POST /api/atlas/bulk` row is the STATE_ID
    value, where it was the MAP_BK_LOT value. `MAP_BK_LOT` stays searchable on both layers, relabelled as the lot
    number within its town (it repeats across towns).
  - **Notice list.** Each county's layer 9 registration now documents `STATE_ID` (State Parcel ID) too, so both of
    its endpoints read `STATE_ID` as the parcel id and a written notice for a Maine parcel can be listed under it.
    Layer 9 read no id column before, and the list refused every Maine entry.
  - The list's value rule reads `_` as a space, so a `STATE_ID` whose lot id starts with letters (`<GEOCODE>_AB12-3`)
    read as a house number and a street word, and the list refused it. A leading five digits and `_` is now an id
    prefix: such a value is also accepted when the lot id after it passes the rule on its own and does not open
    with a one- or two-letter word (`RT_9`, `N_5TH`). The rule only accepts more; every value it accepted before
    still goes. Read on 2026-11-23, the list now accepts 451 more of Cumberland's sold keys and 2 more of York's;
    35, 8 and 3 (Kennebec) are still refused, for letters in the lot id that read as a name or a street.
  - York's join and its layer 9 registration now document `OWN_STATE` and `OWN_ZIP`, as Cumberland's and Kennebec's
    do (York's table carries both: `OWN_STATE` on 62,912 of the 64,531 rows in its scope, `OWN_ZIP` on 36,164). A
    radius row still carries one mailing column, the street line.
  - Enrichment does not read the table: a Maine enrich row still has no owner, `owner_data_available` stays false,
    and its billing is unchanged. With layer 10 down it no longer falls back to layer 9's own registration: the
    row is `county-unavailable` and not charged, as before, but `owner_data_available` stays false, where the
    fallback read it off the table's owner columns before the table refused the query. Enrichment answers cached
    before this release are not read (the parcel cache key moves to v5): one cached for a Maine location lacks
    `STATE_ID`, and would come back with no parcel id for the notice list to match.
  - `partialCoverage`: Freeport and South Portland (Cumberland) and Kennebunk and Acton (York) move to `notCovered`.
    They have owner rows, but no parcel's STATE_ID matches them: Freeport 0 of 4,356 parcels and South Portland 0 of
    8,822; Kennebunk's parcels write `-` where its rows write `_` (5,634 of 7,183 join read that way); Acton's
    parcels carry a doubled STATE_ID (2,992 of 3,056 match exactly one row on GEOCODE plus MAP_BK_LOT). The notes say
    how to join each. Cumberland now covers 20 of 28 towns and York 14 of 29; Kennebec is unchanged at 8 of 30.
  - Notes: join layer 9 to layer 10 on `STATE_ID`, or on `GEOCODE` plus `MAP_BK_LOT`; `MAP_BK_LOT` alone matches
    other towns' parcels.
- **The registry's rules** (`validate-atlas`): a join's key may share its name with the layer when it is also
  `parcelKey`; a join beside `scopeWhere` needs a `tableWhere` of the one form; a join with a `tableWhere`, or beside
  `scopeWhere`, needs a registration of its table in its own county whose `scopeWhere` holds that `tableWhere`, since
  nothing else says the list names that county's rows; and a join's table may stay registered as an endpoint only
  where each county that registers it also joins it, with a `tableWhere` inside that registration's `scopeWhere`. Maine keeps layer 9 registered for owner-name search by attribute. A county with a
  joined layer must be able to hold a notice-list entry in its join key column, judged on every endpoint the county
  answers from, not on the joined layer alone. A join with a `tableWhere` needs a `layerScope` whose field is one of
  the layer's `searchFields` and whose values are written as the layer writes them, once each; where the record has
  `partialCoverage`, they are exactly its `covers`.
- **`PartialCoverage.notCovered`, reworded.** It names the places where the record's parcel layer does not return
  owners. Owners there may still be searchable by name on another of the record's endpoints (Maine's layer 9
  registration holds rows of towns the join leaves out); `notes` says where. The docs no longer say an empty
  answer there means the record has no owner data there. The field and its values are unchanged.
- **Hosted answers.**
  - Radius never uses a county's own join table as the ring's layer, even where the county registers it.
  - Radius reads a join's `tableWhere` in the one form and rebuilds it on every table request, each value
    re-quoted; it never copies the record's text, and runs no join whose `tableWhere` does not parse. The
    liveness probe asks a scoped table that same request and checks that the table still has the scope's column.
  - Radius asks layer 10 for the `layerScope` column beside the key, never asks the table the key of a polygon
    outside the scope, and attaches no row to one. Its parcel cache key carries the column, so an entry stored
    without it is not read.
  - The /pricing coverage checker reads Maine's owners as coming through the join, which only a radius ring reads.
  - A radius answer's `partial_coverage`, for a county whose discovery is withheld, is served only when every place
    name and the date pass the same filter as the rest of the record, and is absent otherwise, as is its sentence
    in `note`. All four records list plain town names, so no answer changes today.
  - The paid owner lookup (MCP `enrich_address`, `POST /api/atlas/bulk`) treats a whole-buffer answer that lacks a
    parcel the capped page held as cut: `source-incomplete`, not charged, instead of a pick from a partial list. On
    2026-11-22 the page was a subset of the whole answer on all 13 measured layers, so no measured lookup changes.
- **Wording.** Rutherford County, Tennessee's notes say its disclaimer grants no license and states no commercial use,
  resale or attribution term. Three `coverage.summary` texts spell "license" (Matanuska-Susitna AK, Gwinnett GA,
  Delaware IN). The `coverage.reason` value `licence-restricted` keeps its spelling on purpose: it is a published
  token in `openapi.json`, this package and the CLI.

For an agent: on a record whose join carries `tableWhere`, send it on every table request. The stdio MCP server
(`@urbankitstudio/mcp-atlas`) reads no join beside `scopeWhere` yet, so it ignores Maine's joins and keeps answering
Maine owner-name search through layer 9.

## 0.9.12 (2026-11-23)

No data, type or function in this package changes, and totals do not move (566 counties, 538 endpoints, 509
counties with an endpoint). **Patch.** It records two changes to the hosted answers built from these records.

- **A radius owner list says when the county is covered only in part.** A covered answer from
  `POST /api/atlas/radius` and from the MCP `radius_owners` tool (a full call and a `count_only` preview) for a
  county whose record carries `partialCoverage` now carries `partial_coverage: { covers, not_covered, checked }`,
  the record's lists with `notCovered` as `not_covered`, and a sentence in `note` naming the places the record does
  not cover. A ring that reaches into one of them is missing those owners, and before this it read as complete.
  The lists come from the field, never from `notes`. A ring served from the parcel cache carries them too. The
  answer for every other county is unchanged, and so is billing: `charged` counts the returned rows that carry an
  owner name or a mailing address, as on any ring. The four records are the ones 0.9.11 lists.
- **`source-incomplete` when the county server cut the parcels around an address.** The paid owner lookup (MCP
  `enrich_address` and `POST /api/atlas/bulk` rows) asked a paged layer for 40 parcels and read the answer as every
  parcel within 30 m. When the server cut that page, it now asks once more for the whole buffer. A cut answer that
  cannot be fetched whole is now `source-incomplete` on every layer, not charged, instead of an owner picked from a
  partial list that could be the wrong one. That includes the layers answered in one request: Connecticut's
  statewide layer, whose uncapped answer used to be cut to its first 40 rows and picked from, and Florida's FDOR
  layer, whose 501-row page used to be picked from when the server cut it. Before, only a layer that refuses
  pagination was refused on a cut page. The OpenAPI description of `source-incomplete` now names this case beside
  the one it named (every parcel at the point lacks the field needed to identify it).

For an agent: when a radius answer has `partial_coverage`, check whether the ring reaches into a `not_covered` place
before treating the list as everyone within the radius.

## 0.9.11 (2026-11-23)

A county record that serves only part of its county now says so in a field, not only in `notes`. Totals do not move
(566 counties, 538 endpoints, 509 counties with an endpoint). **Patch.** One optional field and one exported type are
added, and no existing type, function or field changed.

- **`partialCoverage?: PartialCoverage`** on `CountyRecord`, exported as `PartialCoverage`:
  `{ covers: string[]; notCovered: string[]; checked: string }`. `covers` names the towns or cities where the record
  returns parcels with owners, `notCovered` names the ones where it returns no owner answer (no parcel, or a parcel
  with no owner row), and `checked` is the YYYY-MM-DD the lists were read. Names are the Census county subdivision
  names without a "town" or "city" suffix. Match a place by its city or town, not by ZIP. A record without the field
  covers its whole county. Four records carry it.
  - **Providence County, Rhode Island** (`ri-providence`, FIPS 44007): covers Providence. The other 15 of the
    county's 16 municipalities are not covered.
  - **Kennebec County, Maine** (`me-kennebec`, 23011): 8 of the county's 30 towns covered. Fayette, Vassalboro,
    Litchfield, Winslow, Mount Vernon, Chelsea and Clinton have parcels but no assessor rows, so no owner. China,
    Hallowell, Monmouth, Randolph and Winthrop have assessor rows whose owners are all null or blank, so no owner. Nine towns
    have no parcels in the service, and Unity Township is on a separate service.
  - **Cumberland County, Maine** (`me-cumberland`, 23005): 22 of the county's 28 towns and cities covered. Baldwin and
    Harrison have parcels but no assessor rows, so no owner. Gorham and Long Island have assessor rows whose owners are
    all blank. Chebeague Island and Frye Island have no parcels in the service.
  - **York County, Maine** (`me-york`, 23031): 16 of 29 covered. Berwick, Kittery, Limerick, Shapleigh, Wells and York
    have parcels but no assessor rows, so no owner. Hollis and North Berwick have assessor rows whose owners are all
    blank. Cornish, Newfield, Parsonsfield and Waterboro have no parcels in the service. Alfred's parcels carry
    Arundel's GEOCODE (31030), and Alfred's own assessor rows sit under 31020, outside this record's scope.

  The Maine lists count an owner only where `OWNER1` or `OWNER2` holds more than blanks: layer 9 stores a missing
  owner as an empty string, not null. Read live on 2026-11-23, which is each Maine record's `checked`.
- **Notes wording.** In 160 records, label runs written in capitals (`TERMS:`, `NOT COVERED:`, `RETIRED <date>`,
  `WHY NO ENDPOINT YET:` and the like) are now sentence case. In 68 records, single words written in capitals for
  emphasis (`is NOT exposed`, `the WHOLE county`) are lower case. "Licence" is spelled "license" (90 places in 60
  records). Providence's note on why Cranston's layer is not registered is in plain words. Acronyms, field names, owner
  placeholder values and quoted publisher text keep their case, and no fact, number, URL or field name changed outside
  the Maine records above. An agent that matched an upper-case label in `notes` should match it case-insensitively.

For an agent: `findCountyByFips("44007")?.partialCoverage?.notCovered` lists the 15 Rhode Island municipalities an
address lookup in that record cannot answer for. Check `partialCoverage` before reading an empty answer as "no parcel
here".

## 0.9.10 (2026-11-22)

Yolo County, California, joins the atlas with an endpoint. `totals.counties` moves from 565 to 566, `totals.endpoints`
from 537 to 538 and `totals.countiesWithEndpoint` from 508 to 509. This is a data-only patch. No type, function or field of
the package changed.

- **Yolo County, California** (`ca-yolo`, FIPS 06113): the county's own ArcGIS Enterprise layer
  `Public/Parcels_Public/FeatureServer/0` ("Parcels") on `gis.yolocounty.gov`, with 66,145 parcels covering Woodland, Davis,
  West Sacramento, Winters and the unincorporated county. Parcel id `MPTS_ASMT_NUMBER` (the 12-digit assessment
  number), with `Name` (the fee parcel number in 9 characters) beside it. Each has 65,990 distinct values, so an id can
  return more than one polygon. Situs `Situs_Address`, non-blank on 62,851 rows. **No owner name and no owner mailing
  address**. `capabilityOverrides.owner_name` is `not_published`, and the record's `ownerFieldNote` sends owner
  questions to the Yolo County Assessor, which answers them by phone. maxRecordCount 2000 with pagination, native WKID
  2226, CORS open. `license` is `unknown`. The portal item has no license text, and the only terms found are the
  county's disclaimer on its ArcGIS Online copy of the layer (no warranty, provided as a courtesy, no responsibility
  for third party use), which states no commercial use, resale or attribution term. That copy (`Yolo_County_Tax_Parcels_Open_Data_`) is not registered because it lags the county
  server. In an 8-parcel test, its 30 m point buffer matched a true 30 m circle every time.

`findCountyByFips("06113")` now returns this record, with `hasPublicRest: true`.

## 0.9.9 (2026-11-22)

Rutherford County, Tennessee, and Providence County, Rhode Island, gain an endpoint. `totals.counties` stays at 565,
`totals.endpoints` moves from 535 to 537 and `totals.countiesWithEndpoint` from 506 to 508. **Patch.** Data only: no
type, function or field of the package changed.

- **Rutherford County, Tennessee** (`tn-rutherford`, FIPS 47149): the `Parcel_Data` layer 1 ("Parcels") that the
  City of Murfreesboro publishes on ArcGIS Online, which carries the whole county: 123,334 parcels, every one with
  `COUNTY = '075'`, in Murfreesboro, Smyrna, La Vergne and the county's other places. Owner `Owner1` (with `Owner2` and
  `Owner3`), mailing `MailingAddress`, `MailingAddress2`, `MailingCity`, `MailingState`, `MailingZipCode`. The owner
  and the mailing street, city and ZIP are filled on 122,995 rows, the state on 122,992, and `MailingAddress2` holds a
  second line on 201; situs `FormattedLocation`; parcel id `ParcelID`. The publisher is the city, not the county Property
  Assessor, whose CAMA records the layer carries. `license` is `unknown`: the only terms found are the city's GIS data
  disclaimer (a warranty and liability disclaimer that grants no licence and states no commercial use, resale or attribution term), read at `licenseUrl`,
  and nobody has asked the city about paid use. The server answers a point buffer of `distance=30` with
  `units=esriSRUnit_Meter` as if it were 98.4 m (30 m converted to feet, then read as metres), so send a polygon when
  the distance matters. The record's `coverage` block is gone.

- **Providence County, Rhode Island** (`ri-providence`, FIPS 44007): PARTIAL coverage. The one endpoint is the City of
  Providence's `Parcel_Zoning_FL` layer 0 ("Parcels with CAMA") on ArcGIS Online, which holds 44,346
  polygons. 43,599 of them have `MuniName` Providence and 747 have it blank or null. Rhode Island has no county government, and
  the other 15 of the county's 16 municipalities are NOT covered: Burrillville, Central Falls, Cranston, Cumberland,
  East Providence, Foster, Glocester, Johnston, Lincoln, North Providence, North Smithfield, Pawtucket, Scituate,
  Smithfield and Woonsocket. An address there finds no parcel in this layer. Cranston publishes a layer of its own
  with owner names; it is not registered, because enrich and radius stop at the first endpoint that answers and a
  record has no per-endpoint extent, so a second city's layer would never be asked. Owner `Owner1` (non-blank on
  43,909 rows, with `Owner2` on 15,130), mailing `OwnerAddress`, `OwnerCity`, `OwnerState`, `OwnerZip`, situs
  `ParcAddress`, parcel id `PIN`; `PIN` is not unique per polygon (40,308 distinct values over 44,313 rows).
  `license` is `unknown`: the item's `licenseInfo` is blank and the only terms found are the City's GIS Data Request
  Form, a warranty and liability disclaimer ("as is, with all faults") that grants no license and states no commercial use, resale or
  attribution term. Nobody has asked the City about paid use. There is no `credit`: the terms found state no attribution requirement.
  This layer has the same buffer misread as Rutherford's: at 8 parcel centroids the 30 m point buffer matched a 98.4 m
  circle to within one polygon every time and a true 30 m circle never, so send a polygon when the distance matters.
  The record's `coverage` block is gone.

For an agent: `findCountyByFips("47149")` used to return a record with no endpoint (`coverage.reason`
`no-public-service`); it now returns this one, with `hasPublicRest: true`. So does `findCountyByFips("44007")`, which
returned a record with `coverage.reason` `attributes-missing`; read its `notes` for the 15 municipalities it does not
cover.

## 0.9.8 (2026-11-21)

Nineteen counties people asked for join the atlas: twelve with an endpoint, seven recorded with none. `totals.counties`
moves from 546 to 565, `totals.endpoints` from 522 to 535 and `totals.countiesWithEndpoint` from 494 to 506. DuPage
IL now carries the credit line its open-data licence requires. **Patch.** Data only: no type, function or field of
the package changed.

With an endpoint:

- **Madison County, Illinois** (`il-madison`, FIPS 17119): the county's ArcGIS Online `County_Parcels` layer 12,
  136,799 parcels. Owner `OWN_FULL`, mailing `OWN_ADD`, `OWN_CITY`, `OWN_STATE`, `OWN_ZIP`; situs `NUM` plus `ST_NAME`.
- **Madison County, Virginia** (`va-madison`, 51113): the county's `MadisonCo_WebGIS1` MapServer layer 22 on
  webgis.net, 9,812 parcels. Owner `AMNAME`, mailing `AMADR1` and the lines after it.
- **Kennebec County, Maine** (`me-kennebec`, 23011), a PARTIAL county: the Maine GeoLibrary statewide parcel
  service the Cumberland and York records use. Layer 10, scoped `COUNTY = 'Kennebec'`, holds 55,126 parcels in 20
  towns with no owner column; layer 9, scoped to those towns' `GEOCODE`s, is the assessor table (39,824 rows, owners
  for 13 of them). Towns that do not submit to the GeoLibrary are not covered; `notes` lists them.
- **Indiana County, Pennsylvania** (`pa-indiana`, 42063): PASDA's `IndianaCounty` layer 5, 43,993 parcels. The layer
  is labelled 202311, but its export date is 2021-05-05, so owners can lag the county by about five years.
- **Hays County, Texas** (`tx-hays`, 48209): the county's `Hays_County_Parcels` layer (Hays CAD roll), 120,913
  parcels. Split situs (`situs_num`, `situs_street`) as on Hill CAD's layer; 46 owners read `CONFIDENTIAL` with no
  flag column, a Texas Tax Code 25.025 placeholder, not a name. `license` is `unknown`.
- **Curry County, New Mexico** (`nm-curry`, 35009): the county's `Parcel_Layer` MapServer layer 0, 25,859 parcels.
  The situs pads the house number with spaces, so search on a street word. `license` is `unknown`.
- **Carroll County, Arkansas** (`ar-carroll`, 05015): the state's `Planning_Cadastre` layer 6 scoped
  `countyfips = '015'`, as the other Arkansas records are, 25,764 parcels. `maxRecordCount` is 200.
- **Limestone County, Alabama** (`al-limestone`, 01083): the county's `Limestone_Public_ISV_ReMap` layer 103,
  68,889 parcels.
- **Union County, New Jersey** (`nj-union`, 34039) and **Middlesex County, New Jersey** (`nj-middlesex`, 34023): the
  NJ parcel composite the other New Jersey records use, scoped `COUNTY='UNION'` (147,628) and `COUNTY='MIDDLESEX'`
  (243,019). Owner name and mailing address are `restricted` under Daniel's Law, as on the other eight.
- **Carter County, Tennessee** (`tn-carter`, 47019): the City of Johnson City's regional `TaxParcels` layer that
  Sullivan's record queries, scoped `COUNTYNAME='Carter County'`, 32,108 parcels. `license` is `restricted` (the
  service bars resale and reproduction without written permission), so paid lookups are off here, as for Sullivan,
  until they can run on the Tennessee Comptroller's parcel data, which allows commercial use.
- **Sedgwick County, Kansas** (`ks-sedgwick`, 20173): the county's `Op_MyLocalTaxes_Cached_SP` layer 0, 238,753
  parcels. Owner `Owner`, mailing `Owner_madd`. Kansas law (K.S.A. 45-230) bars selling lists of names and addresses
  from public records, so owner mailing lists are off on paid plans here and in Shawnee; single lookups work.

With no endpoint (each with a `coverage` block): Gordon GA (`ga-gordon`, `attributes-missing`), Genesee MI
(`mi-genesee`, `owner-data-sold`), Norfolk MA (`ma-norfolk`, `technical`, like Plymouth: `ma-statewide` still
answers for it), Washington RI (`ri-washington`, `attributes-missing`, like Kent), Warren MO and Bates MO
(`mo-warren`, `mo-bates`, `login-required`: Integrity GIS services that need a token) and Deschutes OR
(`or-deschutes`, `technical`: its joined layer answers only to table-qualified field names, which the atlas cannot
send yet).

Changed records:

- **DuPage County, Illinois** (`il-dupage`): `license` moves from `public` to `open-data`, `licenseUrl` is the Open
  Geo-Spatial Data License - DuPage County 1.0, and the record carries the statement that licence requires as
  `credit`. Show it wherever DuPage data is shown.
- **Williamson County, Tennessee** (`tn-williamson`): still no endpoint; `coverage` and `notes` now name the 2022
  copy on the county's server as well as the 2003 one, and `contact.url` is the Assessor's property search.
- **Cumberland and York, Maine** (`me-cumberland`, `me-york`): `licenseUrl` and `contact.url` pointed at a Maine
  GeoLibrary page that now answers 404; they point at the service's ArcGIS item and the GeoLibrary home.

For an agent: `findCountyByFips()` used to return `undefined` for 17119, 51113, 23011, 42063, 48209, 35009, 05015,
01083, 34039, 34023, 47019, 20173, 13129, 26049, 44009, 29219, 29013 and 41017; it now returns these records.
25021 now returns `ma-norfolk`, which has no endpoint: query `ma-statewide` for Norfolk parcels.

## 0.9.7 (2026-11-15)

A field can now declare an opt-in role, and Dooly County, Georgia, is the first record that declares any. `totals`
stay at 546 counties, 522 endpoints and 494 counties with an endpoint. **Additive.** `SearchField` gains an
optional key and the type `SearchFieldRole` is exported. Nothing is removed or renamed, and code written against
0.9.6 reads every record exactly as before: it reads Dooly's `address1` and `stdirect` as the plain columns they
were.

- **`SearchField.role`** (type `SearchFieldRole`, optional): a role the column plays beside the ones its name and
  label suggest. Read every other column as you would without it. At most one field per role on an endpoint, and
  never on an endpoint with an `ownerJoin`.
  - `"mailing-fallback"`: a second owner-mailing line. Read it ONLY when the endpoint's primary mailing column is
    blank or a placeholder such as "N/A" (never when the primary is masked, like `"*, *, * #####"`,
    `"#####-####"`, `"(***)"` or `"#, #, #"`: no letter or digit outside one trailing ZIP, and an asterisk, two or
    more "#" or a mask glyph such as a bullet or a block; never when it is withheld from you; a lone "#", "-",
    "?", "." or "~" is no mask), and ONLY when the value, invisible characters ignored, is a mailing line: a whole
    house number then a word (`"123 MAIN ST"`, `"123 1/2 MAIN ST"`; not `"1/2 INT ..."`, not numbers only), a P O
    Box or P O Drawer with its number (`"P O BOX 77"`, `"PO BOX 77"`, `"POST OFFICE BOX 77"`), or a rural route
    box (`"RR 2 BOX 15"`, `"HC 63 BOX 1"`), with no owner-entity, share, c/o or attention word on it (LLC, INC,
    INCORPORATED, CORP, CORPORATION, COMPANY, LTD, LP, LLP, TRUST, TRUSTEE(S), ESTATE, HEIRS, ET AL, ET UX, INT,
    INTEREST, OWNER(S), PERCENT, PER CENT, PCT, "%", "1 OF 2", C/O, C\O, C/0, CARE OF, ATTN, ATTENTION) and no
    word that says a value is withheld (CONFIDENTIAL, REDACTED, WITHHELD, PROTECTED, SUPPRESSED, RESTRICTED, NOT
    DISCLOSED). The words are read after Unicode NFKC and split on anything that is not a letter or digit (a
    control or zero-width character too), with a run of single letters as one word, so `"L.L.C."`, `"L L C"`, a
    fullwidth LLC and an LLC behind a NUL are LLC. A spelled-out entity word directly before a street suffix is
    part of a street name (`"123 ESTATE DR"`, `"40 TRUST RD"`, `"9 COMPANY ST"`) only when nothing follows the
    suffix, or only one unit word (APT, UNIT, STE, SUITE, FL, FLOOR, RM, ROOM) and its value, a letter or up to
    four digits or the two together (`"123 ESTATE DR APT 5"`); after any other tail it is the owner's (`"100 TEST
    FAMILY TRUST ST LOUIS MO"`, `"5 TEST TRUST CT 06001"`, `"7 TEST ESTATE PT 2"`, `"123 TEST ESTATE DR N"`).
    Bare CO is no entity word (`"123 CO RD 45"`). A c/o line or a second owner name is not the address. A county
    redaction marker on the fallback line ("CONFIDENTIAL") withholds the whole row, owner included, whatever the
    primary holds, as one in the primary would.
  - `"situs-directional"`: the directional of a site address split into a house-number column and a street-name
    column. Compose the address as house number, directional, street name, using the value only when it is a
    direction (N, S, E, W, NE, NW, SE, SW, or the word spelled out), and never into a house number and street
    that are a redaction marker ("0 CONFIDENTIAL" stays as it is, and the row is withheld). A redaction marker in
    the directional column itself withholds the whole row. Only on a column whose name or label names a
    direction ("dir", "direction" or "directional" as a word of its own, a pre, post, st or suf prefix allowed:
    `PRE_DIR`, "Street Direction"; not `DIRECTOR` or "Direct Bill Flag"), and never on one that reads as the
    owner, the parcel id, a mailing column, the house number, the street name, or a unit or suffix.
- **Dooly County, Georgia** (`ga-dooly`): `address1` is the `"mailing-fallback"` for `address2`, and `stdirect` is
  the `"situs-directional"`. On 1,255 parcels `address2` is blank and `address1` holds the line (1,053 start with a
  digit, 194 are P O Boxes, 2 are c/o lines and 6 are something else), and 1,247 of them are mailing lines under
  the rule above (every digit-led line and every P O Box); 686 parcels carry a directional, one of them a "Q" that
  is not a direction. The record's notes say the same.

For an agent: on `ga-dooly`, when `address2` is blank, read `address1` under the rule above before you report the
owner's mailing address as missing, and put `stdirect` between `house_no` and `street_nam` when you show or match
a site address.

Billing on the hosted paid paths (enrich, bulk, MCP `enrich_address`, `radius_owners`): a Dooly row whose mailing
address comes from `address1` bills as delivered, 1 unit, also where its owner is blank or a county "update in
progress" notice (before, such a row billed 0: a parcel-only row, or a refunded source-updating row). A row
withheld on a redaction marker in `address1` or in `stdirect` bills 0. A geocoded address carrying the directional
can now match a Dooly parcel exactly, and bills as any exact match does. Some rows that bill 0 before and after
change only their reason: a refunded source-updating row is now a withheld parcel-only row where a marker in
`address1` or `stdirect` withholds it, where its fallback fills the mailing beside a marker site, or where the
directional resolves a decline to a withheld parcel; a decline that the directional now resolves to a withheld or
owner-blank parcel is now that parcel-only row; and an owner-blank parcel-only row withheld on a marker in
`address1` or `stdirect` now reads as withheld (`parcel-only-owner-unavailable`, not `parcel-only-owner-blank`).
On `radius_owners`, a Dooly row with a blank parcel id and no object id is deduplicated on its owner, mailing and
site, which now carry the fallback and the directional, so two such rows that read alike before can count as two.

## 0.9.6 (2026-11-15)

Dooly County, Georgia, which a user searched for, joins the atlas with an endpoint. `totals.counties` moves from
545 to 546, `totals.endpoints` from 521 to 522 and `totals.countiesWithEndpoint` from 493 to 494. **Patch.** Data
only: no type, function or field of the package changed.

- **Dooly County, Georgia** (`ga-dooly`, FIPS 13093), on the county's own ArcGIS Online feature service
  (`https://services9.arcgis.com/x9uoDq5JB3OouaRv/arcgis/rest/services/Parcel_Regions_w_WinGAP/FeatureServer/0`),
  the standard WinGAP export that joins the tax roll to the parcel polygons: 7,344 parcels, last edited 2026-11-05.
  The owner is `lastname`, which holds the whole owner string. There is no combined site-address column: the
  situs is `house_no` (an integer) plus `street_nam`, listed as a house-number and street-name pair, with
  `stdirect`, `sttype`, `extension` and `unit` beside them. The owner mailing address is `address2` (the street on
  most rows), `address1` (a c/o line, or the street when `address2` is blank), `address3`, `city`, `state` and
  `zip_code`. `Parcel_No` is a fixed-width id padded with spaces, so query its parts exactly (`Map`, `Block`,
  `Parcel` and `SubParcel`) or match the full padded value. `license` is `unknown`: the item publishes no licence text, and the
  county's Terms of Use say only that public records are available for reuse consistent with Georgia law.

For an agent: `findCountyByFips("13093")` used to return `undefined`; it now returns this record. Trim string
values: the layer pads them to the column width.

## 0.9.5 (2026-11-14)

Three counties people searched for join the atlas. St. Mary's County, Maryland, has an endpoint; Plymouth County,
Massachusetts, and Kent County, Rhode Island, are recorded with no endpoint and a `coverage` block saying why.
Providence County, Rhode Island, keeps no endpoint, and its notes and `coverage` are corrected. `totals.counties`
moves from 542 to 545, `totals.endpoints` from 520 to 521 and `totals.countiesWithEndpoint` from 492 to 493.
**Patch.** Data only: no type, function or field of the package changed.

- **St. Mary's County, Maryland** (`md-st-marys`, FIPS 24037), on MD iMAP's statewide Parcel Points layer
  (`https://mdgeodata.md.gov/imap/rest/services/PlanningCadastre/MD_PropertyData/MapServer/0`), scoped
  `JURSCODE = 'STMA'`: 50,650 points, one per SDAT tax account. Fields: `ACCTID` (account), `ADDRESS` (site address),
  the owner mailing address (`OWNADD1`, `OWNADD2`, `OWNCITY`, `OWNSTATE`, `OWNERZIP`) and the appraised value
  (`NFMTTLVL`). **The layer has no owner-name column**, so this county answers with a mailing address and no owner
  name, and `capabilityOverrides.owner_name` is `not_published`. `license` is `open-data` and the record carries a
  `credit` line: MD iMAP's terms let the data be redistributed if the State of Maryland is acknowledged. The county's
  own parcel layer has owner names, but it answers only with table-qualified column names, which the package cannot
  query yet.
- **Plymouth County, Massachusetts** (`ma-plymouth`, FIPS 25023), no endpoint, `coverage.reason` `technical`. The
  two MassGIS layers of the `ma-statewide` record carry the county's parcels, but the only column on them that
  selects a town exactly is the numeric `TOWN_ID`, and a county `scopeWhere` takes a quoted list only. The notes
  list the county's 27 towns by `TOWN_ID` and the counts that filter gives. The `ma-statewide` record is unchanged
  and still serves the whole state. `findCountyByFips("25023")` used to return `undefined`; it now returns this
  record.
- **Kent County, Rhode Island** (`ri-kent`, FIPS 44003), no endpoint, `coverage.reason` `attributes-missing`.
  RIGIS's statewide Tax Parcels layer
  (`https://risegis.ri.gov/hosting/rest/services/RIDEM/Tax_Parcels/MapServer/0`) holds 68,877 Kent parcels, but it
  carries only the plat-lot id and the town code, with no owner, site address or mailing address. The service calls
  its licence "semi-restricted", and no published terms say what that allows.
- **Providence County, Rhode Island** (`ri-providence`, FIPS 44007) keeps no endpoint. Its notes said RIGIS hosted
  only municipal metadata and the state parcel server was unreachable; they now describe the same Tax Parcels
  layer as Kent's, and `coverage.reason` moves from `service-down` to `attributes-missing`, checked 2026-11-14.

For an agent: `findCountyByFips` now answers for 24037, 25023 and 44003. An attribute search on St. Mary's must
AND the endpoint's `scopeWhere`, or it reads the whole state. St. Mary's publishes no owner name; ask the county
assessor for one. For Plymouth, Kent and Providence, `coverageAnswer` gives the reason and a request body. For a
Plymouth County address, the `ma-statewide` record's layers still answer.

## 0.9.4 (2026-11-14)

Nine New York records are re-pointed to the state's new server. `totals.counties` stays at 542 and
`totals.endpoints` at 520. **Patch.** Data only: no type, function or field of the package changed.

- **New York's state tax parcel layer** moved hosts. New York's ITS GIS office retired its legacy server
  (`gisservices.its.ny.gov`) on 2026-11-13 and every URL on it now answers "Service ... not started". The same
  service, `NYS_Tax_Parcels_Public` MapServer layer 1, lives at
  `https://nysgeohub.ny.gov/arcgis/rest/services/Parcels/NYS_Tax_Parcels_Public/MapServer/1` (note the added
  `Parcels/` folder). The layer index and the field names (`PRIMARY_OWNER`, `ADD_OWNER`, `MAIL_ADDR`,
  `PARCEL_ADDR`, `SWIS_SBL_ID`, `PRINT_KEY`, `COUNTY_NAME`) are unchanged. `maxRecordCount` is 2000, JSON, GeoJSON
  and PBF are supported, and the server echoes the request `Origin`, so `corsEnabled` is now `true`. Each
  record's `url`, `sampleQuery` and `licenseUrl` move, and `lastVerified` is 2026-11-14 on all nine: Bronx
  (`ny-bronx`), Kings (`ny-kings`), New York (`ny-new-york`), Queens (`ny-queens`), Richmond (`ny-richmond`),
  Onondaga (`ny-onondaga`), Suffolk (`ny-suffolk`), Westchester (`ny-westchester`) and Cayuga (`ny-cayuga`). Each
  scoped owner search answered anonymously with ten rows on 2026-11-14, and Cayuga counts 39,127 parcels.
- The ArcGIS Online copy of the same layer (`services6.arcgis.com`, `NYS_Tax_Parcels_Public` FeatureServer layer 1,
  org NYSGIS_GPO) is unchanged and still answers.

For an agent: a New York county lookup that used the state server now reads `nysgeohub.ny.gov`. If your code pinned
the old host, or built a URL from it, change it to the new one: the old host no longer answers.

## 0.9.3 (2026-11-13)

One county is re-pointed to a live server and two lose their endpoint. `totals.counties` stays at 542;
`totals.endpoints` moves from 522 to 520 and `totals.countiesWithEndpoint` from 494 to 492. **Patch.** Data only:
no type, function or field of the package changed.

- **Pinal AZ** (`az-pinal`, FIPS 04021), re-pointed to the county's own server. The old endpoint,
  `rogue.casagrandeaz.gov` (the City of Casa Grande's mirror), is retired and now redirects to the city's homepage.
  The record's endpoint is `https://gis.pinal.gov/mapping/rest/services/TaxParcels/FeatureServer/3` (was
  `.../Pinal_County_Parcels/MapServer/0`), `serviceType` `FeatureServer`, `layerIndex` 3, `maxRecordCount` 2000,
  288,912 parcel records, last updated 2026-11-10. **The column names change back to the short forms**: `PARCELID`,
  `OWNERNME1`, `OWNERNME2`, `SITEADDRESS`, `PSTLADDRESS`, `PSTLCITY`, `PSTLSTATE`, `PSTLZIP5`, `PSTLZIP4`, `CVTTXCD`,
  `CVTTXDSCRP`, `USECD`, `USEDSCRP`, `CLASSCD`, `CLASSDSCRP` and `PRPRTYDSCRP` replace `Parcel_Identification_Number`,
  `First_Owner_Name`, `Second_Owner_Name`, `Site_Address`, `Postal_*`, `Tax_District_*`, `Assessing_Use_*`,
  `Property_Class*` and `Property_Description`. The layer has no lowest-parcel-id column, so
  `Lowest_Parcel_Identification_Number` is gone. Read the field by its `label`, not its name. The owner name, the
  owner mailing address and the other roles are all still published.
- **Kent MI** (`mi-kent`, FIPS 26081), endpoint removed: `hasPublicRest` is `false`, `endpoints` is `[]` and
  `coverage.reason` is `login-required`, checked 2026-11-13. Around 2026-11-12 the county locked its ArcGIS server:
  the registered `ParcelsWithCondos` layer and the `OpenData` folder answer ArcGIS error 499 `Token Required`, and
  the parcel service is no longer in the anonymous service list. No statewide Michigan parcel layer with owner
  names was found. The record's older "server offline, recheck around 2026-07-06" note is replaced.
- **Montgomery TN** (`tn-montgomery`, FIPS 47125), endpoint removed: `hasPublicRest` is `false`, `endpoints` is
  `[]` and `coverage.reason` is `technical`, checked 2026-11-13. The county's server answers a home connection
  with 200 and our hosted servers with HTTP 403 every time (1,830 failed probes, no success), so it cannot be
  served from a cloud host. A caller on its own machine can still reach the layer directly.

For an agent: a lookup for Kent or Montgomery now returns the `coverage` answer (no public data we can serve, with
the county's contact and a request path) in place of an endpoint, and a Pinal lookup reads the county's server.

## 0.9.2 (2026-11-12)

Three new records with no endpoint. `totals.counties` moves from 539 to 542. Endpoints and counties with an
endpoint stay at 522 and 494, and no field, type or capability moved.

- **Johnston OK** (`ok-johnston`, FIPS 40069), `coverage.reason` `no-public-service`. The county publishes no
  parcel query service: the Assessor's records are on vendor search pages. The state's Statewide Parcels data on
  okmaps.org is offered for viewing only ("DATA IS NOT AVAILABLE FOR DOWNLOAD"), on a GeoServer and not an
  ArcGIS REST service, and it carries an owner name and a parcel id with no mailing or site address. This is not
  Johnston County, North Carolina (`nc-johnston`, FIPS 37101), which has an endpoint.
- **Matanuska-Susitna Borough AK** (`ak-matanuska-susitna`, FIPS 02170), `coverage.reason` `licence-restricted`.
  The Borough publishes a parcel layer with owner names and mailing addresses under a licence that restricts
  passing the data to third parties without its written authorization, which we do not have. The notes quote
  the licence and give its URL.
- **Vigo IN** (`in-vigo`, FIPS 18167), `coverage.reason` `no-public-service`. The county publishes parcels
  through a Beacon search with no public query service, and the IndianaMap statewide layer carries no owner name
  for it. The county's GIS data terms also bar commercial use without written authorization, which we asked for
  on 2026-11-02.

## 0.9.1 (2026-11-11)

One county is added, and it is the first whose owners come from a joined table. `totals` move from 538 counties,
521 endpoints and 493 counties with an endpoint to 539, 522 and 494.

**Patch.** Data only: no type, function or existing record changed.

- **Sussex County, Delaware** (`de-sussex`, FIPS 10005) is the first record that carries `ownerJoin` (declared
  in 0.9.0). Its parcel layer, `Parcels_PIN/MapServer/0`, has the polygons and the parcel id in `Name`, and no
  owner. The owner rows are in table 1 of the same service, `OwnershipInformation`, keyed by `PIN`: a parcel's
  owners are the table rows whose `PIN` equals the parcel's `Name`.
  - The endpoint's `searchFields` lists `Name` alone. The table's eight columns are in `ownerJoin.fields`, so
    code that ignores `ownerJoin` sees a layer with a parcel id and no owner, which is true of the layer.
  - The owner name is `FULLNAME`, and `Second_Owner_Name` holds a second owner. The owner's mailing address is
    split over four columns: `MAILINGADDRESS` is the street line, and the city, state and ZIP are `CITY`,
    `STATE` and `ZIPCODE`. Read each column's `label`.
  - `multiple` is `"rows"` and `maxRowsPerKey` is 1000. About a fifth of the table's rows carry an assessment
    unit, so one parcel can hold several ownership rows, and one PIN holds more rows than the table returns to
    one query. `rowIdField` is `PINWASSEMENTUNIT`, which is not unique.
  - Some parcels have no row in the table. Treat them as parcels with no owner on record, not as an error.
  - The layer publishes no site address, so the record answers a search by PIN and a lookup by location.
  - The service states no licence, so `license` is `unknown`. Its copyright text, `Sussex County Government`, is
    the record's `credit`.
- **What the hosted API returns for this county.** A paid radius list carries the owner name and the mailing
  street line. The city, state and ZIP stay in the county table's columns and are not joined onto that line. The
  hosted answers read the joined table too: they send no capability block for Sussex's owner name or owner
  mailing address, which is how they mark a field plainly available, and an enrichment row says
  `owner_data_available: true`. A single-address lookup or a bulk row still returns `source-incomplete` for
  Sussex, because the layer has no site address to match.
- **No function in this package reads `ownerJoin.fields`.** `reviewedCapability` returns reviewed records only,
  as before, and `buildParcelLookupDeepLink` reads the layer's own `searchFields`. Read the owner columns from
  `endpoint.ownerJoin.fields`.
- The registry's validator gains one rule for a record with an `ownerJoin`: an owner's notice must be matchable
  on it. The layer's `parcelKey` column has to read as a parcel id, and the table's `key` column must not read
  as an address or a name.

## 0.9.0 (2026-11-10)

Two record shapes are declared for counties whose owner data does not sit on the parcel layer itself. **No record
uses either yet**, so the data is the 0.8.1 data and `totals` stay at 538 counties, 521 endpoints and 493 counties
with an endpoint.

**Minor.** Two exported types gain optional keys and one function is added. Nothing is removed or renamed, and
code written against 0.8.x reads every record exactly as before.

- **`ownerJoin`** (type `OwnerJoin`, optional on an endpoint): the owner rows live in a separate TABLE of the same
  service, joined to the parcel polygons by a key. The polygons carry `parcelKey`, the table at `url` carries
  `key`, and a parcel's owners are the table rows whose `key` equals its `parcelKey` value. The table has no
  geometry: query it by key only (`<key> IN (...)`), never spatially, and check that each returned row's key is one
  you asked for.
  - The table's columns are listed in `ownerJoin.fields` only, never in the endpoint's `searchFields`. A reader
    that ignores `ownerJoin` therefore sees a layer with a parcel id and no owner, and cannot ask the parcel layer
    for a column it does not have.
  - `orderField` (required) is a unique, stable column of the table: send it as `orderByFields` whenever you send
    `resultOffset`, or a paged read can repeat a row or skip one.
  - `multiple: "rows"` says a key with several rows stands for several ownership records, and it always comes with
    `maxRowsPerKey`, an integer from 1 to the table's `maxRecordCount`: a key with more rows than that has no owner
    you can state (one key can hold more rows than a query returns). Without `multiple`, treat any key with
    several rows that way.
  - `rowIdField` (optional) labels the rows of one key, an assessment unit for example. It is not unique, so
    de-duplicate the rows of one key by the owner and mailing content you read, never by this column.
- **`wireName`** (optional on a `SearchField`): the column's fully qualified name on a layer that answers with
  `table.column` names, while `name` stays the bare last segment. The registry's validator refuses `wireName` on
  every record until a later release, so **`name` is still the literal query column for every record today**.
- **`queryFieldName(field)`** returns `field.wireName ?? field.name`: the column to send in a `where` clause or
  `outFields`, and the key to read back off a row. It returns `name` for every field today. Build queries through
  it and nothing needs to change when a record carries a `wireName`. Keep reading `name` and `label` to decide
  what a column is.
- The registry's validator now holds a record with an `ownerJoin` to these rules, among others:
  - the two field lists share no name, and `ownerJoin.fields` names no column twice, letter case ignored;
  - the parcel layer's own `searchFields` read as carrying no owner and no mailing column;
  - the table is another layer of the endpoint's own service: the same host and the same service path, with
    `MapServer` and `FeatureServer` read as one service. A table in another service on the same host is refused;
  - no endpoint `url` names a layer that an `ownerJoin.url` names. Two URLs name one layer when they have the same
    service and the same layer number, so the `/FeatureServer/1` spelling of a `/MapServer/1` table counts as that
    table, and letter case, the scheme and a trailing slash do not make a second layer;
  - an endpoint that carries `sharedService: true` carries no `ownerJoin`.
- A layer URL has one spelling, on `url` and on `ownerJoin.url` alike: the validator refuses a layer id with a
  leading zero (`/MapServer/01`), a `%` escape in the path and a host that ends in a dot. No existing record used
  one, so no `url` changed.

## 0.8.1 (2026-11-10)

Wording in `notes`, and one new record with no endpoint. `totals.counties` moves from 537 to 538. Endpoints and
counties with an endpoint stay at 521 and 493, and no field or capability moved.

- **New record with no endpoint**: Sullivan IN (`in-sullivan`, FIPS 18153), with a dated note. The county
  publishes parcels through a ThinkGIS web map with no query service we could find behind it, and the IndianaMap
  statewide layer carries no owner name for it, so `coverage.reason` is `no-public-service`.
- **Sample rows in notes**: the notes on 45 older records no longer quote a private owner from a sample row,
  whether a person, a trust or an LLC. Each still names the parcel id or says that the query returned rows, and a
  note that showed the owner format now shows it with placeholders (`'LAST, FIRST M'`).
- **Street addresses in notes**: the notes on 29 records, 6 of those 45 among them, no longer give a street
  address taken from a sample row. A note that showed the address format now shows it with a placeholder
  (`123 EXAMPLE RD`). An address stays where the note names a county, a city or a public landmark as the owner,
  or where it is a county office's contact address.
- **No-endpoint notes** on eight records now end with how to be told when the county is served: "Request this
  county with an email address and we will send you one email when we serve it." They are Lehigh PA, Butler PA,
  Delaware IN, St. Joseph IN, DeKalb IN, White IN, Lancaster SC and the new Sullivan IN.

## 0.8.0 (2026-11-10)

Twenty-two county records are added, York SC's owner data is served and Gwinnett GA's endpoint is retired.
`totals` move from 515 counties, 509 endpoints and 481 counties with an endpoint to 537, 521 and 493.

**Minor.** No exported type changed. Four records change shape: `ga-gwinnett` now has no endpoint
(`hasPublicRest: false`), and `tn-hamilton`, `al-mobile` and `wi-brown` point at new URLs with new field names. The
dropped URLs are in the former-layers map, so a lookup by an old URL still resolves to its county.

- **New counties with owner data**: Baltimore City MD (`md-baltimore-city`, the city's RealProperty_OB layer, CC
  BY 3.0 credit), Effingham GA (`ga-effingham`), Hubbard MN (`mn-hubbard`), Fairbanks North Star AK
  (`ak-fairbanks-north-star`), Randolph AR (`ar-randolph`, the statewide layer scoped to the county; owner mailing
  reads `not_published`), Creek OK (`ok-creek`), Jasper MO (`mo-jasper`) and Muskegon MI (`mi-muskegon`).
  - **Creek OK** is served from INCOG's (Indian Nations Council of Governments) Parcels_CreekCo layer and credits
    the Creek County Assessor and INCOG with INCOG's disclaimer in full. INCOG labels the layer "last updated July
    2023", but its rows carry 2026 sale dates (2,564 of them, the latest 09/30/2026), and `dataVintage` says so.
    The homestead, freeze and cap columns are not listed.
  - **Jasper MO** is served from the City of Joplin GIS's republish of the county's parcels, an item the City has
    not listed publicly. The county's own hub copy stops at 2022. The item's licence text is the credit.
  - **Muskegon MI** is served under the county's GIS Data Download / Use Agreement (v2026), which UrbanKit accepted
    on 2026-11-10, its indemnity clause included. Its `credit` is the clause 8 notice word for word; its `notes`
    carry the clause 5 disclaimer word for word and say the licence is revocable and that the county may charge for
    the data in future (clause 9). `license` is `public` with `licenseUrl` set to the agreement: the enum has no
    value for a conditional licence, and `restricted` would read as "do not use" where the county grants use,
    reproduction and distribution. The clause 5 disclaimer is also in the site's Terms of Service, section 4.
- **New counties without owner names**: Passaic NJ and Sussex NJ (`nj-passaic`, `nj-sussex`, on the Ocean
  pattern), and Napa, Placer and Tuolumne CA (`ca-napa`, `ca-placer`, `ca-tuolumne`, on the Nevada pattern;
  Tuolumne carries its ODbL credit).
- **New records with no endpoint**, each with a dated note: DeKalb IN and White IN (Beacon only), Spalding GA (its
  layer has parcel ids only), Shiawassee MI (the county sells the countywide layer and redistribution needs its
  written consent), and the counties whose terms need their permission: Delaware IN (county code 1-7-32(C)),
  St. Joseph IN (a data usage agreement and a fee per layer), Lehigh PA ("For use in Lehigh County Domains only"),
  Lancaster SC (sold by ordinance) and Butler PA, which we asked on 2026-11-10.
- **York SC** (`sc-york`): the county answered on 2026-11-03 that its parcel data is open data for public use, so
  the `permission_pending` overrides and the `ownerFieldNote` are gone and `owner_name` and
  `owner_mailing_address` read `available`. Both carry the S.C. Code 30-2-50 notice as an available statute basis
  in `capabilityOverrides`, the notes state it, and since this release the `credit` ends with it too, so the
  notice travels with every lookup, radius and enrich answer that carries the credit.
- **Gwinnett GA** (`ga-gwinnett`): the county portal's licence limits its GIS data to internal use by the
  recipient, not for distribution or sale, so the endpoint is removed and `coverage.reason` is
  `licence-restricted`. The registry's earlier `license: "public"` for this layer was wrong.
- **Hamilton TN** (`tn-hamilton`): the parcels moved from mapsdev.hamiltontn.gov (which no longer answers) to the
  county's Parcels MapServer on gis.hamiltontn.gov, with owner names and the owner mailing address; the contact is
  the county GIS mailbox.
- **Mobile AL** (`al-mobile`): MCRC_Public_Parcels layer 1 (layer 0 is now road centerlines). **Brown WI**
  (`wi-brown`): ParcelPolygons MapServer 20 on the county's new server, with its new field names. The endpoint
  carries `confidentialFlag` (`Confidential`, `"1"`, safe value `0`): the county publishes "NOT AVAILABLE" in the
  owner cells of its 320 flagged rows, and the flag keeps those rows withheld if it stops. The `sampleQuery`
  requests the column and carries both clauses.
- **Notes rewritten** for Jackson MO (the county does not publish current owner names on its open layers and sells
  them; we asked the county on 2026-11-10), Dutchess NY (the state's tax parcel centroid points carry Dutchess
  owners; not served yet), Montgomery TN (the layer now publishes owner columns; they stay unlisted for now),
  Edmonson KY, Iron MI, Garfield OK and Loudoun VA.
- **Sample rows in notes** name a parcel id only. The Mobile AL and Randolph AR notes no longer quote an owner
  name or address from a sample row, and the Baltimore City MD note no longer quotes an owner name.

## 0.7.2 — 2026-11-02

Nevada County CA's owner mailing addresses are served, and Hamilton County IN's refusal is recorded. `totals` are
unchanged.

**Patch**: no exported type changed. A caller that reads `owner_mailing_address` for `ca-nevada` now gets
`available`, not `restricted` with a `permission_pending` basis. A caller that reads `owner_name` or
`owner_mailing_address` for `in-hamilton` still gets `restricted`, now with a `county_cited_statute` basis, not
`permission_pending`.

- **Hamilton County IN** (`in-hamilton`, FIPS 18057): the county's GIS office answered on 2 November 2026 that
  county data may not be used behind a pay service, under the county's GIS terms of service and Hamilton County
  Ordinance 11-26-07-B, Section 5 (Ind. Code 5-14-3-3(e)), which the county also reads as barring use of its mailing
  lists or addresses to sell, advertise or solicit. `owner_name` and `owner_mailing_address` stay `restricted`, now
  with a `county_cited_statute` basis attributed to Hamilton County, Indiana (the 0.7.1 `permission_pending` basis
  said we were still asking). The columns stay documented and not searchable, `ownerFieldNote` and `notes` say the
  county declined, and paid lookups for the county stay off. The 0.7.1 instructions to switch Hamilton back on no
  longer apply.

- **Nevada County CA** (`ca-nevada`, FIPS 06057): the county's GIS Division answered on 2 November 2026 that we
  may use the publicly available data from its Open Data Portal as we described, as long as we abide by the
  CC BY 4.0 licence. Our question was whether we may show owner mailing addresses without names, and the
  county's "Parcel Information" item carries them, so the `owner_mailing_address` override is removed and the
  field reads `available`. `MailingAddress` and `MailPO_Zip` stay documented and not searchable. The owner name
  stays `not_published` (`endpoint_schema`): the county does not distribute it.
- **`credit`** for `ca-nevada` now carries the county's disclaimer after the CC BY 4.0 attribution, word for word
  as the county asked: "Every reasonable effort has been made to assure the accuracy of the maps and data
  provided ..." (782 characters in all).
- The validator's cap on `credit` (`CREDIT_MAX` in `scripts/atlas-rules.mjs`) moves from 600 to 900 characters so
  that statement is not shortened; it stays under the CSV reader's 1,000-character cell cap. The site's label
  sheet tool (`CsvToLabelsPage`) joins a file's `Data credit` values under the same cap, now 900.
- **Billing on the hosted API** (the site, not this package): a Nevada row now carries `mailing_address` while the
  layer has no owner name, so it bills as mailing-only; those rows were free while withheld.

## 0.7.1 — 2026-11-02

Hamilton County IN's owner data is withheld while we ask the county for permission. `totals` are unchanged.

**Patch**: no exported type changed. A caller that reads `owner_name` or `owner_mailing_address` for
`in-hamilton` now gets `restricted` with a `permission_pending` basis.

- **Hamilton County IN** (`in-hamilton`, FIPS 18057): `owner_name` and `owner_mailing_address` are `restricted`
  (`permission_pending`, citation Hamilton County Ordinance 11-26-07-B, Section 5, and Ind. Code 5-14-3-3(e)).
  The county's GeoHub terms quote the ordinance: only those the County authorizes may deliver or sell county
  information for commercial purposes. We asked the county GIS Office on 2 November 2026. `DEEDEDOWNR`,
  `OWNNAME`, `OWNADDRESS` and `OWNCITY` stay documented but are not searchable while withheld, and the sample
  query searches the site address (`LOCADDRESS`). `OWNADDRESS` and `OWNCITY` are relabelled "Owner Mailing
  Address" and "Owner Mailing City" (the layer also carries `OWNSTATE`, `OWNZIP` and `OWNCOUNTRY`), so the
  mailing address now reads as documented; 0.7.0 reported it `not_published`.

To switch Hamilton back on when the county authorizes it, delete both `capabilityOverrides` entries and the
`ownerFieldNote`, set the four columns searchable again, and drop the ORDINANCE FOUND paragraph from `notes`.

## 0.7.0 — 2026-11-01

Three counties join with their owner data withheld while we ask each county for permission, three more join
with their owner data served, and `CapabilityBasisType` gains a member. `totals` move to 515 counties, 509 endpoints
and 481 counties with an endpoint.

**Minor, not patch**, because an exported union widened: `CapabilityBasisType` adds `"permission_pending"`, so
code that switches exhaustively over the basis type has a new case to handle. 0.6.0 is the precedent (a
widened public type shipped as a minor). The README's `^0.x` advice means `^0.6.x` ranges stay on 0.6.48;
move to `^0.7.0` to receive these counties.

- **`permission_pending`** (new `CapabilityBasisType`): a claim we make about ourselves. The county publishes
  this field; we have asked it for permission to use it and withhold the field until it answers. It says
  nothing about the law or the county's policy. It always comes with `status: "restricted"`, on a field the
  layer documents, with no `attributedTo` (the claim is ours) and a `sourceUrl`; the `note` says when we
  asked. When the county says yes, the override is removed and the field reads `available`.
- **Nevada County CA** (`ca-nevada`, FIPS 06057): the county's `web_public/parcel_mail_situs_external`
  MapServer layer 0, 68,134 rows (64,349 APNs) with APN, site address, use code, zoning, general plan and
  assessed values, under CC BY 4.0 (`credit` carries the attribution). The service hides owner names, so
  `owner_name` is `not_published` (`endpoint_schema`). It publishes the owner mailing address, and
  `owner_mailing_address` is `restricted` (`permission_pending`): we asked the county on 1 November 2026
  whether we may show mailing addresses without names.
- **York County SC** (`sc-york`, FIPS 45091): the county's hosted `Parcels` FeatureServer layer 0, 134,504
  parcels with tax map number, property address, land use, acreage, appraised value and last sale. The layer
  publishes owner names and mailing addresses; `owner_name` and `owner_mailing_address` are both `restricted`
  (`permission_pending`, citation S.C. Code 30-2-50): we asked the county on 1 November 2026 for written
  permission to use them. `Owner1` and `MailAddr1` are documented but not searchable while withheld, and the
  sample query searches the situs. `credit` names the source and carries the item's disclaimer.
- **Massac County IL** (`il-massac`, FIPS 17127): the Supervisor of Assessments' hosted `ReachParcels` layer 0,
  10,827 parcels, 10,628 with an owner (`Owner`) and 10,626 with a mailing address (`MailingAddress`). Licence
  `unknown`. The layer also carries owner exemption columns (`SeniorFreeze`, `ElderyHomeowner`, `DisabledPerson`,
  `ReturningVet`, `DisabledVet*`, `ExemptAmt1`): none is listed in `searchFields`, and the free tools drop them.
- **Boone County IN** (`in-boone`, FIPS 18011): the county's own `Boone_County_Parcel` layer 1, 45,933 parcels
  with parcel number, state parcel ID, site address, subdivision and acreage. The layer publishes owner names
  (`name`) and mailing lines (`add1` to `add3`); `owner_name` and `owner_mailing_address` are both `restricted`
  (`permission_pending`, citation Boone County Code 34.24(F) and Ind. Code 5-14-3-3(e)): the county code lets
  only those the County Council authorizes deliver or sell information from the county's GIS data, and we
  asked the county on 2 November 2026 for permission. `name` and `add1` are documented but not searchable
  while withheld, and the sample query searches the site address. Licence `unknown`.
- **Adams County PA** (`pa-adams`, FIPS 42001): the county's `Parcel_Owners` MapServer layer 0, 46,935 parcels,
  46,677 with an owner (`SHORT_NAME`). The layer has no mailing address, so `owner_mailing_address` is
  `not_published` (`endpoint_schema`). Licence `unknown`.
- **Cayuga County NY** (`ny-cayuga`, FIPS 36011): the NYS ITS statewide tax parcel layer filtered with
  `COUNTY_NAME='Cayuga'`, on the NYSGIS mirror and the state server, 39,127 parcels, 36,936 with a mailing
  address. Same shape as Onondaga.
- **New York statewide-layer records** (Bronx, Kings, New York, Queens, Richmond, Onondaga, Suffolk, Westchester
  and Cayuga): `SWIS_SBL_ID` now comes before `PARCEL_ADDR` in each record's `searchFields`. The classifier's
  parcel id role used to land on `PARCEL_ADDR`, a street address, so paid rows for these counties now return the
  SBL as `parcel_id`, not the street address. Only the column order changed; no column was added or removed.
- **`buildParcelLookupDeepLink`** no longer hints a column the record marks `searchable: false` as the owner
  `fieldHint`, so a link for York County SC (whose owner columns are withheld) carries no hint.

Switching owner data on, when a county says yes: for Nevada, delete `capabilityOverrides.owner_mailing_address`
and the withholding sentences of `ownerFieldNote` and `notes`; for York, delete both `capabilityOverrides`
entries and the `ownerFieldNote`, drop the withholding sentence from `notes`, and set `Owner1` and `MailAddr1`
searchable again; for Boone, the same with `name` and `add1`, and `notes` says which sentences to drop. Switching them on will come in a later 0.7.x release, which moves the package version with
the data. For Nevada it also changes billing on the hosted API: its mailing-only rows, free while withheld,
become billable.

## 0.6.48 — 2026-11-01

Three counties join, one more is served, three are recorded as not served, and six existing records change.
`totals` move to 509 counties, 502 endpoints and 475 counties with an endpoint. No type changes.

- **San Mateo County CA** (`ca-san-mateo`, FIPS 06081): the Assessor's `ACRE/ACTIVE_PARCELS` MapServer layer
  0, 235,492 parcels with APN, site address and city. The layer has no owner name and no mailing address, so
  `owner_name` and `owner_mailing_address` are `not_published`. The credit carries the county's disclaimer
  and its required statement.
- **Isle of Wight County VA** (`va-isle-of-wight`, FIPS 51093): the county GIS Department's own hosted
  `IOW_Parcels` layer, 22,276 parcels, 22,124 with an owner (`NAME1`). Licence `unknown`: the only published
  term is an as-is, no-warranty statement.
- **Bureau County IL** (`il-bureau`, FIPS 17011): the Supervisor of Assessments' hosted
  `BureauParcels_polygons` layer 29, 27,933 parcels, 27,675 with an owner (`PrimaryNam`). Licence `unknown`.
  Its mailing column `PrimaryAdd` joins the street and the city, state and ZIP with `~`; the hosted API, the
  hosted MCP and the site's paid lists serve it as one line separated by `, `, and a value that is only
  separators is no mailing address and is not billed.
- **Pierce County WA** (`wa-pierce`) is now served, owner-less: the county's `Tax_Parcels` FeatureServer layer
  0, 340,158 rows with parcel number, site address, taxpayer mailing address, use and values. The county
  removes taxpayer names from its public requests, so `owner_name` stays `not_published` and the coverage
  block is gone. `City_State` is the taxpayer's mailing city, not the site city. `Business_Name` is, in the
  county's words, "A commercial property business name, or mobile home park name", maintained by its
  commercial appraisers, and the county adds: "Business names are determined by the appraiser and may be set
  to be the parcel owner, rather than the name of a strip mall or a specific business." It is not
  searchable. The credit carries the county's required disclaimer.
- **Not served, with a stub each**: Henry County VA (`va-henry`; its map opens only behind a terms checkbox),
  Edmonson County KY (`ky-edmonson`; qPublic only) and Alcona County MI (`mi-alcona`; Beacon and BS&A only).
  Each carries a `coverage` block with reason `no-public-service`.
- **Corrections**: Webb County TX (coverage reason `login-required` becomes `no-public-service`: the district's
  map portal reads the vendor's own tokened API), Loudoun County VA (contact `mapping@loudoun.gov`, new
  notes), Columbia County PA (the county's web map exists, the service behind it needs a token; contact URL
  is the parcel viewer), Polk County OR (`license` is now `restricted` and the Taxlots item's licence is
  recorded: derivative products are encouraged, copying and selling the data is prohibited) and Sullivan
  County TN (its notes said Tennessee has no statewide parcel layer; the Comptroller publishes one that is
  not licensed for commercial use, so it is not registered).

## 0.6.47 — 2026-10-26

No data change. The hosted API, the hosted MCP and the site's free tools now read `safeValues`: they keep
a flagged layer's row only when its flag cell is one of the listed safe values and, trimmed and
upper-cased, holds no marker value anywhere in it, whatever the marker's length. Every other row is
withheld as `county-redacted`, a NULL cell included, and so is every row of a layer whose flag lists no
safe values. That is the rule this package's README has advised since 0.6.46, up to padding: trailing
U+0020 spaces are ignored on both sides of a string safe value, and an integer safe value also matches
text that trims (JavaScript `trim`) to its decimal form, so the hosted reader also keeps unpadded or
whitespace-wrapped forms of a safe cell. None of those forms can carry a marker: the marker test reads the
cell itself, and validate-atlas refuses a safe value that holds one. On the 2026-10-25 measurements that
newly withholds Harris's 5,235 and Collin's 15,003 NULL-flag rows; Ector is unchanged. A withheld row is
never billed: PAYG never meters it, and a plan unit reserved before the row was found withheld is refunded.
When that refund cannot be confirmed, the unit still counts against the quota and the response says so
(`plan_quota.refund` on `enrich_address`, `refunded: false` on a bulk row, radius's `charged`). A pay-as-you-go replay of an MCP `enrich_address` operation already paid returns the stored result as it would be served today, withheld when its county now withholds it, keeping the original `billed`, `operation_id` and charge and charging nothing new. When the stored result's county cannot be established, that replay is withheld as `county-unresolved`, with owner, mailing address, site address, parcel id and its county fields null where the stored result has them (a field it lacks stays absent). When the fresh lookup is itself withheld as `county-redacted`, that is the reason returned instead, and the same fields stay withheld. The README and the `ConfidentialFlag` comment no longer say the hosted reader serves a NULL
cell as unflagged.

## 0.6.46 — 2026-10-26

Every confidential-flagged record now lists the exact raw cells its layer holds for an UNFLAGGED owner, and
the advised `where` keeps only those. `ConfidentialFlag` gains `safeValues?: Array<string | number>`
(optional in the type so older data still type-checks; present on all three flagged records). `totals` are
unchanged.

### Why: a contains test in SQL cannot be trusted on every backend

The 0.6.44 clause `CAST(<field> AS VARCHAR(255)) NOT LIKE '%<value>%'` is a contains test written in SQL,
and an adversarial review showed it cannot match the JavaScript rule (trim, upper-case, contains) on every
county backend: non-ASCII upper-casing, an embedded NUL that stops `LIKE`, the 255-character cast and mixed
encodings can each let a flagged cell read as clean. The fix is fail-closed: AND `<field> IN (<safeValues>)`,
so a row survives only when its raw cell is exactly a value measured as safe, whatever the backend does with
text. The rule for consumers: keep a row only if its raw cell equals a listed safe value AND the cell,
trimmed and upper-cased, contains no marker value; a NULL or missing cell is flagged.

### The measured safe values

Measured live 2026-10-26 with `returnDistinctValues` (complete lists, `exceededTransferLimit` false):

- **Harris** (`tx-harris`, `confidential_flag`, a string): `["          ", "N         ", "NNN       ",
  "NNNNNNNNNN"]`, every entry ten characters (ten spaces; `N` and nine spaces; `NNN` and seven spaces; ten
  `N`s).
- **Collin** (`tx-collin`, `GIS_DBO_AD_Entity_confidential_`, a string): `["F"]`.
- **Ector** (`tx-ector`, `conf_flg`, a small integer): `[0]`, a JSON number.

`<field> IN (<safeValues>)` keeps exactly the rows the 0.6.44 clause keeps (Harris 1,541,671; Collin 435,783;
Ector 77,042), and the two ANDed together keep the same counts.

### The flagged records' sample queries carry both clauses

Each `sampleQuery` appends ` AND <field> IN (...)` inside its `where`, after the CAST clause. Strings are
single-quoted with `'` doubled, integers bare, joined by `, ` in the listed order; the column is not cast and
not upper-cased:

- **Harris**: `... AND confidential_flag IN ('          ', 'N         ', 'NNN       ', 'NNNNNNNNNN')`
- **Collin**: `... AND GIS_DBO_AD_Entity_confidential_ IN ('F')`
- **Ector**: `... AND conf_flg IN (0)`

Each record's `notes` gives the same clause. The published directory CSV/JSON probe, the site's owner-search
examples and the `llms-full.txt` line for these counties carry it too.

`validate-atlas` now fails a `confidentialFlag` without a non-empty `safeValues`; a safe value that is neither a
printable-ASCII string without a backslash (`/^[\x20-\x5b\x5d-\x7e]*$/`, padding and the empty string
allowed; a backend that reads `\` as an escape would end the literal early) nor a safe integer; a
repeated safe value; a safe value that is itself flagged (trimmed and upper-cased, it contains a marker
value, so listing it would let a flagged row through); a `sampleQuery` whose `where` does not end with both
clauses; and two registrations of one layer whose `safeValues` differ. The hosted reader
(`isConfidentialFlagged`) does not read `safeValues` yet.

## 0.6.45 — 2026-10-25

Two counties join, each with a searchable owner-name field: Stafford County, Virginia (`va-stafford`, FIPS
51179) and Carroll County, Ohio (`oh-carroll`, FIPS 39019). `totals` move to 503 counties, 498 endpoints and
471 counties with an endpoint. No type changes.

- **Stafford VA**: the County GIS Office's own ArcGIS Server, `WebApp/WebApp_Parcels` MapServer layer 0, 61,280
  parcels, 61,096 with an owner (`Owner1`), owner mailing address in `Own_Street`, `Own_City`, `Own_State` and
  `Own_Zip`, parcel number `PARCEL_ID_NSP`. The coordinate system is Virginia North feet, so a point query
  sets `inSR=4326`. The county's open-data copy has no owner columns and is not registered. The licence is
  `unknown`: no term is published on the layer, the service or the county pages.
- **Carroll OH**: the County Auditor's own ArcGIS Online organisation (account `CCAuditorGIS`),
  `Carroll_Parcels` FeatureServer layer 0, 28,680 parcels, 28,267 with an owner (`Listed_Name`), owner mailing
  address in `Owner_Contact_*`, parcel number `Parcel_Number`. Last edited 2026-10-24. The licence is
  `unknown`: the layer carries no terms, and the county's parcel viewer item says only that the data is
  maintained for the county's own purposes, with no warranty.

## 0.6.44 — 2026-10-25

The three confidential-flagged Texas records' `sampleQuery` URLs exclude flagged owners, and the advised
`where` clause casts the flag column to text. No type changes; `totals` are unchanged.

### The flagged records' sample queries no longer return flagged owners

In 0.6.43 the `sampleQuery` of `tx-harris`, `tx-collin` and `tx-ector` searched owner names
(`UPPER(owner) LIKE UPPER('%SMITH%')`) without the flag column in `outFields` and without an exclusion, so
running a record's own sample could return an owner the county marks confidential under Texas Tax Code
§25.025. Each now requests the flag column and ANDs the exclusion:

- **Harris** (`tx-harris`): `... AND CAST(confidential_flag AS VARCHAR(255)) NOT LIKE '%Y%'`, outFields gain
  `confidential_flag`.
- **Collin** (`tx-collin`): `... AND CAST(GIS_DBO_AD_Entity_confidential_ AS VARCHAR(255)) NOT LIKE '%T%'`,
  outFields gain `GIS_DBO_AD_Entity_confidential_`.
- **Ector** (`tx-ector`): `... AND CAST(conf_flg AS VARCHAR(255)) NOT LIKE '%1%'`, outFields gain `conf_flg`.

Measured live 2026-10-25, whole layer (`1=1`, `returnCountOnly`): Harris 1,551,736 rows, 4,830 flagged and
5,235 with a NULL flag cell, 1,541,671 kept by the clause; Collin 452,384 rows, 1,598 flagged and 15,003
NULL, 435,783 kept; Ector 77,042 rows, none flagged and none NULL, 77,042 kept. Both sums are exact, so the
clause drops every flagged row and every NULL cell. Each new sample answers HTTP 200 with 10 rows, the flag
column present and no flagged row.

`validate-atlas` now fails a record whose endpoint carries `confidentialFlag` and whose `sampleQuery` lacks
the flag column in `outFields` or the CAST exclusion for each value in its `where`, or whose `where` puts an
OR before the exclusion at the top level (an OR glued to a number or a bracket, as in `1=1OR 1=0`, counts:
the server reads it as an OR, and that shape returned all 4,830 flagged Harris rows on 2026-10-25).

### The advised `where` clause casts the column

The 0.6.43 README, type comments and changelog advised `<field> NOT LIKE '%<value>%'`. On Ector, whose
`conf_flg` is an integer, that answers with an ArcGIS error (code 400, inside an HTTP 200 response, so a
client that checks only the HTTP status misses it). `CAST(<field> AS VARCHAR(255)) NOT LIKE '%<value>%'` runs
on all three layers with the same counts. A NULL cell still fails it and the row drops out, and a missing
column makes the query fail, so the SQL route stays fail-closed. The 0.6.43 entry below also gave Collin `<> 'T'`, which contradicted its own one-character
rule; Collin's `"T"` takes `NOT LIKE '%T%'` like any one-character value. A longer value still uses
`CAST(<field> AS VARCHAR(255)) <> '<value>'`.

The SQL route compares the untrimmed text: `TRIM(<field>)` answers with the same ArcGIS error on all three
layers, so the "trimmed and upper-cased" comparison belongs in a row filter in code.
`UPPER(CAST(<field> AS VARCHAR(255)))` runs on all three. Each layer reported its column type on
2026-10-25: Harris `confidential_flag` is a string of length 10, Collin `GIS_DBO_AD_Entity_confidential_` a
string of length 1, Ector `conf_flg` a small integer. Harris's 470,972 blank cells hold spaces (they match
`LIKE ' %'`) and the clause keeps them. Separately, Harris has 5,235 NULL cells and Collin 15,003, which
0.6.43 did not record; the clause drops them.

### The site's owner-search examples for these counties carry the exclusion

On the Texas state page, the Harris owner-search examples (the hand-written FAQ and the state notes) now
request `confidential_flag` and carry the clause. The generated state FAQ does the same for any state whose
example county is flagged.

### The tarball carries this changelog

`CHANGELOG.md` joins the package's published `files`; the 0.6.43 tarball had none.

## 0.6.43 — 2026-10-24

One optional endpoint key and three Texas records that carry it (two measured, one a forward guess). No breaking change; `totals` are unchanged.

### `confidentialFlag` on an endpoint record

`EndpointRecord.confidentialFlag?: { field: string; values: string[] }` (type `ConfidentialFlag`, exported)
names the county's own confidential-owner column on a layer and the values that mean "confidential". Texas
Tax Code §25.025 lets peace officers, judges, family-violence victims and others have their home address
kept confidential in appraisal records; Harris and Collin publish those accounts with the owner and mark them
in a flag column beside it. A row whose flag is set must not be shown or passed on: request the column
whenever you request the owner, drop a row whose cell, trimmed and upper-cased, equals a listed value or
(for a one-character value) contains it, and treat a row that lacks the column as flagged. The hosted REST
API, the hosted MCP and the site's free tools withhold such a row as `withheld: "county-redacted"`, exactly
like a row the county redacted itself, and never serve the flag column.

- **Harris County, TX** (`tx-harris`): `{ "field": "confidential_flag", "values": ["Y"] }`. The column is a
  ten-character string with one Y/N per ownership slot. Measured 2026-10-24 over 1,551,736 rows:
  `'Y         '` 1,658 and `'YNNNNNNNNN'` 3,172 (4,830 flagged, every Y in slot 1), `'NNNNNNNNNN'` 1,066,977,
  `'N         '` 3,721, blank 470,972 (the county's "no flag recorded", not confidential). In a `where` clause:
  `AND confidential_flag NOT LIKE '%Y%'` (superseded in 0.6.44 by the CAST form).
- **Collin County, TX** (`tx-collin`): `{ "field": "GIS_DBO_AD_Entity_confidential_", "values": ["T"] }`. The
  layer's alias for the column is "Confidential Flag (t/f)". Measured 2026-10-24: `'T'` on 1,598 of 437,381
  rows, `'F'` on the rest. In a `where` clause: `AND GIS_DBO_AD_Entity_confidential_ <> 'T'` (corrected in 0.6.44:
  `AND CAST(GIS_DBO_AD_Entity_confidential_ AS VARCHAR(255)) NOT LIKE '%T%'`).
- **Ector County, TX** (`tx-ector`): `{ "field": "conf_flg", "values": ["1"] }`, a forward GUESS, not a
  measurement: its `conf_flg` column (a small integer) was 0 on all 77,042 rows (2026-10-24), so no value
  that means "confidential" has been observed; the marker reads a future non-zero cell as flagged. The
  record's `notes` say so.

`validate-atlas` requires the field to read as a confidentiality flag (`conf`), not as an owner, mailing,
situs or id column, and the values to be in their trimmed upper-case form; every registration of one layer
URL must carry the same marker.

## 0.6.42 — 2026-10-24

One county joins, one county is recorded as unreachable, two county records are retired, the county office's
email is on both answer types, the county record gains a `credit` field that every surface shows, the endpoint
record gains a `sharedService` marker on four statewide services, and the San Francisco city datasets move
host. No type is removed or renamed (`credit`, `county_office.email` and `sharedService` are additions), but
two records lose their endpoint: `wa-thurston` and `sc-charleston` now carry `hasPublicRest: false` and an empty
`endpoints` array (`coverage.reason: "licence-restricted"`), so a consumer that read either county's
`endpoints[0]` finds none and a `coverage` answer instead. `totals` move from 499 counties / 497 endpoints / 470
with an endpoint (0.6.41 moved none) to 501 / 496 / 469: San Francisco and Laurel join (two counties, one
endpoint), Thurston and Charleston lose theirs (two endpoints, two counties with one).

### New: San Francisco, California

`ca-san-francisco` (06075), from SFGIS's daily ArcGIS Online copy of the DataSF dataset "Parcels - Active and
Retired" (org Zs2aNLFN00jrS4gG, item f81b5f0adb8c4d6a95282bec1ce10378): `Active_Parcels_from_DataSF_pulled_daily_`
FeatureServer layer 0, 227,695 active parcels on 2026-10-20, refreshed daily, CORS open, pages
(maxRecordCount 2000, resultOffset accepted). THE LAYER PUBLISHES NO OWNER NAME AND NO OWNER MAILING ADDRESS:
the Assessor-Recorder says state law bars it from posting ownership online, so the record carries
`capabilityOverrides.owner_name: not_published` and an `ownerFieldNote`. The parcel number is `blklot` (block
plus lot, text, letter suffixes possible); the situs is split into `from_address_num`/`to_address_num` and
`street_name`/`street_type`, so an address lookup composes House Number plus Street Name, and a parcel whose
range spans several house numbers matches only at its low end. Licence PDDL (the ArcGIS item's and DataSF's).
`credit: "City and County of San Francisco (DataSF, SFGIS)"`. The `notes` name the fallback, SF Planning's
PlanningData MapServer layer 23. `relatedPropertyCitySlug: "san-francisco"` links the record to the city's
permit and violation datasets, whose registry entry now carries `countySlug: "san-francisco-county"`.

### Recorded as unreachable: Laurel County, Kentucky

`ky-laurel` (21125) ships with `hasPublicRest: false` and `coverage.reason: "no-public-service"`. The PVA
publishes parcels only through its qPublic website (laurelpva.com), which has no query service and answers
automated requests with a browser challenge; the state holds Laurel's parcels "Without Ownership" and has no
statewide layer yet. The record answers a search for the county on 2026-10-19 with the PVA's site and phone
number, so `findCounty()` resolves it and `coverageAnswer()` says why there is nothing to query.

### Retired: Thurston County, Washington

`wa-thurston` now has no endpoint (`hasPublicRest: false`, `coverage.reason: "licence-restricted"`). The
county's reply of 2026-10-19 set out its data terms as non-negotiable: term 8 bars making the data available to
third parties naming Thurston County as the source, and term 10 bars commercial owner mailing lists
(https://www.thurstoncountywa.gov/map-viewer-disclaimer/disclaimer-data). The endpoint is withheld from the
atlas; the record keeps its GeoData Center contact and now carries the county's email,
GeoData@thurstoncountywa.gov, which is where to ask the county to allow it. Owner names were never on the
county's public layer, so the mailing-only set (Pima AZ, Riverside CA) is what remains. The hosted
county-access floor moves 53067 to `all-off` the same day, so the hosted API and MCP answer `paused` for it on
every surface.

### Retired: Charleston County, South Carolina

`sc-charleston` (45019) now has no endpoint either (`hasPublicRest: false`, `coverage.reason:
"licence-restricted"`). Charleston County GIS told us on 2026-10-21 that it "does not authorize this use of our
data", so the endpoint is withheld from the atlas; the record keeps its GIS contact and carries the county's
email, WebMasterGIS@charlestoncounty.org, which is where to ask the county to allow it. The hosted county-access
floor moves 45019 to `all-off`, so the hosted API and MCP answer `paused` for it on every surface.

### The county office's email

- `CountyPausedAnswer.county_office` and `CoverageAnswer.county_office` are now
  `{ department, url, email }`, each `string | null`. The email is the record's `contact.email`
  (`AccessRecordLike.contact.email?`, `CoverageRecordLike.contact.email?`); a record without one gives
  `email: null`, the key always present. It is how a person asks the county for the data the answer
  cannot give.
- `coverageAnswerText()` prints the email on the County office line after the url, so every text surface
  (the hosted MCP, the `uks` CLI 0.1.8) shows it.
- Under `free_discovery`, `pausedAnswer()` reads the email by the rule the department and url already
  follow: an address at one of the record's endpoint hosts is null, a plain address stays, and a retired
  record (no endpoint) has no host to name, so its email is shown under every preset, `all-off` included.

### `credit` on the county record, shown wherever the data is

- `CountyRecord.credit?: string`: the statement the publisher's terms require or request wherever its data
  is shown, verbatim and never shortened. Four classes carry one. The ten Colorado counties on the State's
  `Colorado_Public_Parcels` service (El Paso, Jefferson, Arapahoe, Adams, Douglas, Larimer, Boulder, Weld,
  Mesa, Park) carry "State of Colorado Public parcels were accessed on 2026-10-17 from
  https://gis.colorado.gov/public/rest/services/Address_and_Parcel". `ca-san-francisco` carries "City and
  County of San Francisco (DataSF, SFGIS)". `mo-greene`, whose layer is the City of Springfield's, carries
  the City's "Use of Data" disclaimer in full (https://www.springfieldmo.gov/disclaimer, now the endpoint's
  `licenseUrl`), because the City requires any person, company or agency using data from its open data
  systems to include it wherever the data is distributed. The same text stays in `notes` after `Credit:`.
  `pa-berks` carries "Information is based on geospatial data from the County of Berks." (added 2026-10-24):
  clause 4 of the County's data agreement requires that sentence on every product derived from its data, so
  it goes with every Berks row, file and label sheet, the free single-parcel lookup included.
- Where it shows: with everything served from the record's layer. The hosted REST API carries it as
  `county.credit` on `/api/atlas/lookup` and `/api/atlas/county`, as `credit` on every `/api/atlas/bulk` row
  the county's layer answered, and as `county.credit` on a covered `/api/atlas/radius` answer. The hosted MCP
  carries it inside `county` on `get_county_endpoint` and `find_county_by_fips` (the whole record), as
  `atlas_match.credit` on `find_parcel_by_address`, per county on `list_counties_in_state`, as `credit` on an
  `enrich_address` answer, and as `county.credit` on `radius_owners`. The site prints "Data credit: ..."
  beside the rows on Parcel Lookup (a pasted credited layer included, and in its PDF), Find My Parcel Number,
  Owner Lookup, the radius notice tool (and a `Data credit` column in its label CSV) and bulk enrichment (and
  a `Data credit` column in its CSV); the ArcGIS to GeoJSON converter writes it as a top-level `credit` member
  of the FeatureCollection; the county page shows it under its own heading. A withheld record carries none,
  since it shows no data; the paid rows still served for a county whose record is withheld from discovery
  carry it unless it names the county's service (Colorado's does, so it is null there). A consumer of this
  package reads `credit` and shows it as is.
- The validator's cap on `credit` is 600 characters (`CREDIT_MAX` in `scripts/atlas-rules.mjs`), bounding a
  paragraph rather than a sentence, because Springfield's statement is 452 characters and a required statement
  is never truncated.
- A `credit` holds only WinAnsi characters (printable ASCII, U+00A0..U+00FF and the 27 Windows-1252 additions
  such as curly quotes and dashes; `creditCharacterProblem` in `scripts/atlas-rules.mjs`), the set a PDF's
  standard Helvetica can print, so the statement prints verbatim in every PDF export.

### `sharedService` on the endpoint record

`EndpointRecord.sharedService?: true` (added 2026-10-24): one county registers a layer of the service, but the
record's own notes say the service covers other counties or the whole state, so its other layers may be any
county's. Four endpoints carry it: Chittenden VT (VCGI's statewide `FS_VCGI_VTPARCELS_WM_NOCACHE_v2`, "covers
all 14 Vermont counties"), Kauai HI (the State's `ParcelsZoning` MapServer, where Honolulu, Maui and Hawaii
County parcels are separate layers), Denver CO (`ODC_PROP_PARCELS_A`, a statewide composite) and Anchorage AK
(`AK_Parcels`, the statewide layer). The site's `findServiceCounty`, which places an unregistered layer of a
one-county service as that county's, places a layer of a marked service as no county's, and the registry
validator requires the marker whenever a record's prose says so. The site's free tools still ask the county
access switch about every county registered on a marked service before reading one of its layers (a pause on
Chittenden holds VCGI's other layers): the data is at least that county's, though the layer gets no county and
no credit. Absent is the other value; `false` is never written. The other 178 single-registration services were
surveyed (their service metadata and layer lists fetched) and none other covers another county.

### San Francisco city datasets: data.sf.gov

The two DataSF Socrata datasets in `city-property/san-francisco.json` (building permits `i98e-djp9`, notices
of violation `nbtm-fbw5`) now point at `data.sf.gov`. The old host, `data.sfgov.org`, answers 301 with
`Access-Control-Allow-Origin: https://data.sfgov.org`, which a browser refuses, so the site's fetches failed;
the new host answers 200 with `Access-Control-Allow-Origin: *` (verified 2026-10-20 with `$limit=1` and an
Origin header on both ids). The registry validators now reject `data.sfgov.org` anywhere in a registry file.

### Package metadata

Metadata only. The package author and the license holder now name UrbanKit Studio LLC.

## 0.6.41 — 2026-10-24

New Jersey: owner names and owner mailing addresses are withheld for all six counties. Data change only, no
code or API change, and no county joins or leaves (`totals` do not move).

- **All six NJ counties** (Bergen 34003, Camden 34007, Essex 34013, Monmouth 34025, Morris 34027, Ocean 34029)
  now carry `capabilityOverrides.owner_name` and `capabilityOverrides.owner_mailing_address` as `restricted`,
  citing Daniel's Law (N.J.S.A. 56:8-166.1, P.L. 2020, c.125, as amended), which restricts disclosure of
  the home addresses of judicial officers, law enforcement officers, child protective investigators and
  prosecutors, and their household family members. A parcel layer does not identify which parcels belong to
  those persons, so the package leaves both roles out. `ownerFieldNote` is added on Monmouth and extended on
  the other five.
- The mailing columns (`ST_ADDRESS`, `CITY_STATE`, `ZIP_CODE`) are dropped from `searchFields` and
  `sampleQuery` on Bergen, Camden, Essex, Morris and Ocean. On Monmouth the owner columns (`Owner_Name`,
  `Owner_Street`, `Owner_Csz`) are dropped, and `sampleQuery` now searches `Location` instead of
  `Owner_Name`. Anything that reads these records to build an owner or mailing query for an NJ county now
  finds no such field and a `restricted` status.
- Monmouth's earlier note described Daniel's Law as covering domestic-violence victims and cited
  P.L. 2021, c.371. Both are corrected: the statute covers the groups above and is cited as above.
- Consumers of this package (the stdio MCP server `@urbankitstudio/mcp-atlas` among them) pick the change up
  on a dependency bump to 0.6.41.

## 0.6.40 — 2026-10-18

Five counties join, three county records move and one sentence is added. No breaking change. `totals` move
from 494 counties / 494 endpoints / 467 with an endpoint to 499 / 497 / 470. North Carolina now carries all
100 of its counties (Hoke and Swain were the two the 0.6.37 release left out), Ohio eleven and Illinois ten.

### New counties

- **Rock Island County, IL** (`il-rock-island`, 17161), from the county GIS department's ArcGIS Online
  feature service (services9.arcgis.com, item 9cae8a64ab0e4cea99758f741ca43b3c, "Parcels", owner
  thirty34jb, the county GIS account): `Parcels` FeatureServer layer 0, `parcel_layer`, 65,948 rows, last
  edited 2026-10-01, tax year 2025. The county's own host, gis.rockislandcountyil.gov
  (`Hosted/Parcels/FeatureServer/0`), now answers "Token Required", so the record points at the ArcGIS
  Online copy. Searchable by `parcel_number`, `owner1_name`, `taxbill_name`, `site_address`, `Site_City`
  and `owner1_address1`; the layer also carries the owner and tax-bill mailing addresses, the assessed
  values (EMV, EAV, farm and non-farm land and building), the last sale, class, township, legal
  description, zoning, year built and square footage. 65,763 rows carry a parcel number and every one of
  them an owner name; 58,640 carry a site address. The native spatial reference is Illinois State Plane
  West, feet (WKID 3436), so a point query passes `inSR=4326`; the layer pages, declares
  `maxRecordCount: 2000` and answers with CORS open. `license: "public"`: the item's license text reads
  "For use by the general public", and the county's Data Release Policy is as-is and no-warranty with a
  source credit of Rock Island County GIS, no resale ban and no fee stated. Credit Rock Island County GIS.
  Verified 2026-10-18.
- **Hoke County, NC** (`nc-hoke`), from the county's ArcGIS Server
  (`maps.hokecounty.org`, `OperationalLayers` MapServer layer 6, "Parcels",
  29,570 rows). The NC OneMap statewide layer has no owner or address values for
  Hoke. Searchable by `TWN_PIN`, `OWNER_NAME` and `PHY_ADDRES`; it also lists the
  second owner name, the owner's mailing lines (`MAILING_AD`, `MAILING__1`) with
  `CITY`, `STATE_OR_C` and `ZIP_CODE`, calculated acres, `COST_TOTAL` (the layer
  gives no definition) and the deed date. The layer has no site-city or site-ZIP
  column: `CITY`, `STATE_OR_C` and `ZIP_CODE` are the owner's mailing city, state
  and ZIP. It pages and declares `maxRecordCount: 1000`. 95 rows have no owner,
  and one parcel number repeats. `license: "unknown"`: the county publishes no
  license text, only a liability notice on its GIS page.
- **Swain County, NC** (`nc-swain`), from the county GIS office's ArcGIS Online
  feature service (`Swain_County_Parcels` FeatureServer layer 0,
  `Parcel_Polygons_Public`, 13,554 rows, last edited 2026-09-29). The NC OneMap
  statewide layer has no parcel numbers for Swain. Searchable by `PARCEL_ID`,
  `Name__1` (the owner name, which the layer does not define) and
  `ParcelPropertyAddress`; it also lists the second name, the owner's mailing
  lines and city, state and ZIP (the layer has no site city), acres, land,
  building and total assessed value, and the deed date. 599 parcel numbers repeat
  across rows (798 extra rows, at most 45 under one number) and 46 rows have none.
  `license: "unknown"`: the county item's license text is a warranty disclaimer
  that places no limit on use.
- **Licking County, OH** (`oh-licking`), from the county's own ArcGIS Server
  (`gis.lickingcounty.gov`, `Auditor/Parcels` MapServer layer 0, 83,782 rows; the
  latest transfer is dated 2026-10-15). Searchable by `Parcel`, `OwnerName` and
  `SiteAddress`; it also lists the site city and ZIP, the four owner mailing
  columns, municipality, township, tax acres, land use, property class, market
  and net total value, year built, and the latest transfer date and amount. 1,189
  rows are shapes with no auditor record, and every parcel number is unique. The
  layer pages and declares `maxRecordCount: 2000`. `corsEnabled: true`: on
  2026-10-17 the server echoed the request origin on the layer and on `/query`,
  though an earlier probe the same day found no CORS header. `license: "unknown"`:
  the county's GIS downloads page carries a reference-only, no-warranty
  disclaimer and states no limit on redistribution.
- **Madison County, OH** (`oh-madison`), from the County Engineer's ArcGIS Online
  feature service (`Parcels_Engineer` FeatureServer layer 13,
  `Parcels_Parcels_join`, 25,931 rows, last edited 2026-10-15), which joins the
  Engineer's parcels to the Auditor's. Searchable by `TAXPIN` (the auditor's
  parcel number; `PARCEL_NO` is the Engineer's own sequence number and repeats on
  up to 223 rows, so it is not listed), `NAME` (the owner), and the site address,
  which the layer splits into `Number` and `Street` (the bare street name, with no
  street type). It also lists the site city and ZIP (blank on 40.4% of rows), the
  owner's mailing street, city, state and ZIP (`Owner_Cont`, `Owner_Co_1`,
  `Owner_Co_4`, `Owner_Co_5`; the layer's `Taxpayer_*` columns are a different,
  tax-bill address and are not listed), acres, the transfer date and the tax
  district. 287 rows carry the placeholder parcel numbers 99-99999.999 and
  88-88888.888 and no owner, and 1,600 other parcel numbers repeat across rows, so
  a parcel-number lookup can return several rows. `license: "unknown"`: the
  parcel item and the county's GIS Data Download hub state no terms, while two
  other items in the same ArcGIS Online organization (the Comprehensive Plan
  layers) carry a notice ending "Reproduction in any form is prohibited without
  the expressed consent of Madison County"; the record's notes quote both.

The four records probed on 2026-10-17 carry in their `notes` the share of rows filled for every column the
atlas lists, read that day, and the extent and county-seat checks (each layer's extent falls inside its
county, and a point or box at the county seat intersects parcels). `lastVerified` is the probe date, not a
data date: none of those four layers dates its roll. Each answered one bounded query again on 2026-10-18.

### Records moved

- **Fulton County GA (13121) repointed.** The county's on-premises server (gismaps.fultoncountyga.gov,
  PropertyMapViewer layer 11) stopped accepting connections on 2026-10-18. The record now points at Fulton County
  GIS's own ArcGIS Online copy of the tax parcels, `Tax_Parcels/FeatureServer/0` on services1.arcgis.com (item
  e581a072dca9442e884d3682bff03484, owner Fulton_County_GIS, public, last edited 2026-09-22): 373,306 parcels,
  TaxYear 2026, the same nine fields with the same labels, maxRecordCount 1,000, pagination on, CORS open. The
  42 rows whose owner reads RESTRICTED stay withheld. Use the unsuffixed `Tax_Parcels` service, not the
  `Tax_Parcels_2025` and `Tax_Parcels_2024` snapshots beside it.
- **Greenville County SC (45045) retired, with the reason.** `hasPublicRest: false`, `endpoints: []`,
  `coverage.reason: "owner-data-sold"`, checked 2026-10-18: the county removed every public map service from
  gcgis.org (the services root lists none; the registered layer answers "Service not found") and sells its tax
  parcels with ownership as countywide vector data on a USB drive, $500 in shapefile format, under a data order
  form and release agreement; `coverage.countyProduct` carries that page. Owner lookups are on the county's
  Real Property Search, and no statewide South Carolina layer carries owner names. The record had been
  `unreachable` since 2026-08-29.
- **Montgomery County KY (21173) retired, with the reason.** `coverage.reason: "login-required"`, checked
  2026-10-18: around 2026-10-15 the county's GIS host, the Gateway Area Development District, made the
  `Montgomery_Parcels` FeatureServer private, and the layer now answers "Token Required". The organisation's
  public layers carry no owner names. `contact.url` is the county's site. The county's KRS 61.874 pause on paid
  surfaces is live data from the hosted API and is unchanged.
- **`countyDownMessage(countyName)`**: the one sentence every surface gives when a county's own GIS server is
  down (the liveness probe observed `down`, the operator paused the county with reason `upstream-broken`, or a
  query failed on the county's side): "Fulton County's GIS server is down on the county's end, so its parcel data
  can't be reached right now. Try again later, or use the county office's own site." Without a name it reads
  "The county's GIS server…". It says nothing about money: whether a call was charged is that call's fact, so each
  surface appends its own charge clause. Exported from the package entry. On the hosted REST API, a lookup on
  a county whose own server the liveness probe currently reads as down is served with this sentence and is
  not charged on any tier (Leo, call 11, 2026-10-18); a reading older than six hours, or none, charges as
  before.
- **`coverageOverridesPause(record)`**: true for a record with no endpoint whose `coverage.reason` is
  anything but `licence-restricted`. The hosted API's lookup, county and MCP discovery tools answer such a
  county with its `coverage` block even while the county access switch pauses it: the pause exists for a
  county we could serve, and this one has nothing to serve, so the record's own reason is the honest answer
  (Montgomery KY). A licence-restricted retired county (Shelby TN) keeps the paused answer, and a county
  whose endpoint returns is paused again with no edit to the switch. A contradictory record
  (`hasPublicRest: false` beside a non-empty `endpoints` array, a shape `validate-atlas` rejects) keeps the
  pause too, so an override never serves endpoints the record itself lists. Exported from the package entry.

## 0.6.39 — 2026-10-18

The paused-county answer. No breaking change, no data change, `totals` unchanged.

A county can be in the atlas, with a working endpoint, and still be paused for some uses: its own terms
forbid commercial use, a state law lets the county require a contract, or the county asked. The hosted
API now answers for such a county with a `coverage` block whose `status` is `"paused"`, and this release
exports that shape and the function that builds it:

- `ACCESS_FLAGS`: the seven surfaces a county can be paused on, each on its own: `paid_lookup` (REST lookup by a
  paying caller, PAYG or a paid plan), `paid_enrich` (MCP `enrich_address`), `paid_bulk` (REST bulk rows),
  `paid_lists` (REST radius, MCP `radius_owners`), `free_site_lookup` (the site's free lookup tools, and REST
  lookup by an anonymous or free-tier caller), `free_site_lists` (the site's free whole-layer download) and
  `free_discovery` (the county record beyond its identity in county metadata and the MCP discovery tools).
- `ACCESS_PRESETS` and `PRESET_FLAGS`: `"paid-off"` (the four paid surfaces), `"paid-lists-off"` (`paid_bulk` and
  `paid_lists`; single-parcel lookups still work) and `"all-off"` (all seven; the hosted API and MCP answers
  serve only the record's identity: no endpoint URLs, notes or other fields). `flagsFor(preset)`, `pausedFlags(flags)` and `presetOf(flags)` (`"custom"` for
  any other set) convert.
- `free_discovery` governs the hosted API and MCP answers only. The endpoint URLs in this package's bundled data
  are governed by the data release: a county whose endpoints must not be published becomes a no-endpoint record
  there (0.6.37 removed `tn-shelby`'s endpoint).
- `ACCESS_REASONS`: `licence-terms`, `state-law`, `county-request`, `data-quality`, `upstream-broken`, `other`.
- `accessBlocks(entry, flag)`: whether that surface is paused for the county (no entry: never).
- `pausedAnswer(entry, record, page)` and the `CountyPausedAnswer` type: `indexed: true`, `status: "paused"`,
  `preset`, `paused` (the paused surfaces), `reason`, `why`, `citation_url`, `since`, `county_office`,
  `free_alternatives` (the free county page, null when the free lookup or discovery is paused) and `request: null`.
  **`CountyPausedAnswer.why` is `string | null`, as is `citation_url`**, although the operator's
  `CountyAccessEntry.why` is a `string`: a consumer that shows `why` must handle null (the hosted site shows a
  generic sentence).
  When `free_discovery` is paused, a `county_office` department or url, the `why` or the `citation_url` that names
  one of the record's endpoint hosts or an ArcGIS REST path (a `rest/services` path segment, so not
  `forest/services`, a `sharing/rest` path, an `arcgis.com/home/item` page, or a Map, Feature, Image, GP,
  VectorTile or Scene server) is null; pass the record with its `endpoints` (`AccessRecordLike.endpoints`). The
  value is read with its percent-escapes decoded, in several forms: plain; folded (NFKC, lower case, the
  characters a reader does not see dropped: format characters such as a soft hyphen or a zero-width space, and
  the other default-ignorables such as a combining grapheme joiner or a variation selector; fullwidth and
  ideographic stops as dots); and each again with its control characters deleted, as the URL parser deletes a
  tab or newline. A url a withheld answer links (the `citation_url`, the office url) is also read as the URL
  parser makes it, the link a browser follows. Two passes over the forms decide it, and either one nulls. The
  first parses each dotted name as a host (in the URL parser's ASCII form, without a port or a trailing dot): it
  names the service when it equals an endpoint host (both without a leading `www.`) or is a name under one
  (`fiscalhub.gis.` beside `gis.`). The second looks for an endpoint host without its `www.` with no ASCII
  letter or digit on either side, so any punctuation, symbol, space, `-` or `_` beside it still names it. An
  endpoint host is matched as an ASCII key, so every endpoint host in the atlas is plain ASCII (no `xn--` label,
  no `%`); an IDN host would need the matcher extended first. A parent host (the
  county's own domain beside its `gis.` server) or a sibling of a plain host (an `assessor.` beside `gis.`)
  stays; it fails closed on a name under a `www.` endpoint's domain (`maps.` beside `www.`) and on a longer name
  that begins with the host. Otherwise the office contact stays: a hub or open-data portal, or a department
  named after its GIS organisation, is how a paused county's office is reached. A value over 2,048 characters,
  before or after folding, is null.

Which counties are paused is live data, not bundled: read `GET https://urbankitstudio.com/api/atlas/status`
(its `paused` list) or `?fips=` for one county. A pause or un-pause therefore needs no release of this package.

Fixed: `countySlugFromName` drops an apostrophe (straight `'`, `’` U+2019 or `ʼ` U+02BC) before slugging, so
`"Prince George's"` gives `prince-georges-county`, the slug the atlas stores, not `prince-george-s-county`, which
`findCounty` does not find. `requestHint` slugs a county name by the same rule. Every bundled county name now gives
its stored slug (494 of 494; it was 493). Found through mcp-atlas.

## 0.6.38 — 2026-10-17

This release gives one answer for a county the atlas cannot serve. Every record
with `hasPublicRest: false` now carries a `coverage` block with a reason code,
one sentence and the date we last checked. `coverageAnswer()` turns that record,
or the lack of one, into the answer the hosted MCP server, the REST API and the
`uks` CLI give, with a ready-to-send request for the county. Fifteen counties
are newly recorded with their reason, and 27 records now say why they are not
served. The SDK lookups also accept a two-letter state abbreviation. Every
change is additive. No existing field, export or return value changes.

`totals` move from 479 counties and 494 endpoints to 494 counties and 494
endpoints. 467 counties have a verified endpoint, as before.

### The coverage answer

- `CountyRecord.coverage?: CountyCoverage | null` holds `reason`, one of
  `COVERAGE_REASONS` (`owner-data-sold`, `no-public-service`, `login-required`,
  `licence-restricted`, `attributes-missing`, `owner-blank`, `service-down`,
  `data-stale`, `technical`), plus `summary`, one sentence of at most 280 characters written
  to be shown as is, and `checked`, the YYYY-MM-DD of the last check. Two keys
  are optional. `recheck` is the YYYY-MM-DD of the next planned check (Columbia
  PA carries one). `countyProduct` names the county's own paid channel, and only
  with `owner-data-sold`, never a reseller.
- `licence-restricted` (additive) means the county publishes a parcel
  service, but its terms do not allow us to serve it. Shelby TN carries it.
- `countyHasEndpoint(record)` is the one "is this county served" rule:
  `hasPublicRest` is true and at least one endpoint is registered.
- `coverageAnswer(record, ref)` returns null for a served county. Otherwise it
  returns a `CoverageAnswer` with `indexed: false` and a `status`.
  `"not-in-atlas"` means the atlas has no record, and says nothing more, since a
  misspelled name lands there too. `"no-public-data"` means the atlas records
  the county and it publishes nothing we can serve. The block also carries
  `reason`, `why`, `checked`, `recheck`, `county_office` (from the record's
  `contact`), `county_product`, `request`, and `message`, which is the whole
  answer as text.
- `coverageAnswerText(block)` renders that text, one point per line, and it is
  what every text surface prints verbatim. `NOT_IN_ATLAS_WHY` and
  `NO_PUBLIC_DATA_WHY` are its two fallback sentences.
- `requestHint(ref, status?)` builds the `request` block: a body for
  `POST https://urbankitstudio.com/api/atlas/request` (`COUNTY_REQUEST_URL`) and
  the hosted `request_county` tool, with `COUNTY_REQUEST_MESSAGE` or
  `COUNTY_RECHECK_REQUEST_MESSAGE`. `ref` is
  `{ state, county?, fips? }`. The state can be an abbreviation, a name, a slug
  or a two-digit FIPS code, and any spelling of one county gives the same body.
  It returns null when the ref names no county the endpoint accepts (no valid
  FIPS code, and a state or county with nothing to slug).
- All of these are pure, with no fetch, no clock and no randomness, so one
  record and ref give the same answer on every surface. The hosted MCP server,
  the REST API and the `uks` CLI 0.1.4 run copies of this same module.
- Types exported: `CoverageReason`, `CoverageStatus`, `CountyCoverage`,
  `CountyProduct`, `CoverageAnswer`, `CoverageTextInput`, `CoverageRecordLike`,
  `EndpointPresenceLike`, `CountyRequestRef`, `CountyRequestHint`.
- On the hosted REST API, a plan-key lookup that lands on a county we do not
  serve no longer draws from the key's quota: the draw is given back, and the
  answer says "not billed" only when the credit landed.

### Newly recorded counties (15, no endpoint)

- `owner-data-sold`: Lancaster PA (42071), and Kenton (21117), Campbell (21037)
  and Pendleton (21191) KY, whose parcels LINK-GIS publishes and sells.
- `attributes-missing`: Columbia PA (42037), Trimble (21223) and Hardin (21093)
  KY, Pueblo CO (08101), Pierce WA (53053), Loudoun VA (51107) and Forsyth GA
  (13117).
- `no-public-service`: Knox (47093) and Rutherford (47149) TN, which
  Tennessee's statewide parcel data leaves out.
- `data-stale`: Williamson TN (47187), which the statewide data also leaves
  out, and whose only public parcel layer is a copy from 2003.
- `technical`: Scott KY (21209).

### Coverage blocks on existing no-endpoint records (12)

Winnebago IL, Casey KY, Iron MI, Hillsborough and Rockingham NH, Dutchess NY,
Garfield OK, Providence RI, Webb TX, Jackson MO, Montgomery OH and Shelby TN.
The two New Hampshire records are also corrected. NH GRANIT's statewide parcel
mosaic is public, with no login, but it has no owner field, so both are
`attributes-missing`. Shelby TN is `licence-restricted`, because ReGIS
publishes a parcel service whose terms bar public display without its
written consent.

- tn-shelby: notes no longer link the county's ArcGIS service. They cite the
  county's ReGIS page (https://www.shelbycountytn.gov/467/REGIS-Regional-GIS)
  and keep ReGIS's quoted terms, and no field of the record names the service's
  host or path.

### State abbreviations in the SDK lookups (additive)

`findState`, `findCounty` and `listCountiesByState` still look a state up by
its slug, and a two-letter abbreviation is also accepted, in either case:
`findCounty("IL", "kane-county")` finds Kane. The 50 states and DC read as
their slug by the rule the hosted MCP server and the REST API use
(`stateSlugFromAbbrev` in the coverage module). `"pr"`, `"gu"` and any other
input are read as a slug unchanged, so they find nothing, as before. Slugs stay
exact: `findState("Illinois")` is still undefined.

## 0.6.37 — 2026-10-17

This release adds 83 North Carolina counties, all from the NC OneMap parcel
compilation. Hoke and Swain are left out. The statewide layer carries no owner
or address values for Hoke and no parcel numbers for Swain. The release also
adds Union County OH, from the county auditor's service. Martin NC and Union OH
were the demand triggers. This is a data release with no API change.

`totals` move from 395 counties and 413 endpoints to 479 counties and 494
endpoints, and 467 counties have a verified endpoint. Four records that pointed
at another state's layer are corrected, and two of them now have no endpoint.
Shelby TN's endpoint is withheld (see below). North Carolina now carries 98 of
its 100 counties, and Ohio carries 9.

### New counties

- **83 North Carolina counties**, all on NC OneMap's statewide parcel layer
  (`NC1Map_Parcels` MapServer layer 1 on services.nconemap.gov, 5,938,900 rows
  across the 100 counties), in the same shape as the ten counties already
  registered on it (Forsyth, Guilford, Cumberland, Montgomery, New Hanover,
  Iredell, Union, Onslow, Johnston, Brunswick): the same URL, scoped per county
  with `scopeWhere: "cntyname = '<County>'"`, and no `supportsPagination` or
  `maxRecordCount` key (the layer pages, 5,000 rows per request). Each
  `sampleQuery` is a county-scoped `parno` equality (2.0 to 2.8 s on release
  day). Chowan's rows appear doubled: all eight parcel numbers checked match two
  rows each, so its sample returns two.
- Columns are listed from coverage measured on release day, counting a value of
  only spaces as blank: `siteadd` (searchable), `scity`, `szip`, `parval`,
  `gisacres` and `parusedesc` where at least 50% filled. Seven counties have no
  site address in the statewide layer (Avery, Bladen, Cabarrus, Franklin,
  Orange, Perquimans, Richmond) and carry a reviewed
  `situs_address: not_published` record; search them by owner or parcel number.
- Mailing columns (`mailadd`, `mcity`, `mstate`, `mzip`) are listed where
  `mailadd` is at least 80% filled and a 25-row sample was street-like on at
  least 90% of rows (four counties at 22 of 25 passed a 50-row resample from a
  later objectid window): 73 counties. The other ten carry a reviewed
  `owner_mailing_address: not_published` record that says why.
- `license: "public"` with the NC OneMap home page as `licenseUrl`, as on the ten
  counties already registered; the `notes` cite NC OneMap's terms page (a free
  and unrestricted use policy, no warranty), credit the county tax assessor's
  office and NC OneMap (NC CGIA), give each county's measured fill rates, and say
  that no field dates a county's roll: `transfdate` is the state's transform
  date, and Hyde's (2025-03-25) and Clay's (2025-04-17) are 18 months old or
  more.
- **Union County, Ohio**, from the county's own ArcGIS Server
  (`ParcelAllSaleinfoBuildingInfo` MapServer layer 1, 40,059 rows; sales through
  2026-09-21). Searchable by `ParcelNo`, `DeedOwner` and `Address`; it also lists
  the site city, `ZipCode` (which holds "CITY OH ZIP", so it is labelled as the
  site city, state and ZIP), the three mailing lines (the third is spelled
  `Mailaddress3` on the layer), appraised value, acres, land use, and sale date
  and price. The layer pages and declares `maxRecordCount: 2000`. 850 rows have
  no owner (90 of them no parcel number either), and 1,045 parcel numbers
  repeat across rows, so a parcel-number lookup can return several rows.
  `license: "unknown"`: the county publishes no license text; its GIS data page
  (the `licenseUrl`) offers the parcels as a free shapefile.

### Corrected records (another state's layer)

An extent sweep found four records whose layer belongs to a same-named county in
another state. Each layer was live and returned real owner rows, so liveness
checks stayed green.

- **Jackson County, Missouri** (`mo-jackson`) pointed at Jackson County,
  Michigan (`gis.mijackson.org`). The county's own current layer
  (`jcgis.jacksongov.org`, `ParcelsAscendRelate` FeatureServer layer 1, 311,163
  parcels) carries parcel ids only, so the record now has no endpoint
  (`hasPublicRest: false`), as Dutchess NY does.
- **Montgomery County, Ohio** (`oh-montgomery`) pointed at Montgomery County, New
  York. The Auditor's own layer (`gis.mcohio.org`, `AUDGIS_B1` MapServer layer 7)
  carries owners, but only under qualified join names such as
  `SDE.WEB_CAMA.OWNER_NAME1`, which the registry's field-name rule does not
  accept, so the record has no endpoint until it does.
- **Summit County, Ohio** (`oh-summit`) pointed at Summit County, Utah. It now
  uses the county's own `parcels_web_GEODATA_Tax_Parcels` FeatureServer layer 0
  on `scgis.summitoh.net` (265,902 parcels): owner `ownernme1`, site address
  `siteaddress`, mailing `pstladdress`, `pstlcity`, `pstlstate` and `pstlzip5`,
  and the current market value. It declares `maxRecordCount: 3000`;
  `license: "unknown"`, because neither the layer nor its items publish licence
  text.
- **Fayette County, Kentucky** (`ky-fayette`) pointed at the Fairbanks North Star
  Borough, Alaska. It now uses LFUCG's own `Parcel` FeatureServer layer 0
  (114,433 parcels: `PVANUM`, site `ADDRESS`, unit, property class, acres). That
  layer publishes no owner name, so `owner_name` carries a reviewed
  `not_published` record on an `endpoint_schema` basis, as Jefferson, Madison,
  Oldham and Henderson do.
  LFUCG's Terms of Use apply to the layer; the notes quote their indemnity
  clause (section VI.B) in full.

### Withheld: Shelby County, Tennessee

`tn-shelby` now has no endpoint (`hasPublicRest: false`). The ReGIS parcel
service's item information says "This data may NOT be displayed publicly, sold
or transferred to any other entity without the written consent of ReGIS", so the
endpoint is withheld from the atlas pending that consent. The server also
requires unsafe legacy TLS renegotiation, which standard clients refuse. The
record keeps its ReGIS contact.

### Credit lines

The registry has no attribution field yet, so each credit is a sentence at the
end of the record's `notes`, starting `Credit:`. The README's new Attribution
section lists the same credits.

- The ten Colorado counties on the State's `Colorado_Public_Parcels` service (El
  Paso, Jefferson, Arapahoe, Adams, Douglas, Larimer, Boulder, Weld, Mesa, Park)
  carry the attribution statement the service's copyright text names as
  sufficient: "State of Colorado Public parcels were accessed on 2026-10-17 from
  https://gis.colorado.gov/public/rest/services/Address_and_Parcel".
- Montgomery MD and Prince George's MD credit their county's Planning Department
  (M-NCPPC), which asks for attribution.
- Wake NC (CC BY 4.0), Sonoma CA (CC BY-SA 3.0 US, "County of Sonoma"),
  Sacramento CA and the District of Columbia (CC BY 4.0) credit the publisher
  their licence names.
- Union OH's notes quote the county's GIS disclaimer (prepared for tax
  appraisal, no liability, no limit on use).
- Montgomery MD's notes explain its 4.6-degree extent: 24 of 351,954 points share
  one placeholder coordinate in West Virginia. The layer is the county's own, so
  it takes no county scope.

## 0.6.36 — 2026-10-14

City search only. No breaking change, `totals` unchanged.

### Street typed with a house number (Los Angeles violations, Fort Worth permits, Scottsdale violations)

These tables keep the house number and the street name in separate columns. A typed address now
follows the same street rules as Dallas-style tables, with the number kept as its own clause:

- A spelled-out direction with its type is the street: `2600 South Blvd` and `100 North Ave` search
  `South` and `North` (they searched `Blvd` and `Ave`).
- A lettered street keeps its letter: `1700 E Q St`, `100 Q St` and `100 N A St` search `Q`, `Q` and
  `A`. A lone direction letter is a lettered street only in the two-token form before `St` or `Ave`
  (`100 E St` searches `E`); with a direction before it (`100 N E Blvd`) the letter is the street.
- An abbreviated direction (`N`, `E`, `NE`) plus any other street type is a direction and a street:
  `100 N Court` and `100 E Blvd` search `Court` and `Blvd`. A spelled-out direction is the street name
  (`100 North Court` searches `North`).
- A number plus one stray token with no street type (`100 %`, `100 E`, `100 St`) is searched as typed,
  never as a bare `%` or `E`. The name columns hold the bare street name, so that search finds no
  rows rather than unrelated rows at that number.

## 0.6.35 — 2026-10-14

City search normalization and one new county. No breaking change; one additive
optional field on the dataset record types (`houseNumberSpaceRuns`, below).
`totals` move to 395 counties and 413 endpoints (386 with a verified endpoint).

### New county

- **Montgomery TN (47125)**, parcel id and situs address only: the county's
  public parcel layer carries no owner or mailing fields, so owner lookups
  return nothing there.

### City search

`buildCityQuery` (and the hosted
`get_city_datasets` `query_url`) now build a more tolerant street match, read
live on 2026-10-14 against the five datasets that missed.

- **Double-spaced addresses (Orlando only).** A dataset opts in with the new
  optional registry field `houseNumberSpaceRuns` (the longest run of spaces to
  try, 1 to 8), set only where a table was measured to store such a run:
  Orlando code cases, permits and zoning cases, at 4. For those, when a typed
  street starts with a house number the query ORs the typed text with one to
  four spaces after the number (`4274 Tatum St` also tries `4274  Tatum St`
  through four spaces), and with the typed text itself when that has a longer
  run or a tab, in parentheses so the dataset scope still applies. Every other
  dataset keeps the one typed literal, exactly as before: the OR group measured
  1.6 to 1.9x slower on Chicago violations and Orlando permits, which is not
  worth paying where the table has no such run. A group whose encoded length
  would pass about 3,000 bytes falls back to the single literal. Spaces only: a word cannot
  come between the number and the street, so `4274 Tatum St` does not find
  `4274 OLD TATUM ST` and `12 Main` does not find `12 Old Main`. The bound
  is the longest run measured upstream on 2026-10-14, with one step of
  headroom: three in Orlando permits and zoning cases, two in code cases. Orlando
  stores a run there on 99,433 of 146,669 code-case addresses, 55,657 of
  1,105,323 permit addresses and 221 of 407 zoning-case addresses, so a typed
  full address returned nothing and agents were told to search the street name
  alone. As before, the house number is not anchored on its left: `12 Main` also
  finds `3312 MAIN`. (140,344 code-case addresses carry a double space
  somewhere, mostly before the city name; 99,433 have the run right after the
  number.)
- **Split-street datasets, street typed without a house number.** Los Angeles
  violations (`stno`/`stname`), Fort Worth permits (`Addr_No`/`Street_Name`) and
  Scottsdale violations (`StreetNumber`/`StreetName`) keep the bare name in the
  address column, so `Funtier Ct` matched as typed found nothing while `Funtier`
  found 87 permits. The name-only path now takes one leading direction and one
  trailing street type off, as the number-plus-name path already did. A trim that
  would leave a lone letter, only a direction or street type, or no letter or
  digit (`N St`, `E St`, `N E St`, a typed `%`) is not applied: the street is
  matched as typed. The derived street name an agent query sends on a Dallas-style
  table (`streetForDataset`) follows the same rule: `N St`, `N Q St` and
  `N % St` are sent as typed, not as `St`, `Q` or `%`, and `100 N St` sends `N St`
  (the name column never holds a house number). A street whose name is itself a
  type or direction word keeps its strip when a real type follows it: `100 Court St`
  sends `Court`, `Plaza Dr` sends `Plaza`. A spelled-out direction with its type
  (`2600 South Blvd`, `100 North Ave`, `South St`) is the street South or North
  and sends `South` or `North`. That holds on tables with no number column and a
  type column (Dallas violations, Boston, San Francisco) for every input, and on
  tables with a number column (Los Angeles, Fort Worth, Scottsdale) only for a
  street typed without a house number; a table with no type column (Chicago
  permits) keeps `100 North St` as `North St`. `N St` and `NE St` stay as typed. A house number
  plus one unsafe token (`100 %`, `100 _`, `100 E`, `100 St`) is sent as typed,
  never as the bare token.
- **Linear parsing.** The house-number parsers no longer backtrack on a long run
  of digits or of spaces followed by a newline.
- **Ordinal street names.** A first token like `88th` or `3rd` is no longer read
  as a house number with a glued unit, so `88th St` typed without a number is a
  street name on the split datasets and `3rd Ave` is not cut to `Ave` on Dallas
  violations.
- Dataset `coverage` and `queryNote` text for these datasets states the new
  behaviour; the "search by street name alone" workaround is gone.

## 0.6.34 — 2026-10-14

Mississippi statewide: 80 new counties and a second endpoint for Hinds from the
MARIS/MDEQ 2024 cadastral layers. These are the first records to declare
`supportsPagination: false` with `maxRecordCount` 2000 and a county
`scopeWhere`. Data release, no API change. `totals` move from 314 counties and
331 endpoints to 394 and 412 (385 with a verified endpoint). Mississippi is the
first state with every county on record, 82 of 82.

### New counties

- **80 Mississippi counties**, each on one of the two MARIS/MDEQ 2024 statewide
  cadastral MapServer layers on gis.mississippi.edu (East: 44 counties,
  1,127,050 parcels; West: 38 counties, 878,999 parcels), scoped per county with
  `scopeWhere: "STCNTYFIPS = '28xxx'"`. Both layers refuse pagination
  (`supportsPagination: false`, `maxRecordCount: 2000`; read `offersPagination()`
  before adding either parameter), answer at most 2,000 rows per request with
  `exceededTransferLimit` on a cut, and scan the whole layer on any predicate but
  an FID lookup (1.3 s to more than 20 s, more on the first call after hours idle). Each
  `sampleQuery` is a FIPS-scoped FID equality with no pagination parameter; a
  FID read answers in under a second where a PARNO equality scans the layer.
- Mailing columns (MAILADD1, MCITY1, MSTATE1, MZIP1) are listed only where
  MAILADD1 is at least 80% populated and a sample read on release day was
  street-like on at least 90% of rows: twelve counties (Clarke, Covington,
  Forrest, Harrison, Jackson, Jones, Lowndes, Oktibbeha, Tishomingo and Wilkinson
  on a 25-row sample; Adams and Union on a 50-row resample from a second FID
  window after the first sample landed at 22 of 25). The other 68 carry a
  reviewed `owner_mailing_address: not_published` record that says why.
- `license: "unknown"` with the MARIS cadastral data disclaimer as `licenseUrl`.
  The data is public, free and keyless, and no explicit license is stated. The
  `notes` credit the county tax assessors and MARIS/MDEQ; `dataVintage` names
  the 2024 release (TAXYEAR reads 2024 on every row).

### Changed

- **Hinds MS** keeps its own-host primary (it paginates) and gains the
  statewide West layer as a second endpoint; both read PARNO. **DeSoto MS**
  keeps its single own-host endpoint: its primary reads PIN and the statewide
  layer PARNO, and a county whose endpoints disagree on the parcel-id column
  could hold no protected-parcel notice entry. Both primaries' `corsEnabled`
  resolves from `null` to `true`, measured with an Origin header. Hinds gains a
  reviewed `owner_mailing_address: not_published` record: the mailing columns
  are empty on both of its layers.

## 0.6.33 — 2026-10-14

City data. No API change, no breaking change, `totals` unchanged. The city
registries grow from 20 to **30 cities** with code-violation or building-permit
datasets and from 17 to **19** with zoning-case dockets. Every endpoint, address
column, date column and scope filter was re-read live on 2026-10-14, and each
new dataset carries `latestRecordDate`, the newest record seen that day.

### New code-violation and building-permit cities

- **Los Angeles CA**: LADBS open code-enforcement cases (`u82d-eh7z`; closed
  cases sit in a separate dataset that is not searched) and building permits
  issued since 2020 (`pi9x-tg5x`). The violations table splits the street, so
  a typed "number name" is matched on `stno` and `stname`.
- **Fort Worth TX**: code violations and development permits (ArcGIS tables).
  The permits table's one-line address column is empty upstream, so permits
  match the street name on `Street_Name` and the house number on `Addr_No`.
  Trade permits are included.
- **Mesa AZ**: code-compliance cases and issued building permits (Socrata).
- **Minneapolis MN**: code violations and permits (ArcGIS).
- **Wichita KS**: MABCD code cases and permits (the city's own ArcGIS server).
  The permits layer is scoped to `Jurisdiction='Wichita'`. The county name is
  Sedgwick County, which the atlas does not carry, so no `countySlug`.
- **Cleveland OH**: Building and Housing violation notices and building permits
  (ArcGIS), each with its Accela Citizen Access link.
- **New Orleans LA**: code-enforcement cases and permits (Socrata, CC0).
- **Orlando FL**: code-enforcement cases scoped to the housing, lot, zoning,
  abatement and commercial case types, and permit applications (Socrata).
- **Cincinnati OH**: code-enforcement complaints scoped to
  `display_agency like 'Cincinnati%'` (the table is Hamilton County-wide) and
  building permits (Socrata).
- **Scottsdale AZ**: closed code complaints since 2021-09 (split street, matched
  on `StreetNumber` and `StreetName`) and building permits (the city's own
  ArcGIS server).

### New zoning-case cities

- **Orlando FL**: Planning Applications scoped to the Zoning application type.
  Existing and proposed zoning live in the comments prose, not in columns.
- **Scottsdale AZ**: the ZN (rezoning) series of the planning-case table.
  Thin: about 6 rezonings since 2025-04.

### County links

`relatedPropertyCitySlug` now names a city for Los Angeles CA, Tarrant TX,
Hennepin MN, Cuyahoga OH, Hamilton OH, Orleans LA and Orange FL counties;
`relatedZoningCitySlug` for Los Angeles CA, Tarrant TX, Orleans LA, Orange FL
and Maricopa AZ (Scottsdale; Maricopa's property link stays Phoenix).

### Disclosures

- The hosted MCP `get_city_datasets` now returns `zoning_source` whenever the
  zoning registry carries a `currentRecordsNote`, not only when its source URL
  differs from the property source, so Orlando's and Scottsdale's zoning notes
  reach agents on the default call. Additive: no field renamed.
- Dataset `coverage` now states the measured search limits: Orlando's
  double-spaced addresses (search by street name alone), the split-street
  datasets (LA violations, Fort Worth permits, Scottsdale violations: a street
  typed without a house number is matched as typed, so a suffix finds nothing),
  Wichita's null-jurisdiction permits, Cincinnati's departments with their
  shares, and Scottsdale's sparse Zoning column.
- Types: `CitySource` (the zoning record's `source`) gains the optional
  `currentRecordsNote` its data already carried. Additive.

## 0.6.32 — 2026-10-14

New counties — Berks PA (42011), Bedford PA (42009), Salem city VA (51775),
Nueces TX (48355), Hidalgo TX (48215), Brazos TX (48041), Ector TX (48135) and
Webb TX (48479, a researched stub with no public REST). No API change, no
breaking change. `totals` move from 306 counties / 324 endpoints (298 with a
verified endpoint) to **314 counties / 331 endpoints** (305). Callers asked for
all eight.

### New counties

- **Berks PA (42011)**, with a verified endpoint on PASDA, the Penn State
  clearinghouse that hosts the county's data (`BerksCounty` MapServer layer 6,
  156,838 parcels): owner, situs, owner mailing address and the 14-digit parcel
  id are searchable, and the layer answers cross-origin requests. The layer is a
  January 2026 snapshot, and PASDA republishes under a new vintage stamp, so the
  layer name or index may move; the `notes` say how to find it again.
- **Bedford PA (42009)**, with a verified endpoint on PASDA (`BedfordCounty`
  MapServer layer 0, 34,225 parcels). The layer is the July 2023 vintage and
  situs is filled on only about 26 percent of rows, so an address search misses
  most parcels; owner, parcel id and a point lookup are the dependable paths. The
  `notes` record both.
- **Salem city VA (51775)**, an independent city, with a verified endpoint on the
  city's own ArcGIS Online (`TaxParcels` FeatureServer layer 5, 10,765 parcels,
  edited the day before verification). The mailing street is `owner_address2`;
  `owner_address1` is a care-of line on about 8 percent of rows.
- **Nueces TX (48355)**, with a verified endpoint on the ArcGIS Online
  organisation of the appraisal district's GIS vendor (`NuecesCADWebService`
  FeatureServer layer 0, 157,404 parcels, edited on the day of verification).
  The site address is split across `situs_num` and `situs_street`, so an address
  search runs on the street word; the `notes` say so.
- **Hidalgo TX (48215)**, with a verified endpoint on the regional 911 district's
  server (`RGV911_Web_Apps_MIL1` MapServer layer 7, 334,098 parcels). Situs is
  one full string; the mailing column is the street line only, with no mailing
  city, state or ZIP.
- **Brazos TX (48041)**, with a verified endpoint on the City of Bryan's server
  (`BRAZOS_COUNTY_CERTIFIED_PARCELS` MapServer layer 0, the 2025 certified roll,
  75,652 parcels, whole county). Empty source fields were written as the text
  `NULL`, and most `SitusAddr` values end in ` NULL`; the data is shipped as
  published and the `notes` say how to query around it.
- **Ector TX (48135)**, with a verified endpoint on the appraisal-software
  vendor's server (`EctorCounty_Basemap` MapServer layer 0, 77,042 parcels).
  The layer publishes NO situs column: owner, a one-line mailing address and the
  PIN are searchable, and an address lookup has to go through a geocoded point.
- **Webb TX (48479)**, no public endpoint: `hasPublicRest: false` and an empty
  `endpoints` array. Webb CAD's map host answers with a login page, and the only
  public Webb layers on ArcGIS Online are partial. The `notes` record the
  evidence as of 2026-10-14.

## 0.6.31 — 2026-10-12

City datasets. New export, no breaking change, `totals` unchanged. The package
now bundles the two city registries urbankitstudio.com serves at
`/data/city-property/` and `/data/city-zoning/`: 20 cities with verified
code-violation or building-permit datasets and 17 with zoning-case dockets
(`data/city-property/`, `data/city-zoning/`), and describes how to query each
one the way the site does.

- `listCities(filter?)`, `findCity(ref, state?)` (slug, name, "Name, ST", the
  NYC and DC aliases; ambiguity is a list), `getCityProperty(slug)`,
  `getCityZoning(slug)`, `cityDatasets(slug, kind?)`, `citiesForCounty(stateSlug,
  countySlug)`, `cityPath(slug, kind)`.
- `buildCityQuery(dataset, street)` returns the exact URL the site sends for a
  dataset and a typed street (Socrata, ArcGIS, CKAN or CARTO), with the site's
  quote-doubling guard; null when the lookup needs a geocoded point or a parcel
  id first, in which case `dataset.queryTemplate` carries the request with a
  `{LON},{LAT}` placeholder. Address lookups carry no template on purpose: a
  street must be escaped for the provider's SQL, and only `buildCityQuery` does
  that. LIKE wildcards (`%`, `_`) in a street stay active, as on the site; each
  `queryNote` says so.
- Each `CityDatasetDescriptor` carries the provider, endpoint, lookup mode,
  address and date columns, the scope `where` that is part of the dataset's
  definition, the field map, status buckets, coverage, a freshness block, the
  point template where one applies, a newest-first `sampleQuery` and a `queryNote`.
- County records' `relatedZoningCitySlug` and `relatedPropertyCitySlug` now
  resolve inside the package through `getCityZoning` / `getCityProperty`.
- Split addresses. A dataset whose table keeps the house number in its own
  column (`addressParts`: Dallas violations, Boston, Chicago, NYC and San
  Francisco, plus the Boston and Indianapolis dockets) is matched on the street
  NAME: `buildCityQuery` takes the typed house number off, then a leading
  directional when the table has a direction column, then one trailing street
  type when it has a type column (`streetForDataset`, `splitAddressStreetName`;
  the roles follow the column order of `addressParts`). A name column holds
  "MARILLA" while "1500" and "ST" sit elsewhere, so the typed line as one
  substring finds almost nothing (Dallas, 2026-10-13: 101 of 109 Marilla rows
  carry the type in `str_suffix`). The page's own URL stays `propertyQueryUrl`
  / `casesQueryUrl`; a `streetNumber` mapping, which no shipped city sets yet,
  matches number and name on both columns instead.
- Nothing fetches. For volume against a Socrata dataset, send your own
  `X-App-Token`.
- Boston's zoning record no longer names `suffolk-county`, which the atlas
  does not carry (Massachusetts is statewide); its county name stays.

## 0.6.30 — 2026-10-12

0.6.30: endpoint capability keys supportsPagination and maxRecordCount,
offersPagination() reader; no data change. Builds on 0.6.29. `totals` do not move, and no
bundled endpoint carries either key yet. No breaking change.

Some ArcGIS layers refuse pagination: any `resultRecordCount` or
`resultOffset`, in any letter case, gets HTTP 200 with
`{"error":{"code":400,"message":"Pagination is not supported."}}` instead of
rows. The atlas will register such layers (Mississippi's statewide parcel
layers are next), so the record can now say so before any of them ship.

### Added

- `EndpointRecord.supportsPagination?: false`. Only the literal `false` is
  written; absent means the layer pages. The name is Esri's own
  (`advancedQueryCapabilities.supportsPagination`).
- `EndpointRecord.maxRecordCount?: number`, the layer's declared per-query row
  cap, present on every flagged endpoint.
- `offersPagination(endpoint)`: `false` on a flagged layer. Check it before
  adding either parameter; when it is `false`, send one request without them
  and narrow the query when `exceededTransferLimit` comes back.

The registry's validator enforces, on every flagged endpoint: a positive
integer `maxRecordCount`, a `sampleQuery` with neither parameter, and the same
two values on every registration of the same layer URL.

## 0.6.29 — 2026-10-12

New counties, no API change, no breaking change. Builds on 0.6.28. `totals`
move from 303 counties / 322 endpoints to **306 counties / 324 endpoints**
(298 with a verified endpoint). All three were asked for through the site's free
tools. Jackson MS (28059), also asked for, is not in this release: the only
public layer for it has no pagination support, and the service's own probes
send a row cap, so it waits for a release that handles that.

### New counties

- **Racine WI (55101)**, with a verified endpoint on the county's own ArcGIS
  Enterprise server (`DataPortal/Parcels_NAD83_2011_STATEPLANE` FeatureServer
  layer 0, 84,684 parcels, updated nightly): owner, situs, owner mailing address
  and parcel id are searchable, pagination works, and the layer answers
  cross-origin requests.
- **Westmoreland PA (42129)**, with a verified endpoint on the county's own
  ArcGIS Enterprise server (`Upgrade/Parcels_AS400_VIEW_Upgrade` MapServer layer
  2, 191,739 parcels). The owner column `NAME` is a fixed-width 30-character
  string padded with trailing spaces, so an exact `=` never matches: search with
  `LIKE 'SMITH%'`, and the server rejects `TRIM()`. The service lives in a folder
  named `Upgrade`, so the URL may move; the `notes` say so.
- **Casey KY (21045)**, no public endpoint: `hasPublicRest: false` and an empty
  `endpoints` array. The Casey PVA publishes only through qPublic, the state
  server carries no Casey parcel service, and Kentucky has no statewide parcel
  layer yet. The `notes` record the evidence as of 2026-10-12 and the PVA office
  to ask.

## 0.6.28 — 2026-10-10

withholding: RESTRICTED markers and masked mailing. Data notes only, no API
change, no breaking change, no change to `totals`. Four county notes now say
how the service treats those values:

- New Hanover NC: an owner that reads "RESTRICTED" is a county redaction
  marker, so that row is withheld.
- Fulton GA: 41 rows whose owner is the county's RESTRICTED marker are withheld.
- Lake IL: 24 rows whose owner (taxpayer_name) is the county's RESTRICTED marker are
  withheld.
- Wood WV: 263 mailing values carry asterisks. 251 of them are fully masked
  (some keep the ZIP, some carry none) and are served as no mailing address;
  the other 12 are real addresses and are served.

On the service side (not in this package), "NOT RESTRICTED" and "NOT
CONFIDENTIAL" are not markers, and a mailing value counts as fully masked when
it is only asterisks and separators, at least one asterisk, with at most a
trailing ZIP or ZIP+4, or a run of three or more "#".

## 0.6.27 — 2026-10-10

New counties and a New York outage fix, no API change, no breaking change. `totals` move from 294
counties / 305 endpoints to **303 counties / 322 endpoints** (296 with a
verified endpoint). Each new county sits on a statewide layer the atlas already
carries, one registration per county scoped by that layer's county field:
the NC OneMap parcel aggregation (`cntyname`, as Forsyth and Montgomery use),
the Montana cadastral layer (`CountyName`, as Yellowstone uses) and the WVU
parcel layer (`COUNTY`, the state's alphabetical code, as Kanawha uses).

### New counties

- **New Hanover NC (37129)**, 103,489 parcels, owner on 99.8%.
- **Iredell NC (37097)**, 109,254 parcels. The site city is blank on every row.
- **Union NC (37179)**, 117,539 parcels. The site city is blank on every row.
- **Onslow NC (37133)**, 95,297 parcels.
- **Johnston NC (37101)**, 125,583 parcels. 68 owner rows carry an asterisk
  on a real name.
- **Brunswick NC (37019)**, 151,753 parcels, situs on 85%. The site city is
  blank on every row.
- **Gallatin MT (30031)**, 53,618 parcels, TaxYear 2026, situs on 83.7%.
- **Berkeley WV (54003, code `02`)**, 62,652 parcels, situs on 98.3%.
- **Wood WV (54107, code `54`)**, 58,263 parcels. 263 mailing addresses are
  masked with asterisks.

NC rows carry no reliable per-county date (`revisedate` is null and the layer
publishes no editing info). West Virginia's layer says it was updated for Tax
Year 2023. North Carolina goes from 9 to 15 counties, Montana from 4 to 5 and
West Virginia from 4 to 6.

### New York outage fix

The state parcel server (`gisservices.its.ny.gov`) has hung on every query
since about 2026-10-09 16:00-18:00Z. Eight New York records gain the official
NYSGIS mirror of the same layer on ArcGIS Online (`services6.arcgis.com`,
FeatureServer/1, 2025 roll, last edited 2026-09-25, open CORS). Onondaga,
Suffolk and Westchester list the mirror first and keep the state endpoint
second; the five NYC boroughs list it third, behind MapPLUTO and the state
endpoint. Counties do not change, so only the endpoint total moves (+8).
The mirror carries no mailing address for the boroughs. A real owner name and
street address in the Onondaga note was replaced with a generic description.

## 0.6.26 — 2026-10-10

New counties, no API change, no breaking change. `totals` move from 286
counties / 297 endpoints to **294 counties / 305 endpoints** (287 with a
verified endpoint). All eight sit on the Colorado OIT statewide parcel
composite already used by El Paso and Jefferson, one registration per county
scoped by `countyName`. The layer is a state roll-up: each county's rows carry
the `dateReceived` the state loaded them (all 2026-03-27 to 2026-05-19), so
ownership can trail the county's own roll.

### New counties

- **Arapahoe CO (08005)**, 231,438 parcels, situs on 93%, mailing on 98%.
- **Adams CO (08001)**, 188,474 parcels, situs on 93%.
- **Larimer CO (08069)**, 180,960 parcels, situs on 88%.
- **Douglas CO (08035)**, 164,818 parcels, situs on 88%.
- **Weld CO (08123)**, 163,491 parcels, situs on 81%.
- **Boulder CO (08013)**, 144,551 parcels, situs on 99%.
- **Mesa CO (08077)**, 78,984 parcels. 650 carry the placeholder owner
  "Confidential Owner"; those rows are withheld, not served as a name.
- **Park CO (08093)**, 43,241 parcels, situs on 85%.

Pueblo (101,146 parcels) was checked and left out: the layer carries no situs
address for it. Colorado goes from 3 to 11 counties.

## 0.6.25 — 2026-10-10

New counties, no API change, no breaking change. `totals` move from 280
counties / 291 endpoints to **286 counties / 297 endpoints** (279 with a
verified endpoint). All six sit on the Arkansas GIS Office statewide parcel
layer, one registration per county scoped by `countyfips`, and none of them
publishes a mailing address (the layer has no mailing field).

### New counties

- **Clay AR (05021)**, requested by a visitor through the county-request form.
  16,324 parcels, owner populated on every row, situs on 69%.
- **Saline AR (05125)**, 80,143 parcels, situs on 96%.
- **Garland AR (05051)**, 76,870 parcels, situs on 99%.
- **Faulkner AR (05045)**, 66,634 parcels, situs on 88%.
- **Sebastian AR (05131)**, 60,283 parcels, situs on 91%.
- **Craighead AR (05031)**, 54,896 parcels, situs on 87%.

Arkansas goes from 3 to 9 counties.

## 0.6.24 — 2026-10-10

New counties, no API change, no breaking change. `totals` move from 277
counties / 288 endpoints to **280 counties / 291 endpoints** (273 with a
verified endpoint). Each was chosen for population and for publishing owner,
mailing address, situs and parcel id on a public layer.

### New counties

- **Chester PA (42029)**, with a verified endpoint on PASDA, Penn State's state
  clearinghouse (`pasda/ChesterCounty` MapServer layer 11, "Chester County
  Parcels 202610", 194,767 parcels, county-supplied). Owner, situs, owner
  mailing address and UPI are searchable, and the layer answers cross-origin
  requests. PASDA republishes monthly under a new vintage stamp, so the layer
  name (and possibly its index) rotates; the `notes` say how to re-resolve it,
  and that the older `maps.pasda.psu.edu/arcgis` copy is dead.
- **Gaston NC (37071)**, with a verified endpoint on the county's own
  `PublicGIS/Parcels` MapServer layer 11 (118,132 parcels). The layer carries
  three owner vintages; the record lists only the current-owner `CURR_`
  columns, not the January-1 (`JAN1_`) or prior-year (`PRVYR`) ones. No CORS
  header, so it is server-side only.
- **Clark WA (53011)**, with a verified endpoint on the county's own
  `MapsOnline/MailingLabels` FeatureServer layer 0 ("Owner Addresses", 196,284
  taxlots): owner, care-of, a complete owner mailing address, situs and the
  Assessor's property id, plus a parcel publish date (2026-10-09). The sibling
  `PropertyFinder` layer is not used because it has no date and no mailing
  city, state or ZIP. No CORS header, so it is server-side only.

## 0.6.23 — 2026-10-10

New counties, no API change, no breaking change. Builds on 0.6.22. `totals`
move from 273 counties / 284 endpoints to **277 counties / 288 endpoints**
(270 with a verified endpoint). All four were asked for through the site's free
tools.

### New counties

- **James City VA (51095)**, with a verified endpoint on the county's own
  ArcGIS Server (`JCC/GIS_Data` FeatureServer layer 17, 36,478 parcels):
  owner, situs, owner mailing address and PIN are searchable, and the layer
  answers cross-origin requests. The county's licence text asks that a
  disclaimer be placed on all products derived from the data; the `notes`
  quote it. The county's ArcGIS Online copy of the layer requires a token and
  is not used.
- **Hill TX (48217)**, with a verified endpoint on Hill CAD's
  `HillCADWebService` FeatureServer layer 0 (39,102 parcels), hosted on the
  appraisal district's GIS vendor's ArcGIS Online organisation. The situs is
  split over `situs_num` and `situs_street` (plus prefix and suffix); the
  record lists `situs_street` as the site-address column, so search an address
  by street name plus `situs_num`. 213 rows read `CONFIDENTIAL` as the owner
  (Texas Tax Code §25.025 withholding); the hosted API and MCP serve those rows
  with `withheld: "county-redacted"`, as described under 0.6.22. The
  vendor-hosted URL can move; the `notes` say so.
- **Greene MO (29077)**, with a verified endpoint on the City of Springfield's
  `Maps/GisViewerGroups` MapServer layer 18 (123,884 parcels), which covers the
  whole county, not only the city. The owner mailing address is one combined
  string. The layer publishes no vintage and no terms.
- **Georgetown SC (45043)**, parcel shapes only: the county's
  `GCGIS_OpenData` FeatureServer layer 2 (47,943 parcels) carries the TMS,
  plat and zoning and no owner, situs or mailing column, so the record carries
  an `ownerFieldNote` and `not_published` overrides for those three fields.
  The county publishes owners in a separate non-spatial table on the same
  service (layer 7, `PARCELATTRIBUTES`, keyed by TMS); the atlas registers one
  spatial layer per endpoint and does not join tables, so the `notes` describe
  the table and the two-query join rather than registering it.

## 0.6.22 — 2026-10-10

New counties, no API change, no breaking change. Builds on 0.6.21. `totals`
move from 257 counties / 268 endpoints to **273 counties / 284 endpoints**
(266 with a verified endpoint). Kentucky goes from one county to 17: 13 publish
owner names (Fayette plus 12 new) and 4 are parcel shapes only.

### New counties — Kentucky, with owner names (12)

Boone (21015), Warren (21227), Daviess (21059), McCracken (21145), Clark
(21049), Shelby (21211), Webster (21233), Franklin (21073), Simpson (21213),
Henry (21103), Montgomery (21173) and Meade (21163). Each record carries the
parcel id, the owner name, the owner mailing address, the situs address (Henry
has none) and the county's other columns as documented `searchFields`, and a
sample query on the owner column. Every layer answers cross-origin requests.

- **Withheld-address note.** Kentucky law lets judges (KRS 61.7991) and people
  in the Safe at Home program (KRS 14.304) have their home address withheld, so
  a county may blank an owner or label it `CONFIDENTIAL`. Each of the 12 records
  carries `capabilityOverrides.owner_name` and `owner_mailing_address` as
  `available` with a `statute` basis whose `note` says so, cites both statutes
  and names the address where a Safe at Home participant can send written
  notice, and says that judges and participants who send written notice have
  their parcel withheld from every UrbanKit surface. (The hosted API and MCP
  now serve a row with a county redaction marker in its owner, mailing or situs
  value as owner, mailing and situs null with `withheld: "county-redacted"`,
  keeping only the request fields and the parcel id; the package ships only the
  registry. A row withheld on written notice, `withheld: "notice-suppressed"`,
  is not charged; on `radius_owners` / `POST /api/atlas/radius`, which bill per
  row that carries an owner or mailing address, a county-redacted row is not
  charged either.) Read it with `reviewedCapability(county, "owner_name")`. These
  counties are `available`, not `restricted`.
- **Franklin** publishes a 2019 snapshot (its newest `Year` is 2019); its
  record carries a `dataVintage` advisory that says so.
- **Simpson**'s layer states "Data is not to be used for legal purposes"; the
  `notes` quote it. Its mailing street is `Address__1` (`Address_Li` is a
  second line used on 66 rows).
- **Meade**'s service name ends in `_WFL1`, and that suffix is required.
- In the Shelby, Franklin, McCracken, Webster, Henry, Montgomery, Meade and
  Simpson layers the plain `City`, `State` and `Zip` columns are the OWNER'S
  mailing city, state and ZIP, not the situs; the labels say so.

### New counties — Kentucky, parcel shapes only (4)

Jefferson (21111, LOJIC's open-data layer), Madison (21151), Oldham (21185)
and Henderson (21101). Their layers carry a parcel id and geometry (Henderson
also a situs address) and no owner column, so each records `owner_name` as
`not_published` on an `endpoint_schema` basis. Jefferson's record uses LOJIC's
current layer rather than Louisville Metro's `New_AllParcels`, which has an
address and a property class but was last edited in 2017.

## 0.6.21 — 2026-10-08

Three demanded counties, no API change, no breaking change. `totals` move to
**257 counties / 268 endpoints** (250 with a verified endpoint).

### New counties

- **Lyon NV (32019)**, with a verified endpoint on the county's own ArcGIS
  Server (`Landbase/Land_Use_Parcel`, MapServer layer 10 `Land Use -- Parcel`,
  35,343 parcels, owner on 99.5% of them, CORS echoes the caller's origin).
  Owner (`PANAME`), situs (`PHY_ADDR`), mailing address (`PMADD1`/`PMADD2`/
  `PMCTST`/`PZIP`) and the dashed `APN` are all on the layer. The owner column
  has no index: a `%SMITH%` search takes 13 to 15 seconds and an anchored
  `SMITH%` search about 4.5, which the `notes` record.
- **Humboldt CA (06023)**, with a verified endpoint on the county's own ArcGIS
  Server (`Parcels/Parcels`, MapServer layer 0, 72,721 parcels). The layer is
  parcels only: it publishes the APN, situs address, zoning, general plan and
  use code, but no owner or mailing columns, and the `notes` say so.
- **Fresno CA (06019)**, parcels only, with a verified endpoint on the county's
  own ArcGIS Server (`FC_PARCEL_SELECT`, MapServer layer 0, 442,045 rows). The
  county states it cannot provide ownership information on the internet under
  Cal. Gov. Code 6254.21 (now 7928.205), so the record carries an
  `ownerFieldNote` and `capabilityOverrides` marking `owner_name` and `owner_mailing_address`
  `restricted` (`county_cited_statute`, attributed to the County of Fresno), and
  neither column is in `searchFields`. `reviewedCapability` and
  `isReviewedUnservable` report both restricted. The APN, situs address, land
  use and assessed values are searchable.

## 0.6.20 — 2026-10-08

New counties, no API change, no breaking change. `totals` move to **254
counties / 265 endpoints** (247 with a verified endpoint).

### New counties

- **Chesterfield VA (51041)**, with a verified endpoint on the county's own
  ArcGIS Online organisation (`Cadastral_ProdA`, layer 3 `ParcelsEnriched`,
  150,624 parcels, edited daily, CORS `*`). The county's older Hub `Parcels`
  layer is deprecated and frozen at 2024-07-30; the record does not use it.
- **Newport News VA (51700)**, an independent city, with a verified endpoint on
  the city's `Operational/Parcel` MapServer (54,444 parcels). The layer
  publishes no edit date, which the `notes` say.
- **Bradford PA (42015)**, with a verified endpoint on PASDA's
  `BradfordCounty` MapServer layer 5 (34,935 parcels, county-supplied data).
  The owner field is truncated at 25 characters, the address columns are the
  owner's mailing address, and the layer carries no situs address; the `notes`
  say so.
- **Montgomery NC (37123)**, with a verified endpoint on the NC OneMap
  statewide parcel layer, scoped by `scopeWhere` to
  `cntyname = 'Montgomery'` (30,283 parcels).
- **Dutchess NY (36027)**, registered with `hasPublicRest: false`: the county's
  parcel layer carries geometry and ids only, the New York State tax parcel
  service has no Dutchess rows, and owner data is sold by the county's Real
  Property Tax Service Agency. The `notes` record the evidence and the contact.

## 0.6.19 — 2026-10-06

New county, no API change, no breaking change. `totals` move to **249
counties / 261 endpoints** (243 with a verified endpoint).

### New county — Polk OR (41053)

Asked for through the site's free tools on 2026-10-04. The county's
Hub-advertised REST path (`maps.co.polk.or.us/gis/`) has returned HTTP 500 on
every request since at least 2026-10-05, but the same ArcGIS Server answers on
its second web adaptor, `/arcserv2/`, and the record registers its
`Klop_core/Acct_35` taxlot layer: 36,413 taxlots with the assessment account
joined on, so owner name, owner mailing address, situs, Map Taxlot, ORTaxlot and
account number are all searchable, and the layer answers cross-origin
requests (`corsEnabled: true`), so browser clients query it directly. The
`notes` record the outage and the adaptor it works around.

## 0.6.18 — 2026-10-06

New county, no API change, no breaking change. `totals` move to **248
counties / 260 endpoints** (242 with a verified endpoint).

### New county — Mendocino CA (06045)

The County's own ArcGIS Online organisation (Mendocino County GIS) publishes a
county-wide assessor parcel layer, `Parcels_Public_` FeatureServer layer 0:
62,051 parcels, data last edited 2026-06-08, CORS open. APN (8-character text),
the 10-character APNFULL and the situs address are searchable. The layer
publishes no owner name and no owner mailing address, so the record carries an
`ownerFieldNote` and `not_published` capability overrides for both, and an
owner search returns nothing for this county. The City of Ukiah's organisation
hosts two Ukiah-area clips of the same data; neither is county-wide, so neither
is listed. `addedAt` is 2026-10-06.

## 0.6.17 — 2026-10-05

New county, one new optional field, no breaking change. `totals` move to **247
counties / 259 endpoints** (241 with a verified endpoint).

### New county — Schenectady NY (36093)

Asked for through the site's free tools on 2026-10-04 and not in the NYS Tax
Parcels Public statewide layer (a count on `COUNTY_NAME='Schenectady'` returns
0 where the Albany control returns 112,804). The record registers the public
hosted layer published by Spatial Data Logic, the vendor behind the county's
property system: 59,235 parcels, owner names published, parcel id (tax-map
print key), situs and owner mailing address. It carries a `dataVintage`
advisory, because the layer's data was last edited on 2023-09-28.

### New field — `addedAt`

A county may now carry `addedAt` (`YYYY-MM-DD`), the date it entered the
atlas. It is optional (counties added before this release carry none) and,
unlike `lastVerified`, it never moves. Schenectady is the first record to carry
it.

### Re-checked, still no public REST — Iron MI (26071), Garfield OK (40047)

Both were asked for and both stay `hasPublicRest: false`; their `notes` now
record the 2026-10-05 re-check (Michigan's state ArcGIS server lists no parcel
layer; Garfield's Spatialest GeoServer still has WFS disabled, and Oklahoma has
no statewide parcel service).

## 0.6.16 — 2026-10-04

Data refresh. No API change. `totals` unchanged at **246 counties / 258
endpoints**. Five New Jersey county records on the two NJOGIS statewide
services now state what those services serve. All 67 Florida registrations
on the FDOR statewide cadastral replace a `sampleQuery` the layer rejects
with one scoped to the county. The site's downloadable directory now scopes its sample queries,
which is not part of this package.

### Data refresh — Bergen NJ lists the mailing-address columns its shared layer serves

- **New Jersey:** Bergen County (FIPS 34003) sits on the NJ Office of GIS
  statewide composite, `Parcels_Composite_NJ_WM` FeatureServer layer 0, scoped
  `COUNTY='BERGEN'`. Essex County uses the same layer, and Essex's record
  already listed the mailing address on the tax record. Bergen's did not, so
  it understated what the layer returns. Measured live 2026-10-04, with
  Essex as the control:

  | `COUNTY=` scope, test | BERGEN | ESSEX |
  |---|---|---|
  | all rows | 281,646 | 178,089 |
  | `ST_ADDRESS<>''` | 281,646 | 178,089 |
  | `CITY_STATE<>''` | 281,646 | 178,089 |
  | `ZIP_CODE<>''` | 281,612 | 178,088 |
  | `OWNER_NAME<>''` | 0 | 0 |
  | `PROP_LOC<>''` | 281,646 | 178,089 |
  | `CALC_ACRE>0` | 244,163 | 152,381 |
  | `YR_CONSTR>0` | 263,852 | 156,919 |
  | `BLDG_DESC<>''` | 241,129 | 121,070 |

  `OWNER_NAME IS NOT NULL` returns every row in both counties, because the
  column holds empty strings. Test it with `<>''`.
- **`searchFields`:** adds `ST_ADDRESS` ("Mailing Street Address",
  searchable), `CITY_STATE` ("Mailing City and State") and `ZIP_CODE`
  ("Mailing ZIP Code"), worded exactly as Essex words them. Adds `CALC_ACRE`
  ("Calculated Acreage"). **Removes `OWNER_NAME`**, as Essex does: it is
  blank on every row statewide, and the owner-field classifier takes the first
  owner-looking column, so listing it pointed owner lookups at a blank
  column. The column's absence of data stays on record through the existing
  `ownerFieldNote` and the reviewed `capabilityOverrides.owner_name`
  (`restricted`, Daniel's Law, quoted from the service description). Both are
  unchanged apart from the row count in the note.
- `sampleQuery` now returns the mailing columns. `corsEnabled` `null` →
  `true` (`Access-Control-Allow-Origin: *`). `lastVerified` 2026-05-15 →
  2026-10-04. `licenseUrl` and `contact.url` were `https://www.njogis.com/`,
  which no longer resolves (NXDOMAIN). They now point to the layer's ArcGIS
  item and to NJGIN, as Essex's do. `notes` rewritten to the measured facts.
  The old notes claimed "20,553+ parcels", and the scope holds 281,646.
- **What a consumer sees:** the site's derived capability for
  `owner_mailing_address` on Bergen moves from `not_published` to
  `available`, the same as Essex. Owner-name search stays unavailable.
- **Essex** (FIPS 34013) now lists `YR_CONSTR` ("Year of Construction") and
  `BLDG_DESC` ("Building Description") with Bergen's labels. Both are
  populated for Essex: 156,919 and 121,070 of 178,089 rows. With that change
  Bergen and Essex list the same composite columns. `lastVerified` is now
  2026-10-04 and `notes` carry the two counts.
- **Ocean (34029), Camden (34007) and Morris (34027)** stay on their own
  service, `maps.nj.gov` `Framework/Cadastral/MapServer/0`. It publishes the
  same 3,481,240 statewide rows as the composite, and its Essex counts match
  the composite's exactly. Measured on that service 2026-10-04:

  | `COUNTY=` scope, test | OCEAN | CAMDEN | MORRIS | ESSEX (control) |
  |---|---|---|---|---|
  | all rows | 299,346 | 191,292 | 177,533 | 178,089 |
  | `ST_ADDRESS<>''` | 299,346 | 191,292 | 177,533 | 178,089 |
  | `CITY_STATE<>''` | 299,346 | 191,292 | 177,531 | 178,089 |
  | `ZIP_CODE<>''` | 299,327 | 191,292 | 177,514 | 178,088 |
  | `PROP_LOC<>''` | 299,346 | 191,292 | 177,531 | 178,089 |
  | `OWNER_NAME<>''` | 0 | 0 | 0 | 0 |
  | `CALC_ACRE>0` | 260,309 | 169,212 | 166,312 | 152,381 |
  | `YR_CONSTR>0` | 258,549 | 162,106 | 156,490 | 156,919 |
  | `BLDG_DESC<>''` | 260,928 | 153,496 | 146,953 | 121,070 |

  For each of the three:
  - **`OWNER_NAME` is removed** from `searchFields`. It was listed as
    searchable, and Ocean's notes called it "public, queryable".
  - **Fields added:** `ST_ADDRESS`, `CITY_STATE` and `ZIP_CODE` with Essex's
    labels. `CALC_ACRE`, `YR_CONSTR` and `BLDG_DESC` are listed with Bergen's
    labels.
  - **`PAMS_PIN` relabelled** "PAMS Parcel Identifier (MUN_BLOCK_LOT)". The old
    label, "PAMS Property Identification Number", did not match the site's
    parcel-id reader, so `apn` derived as `not_published`. It now derives as
    `available`, and so does `owner_mailing_address`.
  - **`capabilityOverrides.owner_name` stays `not_published`**, with its
    `endpoint_schema` basis. This service states no reason for the blank
    column. The Daniel's Law attribution comes from the composite service's
    description, so `ownerFieldNote` and `notes` quote it as that service's
    statement. They do not record it as a restriction this endpoint cites.
  - **Other changes:** `notes` and `ownerFieldNote` are rewritten from the
    measured counts. Camden's layer carries 36 municipality names. Its old
    notes said 37 municipalities. Unverified population figures and clerk links
    are dropped, including oceanrecorder.com, which no longer resolves.
  - `corsEnabled` `null` → `true`, because the service reflects the request
    origin. `sampleQuery` is now a `PROP_LOC` search that returns the mailing
    columns. The old one searched the blank owner column and returned nothing.
    `lastVerified` 2026-05-15 → 2026-10-04.
- **Bergen and Essex** `capabilityOverrides.owner_name.basis.sourceUrl` and
  `ownerFieldNote.source.url` move from `https://www.nj.gov/njgin/`, which
  does not carry the Daniel's Law statement, to the composite's ArcGIS item,
  `https://www.arcgis.com/home/item.html?id=533599bbfbaa4748bf39faf1375a8a9c`.
  Its summary reads "The OWNER_NAME field is redacted per Daniel's Law for
  public web access." Essex's `notes` and `ownerFieldNote` are dated
  2026-10-04, matching its `lastVerified`. The counts are unchanged: 178,089
  rows, 0 with an owner name, 3,481,240 statewide, all re-measured 2026-10-04.

### Data fix — Florida FDOR sample queries use a capped scoped `where`

- **Florida:** 57 county records use the Florida Department of Revenue
  statewide cadastral (`Florida_Statewide_Cadastral` FeatureServer layer 0)
  as their first endpoint. Their `sampleQuery` was a point+distance query.
  On 2026-10-04 the layer rejects every distance-buffered query with HTTP 200
  and error 400 "24204: The spatial reference identifier (SRID) is not
  valid", whether the point is sent in wkid 4326 or 3857, so the sample
  returned nothing. Each record's `sampleQuery` is now
  `where=(CO_NO=<n>)&outFields=*&resultRecordCount=1`. That is the record's
  own `scopeWhere`, composed the way the site's directory composes it. Fired
  live 2026-10-04: all 57 answered HTTP 200 with one row carrying that
  county's own `CO_NO`, median about 1 second, slowest under 10 seconds.
  Without the cap the layer returns its 2,000-row maximum. No `scopeWhere`,
  URL, field list or note changed.
- The 10 Florida records that register FDOR as a **second** endpoint, after
  their own county layer, get the same sample. Fired live 2026-10-04:
  Duval, Manatee, Sarasota, Pinellas and Pasco answered one row with their
  own `CO_NO` in about half a second. Broward answered after 55 seconds cold
  and in 50 ms once warm. Miami-Dade, Hillsborough, Palm Beach and Lee did
  not answer it: about 55 seconds each, then HTTP 200 with error 400 "Unable
  to perform query", twice each. On those large counties the layer also
  fails a cap of 101 or 501, except Hillsborough, which answers both. That
  matches the slow-scan limit the Florida notes describe, because the layer
  does not index `CO_NO`. The old point+distance sample failed on all ten.

## 0.6.15 — 2026-10-03

SDK change, no data change. `totals` stay at **246 counties / 258
endpoints**. This release lets an agent tell which layers take a typed search,
and fixes the deep-link helper, which sent people to a search that cannot run
(GitHub #905). One existing output changes; see "Changed".

68 endpoints carry `attributeSearch: "unsupported"`: the 67 Florida counties on
the shared FDOR cadastral layer, whose county column is not indexed, and
Orleans Parish LA, whose server never finishes a table scan. Those layers
answer spatial queries and return owner, address and parcel fields on every
hit. They do not answer a `where` clause. Until now the package exposed the
flag but no reader for it, and `buildParcelLookupDeepLink` ignored it.

### Added

- **`offersAttributeSearch(endpoint)`**: false when the layer refuses a
  `where` clause. Query such a layer by geometry, as its `sampleQuery` shows.
  It gives the same answer as the reader urbankitstudio.com uses, on every
  bundled endpoint; a monorepo test holds the two equal.
- **`countyOffersAttributeSearch(county)`**: true when ANY of the county's
  layers takes a `where` clause. Miami-Dade answers true through its own layer
  although its FDOR layer is flagged.
- **`buildParcelLookupDeepLink(endpoint, base?, county?)`**: an optional third
  argument, the `CountyRecord` (or any `{ stateSlug, countySlug, endpoints? }`,
  exported as the `DeepLinkCounty` type). When given, the county's PRIMARY
  layer (`endpoints[0]`) links to the county route
  `/tools/parcel-lookup/<state>/<county>` if it is flagged or shared
  (`scopeWhere` set). Only that route knows the county, so only it can scope a
  shared layer and show a flagged one as lookup by location. It always loads
  the primary layer, so any other endpoint keeps the generic `?endpoint=` link
  to itself: Broward's flagged FDOR layer sits behind the county's own layer,
  as it does in nine other Florida counties. Passed without `endpoints`, the
  county is taken as vouching that the endpoint is its primary.
- **`canonicalLayerUrl(url)`**: one key per layer, used for that comparison.
  An http(s) URL keys on host and path, with the scheme, a default port, the
  query string, the fragment, a trailing `/query`, repeated slashes, dot
  segments, trailing slashes and letter case folded away. urbankitstudio.com
  keys its own registry lookup the same way.

### Changed — existing output, as a bug fix

- `buildParcelLookupDeepLink` no longer adds `fieldHint` for a flagged layer,
  with or without the new argument. This changes what an existing call
  returns: Orleans Parish lost `fieldHint=OWNERNME1`, which pre-selected an
  owner search that never answers. The FDOR layers had no `fieldHint` before.
  Calls on unflagged layers return exactly what they returned in 0.6.14. It
  ships as a patch because the old link opened a search that never answers,
  and before 1.0 a bug fix that changes a returned string is still a patch.
- The `attributeSearch` doc comment counted 67 flagged registrations. It now
  says 68 and names Orleans Parish.
- The README's deep-link example showed `fieldHint=TaxName` for Kane County.
  The helper never produced that, because `TaxName` does not match its owner
  rule. The example now shows the real output.

## 0.6.14 — 2026-10-03

Data refresh. No API change. `totals` move from **241 counties / 253
endpoints** to **246 counties / 258 endpoints**; 240 of the 246 now carry a
verified endpoint (was 235 of 241). Five endpoints are added: four new counties
and Clackamas OR, which was already on record without one. Garfield OK is
added without an endpoint. Only Sullivan TN adds an owner-name search. The
other four endpoints answer by parcel number and, except Tulare, by address,
and each records why owner data is absent in `capabilityOverrides` and
`ownerFieldNote`.

### Data refresh — five endpoints, one county without one

- **New Jersey:** Essex County (FIPS 34013, Newark), on the NJ Office of GIS
  statewide Parcels and MOD-IV composite (`Parcels_Composite_NJ_WM`, layer 0),
  scoped `COUNTY='ESSEX'` (178,089 of 3,481,240 rows). Searchable by PAMS
  parcel identifier (`PAMS_PIN`), property location (`PROP_LOC`),
  municipality (`MUN_NAME`) and the mailing street on the tax record
  (`ST_ADDRESS`). **Not searchable by owner:** `OWNER_NAME` is an empty string
  on every row statewide, and the NJ Office of GIS states in the service
  description that it is redacted per Daniel's Law for public web access, so
  the column is not listed and `owner_name` is `restricted`, attributed to
  NJOGIS, as for Bergen. Licence: public. Because the composite is now shared,
  Bergen's registration gains the matching `scopeWhere` `COUNTY='BERGEN'`.
- **Oregon:** Clackamas County (FIPS 41005, Oregon City), already on record
  without an endpoint, now carries the county's `Taxlots_CMap` FeatureServer,
  layer 0 (163,927 taxlots). Searchable by parcel number (`PARCEL_NUMBER`),
  map and taxlot (`TLNO`), site address (`SITUS`) and city (`SITUS_CITY`).
  **Not searchable by owner and no mailing address:** the layer has neither
  column and the county publishes owner names on no public layer, routing owner
  questions to Assessment and Taxation; `owner_name` and
  `owner_mailing_address` are `not_published`. No scope (county layer).
  Licence: disclaimer only, recorded `unknown`.
- **Nebraska:** Phelps County (FIPS 31137, Holdrege), on Nebraska's statewide
  `StatewideParcelsExternal` MapServer, layer 0, scoped `County_ID='137'`
  (7,664 of 1,154,898 rows; 59 are blank-attribute polygons, which the
  sample query skips with `Parcel_ID<>''`). Searchable by parcel ID (`Parcel_ID`,
  `State_PID`), situs address (`Situs_Address`) and legal description.
  **Not searchable by owner and no mailing address:** the statewide layer has
  neither column, and the county's gWorks vendor server exposes only a parcel
  key; `owner_name` and `owner_mailing_address` are `not_published`. CORS
  reflects the request origin. Licence: none stated, recorded `unknown`.
- **California:** Tulare County (FIPS 06107, Visalia), on the county's
  `Parcels_(Public_View)` FeatureServer, layer 0 (166,875 parcels).
  Searchable by APN only (`APN`, nine-digit text, and `APNFormatted`) plus
  legal description. **No owner, no site address, no mailing address** in the
  layer; `owner_name`, `owner_mailing_address` and `situs_address` are
  `not_published`. `maxRecordCount` is 1000. No scope (county layer). Not the
  City of Tulare's layer at maps.tulare.ca.gov. Licence: none stated, recorded
  `unknown`.
- **Tennessee:** Sullivan County (FIPS 47163, Blountville), on the City of
  Johnson City's regional `ParcelPublishing/TaxParcels` MapServer, layer 0,
  scoped `COUNTYNAME='Sullivan County'` (78,958 of 183,538 rows; the bare value
  `Sullivan` matches nothing). Searchable by owner name (`OWNER`), parcel ID
  (`GISLINK`, `ID`), property address (`ADDRESS`, stored street first and house
  number last) and owner mailing address (`MAILADDR`). CORS reflects the
  request origin. **Licence: `restricted`.** The item's terms say delivered
  products "are not to be resold by the purchaser for any reason and may not be
  reproduced without the written permission of the staff of the Johnson City
  GIS Division"; the record holds only the query URL and the county is served
  by live query.
- **Oklahoma:** Garfield County (FIPS 40047, Enid), **no endpoint**
  (`hasPublicRest: false`). The assessor's Spatialest viewer is backed by a
  GeoServer that serves WMS images only with WFS disabled, and Oklahoma has no
  statewide parcel REST layer. The `notes` record the search, with controls, so
  it is not repeated.

All six states were already registered in `POPULATED_STATES`, so `src/*.ts`
is unchanged and only `data/` grew. Deliberately a **patch**, for the reason
0.6.5 gave: adding county rows to an already-registered state is the 0.6.1
shape, and `^0.6.0` reaches everyone already installed.

## 0.6.13 — 2026-10-03

Data refresh. No API change. `totals` unchanged at **241 counties / 253
endpoints**; one county moves from `unreachable` to `live`.

### Data refresh — Orleans Parish LA is live again, for location queries

- **Louisiana:** Orleans Parish (FIPS 22071, New Orleans), `apps/property3`
  MapServer layer 15, `status` **`unreachable` → `live`**, `lastVerified`
  2026-10-03. The layer was never down: it refuses any query that names its
  `outFields` (every named list answers HTTP 200 carrying ArcGIS error 400
  "Failed to execute query." in about 0.2 s) and never finishes a table scan
  (`1=1`, `OBJECTID>0` and `PARCELID IS NOT NULL` all ran past 40 s for a
  single row), which is the shape the old sample query and 463 consecutive
  probes used. With `outFields=*` the same layer answers a point + 30 m query
  in 0.28 s (40 features) and an 800 m envelope with geometry in 0.65 s (501
  features). The record now carries **`attributeSearch: "unsupported"`**: no
  `where`-clause search is offered, so a consumer that reads the flag offers
  lookup by location only. The owner columns (`OWNERNME1`, `OWNERNME2`) and the
  mailing address (`PSTLADDRESS`, `PSTLCITY`, `PSTLSTATE`, `PSTLZIP5`) are
  returned on every spatial hit. `sampleQuery` is an exact `PARCELID`
  equality with `outFields=*`, the one predicate shape that answers quickly.
  `corsEnabled` `null` → `true` (the header reflects the request origin).
  `notes` rewritten to the measured facts. Consumers that name their columns
  must send `*` to this layer; the site does so through its wildcard list.
  **TLS caveat, stated in `notes`:** the server sends an incomplete
  certificate chain (leaf without its Sectigo intermediate). Clients that
  fetch the missing intermediate themselves (curl on Windows, Chromium and
  Safari through the OS store) connect; Node's `fetch` fails the handshake
  with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` (measured 2026-10-04). UrbanKit's
  billed enrichment and radius paths run on Vercel's Edge runtime, which
  cannot be given a certificate authority and whose handling of an incomplete
  chain is undocumented and not yet measured, so assume they cannot serve this
  parish until a keyed test on the deployed function says otherwise; today an
  Orleans row ends `county-unavailable` and is refunded, unchanged from
  before. The liveness probe pins the intermediate, so its ok describes the
  layer, not those paths. A Node consumer of this record must trust the
  Sectigo intermediate before any query runs. Tracked in urbankitstudio#906.
  **Field order:** `PARID` (the assessor's per-unit parcel id) is listed first
  and `PARCELID` (the GeoPIN, a lot id shared by every condo unit on a lot)
  second, so a consumer that keys rows by the first parcel-id field keys by
  unit: a 30 m buffer in the CBD returns 40 units on 3 lots with 39 owners.

## 0.6.12 — 2026-10-03

Data refresh. No API change. `totals` move from **239 counties / 251
endpoints** to **241 counties / 253 endpoints**; 235 of the 241 now carry a
verified endpoint (was 233 of 239).

### Data refresh — two counties added

- **Minnesota:** Mille Lacs County (FIPS 27095, Milaca), with a verified
  endpoint on the county's own `MilleLacs_Public_101` MapServer, layer 35
  (20,083 parcels with a taxpayer name). Searchable by taxpayer name
  (`TAXPAYER_NAME`, stored `LAST/FIRST`), parcel
  number (`PARCELID`), site address (`PROPERTY_ADDRESS`, `CITY_TWP_NAME`) and
  the taxpayer mailing address (`TAXPAYER_ADDRESS_1` to `_4`). The layer also
  has an `OWNER_NAME` column, but it is blank on about 97 percent of rows and
  names a different party where it is filled, so it is deliberately not listed
  and owner search uses `TAXPAYER_NAME`. CORS
  reflects the request origin. No license is stated.
- **Missouri:** the independent City of St. Louis (FIPS 29510, no county; not
  St. Louis County, 29189), with a verified endpoint on the Assessor's
  `Assessor_Public_Parcels` MapServer, layer 11. Searchable by owner name
  (`OwnerName`, truncated to 40 characters at the source), parcel id
  (`ParcelId`), site address (`SITEADDR`, which carries runs of internal
  spaces, so search on a house number plus a street word) and the owner
  mailing address (`OwnerAddr`, `OwnerCity`). **The server sends no
  `Access-Control-Allow-Origin` header, so `corsEnabled` is `false`:** a
  browser on another origin cannot read it, and it must be queried from a
  server. No license is stated.

Minnesota and Missouri were already registered in `POPULATED_STATES`, so
`src/*.ts` is unchanged and only `data/` grew. Deliberately a **patch**, for
the reason 0.6.5 gave: adding county rows to an already-registered state is
the 0.6.1 shape, and `^0.6.0` reaches everyone already installed.

## 0.6.11 — 2026-10-03

Repairs three registrations the liveness probe flagged (Monmouth NJ, Prince
George's MD, Pinal AZ), records why Greenville SC stays unreachable, fixes the
three Arkansas scopes that returned nothing without an error, reorders
Washoe NV's owner fields, and declares two endpoint fields the bundled data
already carried. `totals` are unchanged: 239 counties / 251 endpoints.

### Fixed: Arkansas county scopes
- The statewide Planning_Cadastre layer now stores `countyfips` as the 3-digit
  county code. `scopeWhere` and `sampleQuery` for Pulaski, Benton and
  Washington move from '05119'/'05007'/'05143' to '119'/'007'/'143'. The old
  values matched 0 rows, so every scoped attribute search for these counties
  returned nothing. The new scopes count 180,229, 175,795 and 114,791 rows
  (2026-10-03).

### Fixed: endpoints
- Monmouth County NJ moves to the county's new ArcGIS Online layer
  (Monmouth_County_Parcels FeatureServer/0 on services1.arcgis.com). The old
  services9 GEO_MC_Parcels service is gone. Field names change: PAMSPIN,
  Owner_Name, Location, Class, Net_Value, Land_Value, Impr_Value, Sale_Date,
  Sale_Price, Year_Built, Zone. Owner mailing is now Owner_Street plus
  Owner_Csz, replacing CityStateZip, so the `mailing` role a consumer derives
  moves from a city/state/zip column to a street column. Acreage is dropped.
  Value and date fields are strings on this layer.
- Prince George's County MD moves to the Planning Department's hosted copy
  (Property_Flattened_Py FeatureServer/0 on services1.arcgis.com), with the
  same field names. The county host answers "Layer not found" on about every
  second request. The hosted copy refreshes periodically, not live.
- Pinal County AZ: the county renamed every field to long-form names (for
  example PARCELID to Parcel_Identification_Number, OWNERNME1 to
  First_Owner_Name). All searchFields and the sampleQuery are re-mapped. The
  layer now publishes owner mailing address (Postal_Address, Postal_City,
  Postal_State, Postal_Zip_Code_5/4), so `owner_mailing_address` for Pinal
  moves from not_published to available.
- Greenville County SC: notes only. It stays `unreachable` because the county
  deleted its GreenvilleJS services folder.
- Washoe County NV: LASTNAME now precedes FIRSTNAME in `searchFields`, so a
  consumer that takes the first owner column searches surnames, as the
  record's own sampleQuery does. A derived owner value for a Washoe row is
  therefore the surname alone (was the first-name column).

### Added: two optional fields on `EndpointRecord`
- `scopeWhere?: string`: the predicate ANDed into every attribute search on a
  layer shared by several counties. The bundled data already carried it, and
  the type now declares it.
- `attributeSearch?: "unsupported"`: marks a layer that cannot serve a
  `where`-clause search. Set today on the 67 Florida FDOR registrations.

## 0.6.10 — 2026-10-03

Data refresh. No API change. `totals` move from **235 counties / 247
endpoints** to **239 counties / 251 endpoints**; 233 of the 239 now carry a
verified endpoint (was 229 of 235).

### Data refresh — four counties added

- **Georgia:** Dougherty County (FIPS 13095, Albany), with a verified
  endpoint on Albany GIS's `Parcels_Public_View` FeatureServer, covering the
  city and county jurisdictions (38,007 parcels). Searchable by owner name
  (`Name`), parcel number (`ParcelNum`), site address (`Address`) and the
  owner mailing address (`MailAddress1`, `MailCity`). String fields are
  space padded, so match with `LIKE 'SMITH%'`. The layer is in wkid 102667,
  so request `outSR=4326` for longitude and latitude. No license is stated.
- **Alabama:** Mobile County (FIPS 01097), with a verified endpoint on the
  Mobile County Revenue Commission's `MCRC_Public_Parcels` FeatureServer
  (214,040 parcels, updated 2026-09-22). Searchable by owner name (`Name1`,
  `Name2`), parcel number (`Parcel_Number`) and site address (`PropAddr1`).
  The layer has no owner mailing-address columns. String fields are space
  padded, so match with `LIKE 'SMITH%'`. The layer is in wkid 102630, so
  request `outSR=4326` for longitude and latitude. No license is stated.
- **Oregon:** Malheur County (FIPS 41045, Vale), with a verified endpoint on
  the county's `County_GIS_Portal_WFL1` FeatureServer (20,570 tax lots).
  Searchable by owner name (`OWNERSNAME`), map and taxlot id (`MapTaxlot`),
  site address (`SITUSADD`, `CITY`) and the owner mailing address (`ADD1`,
  `CITYSTATE`). The layer name and index are month-stamped (`TL Jun2026`,
  layer 16) and the county republishes monthly. A client that finds the
  layer gone should list the FeatureServer's layers and pick the one whose
  name starts with `TL ` and which carries `OWNERSNAME`. No license is
  stated.
- **Washington:** Island County (FIPS 53029, Coupeville), with a verified
  endpoint on the Assessor's `Geocortex/Base` MapServer layer 0. Searchable
  by owner name (`taxpayer`), parcel id (`ParcelNo`), site address
  (`physical_addr`) and the owner mailing address (`mailing_addr1`,
  `mailing_addr_city`). Values carry trailing spaces, so trim them. CORS
  reflects the request origin rather than answering `*`. No license is
  stated.

Georgia, Alabama, Oregon and Washington were already registered in
`POPULATED_STATES`, so
`src/*.ts` is unchanged and only `data/` grew. Deliberately a **patch**, for
the reason 0.6.5 gave: adding county rows to an already-registered state is
the 0.6.1 shape, and `^0.6.0` reaches everyone already installed.

## 0.6.9 — 2026-09-26

Adds the District of Columbia and fixes one helper. `totals` move from
**234 counties / 246 endpoints** to **235 counties / 247 endpoints**; 229 of
the 235 now carry a verified endpoint (was 228 of 234). `totals.states` moves
from 50 to 51 because the index now lists DC beside the 50 states. It is not
a state, so count `listStates()` entries by `slug` if you need states only.

### Added: the District of Columbia

- `data/index.json` gains a populated `district-of-columbia` entry (abbrev
  `DC`), and `data/district-of-columbia.json` carries one record: `District
  of Columbia`, FIPS 11001, countySlug `district-of-columbia`, on DC GIS's
  Owner Polygons layer (Property_and_Land_WebMercator FeatureServer, layer 40).
- Registered in `POPULATED_STATES`, so `findState("district-of-columbia")`,
  `findCounty("district-of-columbia", "district-of-columbia")`,
  `listCountiesByState` and `atlas.byStateSlug` resolve it. `listStates()`
  returns 51 entries.
- The District has no counties. Its one record is the District itself, the
  county equivalent the Census Bureau lists as 11001. The layer maps land, one
  polygon per lot. A condominium building is a single lot on it, usually with
  no owner name, so an owner search finds lot owners, not unit owners.

### Fixed: `countySlugFromName` knew four unit names

It recognised County, Parish, Borough and Census Area and appended " County"
to every other name: `countySlugFromName("Anchorage Municipality")` returned
`anchorage-municipality-county` while the bundled record is
`anchorage-municipality`. The same was true of the nine Connecticut planning
regions and Massachusetts' `Statewide` record. It now uses the site's rule,
which also knows Municipality, City, Statewide, Planning Region and District
of Columbia, and it trims the name first. A name ending in `City` now slugs as
it stands, which is right for the independent cities and wrong for two
Virginia counties the registry does not carry, James City County and Charles
City County, whose base names end in City: the old rule gave
`james-city-county`, this one gives `james-city`. If either joins the
registry its stored name is the full `James City County`. If you stored slugs
this function produced for one of those names, they change; the bundled
`countySlug` values do not.

This is a **patch** for the reason 0.5.3 gave: `^0.6.0` has to reach everyone
already installed.

## 0.6.8 — 2026-09-26

Data refresh. No API change. `totals` move from **233 counties / 245
endpoints / 50 states** to **234 counties / 246 endpoints / 50 states**;
228 of the 234 now carry a verified endpoint (was 227 of 233).

### Data refresh — one county added, one record corrected

- **Ohio:** Mahoning County, with a verified endpoint. Its parcel layer
  answers only `outFields=*`: a query that names its fields is refused
  with "Failed to execute query." The record's `sampleQuery` already sends
  `outFields=*` and its `notes` record the quirk, so a client that builds
  its own query should request every field and read the columns it needs.
- **Mississippi:** Hinds County's layer (MDEQ OPCGIS, HINDS_PARCELS) now
  refuses a named `outFields` list the same way, measured 2026-09-26 on
  the enrichment, radius and liveness query shapes; it answered a named
  list in May. Its `sampleQuery` now sends `outFields=*`, its `notes` say
  so, and `lastVerified` moves to 2026-09-26. The record also stops listing
  `MAILADD1`, `MCITY1`, `MSTATE1` and `MZIP1` under `searchFields`: those
  columns exist in the layer's schema but are blank on every one of its
  114,814 parcels (`returnCountOnly` with `<field> IS NOT NULL AND <field>
  <> ''` counts 0 for each, against 114,547 for `OWNNAME` and 114,514 for
  `SITEADD`, measured 2026-09-26), so the county serves owner names and
  site addresses, not mailing addresses, and a client reading
  `searchFields` for a mailing column no longer finds one there. No count
  changes.

Ohio was already registered in `POPULATED_STATES`, so `src/*.ts` is
unchanged and only `data/` grew. Deliberately a **patch**, for the reason
0.6.5 gave: adding county rows to an already-registered state is the 0.6.1
shape, and `^0.6.0` reaches everyone already installed.

## 0.6.7 — 2026-09-26

Data refresh. No API change. `totals` move from **227 counties / 241
endpoints / 50 states** to **233 counties / 245 endpoints / 50 states**;
227 of the 233 now carry a verified endpoint (was 223 of 227).

### Data refresh — six counties in four registered states

- **Michigan:** Lenawee County, with a verified endpoint, and Iron County,
  which ships with `hasPublicRest: false`. Iron's map viewer has no public
  query API, and Michigan has no statewide parcel layer to fall back on.
- **California:** Riverside County. Its public layer carries APN, situs and
  mailing address but no owner name, and `capabilityOverrides.owner_name`
  records that as `not_published`.
- **Maryland:** Baltimore County, the county rather than Baltimore City.
- **Oregon:** Coos County, with a verified endpoint, and Clackamas County,
  which ships with `hasPublicRest: false` because the county does not
  publish owner names online.

All four states were already registered in `POPULATED_STATES`, so `src/*.ts`
is unchanged and only `data/` grew. Deliberately a **patch**, for the reason
0.6.5 gave: adding county rows to an already-registered state is the 0.6.1
shape, and `^0.6.0` reaches everyone already installed.

## 0.6.6 — 2026-09-22

**No API change and no data change.** `totals` stay at **227 counties / 241
endpoints / 50 states**, `src/` is untouched, and `data/` is byte-identical to
0.6.5. If you are on 0.6.5 you gain nothing functional by upgrading.

What you gain is that you can **verify where this came from**. 0.6.6 is the
first release of this package published with a [provenance
attestation](https://docs.npmjs.com/generating-provenance-statements): npm
attaches one only on an OIDC publish from a **public** repository, and every
release up to and including 0.6.5 was published from a private one, so none of
them could have had it. From 0.6.6 the package publishes from
[`urbankitstudio/atlas`](https://github.com/urbankitstudio/atlas), and
`npm view @urbankitstudio/atlas` will show the signed link back to the commit
and workflow run that built the tarball.

The package is still **authored** in the private monorepo — `data/` is generated
from the parcel registry that lives there — and mirrored out. So the source of
truth has not moved; only the thing that presses publish has.

Deliberately a **patch**, for the same reason 0.5.3, 0.6.1 and 0.6.5 gave: the
README says to pin `^0.x`, and `^0.6.0` resolves to `>=0.6.0 <0.7.0`, so a patch
reaches everyone already installed. A release that changes no API and no data is
exactly what a patch is for, and a `0.7.0` would reach nobody without a manual
bump — which would be the wrong shape for a change whose whole point is that
existing users get a verifiable artifact.

## 0.6.5 — 2026-09-20

Data refresh. No API change. `totals` move from **171 counties / 174
endpoints / 50 states** to **227 counties / 241 endpoints / 50 states**;
223 of the 227 now carry a verified endpoint (was 166 of 171).

### Data refresh — Florida

- **Florida: 11 → 67 counties, 10 → 77 endpoints.** Every Florida county is
  now registered, not just the largest ten. Florida was already a populated
  state (registered in `POPULATED_STATES` since before this release), so
  `findState`/`findCounty`/`listCountiesByState`/`atlas.byStateSlug` needed
  no source change — only `packages/atlas/data/florida.json` and
  `data/index.json` grew. `src/*.ts` is unchanged by this release.

Deliberately a **patch**, for the reason 0.5.3 and 0.6.1 gave: the README
says to pin `^0.x`, and `^0.6.0` resolves to `>=0.6.0 <0.7.0` — so this
reaches everyone already installed, and a `0.7.0` would not. Adding county
rows to an already-registered state is exactly the 0.6.1 shape (Connecticut's
nine planning regions, the four NYC boroughs), not the 0.4.0/0.5.0 shape
(registering a *new* state key, which changes what an existing function
returns for inputs it previously answered `undefined` for).

## 0.6.4 — 2026-09-18

Data corrections. No API change. `totals` stay at **171 counties / 174
endpoints / 50 states**; five of those counties publish no endpoint, and the
README's coverage sentence is now checked against the data by a test, because
the prose had been wrong twice.

- New York: the four boroughs that shared the id `ny-new-york` are now
  `ny-bronx`, `ny-kings`, `ny-queens` and `ny-richmond`.
- South Carolina: Charleston County's parcels moved from `MapServer/61` to
  `MapServer/4`; re-pointed and re-verified 2026-09-17.
- Texas: Fort Bend renamed its fields (`OwnerName` → `Owner_Name` and the
  rest); re-pointed rather than dropped, re-verified 2026-09-12.
- California: San Diego's record now explains that every owner name comes back
  as the literal `Protected Per CA Gov Code 7928.205`.
- Manifest: keywords gain `real-estate` and `property`; the README carries the
  Socket badge.

`^0.6.0` reaches everyone already installed.

## 0.6.3 — 2026-09-03

Metadata only. No data or API change. The package author, the license
holder and the README credit now name UrbanKit Studio instead of an
individual. `^0.6.0` reaches everyone already installed.

## 0.6.2 — 2026-09-02

Data corrections only. No API change. `totals` are now **171 counties / 174
endpoints / 50 states**. A patch for the reason 0.6.1 gave: `^0.6.0` reaches
everyone already installed.

### Fixed — Oregon

- **Multnomah County pointed at Umatilla County's tax lots.** The layer's own
  description reads "a Umatilla County GIS layer depicting land partition and
  ownership within Umatilla County" (copyright Umatilla County GIS, 44,849 tax
  lots, and Multnomah's own layer counts 284,409). Multnomah now carries Multnomah County's
  own Tax Parcels layer on services5.arcgis.com: 56 fields, owner `NAME`,
  mailing `ADDR1`/`CITY`/`STATE`/`ZIP`, `SITUSADDR`, `DEED_DATE`, `SALE_DATE`,
  `SALE_PRICE`. Owner query verified live 2026-09-02.
- **Lane County's path answered 404 "Service not found" on 2026-09-01** and was live again on
  2026-09-02 (75 fields, owner query returns rows). The entry keeps its path, re-verified, and its
  notes name the county's other publication of the same parcels, `AT/AddressParcelSales/MapServer/2`
  (26 fields), as the fallback if the path drops again.

### Added

- **Umatilla County, OR (41059)**: the tax lots layer that had been filed
  under Multnomah, now under its own county (owner `MAILING_NA`, mailing
  address, situs fields).

### Tooling

- `scripts/audit-atlas-county-names.mjs` asks every endpoint who it says it is
  (layer and service metadata) and flags one that names another county of its
  state and not its own. Across all 174 endpoints on 2026-09-02 the only flags
  are statewide layers (Montana cadastral, Utah LIR) and New York City's
  MapPLUTO, which name several counties by design.

## 0.6.1 — 2026-08-29

Data corrections only; no API change. `totals` are now **170 counties / 173
endpoints / 50 states** (0.6.0 shipped 155 / 155 / 50).

Deliberately a **patch**, for the reason 0.5.3 gave: the README says to pin
`^0.x`, and `^0.6.0` resolves to `>=0.6.0 <0.7.0` — so this reaches everyone
already installed, and a `0.7.0` would not. Every change below corrects a claim
a consumer could act on, and a correction is worth nothing if it does not
arrive.

### Fixed — claims about what a county can answer

- **Six counties no longer advertise owner-name search** their layers cannot
  answer (#530), and eight owner advisories that turned out to be FALSE were
  reverted (#541) — the audit predicate behind them (`COL <> ''` on an
  Oracle-backed layer) compares against NULL and is never true. The corrected
  audit re-ran across all 170 counties (#543).
- **El Paso County CO** declares `situs_address` and `owner_mailing_address`
  as `not_published`: the columns exist and are null on every row, verified
  against a Denver control on the same layer (#543, #545).
- **Cuyahoga County OH** re-pointed to the Fiscal Office's live layer after the
  county stopped its MyPLACE service; mailing address is now available there
  (#558). **Greenville County SC** and **Orleans Parish LA** are marked
  `unreachable`, with the measurement in `notes` (#558).

### Added — counties and scoping

- **Connecticut** as its nine planning regions (Connecticut has no counties as
  Census geography; the retired county FIPS codes never resolved) (#538).
- **Four NYC boroughs** and **Wayne, Macomb, Montgomery, Bucks, Chatham** (#529,
  #531).
- Every county sharing a statewide layer now carries a `scopeWhere` (#529,
  #534, #558) — previously an owner search on a shared layer could return
  statewide matches under one county's name.

### Housekeeping

`package-lock.json` still said 0.5.3 (never bumped at 0.6.0); the README said
155 counties; and this package's own test suite pinned 155 and had been red,
unrun, since the data grew — `prepublishOnly` would have refused to publish.
All corrected here, and a root-suite guard now keeps the pins honest.

## 0.6.0 — 2026-08-13 (entry written retroactively on 2026-08-29)

Shipped without a changelog entry; this records it. `CountyRecord` in the
published SDK had eleven fields while the registry it mirrors has sixteen —
everything a human had reviewed (`ownerFieldNote`, `dataVintage`,
`capabilityOverrides`, the related-city slugs) was in the bundle but
unreachable through the public type. 0.6.0 exposed the reviewed capability to
SDK consumers and documented why it does not derive (#409). Minor, because the
public type widened.

## 0.5.3 — 2026-08-05

Says plainly that `status` is not a live signal. No data changes; `totals` are
unchanged (155 counties / 155 endpoints / 50 states).

Deliberately a **patch**, not a minor. The README tells you to pin `^0.x`, and
for a `0.x` release `^0.5.2` resolves to `>=0.5.2 <0.6.0` — so a `0.6.0` would
not reach anyone already installed. The point of this release is to correct a
misleading claim, which is worth nothing if it does not arrive.

### Fixed — a claim that read as a live signal

`status` and `lastVerified` describe what was true **when the version you
installed was published**. This package ships static JSON and makes no network
calls, so it cannot know anything more recent. `status: "live"` therefore means
"a check passed before publish", not "this endpoint is up right now".

The gap is real and was measured: on 2026-08-04, Will County IL was being served
as `status: "live"`, `lastVerified: "2026-06-27"` while the liveness probe had it
**down with 4 consecutive failures**.

### Added

- **`LIVE_STATUS_URL`** — exported as a runtime value so nobody hardcodes the
  endpoint. Points at `https://urbankitstudio.com/api/atlas/status`: keyless,
  refreshed every two hours.
- Type-level documentation on `EndpointStatus`, `status` and `lastVerified`
  explaining what each actually asserts — visible in your editor on hover.
- README section covering the two answers people get wrong: **`found: false`**
  means no observation exists (the county may be untracked, or never probed), and
  a **503** means the health store was unreachable. Neither says the endpoint is
  up. Treat both as unknown.

## 0.5.2 — 2026-08-05

Data content patch. Published without a changelog entry at the time; recorded
here after the fact.

### Data refresh

- Resynced `packages/atlas/data/` to `public/data/atlas/`, clearing **all
  remaining dead-host endpoint references**. Montana moved to
  `gisservice.mt.gov/.../MapServer/1`. Verified against the published tarball:
  58 files, 51 state JSONs, zero dead-host references.

## 0.5.1 — 2026-07-20

Data content patch. No new counties, no API changes — `totals` are unchanged
(155 counties / 155 endpoints / 50 states).

### Data refresh

- Resynced `packages/atlas/data/` to `public/data/atlas/`, which had drifted
  ahead since the 0.5.0 sync (2026-06-28):
  - **King County, WA** — `notes` updated to replace the dead-end reference to
    `tise-fzs9` (a Metro vanpool-ridership dataset, not parcels) with the two
    live Socrata tables that carry King County's PIN format: Property Legal
    Descriptions (`4854-i48r`, filter by `parcel_number`) and Real Property
    Tax Receivables (`dkna-i698`, filter by `account_number`). Resolve an
    address to a PIN via eReal Property or Parcel Viewer first, then query
    either table with that PIN.
  - **Will County, IL** — added `ownerFieldNote`, a `CountyAdvisory` pointing
    consumers to the Will County Supervisor of Assessments' property search
    portal, since the public parcel REST layer exposes only the PIN (no
    owner-name or address field).
  - `data/index.json`: content (totals, `lastUpdated`, `states`) synced
    verbatim from `public/data/atlas/index.json`; the `version` field is kept
    on the SDK's own release lineage (0.5.0 → 0.5.1) rather than copied from
    the main site's independent content-version field (which reads `0.3.0`
    and tracks separately) — consistent with how this field has been set at
    every prior sync (0.1.0 → 0.5.0).

### Breaking changes

None. Data-content correction only. Pin `^0.x` to track patches.

## 0.5.0 — 2026-06-28

Data resync to the live atlas (**128 → 155 counties**). All 50 US states are
now populated.

### Data refresh

- Synced `packages/atlas/data/` to `public/data/atlas/` (+27 counties). Eleven
  states gained their first verified endpoints: Arkansas, Delaware, Hawaii,
  Maryland, Montana, New Mexico, North Dakota, Oklahoma, South Dakota,
  West Virginia, and Wyoming. Populated coverage went from 39 to all 50 states;
  several existing states also grew. `data/index.json` totals now read 155
  counties / 155 endpoints across 50 states.
- Registered the eleven new states in the SDK's `POPULATED_STATES` map so
  `findState` / `findCounty` / `listCountiesByState` / `atlas.byStateSlug`
  resolve them. The smoke test's full-coverage guard (every `populated: true`
  state resolves through `byStateSlug`) now pins all 50.

## 0.4.0 — 2026-05-31

Data resync to the live atlas (**117 → 128 counties**) plus a new FIPS lookup
and a registry fix that makes 14 already-bundled states actually reachable.

### New API

- `findCountyByFips(fips)` — look up a county by its 5-digit county FIPS code
  (state FIPS + county FIPS, e.g. `"17089"` → Kane County, IL). Scans all
  populated states. Non-5-digit / unknown / non-string input returns
  `undefined`; it never throws.

### Bug fixes

- **14 bundled states were unreachable.** v0.3.0 shipped data files for
  Alabama, Alaska, Connecticut, Idaho, Kentucky, Louisiana, Maine,
  Massachusetts, Mississippi, New Hampshire, New Jersey, Rhode Island,
  South Carolina, and Vermont, but they were never added to the SDK's
  `POPULATED_STATES` map — so `findState` / `findCounty` / `listCountiesByState`
  / `atlas.byStateSlug` returned `undefined`/empty for all of them despite the
  JSON being present in the package. All 39 populated states are now registered.
  A new smoke test pins that every `populated: true` state in the index resolves
  through `byStateSlug` so this can't regress.

### Data refresh

- Synced `packages/atlas/data/` to `public/data/atlas/` (+11 counties). Notable
  growth since v0.3.0: Florida 7 → 11, Texas 5 → 10, Ohio 5 → 7. Package
  `data/index.json` totals now read 128 counties / 128 endpoints across 50
  states (39 populated).

### Breaking changes

None. New function + additive data only. Pin `^0.x` to track minor adds.

## 0.3.0 — 2026-05-16 (consolidated overnight expansion)

Atlas grew **36 → 117 counties** across **17 → 39 populated states**. Five
parallel expansion batches landed PRs #34, #35, #36, #37 + earlier #28.

### New counties (81 added since v0.1.0)

**Batch 1 (PR #28)** — 10 counties: Orange CA, San Bernardino CA, San Diego CA,
El Paso CO, Jefferson CO, Marion IN, Mecklenburg NC, Multnomah OR, Davidson
TN (Nashville), Salt Lake UT. Added IN/OR/TN/UT as new states.

**Batch 2 (PR #34)** — 10 Tier-2 metros: Erie NY (Buffalo), Monroe NY
(Rochester), Onondaga NY (Syracuse), Hamilton OH (Cincinnati), Ada ID (Boise),
Dane WI (Madison), Milwaukee WI, Bergen NJ, Hartford CT (statewide CT CAMA),
Anchorage AK (statewide AK). Added ID/WI/CT/AK as new states.

**Batch 3 (PR #36)** — 15 Pacific NW + West: Lane OR (Eugene), Marion OR
(Salem), Spokane WA, Snohomish WA, Thurston WA (Olympia), Davis UT, Utah UT
(Provo), Weber UT (Ogden), Washoe NV (Reno), Pinal AZ, Santa Clara CA,
Alameda CA, Contra Costa CA, Sacramento CA, Ventura CA. (CA-suppressed-owner
counties indexed for completeness; OR/WA/UT/AZ varies by state law.)

**Batch 4 (PR #32)** — 11 Northeast entries: Suffolk MA + Middlesex MA +
Worcester MA + Norfolk MA + Essex MA + Plymouth MA (via MassGIS L3 statewide
composite, one entry), Chittenden VT (Burlington), Cumberland ME + York ME,
Monmouth NJ + Ocean NJ + Camden NJ + Morris NJ (NJOGIS statewide + Monmouth
direct), Hillsborough NH + Rockingham NH (no public REST documented),
Providence RI (no public REST documented). Added MA/VT/ME/RI/NH as new states.

**Batch 5 (PR #37)** — 20 Southeast counties: Duval FL (Jacksonville),
Manatee FL, Sarasota FL, Cobb GA (Atlanta NW), DeKalb GA (Atlanta east),
Forsyth NC, Guilford NC, Cumberland NC, Buncombe NC, Durham NC, Greenville SC,
Charleston SC, Jefferson AL (Birmingham), Shelby TN (Memphis), Hamilton TN
(Chattanooga), Hinds MS (Jackson), DeSoto MS, East Baton Rouge Parish LA,
Orleans Parish LA (New Orleans), Fayette KY (Lexington). Added AL/SC/MS/LA/KY
as new states. Also: corrected Broward FL endpoint from FDOR statewide
(partitioned, unreliable cross-county filter) to BCPA's own server.

**Batch 6 (PR #35)** — 15 Midwest counties: Kent MI (Grand Rapids), Oakland MI
(Detroit NW), Ramsey MN (St. Paul), Waukesha WI, Brown WI (Green Bay),
Hamilton IN (Indy suburbs), Allen IN (Fort Wayne), Montgomery OH (Dayton),
Stark OH (Canton), Johnson IA (Iowa City), St. Louis County MO, Shawnee KS
(Topeka), Douglas NE (Omaha), Lancaster NE (Lincoln), Sarpy NE. Added
MI/IA/MO/KS/NE as new states.

### New states (22 added since v0.1.0)

Alabama, Alaska, Connecticut, Idaho, Indiana, Iowa, Kansas, Kentucky,
Louisiana, Maine, Massachusetts, Michigan, Mississippi, Missouri, Nebraska,
New Hampshire, New Jersey, Oregon, Rhode Island, South Carolina, Tennessee,
Utah, Vermont, Wisconsin.

### Engineering / hygiene fixes

- **Data sync**: 5 counties (Pima AZ, Suffolk NY, Westchester NY, Dallas TX,
  Bexar TX) were in `public/data/atlas/` but missing from `packages/atlas/data/`
  in v0.1.0 and v0.2.0. Synced — these counties now ship in the npm package.
- **State registration**: indiana, oregon, tennessee, utah, maine, massachusetts,
  new-hampshire, new-jersey, rhode-island, vermont, alaska, connecticut, idaho,
  wisconsin, michigan, iowa, missouri, kansas, nebraska, alabama, south-carolina,
  mississippi, louisiana, kentucky added to the SDK's POPULATED_STATES map.
- **Auto-prerender**: `scripts/sync-prerender-routes.mjs` (in the main app, not
  the SDK) now auto-generates the reactSnap include list from atlas data — no
  more manual route-list updates per atlas expansion.

### Known non-issues

- Several counties don't expose owner-name on their public REST layer due to
  state law (CA Gov Code 7928.205, WA RCW 42.56.070(8)) or county policy.
  These are still indexed for completeness — the atlas marks each county's
  searchable fields, so downstream consumers can filter for owner-name
  availability.
- NH Hillsborough + NH Rockingham + RI Providence: no public REST documented.
  Indexed with empty endpoints so atlas consumers can show "Not Yet Indexed"
  banners + invite contributions.

### Breaking changes

None. Backward-compatible additions only. Pin `^0.x` to track minor adds.

## 0.2.0 — 2026-05-15

(Superseded by 0.3.0 — see above for the consolidated changelog covering all
expansion batches that landed between v0.2.0 and v0.3.0 publish.)

- Added 10 new counties: Orange CA, San Bernardino CA, San Diego CA, El Paso
  CO, Jefferson CO, Marion IN, Mecklenburg NC, Multnomah OR, Davidson TN, Salt
  Lake UT
- Added 4 new states: Indiana, Oregon, Tennessee, Utah
- Atlas: 46 counties across 21 states

## 0.1.0 — 2026-05-15

- Initial public release
- 36 counties across 17 states
