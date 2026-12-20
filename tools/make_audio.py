"""Synthesises every sound in the project from scratch (no samples).
Run:  blender -b --factory-startup --python tools/make_audio.py
Blender is used only for its bundled numpy and audio encoder."""
import os, sys, json
import numpy as np, aud

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets', 'audio')
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d*SR))/SR
hz = lambda midi: 440*2**((midi-69)/12)
silence = lambda d: np.zeros((int(d*SR), 2))

def place(buf, x, at, gain=1., pan=0.):
    """Mix mono or stereo x into buf at a time in seconds; pan -1..1, equal power."""
    if x.ndim == 1:
        a = (pan+1)*np.pi/4; x = np.stack([x*np.cos(a), x*np.sin(a)], 1)*1.414
    i = int(at*SR); n = min(len(x), len(buf)-i)
    if n > 0: buf[i:i+n] += x[:n]*gain

def env(d, a, r, curve=2.):
    t = T(d); e = np.minimum(t/max(a, 1e-4), 1)*np.clip((d-t)/max(r, 1e-4), 0, 1)
    return e**(1/curve) if curve < 1 else e**curve

def band(n, lo, hi):
    """Noise limited to a band with soft edges."""
    f = np.fft.rfftfreq(n, 1/SR)+1e-9
    m = 1/(1+(lo/f)**6)/(1+(f/hi)**6)
    x = np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*m, n)
    return x/(np.std(x)+1e-9)

def sweep_noise(d, path, width=1.6, bands=22):
    """Noise whose centre frequency follows path(u), u 0..1."""
    n = int(d*SR); u = np.linspace(0, 1, n); c = np.log2(path(u)); out = np.zeros(n)
    for b in np.linspace(np.log2(120), np.log2(11000), bands):
        out += band(n, 2**(b-.25), 2**(b+.25))*np.exp(-((c-b)/(width/2))**2)
    return out/np.max(np.abs(out))

def bell(f, d=2.2, bright=1.):
    t = T(d); x = np.zeros(len(t))
    for r, g, k in ((1, 1, 2.2), (2.0, .45, 3.4), (3.01, .28, 5), (4.2, .16*bright, 8), (5.43, .1*bright, 11)):
        x += g*np.sin(2*np.pi*f*r*t)*np.exp(-k*t)
    return x*np.minimum(t/.003, 1)/1.6

def pad(f, d, a, r, det=.0035):
    t = T(d); x = np.zeros((len(t), 2))
    for k in range(7):
        ch = k % 2; ph = rng.uniform(0, 6.28); ff = f*(1+det*(k-3)/3)
        for h in range(1, 6): x[:, ch] += np.sin(2*np.pi*ff*h*t+ph*h)/h**2.1
    return x/4*env(d, a, r, 1.5)[:, None]

def boom(d=3., f0=95, f1=34):
    t = T(d); f = f1+(f0-f1)*np.exp(-t*9)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.9)*np.minimum(t/.004, 1)

def ir(d, decay):
    n = int(d*SR); e = np.exp(-np.arange(n)/SR*decay)
    h = np.stack([band(n, 180, 5200), band(n, 180, 5200)], 1)*e[:, None]
    return h/np.sqrt((h**2).sum(0))

def reverb(x, d=2.6, decay=2.6, wet=.35, circular=False):
    h = ir(d, decay); n = len(x) if circular else len(x)+len(h)
    y = np.stack([np.fft.irfft(np.fft.rfft(x[:, c], n)*np.fft.rfft(h[:, c], n), n) for c in (0, 1)], 1)
    return x*(1-wet*.4)+y[:len(x)]*wet

