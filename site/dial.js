// The live weatherglass: Dhaka's sea-level pressure from Open-Meteo.
// Silver set-hand = 3 hours ago, crimson hand = now. Tapping the glass
// makes the hand jump, like the real thing (pivot friction).
(() => {
  const DHAKA = { lat: 23.81, lon: 90.41 };
  // Traditional dial calibration: CHANGE = 29.5 inHg (999 hPa) at the top,
  // 0.5 inHg (about 17 hPa) per word, words 61° apart: about 3.6° per hPa.
  const CHANGE_HPA = 999, DEG_PER_HPA = 3.6, MIN = -125, MAX = 125;
  const angle = (hpa) => Math.max(MIN, Math.min(MAX, (hpa - CHANGE_HPA) * DEG_PER_HPA));

  const btn = document.getElementById('dial');
  const reading = document.getElementById('reading');
  const tend = document.getElementById('tend');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let needle, setHand, now = null, before = null, shown = 0;

  const turn = (el, deg, ms = 0, ease = 'cubic-bezier(.3,1.5,.5,1)') => {
    if (!el) return;
    el.style.transition = ms && !reduced ? `transform ${ms}ms ${ease}` : 'none';
    el.style.transform = `rotate(${deg}deg)`;
  };

  async function inlineDial() {
    const svg = await (await fetch('assets/dial.svg')).text();
    btn.innerHTML = svg;
    const el = btn.querySelector('svg');
    el.setAttribute('aria-hidden', 'true');
    el.removeAttribute('role');
    needle = el.getElementById('needle');
    setHand = el.getElementById('set-hand');
    for (const h of [needle, setHand]) { h.style.transformOrigin = '54px 54px'; h.style.transformBox = 'view-box'; }
    turn(needle, 0); turn(setHand, 0);
  }

  async function read() {
    const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + DHAKA.lat + '&longitude=' + DHAKA.lon +
      '&current=pressure_msl&hourly=pressure_msl&past_hours=3&forecast_hours=1&timezone=Asia%2FDhaka';
    const j = await (await fetch(u)).json();
    now = j.current.pressure_msl;
    before = j.hourly.pressure_msl[0];
    if (typeof now !== 'number' || typeof before !== 'number') throw new Error('no data');
  }

  function words(hpa) {
    const a = angle(hpa);
    return a < -83 ? 'Stormy' : a < -30 ? 'Rain' : a <= 30 ? 'Change' : a <= 83 ? 'Fair' : 'Very dry';
  }

  function show() {
    const d = now - before;
    reading.textContent = now.toFixed(1) + ' hPa';
    const dir = Math.abs(d) < 0.5 ? 'Steady' : d > 0 ? 'Rising' : 'Falling';
    tend.textContent = `${dir}, ${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(1)} hPa in 3 h · ${words(now)}`;
    turn(setHand, angle(before), 1400, 'cubic-bezier(.4,0,.2,1)');
    // The hand first sits at the old reading, then catches up: the "tap" a barometer needs.
    turn(needle, angle(before), 1400, 'cubic-bezier(.4,0,.2,1)');
    shown = angle(before);
    setTimeout(tap, 1900);
  }

  function tap() {
    btn.classList.remove('tapped'); void btn.offsetWidth; btn.classList.add('tapped');
    if (now == null) return;
    const target = angle(now);
    // A small overshoot on the side it was moving towards, then settle.
    const kick = target === shown ? (Math.random() < 0.5 ? -4 : 4) : Math.sign(target - shown) * 5;
    turn(needle, target + kick, 180, 'ease-out');
    setTimeout(() => turn(needle, target, 900), 190);
    shown = target;
  }

  btn.addEventListener('click', tap);

  inlineDial()
    .then(read)
    .then(show)
    .catch(() => {
      // Offline or blocked: park the hands where the app icon has them.
      turn(setHand, -32); turn(needle, 26, 1200);
      reading.textContent = 'Offline';
      tend.textContent = 'Could not reach Open-Meteo. The hand rests on Fair.';
    });
})();
