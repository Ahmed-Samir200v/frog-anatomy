"""Renders the app icon and key art from the live 3D scene with headless Chrome or Edge, then packs the .ico.
Run with any Python 3:  python tools/make_art.py      (needs Chrome or Edge, and ImageMagick's `magick`)"""
import functools, http.server, os, shutil, subprocess, sys, tempfile, threading, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); SRC = os.path.join(ROOT, 'src'); IMG = os.path.join(SRC, 'assets', 'img')
BROWSERS = [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe']
browser = next(b for b in BROWSERS if os.path.exists(b))
PAGE = open(os.path.join(SRC, 'index.html'), encoding='utf8').read()
SHOT = """<style>.sheet,#title,#film,#lead,#tip{display:none!important}</style><script type="module">
const w=(n=50)=>new Promise(r=>setTimeout(r,n)); while(!document.body.classList.contains('ready')) await w();
await w(1500); FX.endBoot(); engine.stopRenderLoop(); lamp=lampT=1; sel=null; mode='film'; film=null; cam.targetScreenOffset.set(0,0);
const EYE=parts.find(p=>p.id==='eye'&&p.c0.x>0).c0; filmStep=()=>{}; %s
for(let i=0;i<30;i++){ pulse=.35; scene.render(); await w(30); }
pulse=.35; scene.render(); const o=document.createElement('canvas'); o.width=canvas.width; o.height=canvas.height; const g=o.getContext('2d'); g.drawImage(canvas,0,0); await document.fonts.load('200 100px "Readex Pro"','ضF'); %s
await fetch('/save-%s',{method:'POST',body:await new Promise(r=>o.toBlob(r))});
</script></body>"""
SHOTS = {
 'icon':   (1024, 1024, "cam.target=new V3(EYE.x*.3,EYE.y-S*.035,EYE.z+S*.03);cam.alpha=-.85;cam.beta=1.3;cam.radius=S*.5;", ""),
 'keyart': (1920, 1080, "cam.target=C.add(new V3(0,-S*.1,0));cam.alpha=-.45;cam.beta=1.2;cam.radius=S*1.12;const z=C.z-S*.06;setClip('skin',-1,z);curtain(z,.5);",
   "const q=g.createLinearGradient(0,620,0,1080);q.addColorStop(0,'rgba(4,16,31,0)');q.addColorStop(1,'rgba(4,16,31,.95)');g.fillStyle=q;g.fillRect(0,0,1920,1080);g.textAlign='center';g.fillStyle='#fff';g.shadowColor='#1fa8ff';g.shadowBlur=40;g.direction='rtl';g.font='200 120px \"Readex Pro\"';g.fillText('تشريح الضفدع',960,920);g.direction='ltr';g.font='300 40px \"Readex Pro\"';g.fillText('Frog Anatomy',960,1020);"),
}
done = {}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        n = self.path.strip('/').split('?')[0]
        if n.startswith('shot-'):
            _, _, setup, paint = SHOTS[n[5:]]; b = PAGE.replace('</body>', SHOT % (setup, paint, n[5:])).encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
    def do_POST(self):
        done[self.path.split('-')[1]] = self.rfile.read(int(self.headers['Content-Length'])); self.send_response(204); self.end_headers()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=SRC)); threading.Thread(target=srv.serve_forever, daemon=True).start()
tmp = tempfile.mkdtemp(); out = {}
for name, (w, h, _, _) in SHOTS.items():
    b = subprocess.Popen([browser, '--headless=new', f'--user-data-dir={tmp}\\p-{name}', '--no-first-run', '--use-angle=d3d11', '--hide-scrollbars', '--force-device-scale-factor=1', f'--window-size={w},{h}',
                          '--remote-debugging-port=0', f'http://127.0.0.1:{srv.server_port}/shot-{name}'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    t = time.time()
    while name not in done and time.time()-t < 90: time.sleep(.2)
    b.terminate(); b.wait()
    if name not in done: sys.exit(f'{name}: the page never sent its frame')
    out[name] = os.path.join(tmp, name+'.png'); open(out[name], 'wb').write(done[name]); print(name, len(done[name]))
m = shutil.which('magick'); run = lambda *a: subprocess.run([m, *a], check=True)
round_ = ['(', '+clone', '-alpha', 'transparent', '-fill', 'white', '-draw', 'roundrectangle 0,0 1023,1023 220,220', ')', '-compose', 'DstIn', '-composite']
run(out['icon'], '-resize', '1024x1024^', '-gravity', 'center', '-extent', '1024x1024', '-gravity', 'NorthWest', '-alpha', 'set', *round_, os.path.join(tmp, 'i.png'))
for s in (192, 512): run(os.path.join(tmp, 'i.png'), '-resize', f'{s}x{s}', os.path.join(IMG, f'icon-{s}.png'))
run(os.path.join(tmp, 'i.png'), '-define', 'icon:auto-resize=256,64,48,32,16', os.path.join(ROOT, 'windows', 'app.ico'))
run(out['keyart'], '-resize', '1920x', '-quality', '88', os.path.join(IMG, 'keyart.jpg'))
shutil.rmtree(tmp, ignore_errors=True)
