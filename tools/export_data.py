"""Writes data/anatomy.json and data/anatomy.csv (opens in Excel) from src/js/data.js, using headless Chrome or Edge to read the script."""
import csv, html, json, os, re, subprocess, tempfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
browser = next(b for b in (r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if os.path.exists(b))
tmp = tempfile.mkdtemp(); page = os.path.join(tmp, 'd.html')
open(page, 'w', encoding='utf8').write('<meta charset=utf-8><pre></pre><script>' + open(os.path.join(ROOT, 'src', 'js', 'data.js'), encoding='utf8').read() + '\ndocument.querySelector("pre").textContent=JSON.stringify(ANATOMY)</script>')
out = subprocess.run([browser, '--headless=new', '--user-data-dir=' + os.path.join(tmp, 'p'), '--no-first-run', '--dump-dom', 'file:///' + page.replace('\\', '/')], capture_output=True, timeout=90).stdout.decode('utf8')
data = json.loads(html.unescape(re.search(r'<pre>(.*?)</pre>', out, re.S)[1]))
K = {'n': 'name', 'w': 'position', 'f': 'function', 'o': 'origin', 'i': 'insertion', 'a': 'action', 'k': 'note'}; rows = []
for mesh, d in data.items():
    r = {'mesh': mesh, 'scientific_term': d.get('s', '')}
    for k, n in K.items(): r[n + '_ar'], r[n + '_en'] = d.get(k, ['', ''])
    rows.append(r)
os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
json.dump(rows, open(os.path.join(ROOT, 'data', 'anatomy.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
with open(os.path.join(ROOT, 'data', 'anatomy.csv'), 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, rows[0]); w.writeheader(); w.writerows(rows)
print(len(rows), 'entries')
