# Liikelabra · Methods and examples

[Start](../README.en.md) · [Suomeksi](suunnitelmat.md) · [Search log](../research/searches.json)

These are tested implementations. Prior work and contributions are separated below. No international priority is claimed. Check values come from the supplied data and settings. The evidence paragraphs can refer to larger comparison datasets.

## 21 · Tukilovi

**How concentrated could a grant cut be?** A grants officer can compare how the same saving falls on different recipients before a decision.

[Open tool](../tyokalut/21-tukilovi.html) · [Source](../src/methods/21.js)

Exact special case for allocating between two schemes. The grid applies between schemes. Per-recipient rounding is outside the model. The denominator covers only the grants supplied. Other income, total budgets and legal restrictions are outside the model.

### Try and verify

**Main example** · [21.csv](../examples/21.csv) · 607 rows

Helsinki 2025. A total of €8,009,953 across 607 positive recipient–stream pairs in sports, excluding institutional aid.

Settings defaults. Check values · At most **122 recipients** · At least **0** · Uniform cut **0**

Additional tables · Two feasible allocations

**Helsinki 2024 · cents** · [21-extra.csv](../examples/21-extra.csv) · 645 rows

645 funded recipient–scheme combinations from Helsinki sports grants. Allocate cuts to the cent.

Settings `grid=1`. Check values · At most **135 recipients** · At least **0** · Uniform cut **0**

Additional tables · Two feasible allocations

### Your data

Supply stable recipient codes, grant streams and positive euro amounts. Rows for the same recipient are combined. Up to 24 streams. Discrete mode requires amounts representable in cents. The row limit is 3,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `org` | Recipient code | text | yes | no |
| `stream` | Grant stream | text | yes | no |
| `amount` | Amount awarded | > 0 | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `cut` | Total cut | 1…35 % | 1 | 10 |
| `loss` | Large loss threshold | 5…90 % | 5 | 20 |
| `grid` | Allocation step | 0 = Continuous, 1 = €0.01, 2 = €1, 3 = €100, 4 = €1,000 | 1 | 0 |

### Method and evidence

**Calculation**  
Split the saving between at most two grant streams. Within a stream everyone loses the same fraction. Scan every point where a recipient reaches the threshold and every interval between points.

**Established work**  
Grant diversification is well studied. The MaxFS problem of Amaldi, Pfetsch and Trotter counts inequalities that can hold simultaneously. A fixed pair of schemes here leaves just one variable.

**Design contribution**  
Find both extremes at one savings target and the longest range attaining the maximum. Discrete allocations use exact integer breakpoints. The table gives a feasible allocation for each extreme.

**Experiment**  
In Helsinki 2025 a 10% cut could reduce grants by at least a fifth for up to 122 recipients using cents and 121 using €1,000 increments. Enumeration checked 10,034 allocations across 159 tests.

**Check as well**  
Inspect the actual saving as well. Rounding changes the target, so two effects can change the recipient count. Three Helsinki years cannot establish transfer to other towns.

### Data credits

