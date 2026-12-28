// The two live figures. The files in _includes/figures already hold a still version of each, so the
// pages are complete without this script.

/* ---------- A valid/ready handshake ----------
 * One entry in `cycles` is one clock cycle, starting at a rising edge. Rules:
 *  - data moves at the rising edge that ends a cycle in which valid and ready were both high
 *  - once valid is high, valid and data hold until that happens
 */
function handshake() {
  const wave = document.querySelector('.wave');
  const stallButton = document.querySelector('#stall');
  const playButton = document.querySelector('#play');

  const CELL = 64;
  const ROW = 46;
  const HIGH = 10;
  const LOW = 34;
  const SLOPE = 4;
  const TICK = 620;

  let cycles = [];
  let word = 0x3a;
  let stalled = false;
  let touched = false; // until someone presses the button, the receiver stalls now and then by itself
  let count = 0;

  function step() {
    const last = cycles.at(-1);
    const held = last && last.valid && !last.ready;
    const valid = held || Math.random() < 0.8;
    if (valid && !held) word = (word * 5 + 0x1d) & 0xff;
    count += 1;
    const ready = touched ? !stalled : count % 13 < 10;
    cycles.push({ valid, ready, data: valid ? word : null, starts: valid && !held });
  }

  function level(name, x0) {
    let d = '';
    let before = null;
    cycles.forEach((c, i) => {
      const x = x0 + i * CELL;
      const y = c[name] ? HIGH : LOW;
      d += before === null ? `M${x} ${y}` : before === y ? '' : `H${x}L${x + SLOPE} ${y}`;
      before = y;
    });
    return `${d}H${x0 + cycles.length * CELL}`;
  }

  function draw() {
    const cells = Math.ceil(wave.clientWidth / CELL) + 1;
    while (cycles.length < cells) step();
    cycles = cycles.slice(-cells);
    const x0 = wave.clientWidth - (cells - 1) * CELL;

    let clock = `M${x0} ${LOW}`;
    let boxes = '';
    let text = '';
    let idle = '';
    for (let i = 0; i < cells; i += 1) {
      const x = x0 + i * CELL;
      const c = cycles[i];
      clock += `H${x}V${HIGH}H${x + CELL / 2}V${LOW}`;
      if (!c.valid) {
        idle += `M${x + SLOPE} 22H${x + CELL}`;
        continue;
      }
      if (!c.starts && i > 0) continue;
      let end = i;
      while (end < cells - 1 && !cycles[end].ready) end += 1;
      const right = x0 + (end + 1) * CELL;
      const done = cycles[end].ready;
      // A word is outlined while it waits and solid in the one cycle where it moves.
      const box = (a, b, kind) => `<path class="${kind}" d="M${a + 1} 22L${a + 7} ${HIGH}H${b - 5}L${b + 1} 22L${b - 5} ${LOW}H${a + 7}Z"/>`;
      const label = (a, b, kind) => `<text class="${kind}" x="${(a + b) / 2 + 1}" y="27">${c.data.toString(16).toUpperCase().padStart(2, '0')}</text>`;
      const moves = done ? right - CELL : right;
      if (moves > x) {
        boxes += box(x, right, 'waiting');
        text += label(x, moves, '');
      }
      if (done) {
        boxes += box(moves, right, 'moved');
        text += label(moves, right, 'on');
      }
    }
    clock += `H${x0 + cells * CELL}`;

    wave.innerHTML =
      `<g class="moving"><path class="clk" d="${clock}"/>` +
      `<g transform="translate(0 ${ROW})"><path class="sig" d="${level('valid', x0)}"/></g>` +
      `<g transform="translate(0 ${ROW * 2})"><path class="sig" d="${level('ready', x0)}"/></g>` +
      `<g transform="translate(0 ${ROW * 3})"><path class="idle" d="${idle}"/>${boxes}${text}</g></g>`;
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !still.matches;
  let onScreen = false;
  let looping = false;
  let offset = 0;
  let previous = 0;

  function frame(now) {
    if (!playing || !onScreen) {
      looping = false;
      return;
    }
    offset += Math.min(now - previous, 100) / TICK;
    previous = now;
    if (offset >= 1) {
      offset -= 1;
      step();
      draw();
    }
    wave.firstElementChild.setAttribute('transform', `translate(${-offset * CELL} 0)`);
    requestAnimationFrame(frame);
  }

  function run() {
    if (looping || !playing || !onScreen) return;
    looping = true;
    previous = performance.now();
    requestAnimationFrame(frame);
  }

  stallButton.addEventListener('click', () => {
    touched = true;
    stalled = !stalled;
    stallButton.textContent = stalled ? 'Let the data through' : 'Stall the receiver';
    if (!playing) {
      // With the clock stopped, move on a few cycles so the change is visible.
      for (let i = 0; i < 4; i += 1) step();
      draw();
    }
  });
  playButton.addEventListener('click', () => {
    playing = !playing;
    playButton.textContent = playing ? 'Stop the clock' : 'Start the clock';
    run();
  });

  playButton.textContent = playing ? 'Stop the clock' : 'Start the clock';
  document.querySelector('.scope-controls').hidden = false;
  draw();
  new ResizeObserver(draw).observe(wave);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  }).observe(wave);
}