manifest = {}
def save(name, x, peak_db, rate=128, **meta):
    if x.ndim == 1: x = np.stack([x, x], 1)
    if not meta.get('loop'):
        k = int(.012*SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    x = x-x.mean(0); x = x/np.max(np.abs(x))*10**(peak_db/20)
    p = os.path.normpath(os.path.join(OUT, name+'.mp3'))
    aud.Sound.buffer(x.astype(np.float32).copy(order='C'), SR).write(p, SR, 2, aud.FORMAT_S16, aud.CONTAINER_MP3, aud.CODEC_MP3, rate*1000)
    rms = 20*np.log10(np.sqrt((x**2).mean())+1e-9)
    manifest[name] = dict(seconds=round(len(x)/SR, 3), peak_db=peak_db, rms_db=round(float(rms), 1), bytes=os.path.getsize(p), **meta)

# ---------- ambience: exactly periodic, so it loops with no seam ----------
L = 32.; n = int(L*SR); t = np.arange(n)/SR; amb = np.zeros((n, 2)); per = lambda f: round(f*L)/L
for m, g, cyc in ((26, .5, 1), (38, .6, 2), (45, .42, 3), (50, .34, 2), (52, .2, 5), (57, .18, 3), (66, .07, 4)):
    for ch in (0, 1):
        for k, dt in enumerate((-.12, .1)):
            am = .62+.38*np.sin(2*np.pi*cyc*t/L+ch*1.3+m)
            for h in (1, 2, 3): amb[:, ch] += g*am*np.sin(2*np.pi*per(hz(m)*h+dt*h*(1 if ch else -1))*t+m*h+k)/h**2.4
air = np.stack([band(n, 300, 1900), band(n, 300, 1900)], 1)
amb += air*.05*(.6+.4*np.sin(2*np.pi*2*t/L))[:, None]
wrap = np.zeros((2*n, 2))
for at, m, p in ((3, 78, -.5), (9.5, 81, .6), (14, 76, .1), (19.2, 85, -.3), (25, 81, .4), (29, 73, -.6)): place(wrap, bell(hz(m), 4, .3), at, .1, p)
amb = reverb(amb+wrap[:n]+wrap[n:], 4, 1.2, .5, circular=True)
amb = np.concatenate([amb[-SR//2:], amb, amb[:SR//2]])              # half a second of itself on both sides hides encoder padding
save('ambience', amb, -9, 112, loop=True, loopStart=.25, loopEnd=.25+L)

# ---------- score for the intro; cue times match storyboard() in app.js ----------
CUTS = [0, 3.2, 7.4, 11.2, 15.0, 17.6]; f = silence(22)
for (a, b), notes in zip(zip(CUTS, CUTS[1:]+[0]), ((38, 45, 53, 64), (34, 46, 53, 62, 69), (31, 43, 50, 58, 65), (36, 48, 55, 64, 71), (33, 45, 52, 61, 68))):
    d = b-a+1.6
    for i, m in enumerate(notes): place(f, pad(hz(m), d, 1.1, 1.7), max(a-.25, 0), .34 if i < 2 else .2)
place(f, boom(3.5), 0, .75)
for a, b, up in ((3.2, 7.4, True), (7.4, 11.2, False)):             # the scan curtain crossing the body
    d = b-a; s = sweep_noise(d, (lambda u: 350*2**(3.6*u)) if up else (lambda u: 4200*2**(-3.4*u)))
    p = np.linspace(-.8, .8, len(s))*(1 if up else -1); e = env(d, .5, .6, 1)
    place(f, np.stack([s*(1-p)/2, s*(1+p)/2], 1)*e[:, None], a, .42)
    u = T(d)/d; hum = np.sin(2*np.pi*np.cumsum(110*(1+(.5 if up else -.35)*u))/SR)*(.6+.4*np.sin(2*np.pi*17*T(d)))
    place(f, hum*e, a, .16)
    for k in range(18): place(f, bell(hz(rng.choice([74, 77, 81, 84, 86, 89])), .9), a+.3+k*(d-.6)/18, .07, p[int(k/18*len(p))])
place(f, boom(2.5, 80, 38), 3.2, .5); place(f, boom(2.5, 80, 38), 7.4, .5)
w = sweep_noise(1.5, lambda u: 300*2**(3.8*np.sin(np.pi*u))); place(f, w*env(1.5, .5, .9, 1), 10.9, .5); place(f, boom(3), 11.2, .7)
for k in range(14): place(f, bell(hz([62, 64, 67, 71, 74, 76, 79, 83, 86, 88][k % 10]+(12 if k > 9 else 0)), 1.6), 11.35+k*.16, .13, np.sin(k*1.9)*.8)
r = sweep_noise(2.5, lambda u: 260*2**(4.6*u**1.6)); place(f, r*(T(2.5)/2.5)**2.4, 15.05, .55)      # riser into the reassembly
place(f, boom(4, 120, 32), 17.55, 1.)
for i, m in enumerate((38, 45, 50, 57, 62, 66, 69, 76)): place(f, pad(hz(m), 4.2, .02, 4, .003), 17.55, .26); place(f, bell(hz(m+24), 3.4), 17.55+i*.045, .12, (i % 3-1)*.6)
save('intro', reverb(f, 3.2, 1.7, .42), -1.5, 160, cues=CUTS)

# ---------- interface ----------
def fx(name, d, parts, peak, wet=.18):
    b = silence(d)
    for x, at, g, p in parts: place(b, x, at, g, p)
    save(name, reverb(b, 1.2, 6, wet), peak, 96)
blip = lambda fr, d=.09, to=None: np.sin(2*np.pi*np.cumsum(np.linspace(fr, to or fr, int(d*SR)))/SR)*env(d, .004, d*.95, 2)
click = lambda lo=2500, hi=7000, d=.02: band(int(d*SR), lo, hi)*np.exp(-T(d)*260)*.3
fx('hover', .16, [(blip(1900, .05), 0, .5, 0), (click(), 0, .3, 0)], -20, .1)
fx('select', .9, [(click(), 0, .8, 0), (bell(hz(74), .8), .0, .5, -.2), (bell(hz(81), .8), .07, .6, .25)], -9)
fx('close', .45, [(blip(900, .14, 420), 0, .6, 0), (click(1200, 4000), 0, .4, 0)], -14)
fx('on', .4, [(blip(520, .08, 780), 0, .6, 0), (blip(1040, .1), .06, .5, 0)], -13)
fx('off', .4, [(blip(780, .08, 520), 0, .6, 0), (blip(390, .1), .06, .5, 0)], -13)
s = sweep_noise(.7, lambda u: 500*2**(2.8*u)); fx('stage', 1.2, [(s*env(.7, .12, .55, 1), 0, .5, 0), (bell(hz(69), 1), .12, .5, 0), (boom(.6, 130, 60), 0, .4, 0)], -9, .3)
s = sweep_noise(.65, lambda u: 350*2**(2.2*np.sin(np.pi*u))); fx('whoosh', .9, [(s*env(.65, .22, .4, 1), 0, .7, 0)], -13, .2)
fx('correct', 1.5, [(bell(hz(m), 1.2), i*.085, .5, (i-1)*.3) for i, m in enumerate((74, 78, 81, 86))], -8, .3)
fx('wrong', .8, [(blip(233, .22, 208), 0, .6, 0), (blip(196, .34, 165), .17, .6, 0)], -11, .15)
fx('complete', 4, [(pad(hz(m), 3.4, .03, 3.1, .003), 0, .25, 0) for m in (50, 57, 62, 66, 69)]+[(bell(hz(m), 2.4), i*.11, .34, (i % 3-1)*.5) for i, m in enumerate((74, 78, 81, 86, 90, 93))]+[(boom(1.8), 0, .5, 0)], -5, .4)
save('boot', reverb(np.concatenate([silence(0), np.stack([sweep_noise(2.2, lambda u: 240*2**(3.8*u))*env(2.2, 1.2, .7, 1)]*2, 1)*.4+np.stack([np.sin(2*np.pi*np.cumsum(60+160*T(2.2)/2.2)/SR)*env(2.2, .8, .8, 1)]*2, 1)*.3]), 1.4, 4, .3), -14, 96)

# One frog heartbeat: atria, then the ventricle, then rest. Sonified for teaching; not a recording.
t = T(1.2); thud = lambda fr, at, g, k: np.where(t >= at, np.sin(2*np.pi*(fr*(t-at)+10*np.exp(-(t-at)*28)/28))*np.exp(-np.maximum(t-at, 0)*k)*np.minimum(np.maximum(t-at, 0)/.012, 1), 0)*g
save('heart', thud(62, .05, .55, 22)+thud(48, .30, 1., 15), -6, 96, period=1.2)

json.dump(manifest, open(os.path.join(OUT, 'audio-manifest.json'), 'w'), indent=1)
bad = [k for k, v in manifest.items() if not v['bytes'] or v['peak_db'] > -1]
print('AUDIO', len(manifest), 'files', sum(v['bytes'] for v in manifest.values())//1024, 'KB', 'problems:', bad)
for k, v in manifest.items(): print('AUDIO', k, v)
