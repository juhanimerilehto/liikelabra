# Liikelabra 1.0.0

Twenty local sports, community, wellbeing and active travel tools. English and Finnish.
Maintained by Juhani Merilehto. All calculation runs locally. Node.js 20+
on PATH is required for JavaScript, the CLI and the Python adapter. The browser
application is a separate, standalone file. No uploads or analytics.

## Asennus / Local installation

Kopioi haluamasi paketti oman projektisi kansioon. Käytä Pythonille omaa
virtuaaliympäristöä. Node.js 20+ vaaditaan myös Python-sovittimeen.
Varmista komennolla `node --version`, että Node löytyy hakupolusta.

Copy the selected package to your project directory. For Python, activate a
virtual environment with Python 3.9 or newer. Run the matching command below
from the directory containing the copied file. Both packages run offline.

```text
python -m pip install --no-index --no-deps ./liikelabra-1.0.0-py3-none-any.whl
npm install --offline --ignore-scripts --no-audit --no-fund ./liikelabra-1.0.0.tgz
```

Run the examples in a separate project, outside the unpacked source tree.
The Python module name and the npm package name are both `liikelabra`.
The Python example saves the mapped input to a new unencrypted file.
Choose a fresh filename before running it.

## Python
```python
import liikelabra as lab
print(lab.tools()[0]["question"])
print(lab.cases(39))
print(lab.run(36, lang="en", marginal=0.5)["summary"])
print(lab.run_case(40, 1, lang="en")["reports"][-2]["rows"])
from pathlib import Path
Path("timing.json").write_text(lab.save_work(40, case_number=1), encoding="utf-8")
```

## Node.js
```js
const lab = require('liikelabra')
console.log(lab.cases(39))
const report = lab.run(36, lab.exampleCSV(36), {marginal: 0.5}, 'en')
console.log(report.summary)
const demo = lab.runCase(39, 1, {review: 8}, 'en')
console.log(demo.reports.at(-1).rows)
```

## Using your data

Python accepts a pathlib.Path, UTF-8 CSV/TSV text, records (one dict per row) or a
DataFrame with plain text and numeric columns. Node accepts a UTF-8 string or an array
of records. See src/specs.json for fields and valid parameter ranges. Pass lang="fi"
or lang="en" in Python. Use the same version and tool to open saved work. Work files
contain the mapped input and options in plain text. Use non-identifying codes.

Case numbers start at 1 for the alternative datasets. The main example has no number.
The command-line equivalents are 'liikelabra list', 'liikelabra describe 39',
'liikelabra run 39 --case 1 --en --format report3' for npm users. For scripting,
use the numeric results in report.metrics, table, reports and audit. For interpretation,
read the method-specific notes, uncertainty and comparison results in src/notes.json.
Scores for 39 and 40 depend on simulated errors. Verify the source records manually.

## Credits and terms

MIT covers software code. Data producers, terms and selections are listed in
DATA.md and src/notes.json. Retain the original attribution when distributing
outputs. No claim of independent field validation or worldwide priority.

Liikelabra · https://github.com/juhanimerilehto/liikelabra
