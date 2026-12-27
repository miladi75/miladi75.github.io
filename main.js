// The four letters of Psst, as they behave in the app: one wears the spy's hat and the others
// watch it. They look at your pointer when it moves, and tapping a letter moves the hat there.
// The drawing in index.html is complete without this script.
const scene = document.querySelector('.letters');
const still = matchMedia('(prefers-reduced-motion: reduce)');

const R = 10.4; // eye radius, in the drawing's own units
const HOP = 640;
const IDLE = 2500;

const letters = [...scene.querySelectorAll('.letter')].map((el) => ({
  headX: Number(el.dataset.x),
  eyesY: Number(el.dataset.y),
  pupils: [...el.querySelectorAll('.pupil')],
  open: el.querySelector('.open'),
  shut: el.querySelector('.shut'),
  blinkAt: 0,
  el,
}));
const hat = scene.querySelector('.hat');

let from = 3;
let to = 3;
let hopStart = -Infinity;
let pointer = null;
let activeUntil = 0;
let running = false;

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a + (b - a) * t;

function look(letter, x, y) {
  const dx = x - letter.headX;
  const dy = y - letter.eyesY;
  const length = Math.hypot(dx, dy) || 1;
  const shift = R * 0.44 * Math.min(1, length / 12);
  letter.pupils.forEach((pupil, i) => {
    pupil.setAttribute('cx', letter.headX + (i ? 1 : -1) * R * 1.04 + (dx / length) * shift);
    pupil.setAttribute('cy', letter.eyesY + (dy / length) * shift);
  });
}

function draw(now) {
  const t = Math.min(1, Math.max(0, (now - hopStart) / HOP));
  const hop = still.matches ? 1 : ease(t);
  const a = letters[from];
  const b = letters[to];
  const arc = 4 * hop * (1 - hop);
  const x = mix(a.headX, b.headX, hop);
  const y = mix(a.eyesY - 8, b.eyesY - 8, hop) - arc * 62;
  const turn = -5 + arc * (b.headX >= a.headX ? 26 : -26);
  hat.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(0.62)`);

  letters.forEach((letter, i) => {
    if (pointer) look(letter, pointer.x, pointer.y);
    else if (i === to) look(letter, letter.headX - 20, letter.eyesY + 3);
    else look(letter, x, y + 6);
    const closed = !still.matches && now >= letter.blinkAt && now < letter.blinkAt + 140;
    letter.open.style.display = closed ? 'none' : '';
    letter.shut.style.display = closed ? '' : 'none';
    if (now > letter.blinkAt + 140 && now < activeUntil - 400) letter.blinkAt = now + 1500 + Math.random() * 3500;
  });

  if (now < Math.max(activeUntil, hopStart + HOP + 50)) requestAnimationFrame(draw);
  else running = false;
}

function wake() {
  activeUntil = performance.now() + IDLE;
  if (!running) {
    running = true;
    requestAnimationFrame(draw);
  }
}

function passHat(i) {
  const now = performance.now();
  if (i === to || now < hopStart + HOP) return;
  from = to;
  to = i;
  hopStart = now;
  wake();
}

letters.forEach((letter, i) =>
  letter.el.addEventListener('click', () => {
    pointer = null;
    passHat(i);
  }),
);

document.querySelector('.psst').addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' || performance.now() < hopStart + HOP) return;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());
  pointer = { x: p.x, y: p.y };
  wake();
});
document.querySelector('.psst').addEventListener('pointerleave', () => {
  pointer = null;
  wake();
});

// One hop when the letters first come into view.
if (!still.matches) {
  new IntersectionObserver(
    (entries, observer) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      setTimeout(() => passHat(1), 500);
    },
    { threshold: 0.7 },
  ).observe(scene);
}
