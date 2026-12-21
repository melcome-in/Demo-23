/* Mother of Pearl · Ayesha & Zayan — interactions */
{
const $ = id => document.getElementById(id);
const EVENT = new Date('2027-02-20T11:30:00+05:30');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- content ---------------- */
const SCHEDULE = [
  ['11:30', 'am', 'Welcome', 'Guests arrive; refreshments in the courtyard.'],
  ['12:00', 'pm', 'Grand Entrance', 'Ayesha & Zayan join their guests.'],
  ['12:30', 'pm', 'Blessings', 'Duas and warm wishes from family.'],
  ['1:00', 'pm', 'Wedding Lunch', 'A traditional Malabar feast.'],
  ['3:00', 'pm', 'Farewell', 'Photographs, sweets and goodbyes.']
];
const HOTELS = [
  { name: 'The Pearl Residency', stay: '19 – 21 February 2027', code: 'AYESHA & ZAYAN', parking: 'Parking available on site',
    text: 'Just minutes from the venue, offering an elegant and convenient stay with sea breezes and quiet gardens.', phone: '+91 00000 00001' },
  { name: 'Malabar Heritage Inn', stay: '19 – 21 February 2027', code: 'AYESHA & ZAYAN', parking: 'Parking available on site',
    text: 'A charming heritage house near the beach, combining old Calicut character with a peaceful, refined atmosphere.', phone: '+91 00000 00002' }
];

$('timeline').innerHTML = SCHEDULE.map(([t, ap, what, desc]) =>
  `<li data-reveal><div class="tl-time">${t}<small>${ap}</small></div><p class="tl-what">${what}</p><p class="tl-desc">${desc}</p></li>`).join('');

$('hotels').innerHTML = HOTELS.map((h, i) => `
  <article class="hotel" data-reveal>
    <img class="fr" src="assets/gframe.webp" alt="" loading="lazy">
    <div class="hotel-in">
      <h3>${h.name}</h3>
      <dl><dt>Recommended stay</dt><dd>${h.stay}</dd>
      <dt>Wedding guest rate</dt><dd>Code “${h.code}”</dd>
      <dt>Parking</dt><dd>${h.parking}</dd></dl>
      <p class="body small">${h.text}</p>
      <button class="btn" type="button" data-hotel="${i}">Book</button>
    </div>
  </article>`).join('');

/* ---------------- scroll reveal ---------------- */
const revealObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
}), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('[data-reveal]').forEach(el => revealObs.observe(el));

/* ---------------- music (synthesised music box, no external audio) ---------------- */
const music = (() => {
  let ctx, master, timer, on = false, step = 0, next = 0;
  const N = n => 440 * 2 ** ((n - 69) / 12);
  // D major: I – vi – IV – V, gentle arpeggios
  const chords = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]];
  const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
  const melody = [78, 0, 76, 0, 74, 0, 76, 78, 0, 0, 71, 0, 74, 0, 73, 0, 74, 0, 79, 0, 78, 76, 74, 0, 76, 0, 0, 73, 0, 76, 0, 0];
  const beat = 60 / 74 / 2;
  function reverb() {
    const len = ctx.sampleRate * 2.6, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.4; }
    const cv = ctx.createConvolver(); cv.buffer = b; return cv;
  }
  function note(n, t, vol, dur) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = N(n); o2.frequency.value = N(n) * 2.01;
    const g2 = ctx.createGain(); g2.gain.value = .12;
    o.connect(g); o2.connect(g2).connect(g); g.connect(master);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
  }
  function tick() {
    while (next < ctx.currentTime + .25) {
      const bar = Math.floor(step / 8) % 4, ch = chords[bar];
      note(ch[pattern[step % 8]] - 12, next, .07, 1.8);
      if (step % 8 === 0) note(ch[0] - 24, next, .06, 3.2);
      const m = melody[step % 32]; if (m) note(m, next, .09, 2.2);
      next += beat; step++;
    }
  }
  return {
    get on() { return on; },
    start() {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (!master) {
          master = ctx.createGain(); master.gain.value = .55;
          const rv = reverb(), wet = ctx.createGain(); wet.gain.value = .45;
          master.connect(ctx.destination); master.connect(rv).connect(wet).connect(ctx.destination);
        }
        ctx.resume(); next = ctx.currentTime + .1; clearInterval(timer); timer = setInterval(tick, 80); on = true;
      } catch (e) { on = false; }
      return on;
    },
    stop() { clearInterval(timer); on = false; if (ctx) ctx.suspend(); }
  };
})();
const musicBtn = $('music');
function setMusic(play) {
  const ok = play ? music.start() : (music.stop(), false);
  musicBtn.setAttribute('aria-pressed', ok ? 'true' : 'false');
  musicBtn.setAttribute('aria-label', ok ? 'Pause music' : 'Play music');
}
musicBtn.addEventListener('click', () => setMusic(!music.on));

