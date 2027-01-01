# Liikelabra

[Suomeksi](README.md) · Pilots 21–40 · Reserved DOI 10.5281/zenodo.25854249 · [Citation](CITATION.cff)

**Which sports facilities are within reach if two sites close? Can missing municipal data change the direction of a trend?** Explore these and 18 other questions in a local browser. The pilots combine data analysis, optimisation, simulation and machine learning. Switch between Finnish and English at any time.

[Browser app](jakelu/Liikelabra.html) · [Excel samples](jakelu/Liikelabra-esimerkit.xlsx) · [PDF guide](jakelu/Liikelabra-guide.pdf) · [Editable slides](jakelu/Liikelabra-guide.pptx) · [Research report in Finnish](jakelu/Liikelabra-tutkimus.pdf)

Right-click [Liikelabra.html](https://raw.githubusercontent.com/juhanimerilehto/liikelabra/main/jakelu/Liikelabra.html), choose **Save link as**, keep the `.html` extension and open the saved file in a browser. To get all materials, use [Download ZIP](https://github.com/juhanimerilehto/liikelabra/archive/refs/heads/main.zip).

## Try a first example

1. **Extract the ZIP file**, open `jakelu/Liikelabra.html` in a recent browser and select **EN**. The HTML file runs on its own offline. It needs no server or account.
2. **Try Roolivara.** Set absences to two. In this simulated event, 47 of 66 possible pairs of absentees leave a staffing gap. Training the suggested volunteer reduces that count to 16. Choose **Defaults** to reset the settings.
3. Choose **Open your file** on the home page or drop the file on the import button inside a tool. Select an Excel sheet and header row where needed. Check field names and units. You can paste a table as well. Suggestions use headers. Confirm that the data actually represent the intended concepts.
4. **Read the result.** Change one setting at a time. Open the method notes and additional tables. Switch between **Table** and **By row** to keep the same search and sort order. Export CSV, save a PNG or SVG chart or print to PDF.
5. Choose **Save work** before closing the page. The JSON file contains mapped data and settings. Open it again on the home page or in the same tool using the same release. The file is unencrypted. Remove direct identifiers and protect saved files as carefully as the original data.

Input size limits are 12 MB for tables and 32 MB for saved work. The browser reads cached XLSX values. Recalculate and save a formula-based workbook in the spreadsheet application first. Use UTF-8 CSV or TSV and YYYY-MM-DD dates. For units, optional columns and row limits see [individual tool profiles](docs/plans.md). External references open only when selected. Append `?lang=en#roolivara` to the local app address to open Roolivara in English.

## Pick a question

Each tool below is a self-contained HTML file. The Excel workbook contains the 20 main examples. The app includes 27 additional examples, including transport links, survey tables, an orienteering course with no timing shifts and a skating routine measured with an independent reference clock.

| ID | Tool | Question | Template |
|---|---|---|---|
| 21 | [Tukilovi](tyokalut/21-tukilovi.html) | How concentrated could a grant cut be? | [CSV](examples/21.csv) |
| 22 | [Hakukäänne](tyokalut/22-hakukaanne.html) | Could a change in the application mix reverse the result? | [CSV](examples/22.csv) |
| 23 | [Roolivara](tyokalut/23-roolivara.html) | Which role needs a trained backup? | [CSV](examples/23.csv) |
| 24 | [Vuorojousto](tyokalut/24-vuorojousto.html) | Can the weekly practice plan absorb a cancellation? | [CSV](examples/24.csv) |
| 25 | [Taukakaiku](tyokalut/25-taukakaiku.html) | Will the group return after a break? | [CSV](examples/25.csv) |
| 26 | [Kenttäkato](tyokalut/26-kenttakato.html) | What if two nearby pitches close together? | [CSV](examples/26.csv) |
| 27 | [Rajavuoro](tyokalut/27-rajavuoro.html) | Which towns benefit from sharing sports halls? | [CSV](examples/27.csv) |
| 28 | [Lajilenkki](tyokalut/28-lajilenkki.html) | Can one outing include a swim and an outdoor gym? | [CSV](examples/28.csv) |
| 29 | [Maksuaukko](tyokalut/29-maksuaukko.html) | Which pitch fee should be verified first? | [CSV](examples/29.csv) |
| 30 | [Tuntisiirto](tyokalut/30-tuntisiirto.html) | Can a change in timing explain the gap? | [CSV](examples/30.csv) |
| 31 | [Sohjojälki](tyokalut/31-sohjojalki.html) | Does past snow help explain today’s cycling volume? | [CSV](examples/31.csv) |
| 32 | [Paluukaiku](tyokalut/32-paluukaiku.html) | Do evening flows mirror that particular morning? | [CSV](examples/32.csv) |
| 33 | [Kiertovara](tyokalut/33-kiertovara.html) | How many bikes are needed at opening time? | [CSV](examples/33.csv) |
| 34 | [Ikäviive](tyokalut/34-ikaviive.html) | Does the grade 5 result help three years later? | [CSV](examples/34.csv) |
| 35 | [Peittoraja](tyokalut/35-peittoraja.html) | Is the direction robust to missing municipalities? | [CSV](examples/35.csv) |
| 36 | [Kyselykolmio](tyokalut/36-kyselykolmio.html) | Which pair of survey items is most useful to tabulate? | [CSV](examples/36.csv) |
| 37 | [Vastapari](tyokalut/37-vastapari.html) | How do two teams compare against shared opponents? | [CSV](examples/37.csv) |
| 38 | [Tasoitusikkuna](tyokalut/38-tasoitusikkuna.html) | How often does the team equalise soon after falling behind? | [CSV](examples/38.csv) |
| 39 | [Leimavarjo](tyokalut/39-leimavarjo.html) | A slow orienteering leg or a shifted timestamp? | [CSV](examples/39.csv) |
| 40 | [Tahtipoimu](tyokalut/40-tahtipoimu.html) | Where does the skating team lose synchrony? | [CSV](examples/40.csv) |

## Use from code

Node.js 20 or later must be on PATH for the CLI, JavaScript and Python adapter. From the extracted source directory use the examples below. For separate installations see [local packages](jakelu/kirjastot/README.md).

```text
node cli.cjs list --en
node cli.cjs describe 39 --en
node cli.cjs run 39 --case 1 --set review=8 --set reviewMin=30 --format report3 --en
node cli.cjs run 40 --case 2 --format json --en
```

The Leimavarjo command above returns six checks plus a header. Eight is the maximum. Omit `--set reviewMin=30` to see a list of eight.

```javascript
const lab = require('./index.js')
console.log(lab.runCase(36, 2, {}, 'en').audit.gapBest) // 9
const csv = lab.exampleCSV(23)
console.log(lab.suggest(csv, 'en')[0].name) // Roolivara
console.log(lab.run(23, csv, {absent: 2}, 'en').summary)
```

```python
from pathlib import Path
import liikelabra as lab

print(lab.run(36, Path("examples/36.csv"), lang="en", marginal=0.5)["summary"])
print(lab.run_case(39, 1, lang="en", review=8, reviewMin=30)["reports"][-1]["rows"])
Path("work.json").write_text(lab.save_work(40, case_number=2), encoding="utf-8")
```

Python accepts a path object, table text, dictionary records or a DataFrame with ordinary text and numeric columns. Use the canonical keys in code. The browser handles XLSX import and manual remapping. All interfaces share the same calculation engine.

## Scope of evidence

- The [English profiles](docs/plans.md) cover the calculations, established methods, proposed contributions, comparisons, data credits, uncertainty and limitations. The [experiment log in Finnish](docs/kokeet.md) includes missed targets.
- The [review](docs/uutuus.md) compares the 20 tools with earlier work. The [search log](research/searches.json) and [85 references](src/literature.json) document a targeted search.
- [Data provenance](docs/aineistot.md), [illustration](docs/kuvitus.md), [technical notes](docs/menetelmat.md), [derivations](docs/proofs.md) and [reproduction instructions](docs/toistaminen.md#reproduction-in-english) accompany the software. To build a single archive use `python tools/package.py`.

Browser checks covered Brave, Chrome, Edge and Firefox on Windows. Verify experimental flags against the original records. Consider uncertainty and context before relying on any result, particularly for decisions affecting people.

## About this collection

Juhani Merilehto maintains this collection. Development and documentation were AI-assisted. The software is available under the [MIT license](LICENSE). The illustration and external data have separate terms. The evaluation does not establish worldwide priority or independent field validation.

See also [Sports Data Pilots](https://github.com/juhanimerilehto/sports-data-pilots), the first 20 Python pilots.