- [Helsingin kaupunki · Avustukset](https://avoindata.suomi.fi/data/fi/dataset/helsingin-kaupungin-avustukset) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [The Impact of Revenue Diversification on Nonprofit Financial Health: A Meta-analysis](https://journals.sagepub.com/doi/full/10.1177/0899764018807080)
- [Understanding the interactions among revenue categories using elasticity measures—Evidence from a longitudinal sample of non-profit sport clubs in Germany](https://www.sciencedirect.com/science/article/pii/S1441352311000957)
- [Stress Scenario Selection by Empirical Likelihood](https://www.financialresearch.gov/working-papers/2013/04/09/stress-scenario-selection-by-empirical-likelihood/)
- [On the Maximum Feasible Subsystem Problem, IISs and IIS-hypergraphs](https://www2.mathematik.tu-darmstadt.de/~pfetsch/Publications/maxfs.pdf)

## 22 · Hakukäänne

**Could a change in the application mix reverse the result?** A funding analyst can check whether an apparent change in approval rates depends on the application mix.

[Open tool](../tyokalut/22-hakukaanne.html) · [Source](../src/methods/22.js)

A bounded result for label swaps across two annual tables. Under the annual mixtures, the worst-case benefit of adjusting the swap plan to a known weight is at most one swap. A swap changes two applications in different streams within one year. It is a sensitivity test. It cannot diagnose errors or assess fairness. A positive amount counts as an approval. Applicants can occur more than once.

### Try and verify

**Main example** · [22.csv](../examples/22.csv) · 4 rows

Helsinki, 2023 and 2025. Four shared sport grant streams with at least ten records in each year.

Settings defaults. Check values · Standardised change **1.51 pp** · Raw change **0.8 pp** · Mix shift to zero **Impossible**

Additional tables · Decision swaps · Swap examples · Knowing the annual mix

**Five grant schemes** · [22-extra.csv](../examples/22-extra.csv) · 5 rows

Helsinki sports grant schemes with ten or more rows in both 2024 and 2025.

Settings defaults. Check values · Standardised change **1.66 pp** · Raw change **1.6 pp** · Mix shift to zero **Impossible**

Additional tables · Decision swaps · Swap examples · Knowing the annual mix

**Helsinki · label swaps** · [22-swaps.csv](../examples/22-swaps.csv) · 5 rows

Helsinki sports grants in 2023 and 2024. At least ten records in each year. See how many hypothetical label swaps could reverse the comparison.

Settings `budget=15`. Check values · Standardised change **2.02 pp** · Raw change **-0.57 pp** · Mix shift to zero **Impossible**

Additional tables · Decision swaps · Swap examples · Knowing the annual mix

### Your data

Supply one row per shared stream, with application and approval counts under consistent inclusion rules. The row limit is 300.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `stream` | Grant stream | text | yes | no |
| `early_n` | Applications before | 1, 2, 3… | yes | no |
| `early_yes` | Positive before | 0, 1, 2… | yes | no |
| `late_n` | Applications after | 1, 2, 3… | yes | no |
| `late_yes` | Positive after | 0, 1, 2… | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `budget` | Maximum share to move | 0…100 % | 1 | 15 |
| `protect` | Keep of common share | 0…100 % | 5 | 50 |

### Method and evidence

**Calculation**  
Compute changes by stream and apply the same average mix to both years. Shift weight toward the smallest or largest change while preserving a chosen fraction of each stream’s smaller share.

**Established work**  
Standardisation and Simpson’s paradox explain the role of mix in an aggregate comparison. Extremes under a total variation budget are also established in optimisation.

**Design contribution**  
Protect a share of each weight and find the minimum shift for a tie. The additional test holds application counts and each year’s total approvals fixed. How many label swaps would work for every annual mix? When the weight is known first, the worst case requires that many swaps or one fewer.

**Experiment**  
In Helsinki in 2023–2024 a reversal took 17 label swaps for some mix, 29 at the midpoint and 36 for a common plan covering every mix. With the weight known first, 35 sufficed in the worst case. Two other year pairs resisted reversal. Checks included 12,252 comparisons with a non-tied starting point.

**Check as well**  
Choose Helsinki · label swaps and open Decision swaps. Find the extreme allocation in the last example. Set the shift limit to 1%. Check ties and sign reversals separately. The main table also allows weights outside the set of annual mixtures.

### Data credits

- [Helsingin kaupunki · Avustukset](https://avoindata.suomi.fi/data/fi/dataset/helsingin-kaupungin-avustukset) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Extremum Problems with Total Variation Distance and their Applications](https://arxiv.org/abs/1301.4763)
- [Resolution of Simpson’s paradox via the common cause principle](https://papers.neurips.cc/paper_files/paper/2025/file/3f66d5cdbe032bb750f2dc523357b7a5-Paper-Conference.pdf)
- [Sensitivity Analysis for Binary Outcome Misclassification in Randomization Tests via Integer Programming](https://arxiv.org/abs/2201.03111)
- [The quantification of Simpson’s paradox and other contributions to contingency table theory](https://doi.org/10.1371/journal.pone.0262502)
- [Adjustability in robust linear optimization](https://doi.org/10.1007/s10107-023-02049-w)
- [Hypothesis Testing and the Neyman-Pearson Lemma](https://stat210a.berkeley.edu/fall-2025/reader/hypothesis-testing.html)

## 23 · Roolivara

**Which role needs a trained backup?** An organiser can choose one additional qualification that helps across multiple absence scenarios.

[Open tool](../tyokalut/23-roolivara.html) · [Source](../src/methods/23.js)

A specific training score and checkable assignments based on established matching principles. One person covers one simultaneous slot. Confirm willingness and actual credentials with organisers.

### Try and verify

**Main example** · [23.csv](../examples/23.csv) · 24 rows

A simulated event with 12 volunteers, seven role types and ten simultaneous slots.

Settings defaults. Check values · Short-staffed **5 / 12** · Fully restored **5** · Worst gap after **0**

Additional tables · Gaps by absence · Assignments

**Two absences** · [23-extra.csv](../examples/23-extra.csv) · 21 rows

Simulated event with 11 volunteers, six roles and eight simultaneous positions.

Settings `absent=2`. Check values · Short-staffed **21 / 55** · Fully restored **16** · Worst gap after **1**

Additional tables · Gaps by absence · Assignments

### Your data

One row per qualified person–role pair. Repeat the total demand for that role. Use codes instead of names. The row limit is 800.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `person` | Volunteer code | text | yes | no |
| `role` | Role | text | yes | no |
| `need` | Total required | 1, 2, 3… | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `absent` | Absent at once | 1…2 | 1 | 1 |

### Method and evidence

**Calculation**  
For every single or double absence, fill as many slots as possible. Trace chains of reassignments from both unused people and empty slots.

**Established work**  
Tassa’s algorithm identifies existing edges that belong to some maximum matching. Cross-training for absences is also well studied.

**Design contribution**  
Use one matching per absence scenario to identify all new qualifications that would fill another slot. Pool scores across scenarios, prioritise worst shortfall and show a feasible assignment.

**Experiment**  
Tests checked 3,464 assignment rows across 170 small absence cases. An additional skill helped in 146. No real volunteer roster or training outcome was observed.

**Check as well**  
Try one and two absences. Compare vacancies before and after training. Verify with the organiser that role swaps and eligibility constraints are realistic.

### Data credits

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0

### Selected prior work

- [An Investigation of the Recoverable Robust Assignment Problem](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.IPEC.2021.19)
- [Calibrating cross-training to meet demand mix variation and employee absence](https://www.sciencedirect.com/science/article/abs/pii/S0377221715006700)
- [Finding All Allowed Edges in a Bipartite Graph](https://arxiv.org/abs/1107.4711)

## 24 · Vuorojousto

**Can the weekly practice plan absorb a cancellation?** A coach gets a weekly training plan plus alternatives for one cancellation.

[Open tool](../tyokalut/24-vuorojousto.html) · [Source](../src/methods/24.js)

Two-week repair is exact for this objective. Its practical value depends on the timetable. Allows a single cancellation for one group. Check whether a fallback can actually be reserved.

### Try and verify

**Main example** · [24.csv](../examples/24.csv) · 50 rows

A simulated 12-week season with 50 candidate start times from 16:00 to 20:00.

Settings defaults. Check values · Worst cost **1,095 points** · Unprotected worst **1,095** · Extra normal cost **0**

**One more week** · [24-extra.csv](../examples/24-extra.csv) · 24 rows

Simulated ten-week season. After a cancellation the next week’s booking can also change.

Settings `nextWeek=1`. Check values · Worst cost **1,020 points** · Unprotected worst **1,020** · Extra normal cost **0**

**Espoonlahti · pool sessions** · [24-espoo.csv](../examples/24-espoo.csv) · 56 rows

Wednesday starts after 09:00 at Espoonlahti pool, autumn 2025. Each of two published schedules is repeated four times. Times are approximate. Booking availability is unknown.

Settings `preferred=840`, `nextWeek=1`. Check values · Worst cost **1,230 points** · Unprotected worst **1,230** · Extra normal cost **0**

### Your data

One row per available slot. Use a sequential week number and minutes after midnight. Supply 2–8 times per week. The row limit is 500.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `week` | Week | 1, 2, 3… | yes | no |
| `minute` | Start minute | 0–1439 or HH:MM | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `preferred` | Preferred time | 0…1,430 minutes from midnight | 10 | 1,080 |
| `change` | Time change weight | 0…4 × | 0.5 | 1.5 |
| `nextWeek` | Allow changing the following week | 0 = no, 1 = yes | 1 | 0 |

### Method and evidence

**Calculation**  
Score distance from a preferred time and week-to-week changes. Find the cheapest repair for a cancelled week, optionally changing the next week too. Minimise the worst cost of the season.

**Established work**  
Recoverable robustness permits limited repair after disruption. It has been studied in both course timetables and disrupted travel itineraries.

**Design contribution**  
Represent each partial plan by its last two or three times, normal cost and largest local extra cost. Prune a plan when another with the same ending dominates its normal and disrupted costs.

**Experiment**  
Allowing a second week reduced worst cost by at least 5% in 47 of 260 simulated seasons. It helped in none of 69 settings built from two Espoonlahti timetables. Robust planning itself improved nine.

**Check as well**  
Inspect the cost of the normal schedule too. Interchangeability, travel and group commitments determine if the repair is feasible.

### Data credits

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [Espoon kaupunki · Espoonlahti Hydrohex 9/2025](https://admin.espoo.fi/sites/default/files/2025-09/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf) · Kellonajat · Times only
- [Espoon kaupunki · Espoonlahti Hydrohex 11/2025](https://admin.espoo.fi/sites/default/files/2025-11/Hydrohex%20viikkokalenteri%20syksy%202025%20Espoonlahti.pdf) · Kellonajat · Times only

### Selected prior work

- [Robust university course timetabling problem subject to single and multiple disruptions](https://www.sciencedirect.com/science/article/pii/S037722171930935X)
- [Recoverable robust shortest path problems](https://onlinelibrary.wiley.com/doi/10.1002/net.20487)
- [Recoverable Robust Timetable Information](https://drops.dagstuhl.de/entities/document/10.4230/OASIcs.ATMOS.2013.1)

## 25 · Taukakaiku

**Will the group return after a break?** An instructor can check whether days between sessions help predict attendance shares or counts.

[Open tool](../tyokalut/25-taukakaiku.html) · [Source](../src/methods/25.js)

Use for model comparison and planning the next session. No general gap-feature advantage was established. A gap may reflect missing records. The result cannot identify its cause or individual dropout. Real training groups have not been validated.

### Try and verify

**Main example** · [25.csv](../examples/25.csv) · 440 rows

A simulated group of 45 over 440 calendar days. The schedule and the effect of breaks are built into the generator.

Settings defaults. Check values · Selected MAE **6.6 pp** · Weekday baseline **8.4 pp** · Next session **73.2 %**

Additional tables · Model selection · Same weekday pairs · Next session estimate

**No break effect** · [25-extra.csv](../examples/25-extra.csv) · 440 rows

Simulated control group with no direct break effect. Random variation can still favour the gap model.

Settings `margin=0.5`. Check values · Selected MAE **7.9 pp** · Weekday baseline **7.9 pp** · Next session **68.3 %**

Additional tables · Model selection · Same weekday pairs · Next session estimate

**Visit counts · Washington, DC** · [25-dc.csv](../examples/25-dc.csv) · 92 rows

Arboretum Community Center, October–December 2019. Blank days are unreported. The result is a count because no group size is supplied.

Settings `margin=0.5`. Check values · Selected MAE **4.2 visits** · Weekday baseline **5.2 visits** · Next observation **4.3 visits**

Additional tables · Model selection · Same weekday pairs · Next attendance count

### Your data

One row per day. Use 1 and attendance for sessions, 0 and 0 for closures. Leave both blank on unknown days. Supply all group sizes for percentages. Omit that column for counts. The row limit is 4,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `day` | Date | YYYY-MM-DD | yes | no |
| `open` | Session held | 0 / 1 | yes | yes |
| `members` | Group size | 1, 2, 3… | no | yes |
| `visits` | Attendees | 0, 1, 2… | yes | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `k` | Neighbour sessions | 3…28 | 1 | 10 |
| `gapWeight` | Days off weight | 0…4 × | 0.25 | 1.5 |
| `next` | Days from data end to next session | 1…35 days | 1 | 2 |
| `margin` | Required gain in block errors | 0…2 × | 0.5 | 0 |
| `breakDays` | Long gap in matched comparison | 1…21 days | 1 | 4 |

### Method and evidence

**Calculation**  
Match past sessions using weekday, length of the break, previous attendance, a four-session average and recency in training sessions.

**Established work**  
Breaks in exercise routines have been studied. Nearest-neighbour time-series forecasts and accuracy checks are also available in tsfknn.

**Design contribution**  
Session order and calendar time are separate clocks. Compare models with and without gaps to a weekday baseline. Select on earlier sessions and show an empirical error band. Optionally require a gain relative to four-session block variation.

**Experiment**  
Across 1,259 test days in 52 Washington centres the gap model beat both alternatives at 16 sites. Mean error was 28.90 visits versus 28.70 without gaps. Even conservative selection favoured gaps in 25 of 120 simulations with no direct gap effect.

**Check as well**  
Compare long and short gaps on matching weekdays up to 56 days apart. For each strong simulated effect all 97 eligible series had the right sign. Unreported days ruled out all such pairs in Washington.

### Data credits

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [District of Columbia · Department of Parks and Recreation · Recreation Center Attendance](https://catalog.data.gov/dataset/recreation-center-attendance) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Can the Easter break induce a long-term break of exercise routines? An analysis of Danish gym data using a regression discontinuity design.](https://pubmed.ncbi.nlm.nih.gov/30765400/)
- [What can machine learning teach us about habit formation? Evidence from exercise and hygiene](https://pmc.ncbi.nlm.nih.gov/articles/PMC10151500/)
- [Time Series Forecasting with KNN in R: the tsfknn Package](https://journal.r-project.org/articles/RJ-2019-004/)
- [Aki Vehtari · Cross-validation FAQ](https://users.aalto.fi/~ave/CV-FAQ.html)
- [Exchangeability in the case-crossover design](https://pmc.ncbi.nlm.nih.gov/articles/PMC4190513/)

## 26 · Kenttäkato

**What if two nearby pitches close together?** A municipality can spot pairs of pitches whose simultaneous renovation removes the last local option.

[Open tool](../tyokalut/26-kenttakato.html) · [Source](../src/methods/26.js)

Auditable scheduling aid for maintenance. Counts describe modelled access. Distances are straight lines. Homes move freely within their own disks, independently across cells. Other municipalities, barriers and opening times may change the result. The application marks loose bounds if a work limit is reached.

### Try and verify

**Main example** · [26.csv](../examples/26.csv) · 1,572 rows

Jyväskylä, Laukaa and Muurame. 119 pitches in LIPAS on 29 Dec 2026. Population cells for 2025 cover 177,486 residents.

Settings defaults. Check values · Pair-only loss **2,261 residents** · Lower bound **1,541** · Upper bound **2,452**

Additional tables · Total losses · Pairs to review · Shared location

**Espoo · pitch pairs** · [26-extra.csv](../examples/26-extra.csv) · 496 rows

Pitches and populated grid cells in Espoo. Try grouping venues that are close together.

Settings defaults. Check values · Pair-only loss **1,447 residents** · Lower bound **0** · Upper bound **2,663**

Additional tables · Total losses · Pairs to review · Shared location

### Your data

Use unique IDs and projected coordinates in kilometres. Use home for inhabited cells and site for the 2–500 pitches. Enter zero residents for pitches. The row limit is 12,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `id` | Location code | text | yes | no |
| `x` | Easting km | km | yes | no |
| `y` | Northing km | km | yes | no |
| `people` | Residents | 0, 1, 2… | yes | no |
| `kind` | Kind | text | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `radius` | Distance limit | 0.5…12 km | 0.5 | 2 |
| `error` | Location uncertainty | 0…1.5 km | 0.01 | 0.71 |
| `cluster` | Merge nearby pitches | 0…400 m | 50 | 0 |

### Method and evidence

**Calculation**  
Start with the extra loss at cell centres. Open Shared location to see if the same home can reach exactly those two sites. Pairs to review selects one to three pairs to keep the largest missed loss as small as possible.

**Established work**  
Multiple facility losses, disk coverage and minimax regret for sets of choices have been studied separately.

**Design contribution**  
If the last two sites change inside a home disk, there is also a location with a different number of options. This permits a sharp bound for the gap to the best pair on a single map. Compare two candidate lists per size.

**Experiment**  
The 2 km comparison covered 54,645 pairs in 16 Finnish cities. Requiring a shared home location ruled out 6,862 of 9,190 initial cell and pair combinations. Selecting one pair reduced the worst possible gap by at least 10% in six cities.

**Check as well**  
Check distance boundaries and grouped pitches. A separate vertical sweep verified 251 small maps. Review lists were checked against 6,527 combinations of locations.

### Data credits

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Designing robust coverage networks to hedge against worst-case facility losses](https://www.sciencedirect.com/science/article/pii/S0377221710005904)
- [Identifying Critical Infrastructure: The Median and Covering Facility Interdiction Problems](https://doi.org/10.1111/j.1467-8306.2004.00410.x)
- [On Solving Coverage Problems in a Wireless Sensor Network Using Voronoi Diagrams](https://www1.se.cuhk.edu.hk/~manchoso/papers/cover-wine05.pdf)
- [Regret-based Optimal Recommendation Sets in Conversational Recommender Systems](https://www.cs.toronto.edu/~cebly/Papers/Viappiani_Boutilier_recsys09.pdf)

## 27 · Rajavuoro

**Which towns benefit from sharing sports halls?** Two municipalities can test whether equal reciprocal sports hall quotas could benefit both sides.

[Open tool](../tyokalut/27-rajavuoro.html) · [Source](../src/methods/27.js)

The geometric bound is justified. The practical benefit of reciprocity depends on local geography and available sessions. A place is a theoretical resident slot. Hall capacity, demand and roads are unknown.

### Try and verify

**Main example** · [27.csv](../examples/27.csv) · 1,537 rows

Jyväskylä, Laukaa and Muurame. The sample contains 84 halls and 1,453 inhabited cells.

Settings defaults. Check values · Places per direction **145** · Smaller gain **131.1 res.km** · Combined **381.9 res.km**

Additional tables · Directions and location error

**Five Uusimaa towns** · [27-extra.csv](../examples/27-extra.csv) · 980 rows

Only sports halls in Järvenpää, Kerava, Sipoo, Tuusula and Vantaa are included.

Settings defaults. Check values · Places per direction **9** · Smaller gain **3.5 res.km** · Combined **15.6 res.km**

Additional tables · Directions and location error

### Your data

Supply ID, projected kilometres, town and home or site. Include residents and halls in every town. Halls have zero residents. The row limit is 12,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `id` | Location code | text | yes | no |
| `x` | Easting km | km | yes | no |
| `y` | Northing km | km | yes | no |
| `people` | Residents | 0, 1, 2… | yes | no |
| `kind` | Kind | text | yes | no |
| `city` | Municipality | text | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `quota` | Places in each direction | 10…5,000 | 10 | 500 |
| `error` | Location uncertainty | 0…1.5 km | 0.01 | 0.71 |

### Method and evidence

**Calculation**  
Bound distance savings for switching to a neighbouring hall. Sort robust savings, allocate equal quotas in both directions and maximise the smaller gain.

**Established work**  
Voronoi regions under uncertainty and maximin allocation are established. Here the home location is uncertain and the halls are fixed.

**Design contribution**  
Compare squared distances at the same home location. Their difference gives the exact radius preserving the advantage of one fixed neighbouring hall over every local hall. Report both directions even when reciprocity fails.

**Experiment**  
Only two of six regional panels showed two-way benefit at the defaults. Jyväskylä and Laukaa had a lower bound of 145 places each way. Some other panels still had one-way gains.

**Check as well**  
Try an error either side of the critical radius. Its exact interpretation concerns at least one resident using a fixed destination, independently of whether a whole quota can be filled.

### Data credits

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [The Effect of Cross-Boundary Supply on the Accessibility of Public Services in Urban Governance: An Example of Shanghai](https://www.mdpi.com/2071-1050/14/19/12771)
- [Guaranteed Voronoi Diagrams of Uncertain Sites](https://www.cs.ubc.ca/tr/2008/tr-2008-17)

## 28 · Lajilenkki

**Can one outing include a swim and an outdoor gym?** A planner can find neighbourhoods where a single outing can include two types of activity.

[Open tool](../tyokalut/28-lajilenkki.html) · [Source](../src/methods/28.js)

Direct distance is suitable for initial screening. Route decisions require network data and local checks. The network applies at cell centres. Missing links may reflect data coverage. The example can include private roads. Verify real access rights, safety and accessibility separately.

### Try and verify

**Main example** · [28.csv](../examples/28.csv) · 1,566 rows

Jyväskylä, Laukaa and Muurame. The example uses 113 swimming and outdoor gym sites plus 1,453 population cells.

Settings defaults. Check values · At centre **157,141 people** · Definitely within **142,579** · At most **162,738**

**Network · Central Finland** · [28-network.csv](../examples/28-network.csv) · 21,441 rows

Digiroad 3/2025. Includes 19,875 precomputed links up to 15 km. Roads do not guarantee a walkable route.

Settings `sectors=1`. Check values · Network fits **122,851 residents** · Direct fits **157,141** · Gained by switching **2,711**

Additional tables · Straight-line check

### Your data

Use projected kilometres for home, swim and gym. A link row has kind=link, a unique ID and zeros for x, y and people. Use from, to and length for a bidirectional link in kilometres. The row limit is 90,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `id` | Location code | text | yes | no |
| `x` | Easting km | km | yes | no |
| `y` | Northing km | km | yes | no |
| `people` | Residents | 0, 1, 2… | yes | no |
| `kind` | Kind | text | yes | no |
| `from` | Link from | text | no | yes |
| `to` | Link to | text | no | yes |
| `length` | Network km | ≥ 0 | no | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `loop` | Maximum loop length | 1…30 km | 0.5 | 6 |
| `error` | Location uncertainty | 0…1.5 km | 0.01 | 0.71 |
| `sectors` | Also check subareas | 0 = no, 1 = yes | 1 | 0 |

### Method and evidence

**Calculation**  
Find the shortest loop from home to a swim, an outdoor gym and home again. Bound the covered population using direct distances. When links are supplied, also check every complete three-link loop from cell centres.

**Established work**  
Trip Planning Query research already finds short routes visiting several categories of sites. Loop optimisation itself is established.

**Design contribution**  
Split the uncertain home area into 48 parts. Allow a different pair for each part if it works throughout that part. Compare this with the best pair on precomputed network links.

**Experiment**  
In the Jyväskylä area the direct 6 km bound covered 145,212 residents under location uncertainty. Of these, 122,763 (84.5%) also had a qualifying Digiroad loop. Switching destinations added 2,711 residents in the network comparison.

**Check as well**  
Open the network case and distinguish long routes from missing connections. The prespecified 90% agreement target was missed. The program uses supplied link lengths as given.

### Data credits

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Väylävirasto · Digiroad K 3/2025 · Keski-Suomi](https://www.nic.funet.fi/index/geodata/vayla/digiroad/2025/LICENCE.TXT) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Moving from trip-based to activity-based measures of accessibility](https://www.sciencedirect.com/science/article/pii/S0965856405000820)
- [My space or your space? Towards a measure of joint accessibility](https://www.sciencedirect.com/science/article/pii/S019897150800032X)
- [On Trip Planning Queries in Spatial Databases](https://users.cs.utah.edu/~lifeifei/tpq.html)

## 29 · Maksuaukko

**Which pitch fee should be verified first?** A register curator gets a two-call plan. The first answer tells them which venue to call next.

[Open tool](../tyokalut/29-maksuaukko.html) · [Source](../src/methods/29.js)

The worst case is exact. Branching may improve the mean when answer assumptions fit the municipality. The main table assumes independence. The extra table allows any dependence at a common assumed free rate. Only a direct check verifies a site. Free use does not guarantee an available slot.

### Try and verify

**Main example** · [29.csv](../examples/29.csv) · 1,572 rows

Jyväskylä, Laukaa and Muurame. Of 119 LIPAS pitches, 68 lacked a free-use flag on 29 Dec 2026.

Settings defaults. Check values · Uncertain coverage **17,570 residents** · Guaranteed resolved **2,945** · Mean across branches **3,564**

Additional tables · Check outcomes · Fee dependence

**Vaasa · assumed free rate** · [29-extra.csv](../examples/29-extra.csv) · 294 rows

Pitches in Vaasa. Free access is assumed independent between venues. Try another probability.

Settings `expected=1`. Check values · Uncertain coverage **948 residents** · Guaranteed resolved **918** · Mean across branches **918**

Additional tables · Check outcomes · Fee dependence

### Your data

Use projected kilometres and types home and site. For sites use zero residents and free = yes, no or unknown. Leave free empty for homes. The row limit is 12,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `id` | Location code | text | yes | no |
| `x` | Easting km | km | yes | no |
| `y` | Northing km | km | yes | no |
| `people` | Residents | 0, 1, 2… | yes | no |
| `kind` | Kind | text | yes | no |
| `free` | Free of charge | text | yes | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `radius` | Distance limit | 0.5…12 km | 0.5 | 2 |
| `audits` | Number of checks | 1…2 | 1 | 2 |
| `freeRate` | Assumed free share | 0…100 % | 1 | 50 |
| `expected` | Prioritise mean over guarantee | 0 = no, 1 = yes | 1 | 0 |

### Method and evidence

**Calculation**  
Open Check outcomes. With two calls, Fee dependence shows bounds on the mean even if prices are related. Compare a fixed and an adaptive pair under the same objective.

**Established work**  
Adaptive checks and worst-case expectations over joint distributions are established. Here two calls address many neighbourhood questions at once.

**Design contribution**  
Compare branch choices and fixed pairs to maximise the lowest expected count. With a common free rate, adaptivity improves the optimal mean by at most 25% under independence or, separately, against worst-case dependence. This bound requires a mean-first objective.

**Experiment**  
In 2,000 additional checks across ten municipalities, guarding against dependence raised the lower bound on the mean 793 times. The actual count of resolved resident cases across the masked records fell by 0.9%. Use the bound to assess risk.

**Check as well**  
Compare distributions over complete price lists. Linear optimisation checked the bounds for 9,296 trees. Plans for independence and worst-case dependence were tested by masking known records at random and in nearby groups.

### Data credits

- [Jyväskylän yliopisto · Lipas Liikuntapaikat.fi](https://www.jyu.fi/fi/liikunta/yhteistyo/lipas-liikunnan-paikkatietojarjestelma/avoimet-rajapinnat-ja-ladattavat-lipas-aineistot) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Tilastokeskus · Väestöruutuaineisto 1 km 2025](https://stat.fi/fi/palvelut/tilastodatapalvelut/paikkatietoaineistot/vaestoruutuaineisto-1-km) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Adaptive Submodularity: Theory and Applications in Active Learning and Stochastic Optimization](https://arxiv.org/abs/1003.3967)
- [Adaptivity Gaps for the Stochastic Boolean Function Evaluation Problem](https://arxiv.org/abs/2208.03810)
- [Approximation Algorithms for Stochastic Boolean Function Evaluation and Stochastic Submodular Set Cover](https://www.cs.umd.edu/projects/reucaar/approx.pdf)
- [Worst-Case Adaptive Submodular Cover](https://arxiv.org/abs/2210.13694)
- [Correlation Robust Stochastic Optimization](https://arxiv.org/abs/0902.1792)
- [Trading off Worst and Expected Cost in Decision Tree Problems and a Value Dependent Model](https://arxiv.org/abs/1406.3655)

## 30 · Tuntisiirto

**Can a change in timing explain the gap?** A transport analyst can separate changes in timing from differences in total daily volume.

[Open tool](../tyokalut/30-tuntisiirto.html) · [Source](../src/methods/30.js)

The bounds concern the best match between two normalised hourly profiles after uncertain timings have been resolved. Actual clock errors are unknown. Wrapping suits repeating daily profiles. Hourly volumes may be split. The shifts describe uncertainty. They cannot diagnose clock errors or identify individual journeys.

### Try and verify

**Main example** · [30.csv](../examples/30.csv) · 24 rows

Auroransilta, Helsinki, May–August 2025. Mean hourly profiles from 52 Tuesday-to-Thursday dates and 18 Saturdays.

Settings defaults. Check values · Can align **99.7 %** · Additional matches **61.9** · Still unmatched **3.2**

Additional tables · Transport plan

**Eteläesplanadi · overnight** · [30-extra.csv](../examples/30-extra.csv) · 24 rows

Eteläesplanadi, Helsinki, 2025. Mean hourly counts on Tuesdays and Saturdays. Wrapping is allowed. Up to 10% of each hour may be recorded one hour off in this example.

Settings `wrap=1`, `drift=10`. Check values · Can align **99.9 %** · Additional matches **52.1** · Still unmatched **0.5**

Additional tables · Transport plan · Hour uncertainty · Endpoint profiles

### Your data

Use consecutive hours from 0 to 23, with both counts per hour. Use a common time zone and unit. The row limit is 24.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `hour` | Hour | 0–23 | yes | no |
| `reference` | Reference count | ≥ 0 | yes | no |
| `observed` | Observed count | ≥ 0 | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `window` | Allowed time shift | 0…12 h | 1 | 2 |
| `wrap` | Allow shifts across midnight | 0 = no, 1 = yes | 1 | 0 |
| `drift` | Allow adjacent-hour error up to | 0…100 % | 1 | 0 |

### Method and evidence

**Calculation**  
Match the greatest possible volume within the allowed time difference. Repeat with both days scaled to 100. In circular mode, hours 23 and 0 are an hour apart.

**Established work**  
Transport optimisation, network flows and distances on a circle are established. This question asks how much of two profiles can match at a fixed time tolerance.

**Design contribution**  
Separate volume and hourly proportions. Optionally wrap around midnight. If a fraction of each hour might belong to a neighbouring bin, find the worst and best attainable matches after reassignment. Both bounds include example profiles.

**Experiment**  
When 10% of each hour could shift, a 95% match was uncertain for 15 of 362 day pairs at Eteläesplanadi and 25 of 360 at Kulosaaren silta. Only the latter met the 5% study target. Independent optimisation confirmed all 660 pairs of endpoint profiles.

**Check as well**  
In the Auroransilta example allow 10% adjacent-hour error and a two-hour window. Open Hour uncertainty and compare the 5% and 10% limits. Endpoint profiles show how the extremes arise.

### Data credits

- [Helsingin kaupunki · Pyöräilijämäärät](https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Comparing time series in hydrogeology using optimal transport](https://www.sciencedirect.com/science/article/abs/pii/S0309170826001806)
- [Unbalanced Optimal Transport, from theory to numerics](https://www.sciencedirect.com/science/chapter/handbook/pii/S1570865922000230)
- [Transportation Distances on the Circle and Applications](https://arxiv.org/abs/0906.5499)
- [Worst-Case Analysis of Process Flexibility Designs](https://doi.org/10.1287/opre.2014.1334)
- [Partial Stochastic Dominance](https://faculty-research.ipag.edu/wp-content/uploads/recherche/WP/IPAG_WP_2014_403.pdf)
- [Lower Bounds on Adversarial Robustness from Optimal Transport](https://arxiv.org/abs/1909.12272)

## 31 · Sohjojälki

**Does past snow help explain today’s cycling volume?** A cycling analyst can test whether a lingering snow signal explains daily counts.

[Open tool](../tyokalut/31-sohjojalki.html) · [Source](../src/methods/31.js)

Use for local comparison of four weather models. A general advantage of the added memory was not established. The estimate uses same-day observed weather. Forecasting would also require uncertainty about future weather.

### Try and verify

**Main example** · [31.csv](../examples/31.csv) · 2,554 rows

Auroransilta counter and Helsinki Kaisaniemi station 100971. Daily records from 2019 to 2025, with four other counters in the stress test.

Settings defaults. Check values · Selected MAE **347.2 crossings/day** · Same-day weather **361.6** · Memory search **350.4**

Additional tables · Model comparison

**Kulosaari bridge** · [31-extra.csv](../examples/31-extra.csv) · 2,554 rows

Southern Kulosaari bridge counter and Kaisaniemi weather, 2019–2025.

Settings defaults. Check values · Selected MAE **107.1 crossings/day** · Same-day weather **109.7** · Memory search **103.8**

Additional tables · Model comparison

### Your data

One row per date. Temperature in °C, precipitation in mm, snow in cm. Counts may be missing. Supply 250 training days and 100 observed days in each of the last two years. The row limit is 8,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `day` | Date | YYYY-MM-DD | yes | no |
| `temp` | Temperature | °C | yes | no |
| `rain` | Precipitation mm | ≥ 0 | yes | no |
| `snow` | Snow depth cm | ≥ 0 | yes | no |
| `count` | Crossings | ≥ 0 | yes | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `maxDays` | Longest snow half-life | 1…14 days | 1 | 7 |

### Method and evidence

**Calculation**  
Fit a calendar and weather model. Allow recent snow peaks to decay at different rates on cold and mild days. Select half-lives on the penultimate year and score the final year.

**Established work**  
Counter studies already examine weather and cycling. Lagged snow, exponential decay and regularised regression are established.

**Design contribution**  
Add the remaining part of a previous snow peak that exceeds the current depth. Allow different decay rates below and above freezing. Compare current weather, an ordinary lag and a single decay rate.

**Experiment**  
Only one of five additional Helsinki counters showed at least 3% lower 2025 error with two decay rates than with a conventional lag. The target was three of five.

**Check as well**  
Inspect both the choice based on the previous year and the final-year errors. Replicate in another city before drawing conclusions about winter maintenance.

### Data credits

- [Helsingin kaupunki · Pyöräilijämäärät](https://avoindata.suomi.fi/data/fi/dataset/helsingin-pyorailijamaarat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Ilmatieteen laitos · Avoin data](https://www.ilmatieteenlaitos.fi/avoin-data-lisenssi) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Impact of weather on bicycle use: Evidence from Helsinki in 2017–2021](https://oulurepo.oulu.fi/items/df53bd4c-e64e-4e3c-ac6d-00a6c85fd603)
- [Weather or Not to Cycle: Temporal Trends and Impact of Weather on Cycling in an Urban Environment](https://journals.sagepub.com/doi/10.3141/2247-06)

## 32 · Paluukaiku

**Do evening flows mirror that particular morning?** A bike-share team can test whether evening reverse flows mirror that particular morning’s route mix.

[Open tool](../tyokalut/32-paluukaiku.html) · [Source](../src/methods/32.js)

A further season supported a same-day link for these routes and dates. Individual return journeys remain unknown. Returns cannot be linked to individuals. Weather, holidays, peaks and full stations can create similar patterns.

### Try and verify

**Main example** · [32.csv](../examples/32.csv) · 1,032 rows

HSL 2021. The 24 busiest April weekday morning routes, evaluated over 43 May–June weekdays.

Settings defaults. Check values · Same-day excess **2.22 pp** · Overlap **68.4 %** · Stable positive **16 / 24**

**HSL 2022 · by month** · [32-extra.csv](../examples/32-extra.csv) · 2,112 rows

24 routes selected in April. Weekdays from May to August are permuted within weekday and month.

Settings `minDays=10`, `withinMonth=1`. Check values · Same-day excess **2.66 pp** · Overlap **72.4 %** · Stable positive **17 / 24**

### Your data

One row per day and route. Enter morning A–B and evening B–A on the same row. Record true zeros explicitly. The row limit is 30,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `day` | Date | YYYY-MM-DD | yes | no |
| `route` | Route | text | yes | no |
| `morning` | Morning outbound | 0, 1, 2… | yes | no |
| `evening` | Evening reverse | 0, 1, 2… | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `minDays` | Minimum comparable days | 5…60 days | 1 | 20 |
| `withinMonth` | Same calendar month only | 0 = no, 1 = yes | 1 | 0 |

### Method and evidence

**Calculation**  
Convert route counts to shares of each morning and evening. Sum the smaller shares. Compare each morning with every other evening on the same weekday.

**Established work**  
Commuter flows have been studied with trip data. Restricted permutations are an established way to preserve dependence in statistical tests.

**Design contribution**  
Compute the other-evening reference from sorted route shares. Permute whole evenings within weekdays, optionally in the same month. Check individual route stability by leaving weekdays out.

**Experiment**  
The 2022 HSL test selected 24 routes in April. Same-day excess overlap in May through August was 3.98, 2.88, 1.74 and 2.03 percentage points. All four exceeded one point with monthly p below 0.05.

**Check as well**  
Compare months. Where input size permits the test uses 1,999 whole-evening permutations. An independent check used 9,999. Interpretation assumes exchangeable evenings within each group.

### Data credits

- [HSL · Helsingin ja Espoon kaupunkipyörämatkat](https://avoindata.suomi.fi/data/fi/dataset/helsingin-ja-espoon-kaupunkipyorilla-ajatut-matkat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Uncovering commuting flows in Bike Sharing Systems](https://arxiv.org/abs/2606.23054)
- [Role detection in bicycle-sharing networks using multilayer stochastic block models](https://www.cambridge.org/core/journals/network-science/article/role-detection-in-bicyclesharing-networks-using-multilayer-stochastic-block-models/5D73728650C5C3E2DB9455FCDF46F0E2)
- [Permutation inference for the general linear model](https://doi.org/10.1016/j.neuroimage.2014.01.060)

## 33 · Kiertovara

**How many bikes are needed at opening time?** An operator can estimate opening inventory and a reserve for delayed returns.

[Open tool](../tyokalut/33-kiertovara.html) · [Source](../src/methods/33.js)

The stock and space bounds apply to the supplied events and delay assumptions. Future demand needs a separate estimate. Without capacity data the program estimates the space needed. Unrecorded transfers, unmet demand and individual bicycle circulation are unknown.

### Try and verify

**Main example** · [33.csv](../examples/33.csv) · 7,057 rows

HSL, 8 June 2021. The 24 busiest stations by April weekday events, with 7,057 active station–minute pairs.

Settings defaults. Check values · At recorded times **728 bikes** · Lower bound **706** · Upper bound **788**

Additional tables · Docks and transfers

**HSL 2022 · transfers** · [33-extra.csv](../examples/33-extra.csv) · 4,213 rows

HSL on 4 May 2022. Each station is assigned 26 hypothetical docks and one simulated transfer of four bikes.

Settings defaults. Check values · At recorded times **272 bikes** · Lower bound **266** · Upper bound **292**

Additional tables · Docks and transfers

### Your data

Give station, minute from midnight, departures and returns for a single day. Missing minutes mean zero events. Optional columns give dock capacity (docks), ready bikes added (add) and removals (remove). The row limit is 90,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `station` | Station | text | yes | no |
| `minute` | Minute | 0–1439 or HH:MM | yes | no |
| `leaves` | Departures | 0, 1, 2… | yes | no |
| `arrives` | Returns | 0, 1, 2… | yes | no |
| `docks` | Dock capacity | 1, 2, 3… | no | yes |
| `add` | Added ready bikes | 0, 1, 2… | no | yes |
| `remove` | Removed bikes | 0, 1, 2… | no | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `delay` | Turnaround time | 0…60 min | 1 | 10 |
| `clock` | Clock error | 0…10 min | 1 | 1 |
| `faults` | Extra delays per station | 0…10 | 1 | 1 |
| `repair` | Extra delay | 5…120 min | 5 | 30 |

### Method and evidence

**Calculation**  
Track cumulative departures less usable returns. The peak deficit determines opening stock. Test extreme timestamp shifts and a limited number of extra delays.

**Established work**  
Initial stocks, rebalancing and redistribution routes are established bike-share optimisation problems.

**Design contribution**  
Separate bikes ready to ride from docks occupied on return. Find the delays that could still affect readiness at each instant without listing every subset of delayed bikes.

**Experiment**  
Small tests enumerated 17,792 event paths. In the 2022 test, 10,080 simulated disturbances across 336 station-days stayed inside the calculated bounds.

**Check as well**  
Compare the minimum robust opening stock with required empty spaces. When docks are insufficient, change transfer timing and recompute.

### Data credits

- [HSL · Helsingin ja Espoon kaupunkipyörämatkat](https://avoindata.suomi.fi/data/fi/dataset/helsingin-ja-espoon-kaupunkipyorilla-ajatut-matkat) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0

### Selected prior work

- [On the Simultaneous Computation of Target Inventories and Intervals for Bimodal Bike-Sharing Systems](https://publications.polymtl.ca/57340/1/2024_MartinsSilva_Simultaneous_Computation_Target_Inventories_Intervals.pdf#page=2)
- [Inventory rebalancing and vehicle routing in bike sharing systems](https://www.sciencedirect.com/science/article/pii/S0377221716306658)

## 34 · Ikäviive

**Does the grade 5 result help three years later?** A wellbeing coordinator can test whether grade 5 municipal results add information about grade 8 three years later.

[Open tool](../tyokalut/34-ikaviive.html) · [Source](../src/methods/34.js)

Combining both grades reduced error relative to grade 8 alone. Fixed weights were sufficient in this test. Municipalities do not track the same pupils. Migration, coverage and missing results can bias the comparison. The 2027 outcomes have yet to be evaluated.

### Try and verify

**Main example** · [34.csv](../examples/34.csv) · 1,728 rows

Move! and Sotkanet indicators 5477 and 5478. Share with low physical functional capacity in 192 municipalities with both grades available in 2018–2026.

Settings defaults. Check values · Two grades MAE **6.61 pp** · Grade 8 only **7.13 pp** · Fixed equal thirds **6.57 pp**

Additional tables · Fixed benchmark · Test coverage · Experimental estimate for 2027

**Include missing years** · [34-extra.csv](../examples/34-extra.csv) · 2,489 rows

Move! 2018–2026, including municipalities with missing years or grades.

Settings defaults. Check values · Two grades MAE **6.59 pp** · Grade 8 only **7.11 pp** · Fixed equal thirds **6.54 pp**

Additional tables · Fixed benchmark · Test coverage · Experimental estimate for 2027

### Your data

Give municipality, year and both grade shares for the same measure. At least seven consecutive years. Each forecast origin needs four municipalities with complete histories to that date. The row limit is 12,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `area` | Area | text | yes | no |
| `year` | Year | year | yes | no |
| `grade5` | Grade 5 % | 0–100 | yes | yes |
| `grade8` | Grade 8 % | 0–100 | yes | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `ridge` | Weight stabilisation | 0…50 | 1 | 8 |

### Method and evidence

**Calculation**  
Measure deviations from each grade’s annual median. Learn weights from previous three-year transitions. A fixed rule adds one third of each deviation to the grade 8 median.

**Established work**  
Pseudo-panels from repeated cross-sections and regularised regression are established approaches to modelling change.

**Design contribution**  
Fit common weights to grade deviations. Compare with fixed thirds and an earlier grade 5 measure. Form each panel at the forecast date and report outcomes missing later.

**Experiment**  
Tests in 2024–2026 scored 580 municipality-years. Mean absolute error was 6.59 percentage points with learned weights, 6.54 with fixed weights and 7.11 with grade 8 only.

**Check as well**  
Inspect coverage and the fixed comparison. Separate forecasts are saved for 192 municipalities for 2027. Score them when outcomes arrive, keeping the files unchanged.

### Data credits

- [THL · Sotkanet.fi](https://sotkanet.fi/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Opetushallitus · Move!](https://www.oph.fi/fi/move/move-mittaustulokset) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Panel data from time series of cross-sections](https://www.sciencedirect.com/science/article/pii/0304407685901344)
- [Move! – monitoring system for physical functional capacity | Finnish National Agency for Education](https://www.oph.fi/en/education-and-qualifications/move-monitoring-system-physical-functional-capacity)
- [Longitudinal associations among cardiorespiratory and muscular fitness, motor competence and objectively measured physical activity](https://www.sciencedirect.com/science/article/pii/S1440244019302841)
- [Estimating dynamic models from repeated cross-sections](https://www.sciencedirect.com/science/article/pii/S0304407604001393)

## 35 · Peittoraja

**Is the direction robust to missing municipalities?** A municipal analyst can check whether missing results could reverse the reported direction of change.

[Open tool](../tyokalut/35-peittoraja.html) · [Source](../src/methods/35.js)

Exact sensitivity calculation for the chosen number of exceptions. The direction of the conclusion can depend on that assumption. Each town has equal weight. Bounds apply to the chosen assumption and one transition at a time. This is not a population-weighted national figure.

### Try and verify

**Main example** · [35.csv](../examples/35.csv) · 1,330 rows

THL School Health Promotion study, indicator 4727. Grade 8–9 pupils active for an hour daily. Includes 266 municipalities reporting at least once in 2017–2025.

Settings defaults. Check values · Lower bound **-4.67 pp** · Upper bound **8.48 pp** · Observed in both **241 / 266**

**Two survey years** · [35-extra.csv](../examples/35-extra.csv) · 532 rows

THL indicator 4727 for 2019 and 2021. Two municipalities may exceed the change limit.

Settings `step=10`, `exceptions=2`. Check values · Lower bound **0.59 pp** · Upper bound **3.82 pp** · Observed in both **241 / 266**

### Your data

Supply municipality and year even for missing values. Leave missing percentages blank rather than entering zero. The row limit is 12,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `area` | Municipality | text | yes | no |
| `year` | Year | year | yes | no |
| `percent` | Share % | 0–100 | yes | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `step` | Change cap for missing pairs | 0…100 pp | 1 | 100 |
| `exceptions` | Exceptions to change cap | 0…100 | 1 | 0 |

### Method and evidence

**Calculation**  
Keep observed changes fixed. Bound incomplete municipal pairs by a chosen change limit and the 0–100 scale. Compute the smallest and largest mean change.

**Established work**  
Partial identification and sensitivity to violated assumptions are established. Here the constraint concerns changes for incomplete municipality pairs.

**Design contribution**  
Compute both a tipping change limit and the number of exceptions that can erase the direction. Allow a chosen number of exceptions and find the most influential municipalities for each bound separately.

**Experiment**  
Results for 1,120 settings agreed with enumeration of 17,920 exception sets. In THL data for 2023–2025, 30 of 241 observed municipalities changed by more than ten percentage points.

**Check as well**  
Compare observed exceedances with the assumption. Masking municipalities with large changes tested the bounds on four year pairs. The true number of exceptions among missing municipalities is unknown.

### Data credits

- [THL · Sotkanet.fi](https://sotkanet.fi/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Selected prior work

- [Partial identification with missing data: concepts and findings](https://www.sciencedirect.com/science/article/pii/S0888613X04001124)
- [Off-policy Evaluation Beyond Overlap: Sharp Partial Identification Under Smoothness](https://faculty.washington.edu/msaveski/assets/publications/2024_ope_lipschitz/paper.pdf#page=4)
- [A More Credible Approach to Parallel Trends](https://www.jonathandroth.com/assets/files/HonestParallelTrends_Main.pdf)

## 36 · Kyselykolmio

**Which pair of survey items is most useful to tabulate?** A survey designer can request the most informative additional cross-tabulation for overlapping concerns.

[Open tool](../tyokalut/36-kyselykolmio.html) · [Source](../src/methods/36.js)

The single-region rule has a mathematical derivation. Gains from a common choice across regions depend on the shares and precision. Shares must refer to the same population. Otherwise treat the result as a planning scenario. Set input and joint tolerances separately. Rounding bounds cannot correct nonresponse. The US example uses no sports team participation as the third item.

### Try and verify

**Main example** · [36.csv](../examples/36.csv) · 19 rows

School Health Promotion study 2025, 19 regions. Subtract indicator 4727 from 100 for below one hour of activity per day. The other indicators are below eight hours of sleep on weekdays (3725) and loneliness (4712).

Settings defaults. Check values · Initial width **39.2 pp** · Worst width after **14.9 pp** · Guaranteed narrowing **24.3 pp**

Additional tables · Compare all pairs

**United States · joint share** · [36-extra.csv](../examples/36-extra.csv) · 4 rows

CDC YRBS 2023, four grades. A = not active for an hour daily, B = under 8 h sleep on school nights, C = no sports team. Rounded A and C intersection. Unweighted exercise.

Settings `rounding=0.5`. Check values · Initial width **46.4 pp** · New width **23.2 pp** · Narrowing **23.2 pp**

Additional tables · Before extra information · Compare all pairs

**Counterexample · two areas** · [36-counterexample.csv](../examples/36-counterexample.csv) · 2 rows

Two hypothetical areas. Compare the worst width of the selected pair with a shortcut for a single area.

Settings `rounding=1`. Check values · Initial width **32.5 pp** · Worst width after **19.5 pp** · Guaranteed narrowing **13 pp**

Additional tables · Compare all pairs

**Four survey waves** · [36-cohorts.csv](../examples/36-cohorts.csv) · 16 rows

US CDC national YRBS, 2015, 2017, 2019 and 2021. A total of 43,357 complete responses. Choose one common pair for all 16 rows here. The research comparison chose one pair per year. The items concern activity, sleep and sports team participation.

Settings `rounding=0.5`. Check values · Initial width **44.8 pp** · Worst width after **24.7 pp** · Guaranteed narrowing **20.2 pp**

Additional tables · Compare all pairs

### Your data

One row per region with three percentages from a common population. Optional ab, bc and ca give pairwise intersections as percentages of the entire group. Customise names with label_a, label_b and label_c. The row limit is 1,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `area` | Area | text | yes | no |
| `below_hour` | Below one hour % | 0–100 | yes | no |
| `short_sleep` | Short sleep % | 0–100 | yes | no |
| `lonely` | Loneliness % | 0–100 | yes | no |
| `ab` | A and B % | 0–100 | no | yes |
| `bc` | B and C % | 0–100 | no | yes |
| `ca` | C and A % | 0–100 | no | yes |
| `label_a` | Label A | text | no | yes |
| `label_b` | Label B | text | no | yes |
| `label_c` | Label C | text | no | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `rounding` | Joint share tolerance | 0…25 pp | 0.5 | 1 |
| `goal` | Target interval reduction | 0.5…50 pp | 0.5 | 10 |
| `marginal` | Input share tolerance | 0…10 pp | 0.5 | 0 |

### Method and evidence

**Calculation**  
Bound the share meeting at least two of three conditions. For each question pair, find the widest remaining interval while allowing for imprecision in the answer.

**Established work**  
Bounds on k-out-of-n events, Fréchet bounds and linear optimisation of event probabilities are established.

**Design contribution**  
For one region with exact inputs, choose the two shares closest to 50%. For several regions maximise the mean guaranteed gain of one common pair. Also compute sufficient reporting precision and account for rounded inputs. With exact margins the comparison gives a sharp upper bound on the loss from the shortcut. It accounts for the group count and possible ties.

**Experiment**  
In 12,112 US survey responses, using A and C for all four grades narrowed mean width from 46.39 to 23.18 points. Choosing by grade and the grade-specific simple rule both gave 23.09. Joint optimisation gained 9 more points in a two-area simulation.

**Check as well**  
In four earlier YRBS waves (43,357 complete responses), one pair per year reduced mean width from 44.81 to 24.23 points. The simple rule chose the same pair as the optimiser in every year. All 96 checked intervals included the observed share, including the sensitivity test with rounded inputs.

### Data credits

- [THL · Sotkanet.fi](https://sotkanet.fi/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [CDC · National Youth Risk Behavior Survey 2015–2023](https://www.cdc.gov/yrbs/data/national-yrbs-datasets-documentation.html) · Kooste · Aggregate
- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0

### Selected prior work

- [Strengthened bounds for the probability of k-out-of-n events](https://www.sciencedirect.com/science/article/pii/S0166218X15002735)
- [An Incomplete Data Approach to the Ecological Inference Problem](https://imai.fas.harvard.edu/research/files/coarse.pdf#page=7)
- [Best Possible Inequalities for the Probability of a Logical Function of Events](https://doi.org/10.1080/00029890.1965.11970533)
- [Sharp Bounds on Probabilities Using Linear Programming](https://ideas.repec.org/a/inm/oropre/v38y1990i2p227-239.html)
- [Fréchet optimal bounds on the probability of a union with supplementary information](https://www.sciencedirect.com/science/article/abs/pii/S016771520700243X)
- [Cell Bounds in k-way Tables Given Conditional Frequencies](https://www.scb.se/contentassets/ca21efb41fee47d293bbee5bf7be7fb3/cell-bounds-in-iki-way-tables-given-conditional-frequencies.pdf)
- [Minimax-regret sample design in anticipation of missing data, with application to panel data](https://www.sciencedirect.com/science/article/pii/S0304407620304000)
- [Exact and Approximate Schemes for Robust Optimization Problems with Decision Dependent Information Discovery](https://optimization-online.org/wp-content/uploads/2021/07/8515.pdf)
- [Optimal Information Discovery in Correlated Environments: Measuring the Value of Information](https://optimization-online.org/2026/11/optimal-information-discovery-in-correlated-environments-measuring-the-value-of-information/)
- [Easy and optimal queries to reduce set uncertainty](https://doi.org/10.1016/j.ejor.2016.06.038)

## 37 · Vastapari

**How do two teams compare against shared opponents?** An analyst can compare two teams facing the same opponents at equivalent venues and inspect how much the result depends on the matched games.

[Open tool](../tyokalut/37-vastapari.html) · [Source](../src/methods/37.js)

Particularly useful for balanced leagues. Inspect fixture coverage before comparing teams. The range describes matching sensitivity. It is not a confidence interval for team strength. Low coverage restricts conclusions to a small share of matches.

### Try and verify

**Main example** · [37.csv](../examples/37.csv) · 552 rows

The Finnish and Swedish women’s national teams played 552 included matches against other opponents in 2000–2025.

Settings defaults. Check values · Pairs **62** · Margin contrast **-2.08 goals** · Pairing range **-2.18 … -1.98**

Additional tables · Fixture pairs

**HJK and Ilves 2024** · [37-extra.csv](../examples/37-extra.csv) · 40 rows

2024 Finnish men’s league regular season. HJK and Ilves matches against other teams.

Settings defaults. Check values · Pairs **20** · Margin contrast **0.4 goals** · Pairing range **0.4 … 0.4**

Additional tables · Fixture pairs

### Your data

Include games by two teams against other sides, at most one per team and date. Use H, A or N for venue and goal difference from the focal team’s perspective. The row limit is 7,500.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `day` | Date | YYYY-MM-DD | yes | no |
| `team` | Team | text | yes | no |
| `opponent` | Opponent | text | yes | no |
| `venue` | Venue | text | yes | no |
| `margin` | Goal difference | integer ±1,000 | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `days` | Maximum day gap | 30…1,080 days | 30 | 360 |
| `cap` | Goal margin cap | 1…10 | 1 | 4 |

### Method and evidence

**Calculation**  
Group games by opponent and venue type. Make as many chronological pairs as possible within the day limit. Use each match at most once.

**Established work**  
Matching Bounds research considers the range of estimates across valid pairings. Controlling for opposition in sports comparisons is also established.

**Design contribution**  
Constrain opponent, venue, date distance and order. Among maximum-size matches find minimum time distance and the two extreme results. Show the three sets of fixture pairs that attain them.

**Experiment**  
In the 2023 and 2024 Finnish league regular seasons all 132 comparisons reached full coverage with a long window. At 30 days, only 81 reached 30% coverage. Coverage was 22.5% for Finland and Sweden women.

**Check as well**  
Change the day limit from 30 to 180. Inspect coverage, pair count and the sign of the comparison under alternative maximum-size pairings.

### Data credits

- [Mart Jürisoo · Women’s international results](https://github.com/martj42/womens-international-results) · Unlicense
- [OpenFootball · Finland · Veikkausliiga](https://github.com/openfootball/europe/tree/ad0889ecbffdeee33bb2681cb9c7c4e72f1b76ab/finland) · Public domain

### Selected prior work

- [Ranking in Incomplete Tournaments: The Generalized Win Percentage Method, Efficiency, and NCAA Football](https://journals.sagepub.com/doi/10.1177/15270025241268738)
- [Improving strength of schedule metrics in sports scheduling](https://www.degruyterbrill.com/document/doi/10.1515/jqas-2024-0171/html)
- [Matching Bounds: How Choice of Matching Algorithm Impacts Treatment Effects Estimates and What to Do about It](https://arxiv.org/abs/2009.02776)

## 38 · Tasoitusikkuna

**How often does the team equalise soon after falling behind?** Coaches can compare quick equalisers with a reference preserving goal times and final scores while varying who scores when.

[Open tool](../tyokalut/38-tasoitusikkuna.html) · [Source](../src/methods/38.js)

The gap had no clear direction in this sample. Compare event sequences without attributing differences to team psychology. Scoreless, inconsistent and ambiguous games are excluded. Conditioning on the final score cannot measure mental resilience.

### Try and verify

**Main example** · [38.csv](../examples/38.csv) · 492 rows

Finland men’s national team, 1990–2025. Of 392 matches, 188 qualified, with 492 goals at distinct recorded minutes.

Settings defaults. Check values · Equalisers **6 / 96** · Observed **6.3 %** · Shuffled baseline **9.7 %**

Additional tables · Contributions by match

**Men’s EURO finals** · [38-extra.csv](../examples/38-extra.csv) · 1,428 rows

Eligible EURO finals matches in 1990–2025 from both sides. Uncertainty is estimated by fixture.

Settings defaults. Check values · Equalisers **40 / 299** · Observed **13.4 %** · Shuffled baseline **13.9 %**

Additional tables · Contributions by match

### Your data

Supply every goal as one row. Minutes 1–90 must be unique within each view (game). A goal for the team is 1, against is 0. Use a shared fixture ID for two opposite views of a match. The row limit is 35,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `game` | Match | text | yes | no |
| `minute` | Goal minute | 1–90 | yes | no |
| `own` | Scored by focal team | 0 / 1 | yes | no |
| `fixture` | Shared match ID | text | no | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `window` | Equaliser window | 3…35 min | 1 | 15 |

### Method and evidence

**Calculation**  
Start when a draw becomes a one-goal deficit. The equaliser must be the next goal. Compute expected opportunities and successes exactly across admissible scoring sequences.

**Established work**  
Goal processes, timing and the relation between score state and the next goal have been studied with models including Poisson processes.

**Design contribution**  
Keep goal times and final scores. Divide expected equalisers by expected opportunities for each time window. Resample whole matches so views of both teams stay together.

**Experiment**  
Of 323 men’s EURO matches, 273 were eligible. Equalisers followed in 15 minutes on 40 of 299 occasions (13.38%). The comparison gave 13.87%, with a 95% resampling interval for the gap of −2.87 to +1.80 percentage points.

**Check as well**  
Check available follow-up and unambiguous goal times. The comparison was verified against 1,546 goal orders. Uncertainty used 2,000 match-level resamples.

### Data credits

- [Mart Jürisoo · International results](https://github.com/martj42/international_results) · CC0 1.0

### Selected prior work

- [Temporal dynamics of goal scoring in soccer](https://arxiv.org/abs/2501.18606)
- [How Does the Past of a Soccer Match Influence Its Future? Concepts and Statistical Analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC3511508/)
- [Soccer: is scoring goals a predictable Poissonian process?](https://arxiv.org/abs/1002.0797)

## 39 · Leimavarjo

**A slow orienteering leg or a shifted timestamp?** An orienteering results team can find controls with offsetting time deviations on the two adjacent legs.

[Open tool](../tyokalut/39-leimavarjo.html) · [Source](../src/methods/39.js)

An experimental review list for timekeepers. Four of eight profile and noise combinations met both original targets. Real errors require independent log evidence. Shifts were injected into simulations. The score is not a probability that the observed time is wrong. Route choice can look similar. Verify the original log and course.

### Try and verify

**Main example** · [39.csv](../examples/39.csv) · 540 rows

Simulation with 30 runners on 18 legs. Ten timestamps are shifted and ten runners have a genuine stop.

Settings defaults. Check values · Check timestamps **9** · Single-leg alerts **51** · Adjacent pairs **510**

Additional tables · Candidates and noise · Model and rules

**Kuopio WOC profile** · [39-extra.csv](../examples/39-extra.csv) · 532 rows

Simulated splits from 2025 Kuopio World Championship leg medians and dispersion. Includes shifted punches and stops.

Settings `weighted=1`, `noise=2.5`, `ranked=1`, `review=8`. Check values · Check timestamps **6** · Single-leg alerts **24** · Adjacent pairs **504**

Additional tables · Candidates and noise · Model and rules · Review queue

**No shifted punches** · [39-clean.csv](../examples/39-clean.csv) · 504 rows

This synthetic course includes variations in pace and genuine stops. No punch times were shifted. Reduce the minimum queue score to zero and check how many unnecessary inspections are added.

Settings `ranked=1`, `review=8`, `reviewMin=30`. Check values · Check timestamps **4** · Single-leg alerts **131** · Adjacent pairs **476**

Additional tables · Candidates and noise · Model and rules · Review queue

### Your data

Supply all individual leg durations in seconds for at least five runners on the same 7–55 consecutive legs. Use split durations, not cumulative times. Set the queue size above zero to use the minimum score. The row limit is 25,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `runner` | Runner code | text | yes | no |
| `leg` | Leg | 1, 2, 3… | yes | no |
| `seconds` | Time s | > 0 | yes | no |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `threshold` | Minimum timing deviation | 5…90 s | 5 | 30 |
| `cancel` | Minimum cancellation | 30…95 % | 5 | 65 |
| `noise` | Minimum noise multiple | 0…4 × | 0.25 | 0 |
| `weighted` | Weight by leg precision | 0 = no, 1 = yes | 1 | 0 |
| `ranked` | Trained model (trial) | 0 = no, 1 = yes | 1 | 0 |
| `review` | Separate review list, up to | 0…40 | 1 | 0 |
| `reviewMin` | Minimum score for the queue | 0…100 | 1 | 0 |

### Method and evidence

**Calculation**  
Look for adjacent slow and fast legs with a near-ordinary combined time. Compare the rule with a separately trained model. Inspect the flagged controls in the table.

**Established work**  
SplitsBrowser and other orienteering tools compare split times and estimate losses. Boosted decision trees and path optimisation are established.

**Design contribution**  
Leave both inspected legs out of the pace fit. Score compensating deviations with a rule or a 70-tree model. Optionally allocate a fixed number of checks across the entire event without reusing a split. The minimum queue score is applied before selection.

**Experiment**  
Across 320 simulations based on four Kuopio world championship profiles, learned F1 was 0.746 versus 0.458 for an opposite-sign rule. False positives fell from 3,814 to 451. Recall fell from 74% to 70%.

**Check as well**  
With a minimum queue score of 30, unnecessary checks fell from 1,280 to 292 on 160 simulated courses with no shifts. On 400 courses with shifts, 2,228 of 3,200 were found, compared with 2,372 without a minimum. Scores cannot confirm errors.

### Data credits

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [O-Splits · Kuopio WOC 2025](https://github.com/Mariana2000/O-Splits) · Tunnusluvut · Aggregates

### Selected prior work

- [WinSplits Pro · Terms, errors and time loss](https://obasen.orientering.se/winsplits/help.aspx?lang=en&topic=terms)
- [Decomposing orienteering performance into speed, instability, and mistake severity using split times](https://journals.sagepub.com/doi/10.1177/22150218261460282)
- [SPORTident Orienteering App](https://docs.sportident.com/products/software/orienteering-app)
- [SplitsBrowser · Orienteering results analysis](https://github.com/LukeWoodward/SplitsBrowser)
- [scikit-learn · GradientBoostingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html)

## 40 · Tahtipoimu

**Where does the skating team lose synchrony?** A synchronised skating coach gets a shortlist of movements to review against the music.

[Open tool](../tyokalut/40-tahtipoimu.html) · [Source](../src/methods/40.js)

Experimental timing review for training footage. Check the clock and inspect the movement on video. A shared clock error can look like a group delay. Verify timing and review the video. Individual correlation correction can hide delays. There is no verified on-ice dataset yet. Do not infer the reference from the athletes themselves.

### Try and verify

**Main example** · [40.csv](../examples/40.csv) · 364 rows

Simulated programme with 12 skaters and 32 cues. It includes planned waves, collective drift, missing observations and 12 delayed events.

Settings defaults. Check values · Runs for review **4** · Flagged events **12** · Direct timing flags **129**

Additional tables · Compare references · Check timing

**External clock** · [40-extra.csv](../examples/40-extra.csv) · 384 rows

Eight of twelve simulated skaters are 180 ms late on cues 12–16. Clock offsets are known from a separate calibration.

Settings `external=1`, `episodes=1`, `instrument=20`. Check values · Runs for review **8** · Flagged events **40** · Direct timing flags **126**

Additional tables · Compare references · Fitted intervals · Check timing · Group intervals · Group observations

**Clock runs fast** · [40-pulses.csv](../examples/40-pulses.csv) · 384 rows

The simulated recording clock runs 180 ms fast at cues 20–24. The clock_ms column provides an independent measurement. Download and compare with that column removed. The actual skater delay occurs at cues 12–16.

Settings `external=1`, `episodes=1`, `instrument=20`. Check values · Runs for review **8** · Flagged events **40** · Direct timing flags **153**

Additional tables · Compare references · Fitted intervals · Check timing · Reference pulses · Group intervals · Group observations

### Your data

Supply a code, cue and planned and recorded times in ms relative to the same origin. Use 4–80 people, at least five cues per person and four observations per cue. offset_ms is a personal calibration. clock_ms is the recording clock minus an independent reference. Include one consistent value on at least one row of every cue, or omit the column. Both corrections are subtracted for external timing. The row limit is 10,000.

| Column | Meaning | Type | Required column | Blank allowed¹ |
|---|---|---|---|---|
| `skater` | Skater code | text | yes | no |
| `cue` | Cue | 1, 2, 3… | yes | no |
| `scheduled` | Planned time ms | ≥ 0 | yes | no |
| `observed` | Observed time ms | ≥ 0 | yes | no |
| `offset_ms` | Calibration ms | integer ±1,000 | no | yes |
| `clock_ms` | Shared clock error ms | integer ±1,000 | no | yes |

¹ A column can be required even when some cells may be blank. Cross-field and cross-row checks also apply. A blank is distinct from an observed zero.

### Controls

| Key | Meaning | Range | Step | Default |
|---|---|---|---|---|
| `threshold` | Review threshold | 20…250 ms | 10 | 100 |
| `span` | Consecutive cues | 1…6 | 1 | 2 |
| `external` | Use an external reference clock | 0 = no, 1 = yes | 1 | 0 |
| `smooth` | Three-cue median | 0 = no, 1 = yes | 1 | 0 |
| `episodes` | Fit shift intervals | 0 = no, 1 = yes | 1 | 0 |
| `instrument` | Noise for intervals (0 = estimate) | 0…150 ms | 1 | 0 |
| `rho` | Error autocorrelation (ρ) | 0…0.9 | 0.05 | 0 |

### Method and evidence

**Calculation**  
Subtract the planned stagger. Compare against peers or an external clock. Turn on both the external clock and interval fitting to obtain a separate list of groups shifting in the same direction, plus their recorded cues.

**Established work**  
Group synchrony, clock offsets in sensors and change-point detection are established research topics.

**Design contribution**  
Fit common shifts lasting up to 20 cues against calibrated time. Allow missing observations and known noise correlation. Optimise the total score of separated intervals, keeping the individual model as a comparison. If available, subtract an independently measured, cue-specific clock error.

**Experiment**  
The individual model reached F1 0.826 for known, independent 70 ms noise. Serial correlation reduced performance. The correction removed false intervals but found only a small fraction of real shifts in that simulation.

**Check as well**  
Eight simulated participants were 180 ms late on five cues. With 70 ms noise and autocorrelation 0.7, group F1 was 0.988. In the separate clock stress test, a false group interval appeared in all 120 programmes without correction. With 10 ms reference pulse noise this fell to 0 programmes and with 50 ms noise to 116.

### Data credits

- Liikelabra · src/prepare_data.py · tools/alternatives.py · CC0 1.0
- [Bååth & Madison · ICMPC 2012 · bayes_timing](https://github.com/rasmusab/bayes_timing) · MIT

For the tapping data see the [MIT License](../research/LICENSE-tapping.txt). Bååth, R. & Madison, G. (2012). The subjective difficulty of tapping to a slow beat. ICMPC, 82–85.

### Selected prior work

- [Measuring group synchrony: a cluster-phase method for analyzing multivariate movement time-series](https://pmc.ncbi.nlm.nih.gov/articles/PMC3475977/)
- [Competing together: Assessing the dynamics of team–team and player–team synchrony in professional association football](https://www.sciencedirect.com/science/article/pii/S0167945713000262)
- [Accuracy of Marker Actions for the Offline Synchronization of Wearable Devices](https://repositum.tuwien.at/bitstream/20.500.12708/226907/1/Kuegler%20Christoff%20-%202026%20-%20Accuracy%20of%20Marker%20Actions%20for%20the%20Offline...pdf)
- [Optimal detection of changepoints with a linear computational cost](https://arxiv.org/abs/1101.1438)
- [Bååth & Madison · The subjective difficulty of tapping to a slow beat](https://www.sumsar.net/papers/ICMPC_2012_rasmus_baath.pdf)
- [A linear time method for the detection of collective and point anomalies](https://onlinelibrary.wiley.com/doi/full/10.1002/sam.11586)
- [Epidemic changepoint detection in the presence of nuisance changes](https://link.springer.com/article/10.1007/s00362-022-01307-x)
- [Subset Multivariate Collective and Point Anomaly Detection](https://arxiv.org/abs/1909.01691)