/* ---------------- opening sequence ---------------- */
const opening = $('opening'), hero = $('hero');
let opened = false;
function openInvite() {
  if (opened) return; opened = true;
  setMusic(true);
  const steps = reduce
    ? [['s1 s2 s3 s4', 0], ['s5', 200], ['gone', 600]]
    : [['s1', 0], ['s2', 650], ['s3', 1900], ['s4', 3500], ['s5', 4800], ['gone', 6100]];
  steps.forEach(([cls, t]) => setTimeout(() => {
    opening.classList.add(...cls.split(' '));
    if (cls === 's5') { hero.classList.add('show'); document.body.classList.remove('locked'); musicBtn.classList.add('show'); }
  }, t));
}
$('sealBtn').addEventListener('click', openInvite);

/* ---------------- countdown ---------------- */
const pad = n => String(n).padStart(2, '0');
function tickCountdown() {
  let s = Math.max(0, Math.floor((EVENT - Date.now()) / 1000));
  if (s === 0) { $('soon').textContent = 'Today is the day!'; }
  $('cdD').textContent = Math.floor(s / 86400); s %= 86400;
  $('cdH').textContent = pad(Math.floor(s / 3600)); s %= 3600;
  $('cdM').textContent = pad(Math.floor(s / 60));
  $('cdS').textContent = pad(s % 60);
}
tickCountdown(); setInterval(tickCountdown, 1000);

$('calLink').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
  + '&text=' + encodeURIComponent('Ayesha & Zayan · Wedding Reception')
  + '&dates=20270220T060000Z/20270220T110000Z'
  + '&details=' + encodeURIComponent('Wedding Reception of Ayesha & Zayan. 11:30 AM onwards. #AyeshaAndZayan')
  + '&location=' + encodeURIComponent('Grand Palace Auditorium, Calicut, Kerala, India');

/* ---------------- scratch to reveal ---------------- */
{
  const cv = $('scratchCanvas'), ctx = cv.getContext('2d');
  let w, h, dpr, drawing = false, last = null, strokes = 0, done = false;
  function paint() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createRadialGradient(w * .4, h * .35, 10, w / 2, h / 2, h * .7);
    g.addColorStop(0, '#fbf8f2'); g.addColorStop(1, '#ece4d6');
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = `rgba(150,130,100,${Math.random() * .06})`; ctx.fillRect(Math.random() * w, Math.random() * h, 1, Math.random() * 3); }
    ctx.fillStyle = '#6f7a88'; ctx.textAlign = 'center';
    ctx.font = `${Math.round(w * .16)}px "Pinyon Script", cursive`;
    ctx.fillText('Scratch', w / 2, h * .48); ctx.fillText('to reveal', w / 2, h * .48 + w * .17);
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function scratch(p) {
    ctx.globalCompositeOperation = 'destination-out'; ctx.lineCap = 'round'; ctx.lineWidth = w * .18;
    ctx.beginPath(); ctx.moveTo(...(last || p)); ctx.lineTo(...p); ctx.stroke(); last = p;
    if (++strokes % 12 === 0) check();
  }
  function check() {
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, n = 0;
    for (let i = 3; i < d.length; i += 4 * 40) { n++; if (d[i] < 40) clear++; }
    if (clear / n > .42) finish();
  }
  function finish() { if (done) return; done = true; cv.classList.add('done'); $('revealCaption').classList.add('show'); }
  cv.addEventListener('pointerdown', e => { if (done) return; drawing = true; last = null; cv.setPointerCapture(e.pointerId); scratch(pos(e)); });
  cv.addEventListener('pointermove', e => { if (drawing) scratch(pos(e)); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drawing = false; last = null; if (!done) check(); }));
  cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } });
  cv.tabIndex = 0;
  document.fonts.ready.then(paint);
  const ro = new ResizeObserver(() => { if (!done) paint(); }); ro.observe(cv);
}

/* ---------------- modal (registry / booking) ---------------- */
const modal = $('modal');
let lastFocus = null;
function openModal(title, html) {
  lastFocus = document.activeElement;
  $('modalTitle').textContent = title; $('modalBody').innerHTML = html;
  modal.hidden = false; $('modalX').focus();
  modal.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const msg = modal.querySelector('.copied');
    navigator.clipboard.writeText(b.dataset.copy).then(() => msg.textContent = 'Copied to clipboard', () => msg.textContent = 'Select the text above to copy it');
  }));
}
function closeModal() { modal.hidden = true; if (lastFocus) lastFocus.focus(); }
$('modalX').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

