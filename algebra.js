import { mix } from './ui.js';
const integer = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const fmt = (n) => (n < 0 ? '(' + String(n).replace('-', '−') + ')' : String(n));
export function createRound({ vars, level, negative, count }) {
  const roll = () => integer(1, 9) * (negative && Math.random() < 0.5 ? -1 : 1);
  const x = roll(),
    y = roll(),
    pair = vars === 2;
  const choices = [];
  function put(text, value) {
    choices.push({
      text,
      value,
      sub: text.replace(/(\d)([xy])/g, '$1 × $2').replace(/[xy]/g, (c) => fmt(c === 'x' ? x : y)),
    });
  }
  for (let a = 2; a <= 9; a++) {
    const b = integer(2, 7);
    if (level === 1) {
      put('x + ' + a, x + a);
      put(a + 'x', a * x);
      put(a + ' − x', a - x);
      put('x − ' + a, x - a);
      if (pair) {
        put('y + ' + a, y + a);
        put(a + 'y', a * y);
        put('y − ' + a, y - a);
      }
    }
    if (level === 2) {
      put(a + 'x − ' + b, a * x - b);
      put(b + ' + ' + a + 'x', b + a * x);
      put(a + ' × (x − ' + b + ')', a * (x - b));
      if (pair) {
        put(a + 'y + x', a * y + x);
        put(a + 'x − y', a * x - y);
        put('y − ' + a + 'x', y - a * x);
        put(a + ' × (x + y)', a * (x + y));
      }
    }
    if (level === 3) {
      put('x² − ' + a + 'x', x * x - a * x);
      put('(x + ' + a + ')²', (x + a) ** 2);
      put(a + 'x² − ' + b, a * x * x - b);
      put('(x − ' + a + ') × (x + ' + b + ')', (x - a) * (x + b));
      if (pair) {
        put('y² − ' + a + 'x', y * y - a * x);
        put('x² + ' + a + 'y', x * x + a * y);
        put(a + 'x × y', a * x * y);
        put(a + ' × (x − y)²', a * (x - y) ** 2);
        put('x × (y + ' + a + ')', x * (y + a));
      }
    }
  }
  if (pair) {
    if (level === 1) {
      put('x + y', x + y);
      put('x − y', x - y);
      put('y − x', y - x);
      put('x × y', x * y);
    }
    if (level === 2) {
      put('x × y + x', x * y + x);
      put('y × (x − 1)', y * (x - 1));
    }
    if (level === 3) {
      put('x² − y²', x * x - y * y);
      put('(x + y)²', (x + y) ** 2);
    }
  }
  const shuffled = mix(choices),
    items = [];
  if (pair) {
    items.push(shuffled.find((q) => q.text.includes('y') && q.text.includes('x')));
  }
  for (const q of shuffled)
    if (items.length < count && !items.some((v) => v.text === q.text)) items.push(q);
  return { x, y: pair ? y : null, items: mix(items) };
}
