# Neot Navon: validation log and TODO

_Last updated 2026-12-06. Status: ✅ verified · 🟡 partly verified / inferred · ❌ open (no public source yet) ·
🔁 needs a recheck when the source appears. Data lives in `src/data/neotNavonPlots.ts` (who / tender / storeys),
`src/data/neotNavonPlan.ts` (generated footprints), `src/data/projects.ts` (registry and caveats)._

## 1. Automated checks (run on every `npm run validate`)

| Check                                                                          | Where                            | Result                                                             |
| ------------------------------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------ |
| Neighbourhood map fits Almogim's 15 buildings                                  | `tools/build_neot_navon_plan.py` | ✅ 0.92 m RMS                                                      |
| Every traced footprint lies inside its zoning-plan plot                        | `neotNavonPlan.test.ts`          | ✅ all 153 within 4 m                                              |
| Footprints per plot frozen (218: 9, 222: 4, 223: 2, 207/208: 6 …)              | generator + test                 | ✅                                                                 |
| Every published building (Shbiro 218/222/223, Eshel towers) found exactly once | `neotNavonPlan.test.ts`          | ✅                                                                 |
| Published programs match the map                                               | `neotNavonPlan.test.ts`          | ✅ Sela 6 towers, Shoval 2 + 12, Sharabat 6, Shbiro rental 1 tower |
| Every plot's project is in the registry and lists that plot                    | `neotNavonPlan.test.ts`          | ✅                                                                 |
| No building sits on a street, highway or the stadium                           | `siteExterior.test.ts`           | ✅                                                                 |
| Density: floor area per plan unit within 120–240 m²                            | `neotNavonPlan.test.ts`          | ✅ after one fix (plot 205, below)                                 |
| Unit tables: counts and room mix match the lottery PDFs                        | `tools/build_project_units.py`   | ✅ Shbiro 164 / 38 / 54, Eshel 356                                 |
| Browser E2E (desktop + mobile)                                                 | CI                               | ✅ green on PR 3                                                   |

**Density check, how to read it.** Footprint × storeys ÷ units the plan allows. Almogim's own buildings give
162–169 m²/unit and the neighbours with published heights 157–224. Results for the plots with assumed heights
(midrise 8 floors, tower 20): 201: 165 · 202: 171 · 204: 153 · 206: 163 · 217: 137 · 224: 181 · 225: 180 ·
226: 180 · 227: 230. Plot 205 came out at 262 with two towers, far above anything published, so it now has one
tower (216, close to Eshel's 207–213 on plots 207/208).

## 2. Ownership and program: what was checked

| Item                                          | Status | Finding                                                                                                                                                                                                                       | Source                                          |
| --------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Plots 203 + 205 belong to Eshel (2nd complex) | ✅     | Tender 159/2022 complex ב lists "304-0086512 — 203" and "— 205", 427 units, winner אשל הירדן                                                                                                                                  | wizbid.co.il/tenders/20220159                   |
| Plots 228 + 229 tender winner                 | ✅     | Complex א, 387 units, winner אפי קפיטל                                                                                                                                                                                        | wizbid.co.il/tenders/20220159                   |
| Who bought 228 + 229 from Afi Capital         | ✅     | Shoval. Madlan's project page "מגרשים 228 229" is Shoval Touch: 2 × 22-floor towers + 12 × 8-floor buildings, 401 units, architect Tamir Lazar, occupancy April 2030                                                          | madlan.co.il project page                       |
| Which pair of 224–227 went to Shtit           | ❌     | It is one whole tender unit (249 Mechir LaMishtaken = half of Kaham's 498), so either 224 + 225 or 226 + 227; no article names the plots. Article 8315 calls part of it "Neot Peres A", which conflicts with plan 304-0086512 | nadlancenter 2318, 8315, 9214; bizportal 821966 |
| Plot 217                                      | ❌     | No tender found, but the Dec 2026 aerial photo shows a built tower (~25 floors) on it: owner unknown                                                                                                                          | takanon 3050301, aerial photo                   |
| Topaz = plot 201 (178), Z.N. = plot 202 (159) | 🟡     | Tender 362/2023 per wizbid; but 178 and 159 are also the plan figures of plots 224 / 226, so the unit split should be confirmed on the tender page itself                                                                     | wizbid 20230362, nadlancenter 10336             |
| Sharabat HIFA = plot 216                      | ✅     | Tender 165/2020; Yad2: 6 buildings (5 boutique + 1 tower), floors 0–22                                                                                                                                                        | wizbid 20200165, yad2 18390                     |
| Shbiro 218 heights                            | ✅     | Eight 8-floor buildings + one 25-floor tower (Shvager); 223 tower 24 floors (Benedikt)                                                                                                                                        | ice 1020967, calcalist s1uleiwwye               |

## 3. Heights: what is assumed

| Plots                | Developer           | In the model                                     | Status                                                 | What would confirm it                                                                            |
| -------------------- | ------------------- | ------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| 204, 206             | Y.A. Alon           | 1 tower × 20 + midrise × 8                       | ❌ assumed                                             | Lottery 2182 booklet / permit                                                                    |
| 203, 205             | Eshel (2nd complex) | towers × 20, midrise × 8; 205 limited to 1 tower | ❌ assumed                                             | Lottery 2241 booklet                                                                             |
| 201, 202             | Topaz, Z.N.         | 1 tower × 20 + midrise × 8                       | ❌ assumed                                             | Lotteries 2505 / 2506                                                                            |
| 224–227              | Hanan Mor / Shtit   | towers × 20, midrise × 8                         | ❌ assumed                                             | Shtit / Kaham permits (419 units permitted vs 356 in the plan: real buildings are likely taller) |
| 217                  | not marketed        | 1 tower × 20 + midrise × 8                       | ❌ assumed                                             | A future tender                                                                                  |
| 209–213, 221         | Sela                | towers × 20, midrise × 9                         | 🟡 "up to 9" is the maximum, real midrise may be lower | Sela floor plans                                                                                 |
| 216                  | Sharabat            | tower 23, midrise × 8                            | 🟡 midrise height not published                        | Yad2 project page details                                                                        |
| 228, 229             | Shoval              | towers × 22, midrise × 8                         | ✅ published (madlan)                                  | Shoval floor plans                                                                               |
| 207, 208 (non-tower) | Eshel               | 7 floors each                                    | 🟡 range 3–7 published, building numbers not           | Eshel building annex                                                                             |

Not found online: Eshel's building numbers per footprint (207-2 … 208-6) and the plan's building annex
(נספח בינוי) with per-building heights. These would let every midrise get its own height.

## 4. Known approximations in the 3D scene

- Streets (`NEOT_NAVON_ROADS`) are traced from the red (approved road) areas of zoning plan 304-0086512
  (Dec 2026 check: `/mnt/project-files/neot-navon/roads-vs-zoning-plan.jpg`). Centrelines are straight
  approximations of the plan's curves; widths are typical, not measured. Not roads in the plan, so drawn as
  green strips with footpaths: north of Almogim (y ≈ 106), between 215/219/220 and 229–231 (y ≈ -105),
  y ≈ 347 and x ≈ -271. Street names other than Shweger and Benedikt are not confirmed; "Yitzhak Navon
  Blvd" is put on the main east–west road, the one the map lines with shops.
- Public, commercial and employment plots (Dec 2026, plan table 3.1): 302/3002, 305/3005, 3001, 3003, 3004,
  3006, 3007, 3008, 3009/3010, 3011 (public buildings), 701/7001 (commercial) and 8001 (hi-tech employment) are
  traced from the plan into `PLAN_LANDUSE` and shown as tinted ground with one schematic building each
  (`PLAN_FACILITIES`: public 3 storeys, commercial 2, employment 6). The plan fixes the use, not the buildings or
  their heights, and does not say which public plot is a school. 3006 and 3009–3011 may not hold schools or
  nurseries (within 100 m of Road 4); 3008 may be used for transport.
- What each public building is (Dec 2026): from Shbiro's plot-223 brochure map ("Haifa | project location",
  marked "for illustration only"): 3005 Campus Navon high school (54 classrooms) + sports hall; 305, 302/3002 and
  3001 "education & public institutions"; 3006 community centre, synagogue, sports courts, family health centre
  and elementary school; 701/7001 commercial centre; 8001 hi-tech offices. 3009–3011 and 3008 follow the plan's
  rules (non-sensitive uses, recycling yard; transport). 3003, 3004 and 3007 are unpublished. Building sizes
  and storeys are estimates. Toggle "Plot Numbers (zoning plan)" in Map Layers shows every plot number.
- Roads moved onto the plan (Dec 2026): the north road is the plan's roads 6002/6003 at y ≈ 746 (was a road at
  y ≈ 610 that is not in the plan), with road 6019 at x ≈ -385 and the north link at x ≈ -163; the south-west
  diagonal (6028) now follows the plan; the "Tirat Carmel" road at y ≈ -245 was removed (it crossed open-space
  plots 4010/4011). The plan's west strip (6007/6040/6018) is Road 4's right-of-way, drawn as Highway 4.