$('registryBtn').addEventListener('click', () => openModal('Wedding Gift', `
  <p class="body small">Your presence is truly the greatest gift. For those who wish to send a blessing, our details are below.</p>
  <dl><dt>Account name</dt><dd>Ayesha &amp; Zayan</dd>
  <dt>Account number</dt><dd>0000 1234 5678</dd>
  <dt>IFSC</dt><dd>DEMO0001234</dd>
  <dt>UPI</dt><dd>ayeshazayan@demo</dd></dl>
  <button class="btn" type="button" data-copy="Ayesha & Zayan · A/C 0000 1234 5678 · IFSC DEMO0001234 · UPI ayeshazayan@demo">Copy details</button>
  <p class="copied" aria-live="polite"></p>
  <p class="body small" style="margin-top:14px">Demo details for illustration only.</p>`));

$('hotels').addEventListener('click', e => {
  const b = e.target.closest('[data-hotel]'); if (!b) return;
  const h = HOTELS[b.dataset.hotel];
  openModal(h.name, `
    <p class="body small">Mention our wedding code when you call or write to reserve the guest rate.</p>
    <dl><dt>Dates</dt><dd>${h.stay}</dd><dt>Guest code</dt><dd>${h.code}</dd><dt>Reservations</dt><dd>${h.phone}</dd></dl>
    <button class="btn" type="button" data-copy="${h.code}">Copy code</button>
    <p class="copied" aria-live="polite"></p>
    <p class="body small" style="margin-top:14px">Demo hotel for illustration only.</p>`);
});

/* ---------------- RSVP ---------------- */
const env = $('rsvpEnv'), form = $('rsvpForm'), thanks = $('rsvpThanks');
let kids = 0;
const store = { get() { try { return JSON.parse(localStorage.getItem('mop-rsvp')); } catch (e) { return null; } },
                set(v) { try { localStorage.setItem('mop-rsvp', JSON.stringify(v)); } catch (e) {} } };

env.addEventListener('click', () => {
  if (env.classList.contains('open')) return;
  env.classList.add('open'); env.setAttribute('aria-expanded', 'true');
  setTimeout(() => { form.hidden = false; renderDiet(); $('rName').focus({ preventScroll: true }); }, 700);
});

function renderDiet() {
  const guests = ['Guest 1'];
  if ($('plusYes').checked) guests.push('Guest 2');
  for (let i = 1; i <= kids; i++) guests.push('Child ' + i);
  const prev = [...document.querySelectorAll('#dietList input')].map(i => i.value);
  $('dietList').innerHTML = guests.map((g, i) =>
    `<p class="diet-g">${g}</p><input type="text" id="diet${i}" placeholder="Allergies or dietary requirements" value="">`).join('');
  document.querySelectorAll('#dietList input').forEach((inp, i) => inp.value = prev[i] || '');
}
function updateKids() {
  $('kidOut').textContent = kids === 0 ? 'No children' : kids === 1 ? '1 child' : kids + ' children';
  $('kidMinus').disabled = kids === 0; $('kidPlus').disabled = kids >= 6; renderDiet();
}
$('kidMinus').addEventListener('click', () => { kids = Math.max(0, kids - 1); updateKids(); });
$('kidPlus').addEventListener('click', () => { kids = Math.min(6, kids + 1); updateKids(); });
form.addEventListener('change', e => {
  if (e.target.name === 'attend') $('attendingOnly').hidden = $('attNo').checked;
  if (e.target.name === 'plus') { $('plusNameWrap').hidden = !$('plusYes').checked; renderDiet(); }
});
updateKids();
$('rName').addEventListener('input', () => $('errName').textContent = '');
$('rPlus').addEventListener('input', () => $('errPlus').textContent = '');

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('rName').value.trim(), attending = $('attYes').checked;
  let ok = true;
  $('errName').textContent = ''; $('errPlus').textContent = '';
  if (name.length < 2) { $('errName').textContent = 'Please tell us your name.'; ok = false; }
  if (attending && $('plusYes').checked && $('rPlus').value.trim().length < 2) { $('errPlus').textContent = "Please add your guest's name."; ok = false; }
  if (!ok) { form.querySelector('.err:not(:empty)').previousElementSibling.focus(); return; }
  const data = { name, attending, plusOne: attending && $('plusYes').checked ? $('rPlus').value.trim() : null,
    children: attending ? kids : 0, dietary: attending ? [...document.querySelectorAll('#dietList input')].map(i => i.value.trim()) : [],
    note: $('rNote').value.trim(), sentAt: new Date().toString() };
  store.set(data);
  const first = name.split(' ')[0];
  $('thanksMsg').textContent = attending
    ? `We're so happy you'll be joining us, ${first}. See you on 20 February 2027!`
    : `We'll miss you, ${first}. Thank you for letting us know.`;
  form.hidden = true; thanks.hidden = false;
  thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
$('rsvpEdit').addEventListener('click', () => { thanks.hidden = true; form.hidden = false; $('rName').focus(); });
}