/* ---------- A steered beam ----------
 * Elements sit half a wavelength apart. To steer by an angle, each one fires sin(angle) / 2 of a
 * period after its neighbour, and the circles they send out share one straight front.
 */
function steeredBeam() {
  const beam = document.querySelector('.beam');
  const angle = document.querySelector('#angle');
  const delay = document.querySelector('#delay');

  const ELEMENTS = 12;
  const PITCH = 30;
  const FRONTS = 6;
  const BASE = 380;

  function steer() {
    const degrees = Number(angle.value);
    const s = Math.sin((degrees * Math.PI) / 180);
    const c = Math.cos((degrees * Math.PI) / 180);
    const xs = Array.from({ length: ELEMENTS }, (_, i) => 300 + (i - (ELEMENTS - 1) / 2) * PITCH);
    const wait = xs.map((x) => (s >= 0 ? x - xs[0] : x - xs.at(-1)) * s); // distance the wave is behind
    let arcs = '';
    let fronts = '';
    for (let k = 1; k <= FRONTS; k += 1) {
      const reach = k * PITCH * 2 - 10;
      const r = wait.map((w) => reach - w);
      xs.forEach((x, i) => {
        if (r[i] <= 0) return;
        const at = (turn) => {
          const a = ((degrees + turn) * Math.PI) / 180;
          return `${(x + r[i] * Math.sin(a)).toFixed(1)} ${(BASE - r[i] * Math.cos(a)).toFixed(1)}`;
        };
        arcs += `M${at(-32)}A${r[i].toFixed(1)} ${r[i].toFixed(1)} 0 0 1 ${at(32)}`;
      });
      const ends = [0, ELEMENTS - 1].map((i) => `${(xs[i] + r[i] * s).toFixed(1)} ${(BASE - r[i] * c).toFixed(1)}`);
      if (Math.min(...r) > 0) fronts += `M${ends[0]}L${ends[1]}`;
    }
    const elements = xs
      .map((x, i) => `<rect class="element" x="${x - 10}" y="${BASE}" width="20" height="16"/><rect class="late" x="${x - 10}" y="${BASE + 22}" width="20" height="${(3 + wait[i] * 0.32).toFixed(1)}"/>`)
      .join('');
    beam.innerHTML = `<path class="arcs" d="${arcs}"/><path class="fronts" d="${fronts}"/>${elements}`;
    delay.textContent =
      degrees === 0
        ? 'All elements fire together, so the beam goes straight ahead.'
        : `Beam at ${Math.abs(degrees)}° to the ${degrees > 0 ? 'right' : 'left'}. Each element fires ${Math.abs(s / 2).toFixed(2)} of a period after its neighbour.`;
  }

  angle.addEventListener('input', steer);
  document.querySelector('.steer').hidden = false;
  steer();
}

if (document.querySelector('.wave')) handshake();
if (document.querySelector('.beam')) steeredBeam();
