/* Functional check of the running app. After the title screen appears, in the browser console:
     await import('./selftest.js'); await selfTest()      ->  {pass, fail, failed:[...]}
   It drives the real buttons and reads the real state. Not loaded by the app and left out of the exports. */
window.selfTest = async () => {
  const R = [], ok = (n, c, x) => R.push([n, !!c, x]), w = n => new Promise(r => setTimeout(r, n)), err = [];
  addEventListener('error', e => err.push(e.message));
  const settle = () => { const o = engine.getDeltaTime; engine.getDeltaTime = () => 100; for (let i = 0; i < 50; i++) scene.render(); engine.getDeltaTime = o; };
  const box = e => e.getBoundingClientRect();
  const inside = e => { if (!e) return false; const r = box(e); return r.width > 0 && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; };
  const clash = (a, b) => { a = box(a); b = box(b); return a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; };
  const fire = (id, v) => { const e = $('#' + id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  const hiddenEl = e => { const c = getComputedStyle(e); return c.display === 'none' || c.visibility === 'hidden' || c.opacity === '0'; };
  const find = id => parts.find(p => p.id === id);

  if (mode !== 'lab') $(mode === 'film' ? '#skip' : '#straight').click();
  settle(); await w(500);
  ok('146 parts loaded', parts.length === 146, parts.length);
  const bare = parts.filter(p => !(p.info.n[0] && p.info.n[1] && (p.info.f || p.info.a) && (p.info.w || p.info.o))).map(p => p.id);
  ok('every part has a name, a place and a function in both languages', !bare.length, bare);
  ok('toolbar on screen', inside($('#bar')));
  ok('toolbar clears side panel', phone() || !clash($('#bar'), $('#rail')));
  ok('toolbar clears dock', !clash($('#bar'), $('#dock')));

  // Guided dissection
  $('[data-m=guide]').click();
  let good = 0;
  for (let k = 0; k < STEPS.length; k++) {
    settle();
    if (sel && sel.id === STEPS[k][0] && inside($('#guide')) && inside($('#gF'))) good++;
    if (k === 3) { ok('guide: room to read', $('#guide .bd').clientHeight > 40, $('#guide .bd').clientHeight); ok('guide clears toolbar', !clash($('#guide'), $('#bar'))); }
    $('#gF').click();
  }
  ok('guide: all 11 steps select their organ with buttons on screen', good === 11, good);
  ok('guide: finish returns to the lab', !Learn.task && $('#guide').hidden && !document.body.classList.contains('task'));

  // Quiz: first answer wrong on purpose, the rest right
  $('[data-m=quiz]').click();
  for (let n = 1; n <= 10; n++) {
    settle();
    const q = Learn._q;
    if (n === 1) ok('quiz: parts list is hidden', hiddenEl($('#rail')));
    if (q.kind === 'find') Learn.tapped(n === 1 ? parts.find(p => p.info !== find(q.id).info) : find(q.id));
    else {
      const a = [...$$('#guide [data-a]')];
      if (n === 2) ok('quiz: four different choices', a.length === 4 && new Set(a.map(x => x.textContent)).size === 4);
      a.find(x => x.dataset.a === q.id).click();
    }
    if (!inside($('#gF'))) ok('quiz: next button on screen', false, n);
    $('#gF').click();
  }
  ok('quiz: scores 9 of 10', Learn._s.score === 9 && Learn._s.missed.length === 1 && Learn._s.state === 'end', Learn._s);
  $('#guide [data-r]').click(); settle();
  ok('quiz: review opens the missed part', sel && !Learn.task && !$('#card').hidden);

  // Free exploration
  const p = sel;
  isolate(); ok('isolate', isolated === p); isolate(); ok('isolate off', !isolated);
  hide(); ok('hide', hidden.has(p) && !$('#showAll').hidden); $('#showAll').click(); ok('show all', !hidden.size);
  ok('search drawer starts closed', hiddenEl($('#rail')));
  $('#fab').click();
  fire('search', 'heart'); await w(60); ok('search in English', /قلب|Heart/.test($('#layers').innerText));
  fire('search', 'القلب'); await w(60); ok('search in Arabic', /قلب|Heart/.test($('#layers').innerText));
  fire('search', '');
  $('#rail-close').click();
  ok('advanced tools start collapsed', hiddenEl($('#advanced')));
  $('#more').click();
  fire('peel', 4); fire('sep', 1); fire('rad', 1); settle(); ok('sliders', peelT === 4 && sepT === 1 && radT === 1);
  $('#reset').click(); settle(); ok('reset', peelT === 0 && sepT === 0 && radT === 0);
  $('#more').click();
  const l0 = lang; $('#lang').click();
  ok('language switch', lang !== l0 && document.documentElement.dir === (lang === 'ar' ? 'rtl' : 'ltr') && !/undefined/.test(document.body.innerText));
  ok('toolbar on screen in the other language', inside($('#bar')) && (phone() || !clash($('#bar'), $('#rail'))));
  $('#lang').click();
  const m = Sound.muted; $('#snd').click(); ok('sound button', Sound.muted === !m); $('#snd').click();
  const labScale=engine.getHardwareScalingLevel(), labShadows=scene.shadowsEnabled;
  $('[data-m=guide]').click(); $('#replay').click();
  ok('replay leaves the task and starts the film', mode === 'film' && !Learn.task && $('#guide').hidden, [mode, Learn.task]);
  ok('intro uses its own render budget', engine.getHardwareScalingLevel() >= labScale && !scene.shadowsEnabled);
  scene.render();
  ok('intro renders a caption in either motion mode', $('#cap').textContent === t('film')(parts.length)[0] && (!calm || $('#cut').style.opacity === '0'));
  $('#skip').click(); settle(); ok('skip returns to the lab', mode === 'lab');
  ok('skip restores lab graphics settings', engine.getHardwareScalingLevel() === labScale && scene.shadowsEnabled === labShadows);
  pick(find('Heart')); settle();
  ok('info card on screen', inside($('#card'))); ok('card clears toolbar', !clash($('#card'), $('#bar')));
  ok('no sideways scroll', document.documentElement.scrollWidth <= innerWidth);
  const small = [...$$('#bar button,#dock button')].filter(x => x.offsetWidth && (x.offsetHeight < 28 || x.offsetWidth < 28)).map(x => x.id || x.textContent);
  ok('buttons large enough to press', !small.length, small);
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); ok('Escape closes the card', !sel);
  ok('no script errors', !err.length, err);
  const f = R.filter(r => !r[1]);
  return { size: innerWidth + 'x' + innerHeight, pass: R.length - f.length, fail: f.length, failed: f };
};