- Road widths (Dec 2026, roads appendix 39 of the plan, typical sections at 1:100): roads 11, 20, 21 and 22 are
  25 m boulevards (2+2 lanes of 3.25 m, 2 m median, parking and sidewalks): Navon (21), Shweger (22), the south
  road and the SW diagonal (20) are drawn 19 m with a median, road 11 (the diagonal east edge road toward Tirat
  Carmel, which replaces the straight "Route 11" at x = 344) 20 m. Roads 23–26 are 18 m local streets (11 m
  asphalt, as drawn). Roads 31–40 are 20 m local streets with angled parking (about 14 m asphalt); the two
  cul-de-sacs at 228–230 are now 14 m. The plan's GIS download (3050301.zip) is damaged on the government site.
- Plot 215's "south bays" are removed: they sat inside plot 229 and the plan has no street there.
- Small retail pavilions (< 150 m²) on the map are not modelled.
- The Almogim site frame comes from an illustrated map: against the zoning plan's grid it is ~7% larger, so
  distances far from Almogim (coast, Highway 2) are approximate.
- The "Surroundings" panel (`NeighborhoodModal`) still lists the older developer directory from
  `neighborhoodData.ts`, not the new registry.

## 5. TODO

1. 🔁 Recheck the Shtit pair (Shtit's site) when reachable. Shoval on 228–229 is confirmed (Dec 2026).
2. 🔁 Confirm Topaz / Z.N. unit counts on the tender 362/2023 page.
3. Point the "Surroundings" panel at `projects.ts` + `neotNavonPlots.ts` so the app shows the validated owners.
4. Click a neighbour building in 3D → show developer, plot, floors and the confidence above.
5. Floor by floor: Shbiro 218 first (booklets per building are public), then 222 / 223, then Eshel 207 / 208.
6. Apartment by apartment: model Shbiro and Eshel apartment types from the 1:50 / 1:100 plans like `src/data/apartments/`.
7. When the plan's building annex or a developer booklet appears, replace each "assumed" height above.
