"use strict";
/* node tests/engine.test.js [листов на каждую ошибку и уровень]
   Тест не верит ответу генератора: читает напечатанное условие, решает его сам и сравнивает. */
const fs = require("fs"), path = require("path"), assert = require("assert"), crypto = require("crypto");
const { SKILLS, create, decode, build, html, MAXSEED } = require("../js/engine.js"), SHEETS = +process.argv[2] || 100;

/* Разбор формул: свой, с движком общего кода нет */
function evaluate(s, vars = {}) {
  let i = 0; const ws = () => { while (s[i] === " ") i++; }, peek = () => (ws(), s[i]);
  const sum = () => { let v; if (peek() === "-") { i++; v = -prod(); } else v = prod(); for (;;) { const c = peek(); if (c === "+") { i++; v += prod(); } else if (c === "-") { i++; v -= prod(); } else return v; } };
  const prod = () => { let v = power(); for (;;) { const c = peek(); if (c === "*") { i++; v *= power(); } else if (c === ":") { i++; v /= power(); } else if (c && /[\d.a-z({]/.test(c)) v *= power(); else return v; } };
  const power = () => { const b = atom(); if (peek() !== "^") return b; i++; const m = /^\d+/.exec(s.slice(i)); assert(m, "показатель: " + s); i += m[0].length; return b ** +m[0]; };
  const atom = () => { const c = peek(); if (c === "(") { i++; const v = sum(); assert.equal(peek(), ")", s); i++; return v; } if (c === "{") { i++; const a = sum(); assert.equal(peek(), "|", s); i++; const b = sum(); assert.equal(peek(), "}", s); i++; return a / b; }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return +m[0]; } assert(c && c in vars, `непонятно «${c}» в ${s}`); i++; return vars[c]; };
  const v = sum(); ws(); assert.equal(i, s.length, "лишнее в " + s); return v;
}
const near = (a, b, m) => assert(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)), `${m}: ${a} ≠ ${b}`);
const maths = s => [...s.matchAll(/\$([^$]*)\$/g)].map(m => m[1]);
const number = s => +s.replace(/\u00a0/g, "").replace("−", "-").replace(",", ".");
const nums = s => [...s.matchAll(/\d[\d\u00a0]*(?:,\d+)?/g)].map(m => number(m[0].replace(/\u00a0+$/, "")));
const line = f => { const g = f.replace(/^y = /, ""), at = x => evaluate(g, { x }); return { k: at(1) - at(0), b: at(0), at }; };
const points = s => [...s.matchAll(/([A-C]?)\(([^();]+); ([^()]+)\)/g)].map(m => ({ n: m[1], x: evaluate(m[2]), y: evaluate(m[3]) }));

function equation(q, a) {
  const [l, r] = maths(q)[0].split(" = "), f = x => evaluate(l, { x }) - evaluate(r, { x }), b = f(0), k = f(1) - b;
  near(f(7.3), k * 7.3 + b, "не линейное " + q);
  if (Math.abs(k) < 1e-9) return assert.equal(a, Math.abs(b) < 1e-9 ? "любое число" : "нет корней", q);
  near(evaluate(maths(a)[0].replace("x = ", "")), -b / k, q);
}
const VARS = [{ a: 1.3, b: .7, c: 1.1, x: 1.7, y: .9, m: 1.2, n: .8 }, { a: -.6, b: 1.4, c: -1.2, x: -1.1, y: 1.6, m: .7, n: -1.3 }];
function identity(q, a) { for (const v of VARS) near(evaluate(maths(q)[0], v), evaluate(maths(a)[0], v), q + " => " + a); }

const STORY = [
  [/ходят|занимаются спортом/, (n, p) => n * p / 100], [/и за день продали/, (n, p) => n * p / 100], [/^Длина маршрута/, (n, p) => n * p / 100], [/^Найдите .* от числа/, (p, n) => n * p / 100],
  [/^В книге .* осталось прочитать\?$/, (n, p, q) => typeof q !== "number" ? n * (1 - p / 100) : n * (1 - p / 100) * (1 - q / 100)], [/на распродаже/, (n, p) => n * (1 - p / 100)], [/^В саду/, (n, p) => n * (1 - p / 100)],
  [/^У Миши|^Нужно отремонтировать/, (n, p, q) => n * (1 - p / 100) * (1 - q / 100)],
  [/^\d+% числа/, (p, m) => m * 100 / p], [/^В школе|^Туристы прошли/, (m, p) => m * 100 / p], [/^После повышения/, (p, m) => m / (1 + p / 100)], [/^После скидки/, (p, m) => m / (1 - p / 100)],
  [/^При сушке/, (p, m) => m / (1 - p / 100)], [/^Петя прочитал/, (p, q, m) => m / (1 - p / 100) / (1 - q / 100)],
  [/^Задачу решили/, (k, n) => k * 100 / n], [/^Сколько процентов составляет/, (k, n) => k * 100 / n], [/^Посадили/, (n, k) => (n - k) * 100 / n], [/^В коробке|^Сплав/, (a, b) => a * 100 / (a + b)],
  [/г воды/, (a, p, b) => a * p / (a + b)], [/г сахара\. Сколько/, (a, p, b) => (a * p + b * 100) / (a + b)],
  [/дешевле/, p => 100 - 100 / (1 + p / 100)], [/во второй раз/, (a, b, c) => (assert.equal(a, c), (b - c) * 100 / b)], [/^Цена .* (выросла|снизилась) с|^Число учеников/, (a, b) => Math.abs(b - a) * 100 / a],
  [/^Цена .* а потом ещё на/, (a, p, q, t) => t.includes("повысили") ? a * (1 + p / 100) * (1 + q / 100) : a * (1 - p / 100) * (1 - q / 100)],
  [/^Цену .* и она стала/, (p, q, m, t) => t.includes("повысили") ? m / (1 + p / 100) / (1 + q / 100) : m / (1 - p / 100) / (1 - q / 100)]
];
function story(q, a) {
  if (/^Цену .* по сравнению/.test(q)) { const [p, r] = nums(q), v = ((/сначала повысили/.test(q) ? (1 + p / 100) * (1 - r / 100) : (1 - p / 100) * (1 + r / 100)) - 1) * 100; assert(a.startsWith(v < 0 ? "снизилась" : "повысилась"), q); return near(nums(a)[0], Math.abs(v), q); }
  const rule = STORY.find(([re]) => re.test(q)); assert(rule, "нет проверки для: " + q);
  const v = rule[1](...nums(q), q); near(nums(a)[0], v, q + " => " + a);
  for (const n of [...nums(q), ...nums(a)]) assert(n > 0 && n < 100000, "странное число: " + q);
  if (/ученик|страниц|дерев|груш|карандаш|семян|отличник/.test(q) && !/%/.test(a)) assert(Number.isInteger(nums(a)[0]), "дробные люди или предметы: " + a);
  for (const m of (q + " " + a).matchAll(/(\d[\d\u00a0]*)\u00a0(ученик|страниц|груш|отличник)([а-я]*)/g)) { // склонение
    const n = number(m[1]), one = n % 10 === 1 && n % 100 !== 11, few = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14), i = one ? 0 : few ? 1 : 2;
    assert.equal(m[3], { ученик: ["", "а", "ов"], отличник: ["", "а", "ов"], страниц: ["а", "ы", ""], груш: ["а", "и", ""] }[m[2]][i], "склонение: " + m[0]); }
}
const FN = {
  fnValue(q, a) { const [f, x] = maths(q), v = evaluate(maths(a)[0].replace(/^\w = /, ""));
    if (/Найдите \$k\$/.test(q)) { const [p] = points(q); return near(v * p.x + evaluate(f.replace("y = kx", "0")), p.y, q); }
    /При каком/.test(q) ? near(line(f).at(v), number(/равно ([−\d,\u00a0]+)\?/.exec(q)[1]), q) : near(line(f).at(evaluate(maths(q)[2].replace("x = ", ""))), v, q); },
  fnPoint(q, a) { const f = line(maths(q).find(m => m.startsWith("y ="))), on = points(q).filter(p => Math.abs(f.at(p.x) - p.y) < 1e-9);
    if (/^Какие/.test(q)) return assert.equal(a, on.map(p => p.n).join(", "), q);
    assert.equal(a.startsWith("да"), on.length === 1, q); if (!on.length) { const m = maths(a); near(f.at(evaluate(m[0].slice(4))), evaluate(m[1].slice(4)), q); } },
  fnAxes(q, a) { const f = line(maths(q)[0]); if (/площадь/.test(q)) return near(evaluate(maths(a)[0]), Math.abs(f.b * f.b / f.k) / 2, q); const [p, r] = points(a); near(f.at(p.x), 0, q); near(p.y, 0, q); near(r.x, 0, q); near(r.y, f.b, q); },
  fnCross(q, a) { const [f, g] = maths(q).map(line), [p] = points(a); assert(Math.abs(f.k - g.k) > 1e-9, q); near(f.at(p.x), p.y, q); near(g.at(p.x), p.y, q); },
  fnFormula(q, a, t) { const f = line(maths(a)[0]); if (t.fig) { near(f.k, t.fig.k, q); near(f.b, t.fig.b, q); return assert(Math.abs(t.fig.b) <= 5 && Math.abs(t.fig.k + t.fig.b) <= 5, "точки за краем рисунка"); }
    const ps = points(q); for (const p of ps) near(f.at(p.x), p.y, q); if (/параллельна/.test(q)) { const g = line(maths(q)[0]); near(f.k, g.k, q); assert(Math.abs(f.b - g.b) > 1e-9, q); } else assert.equal(ps.length, 2); }
};
function check(t) {
  const { gen, ti } = SKILLS[t.skill], text = t.q + " " + t.a;
  assert(!/undefined|NaN|Infinity|null|--|\+ -|\d\.\d{4}/.test(text), "мусор: " + text);
  assert(!/(^|[^\d.])1[a-z(]/.test(maths(text).join(" ")), "лишняя единица: " + text);
  if (ti === 0) equation(t.q, t.a); else if (ti === 1) story(t.q, t.a); else if (ti === 4) FN[gen](t.q, t.a, t);
  else { identity(t.q, t.a); const a = maths(t.a)[0];
    if (gen === "factor") assert(/^\d*\(.*\)(\^2)?$/.test(a), "не разложено: " + a);
    else if (ti === 3) assert(!/[()]/.test(a), "скобки остались: " + a); else assert(!/[ (){}]/.test(a.replace(/^-/, "")), "не упрощено: " + a); }
  const h = html(text); assert(!/[$^{}|*\u0001-\u0003]/.test(h), "разметка не отрисована: " + h);
}

let n = 0, bad = 0;
SKILLS.forEach((s, i) => { for (const level of [1, 2, 3]) for (let j = 0; j < SHEETS; j++) {
  const sheet = build(create([i], level, 20)); assert.equal(sheet.tasks.length, 20); assert.equal(new Set(sheet.tasks.map(t => t.q + JSON.stringify(t.fig))).size, 20, "повтор в листе");
  for (const t of sheet.tasks) { n++; try { check(t); } catch (e) { if (bad++ < 15) console.log(`✗ ${s.gen}, уровень ${level}, ${sheet.code}: ${e.message}`); } } } });

/* Номера вариантов */
for (let j = 0; j < 3000; j++) {
  const skills = SKILLS.map((_, i) => i).filter(() => Math.random() < Math.random()), level = 1 + j % 3, count = [5, 10, 15, 20][j % 4], seed = Math.floor(Math.random() * MAXSEED); if (!skills.length) continue;
  const code = create(skills, level, count, seed); assert.deepEqual(decode(code), { skills, level, count: Math.max(count, skills.length), seed });
  assert.deepEqual(decode(code.toLowerCase().replace(/-/g, " ")), decode(code));
  const k = j % 14, c = code[k]; if (c !== "-") { const other = c === "7" ? "8" : "7"; assert.equal(decode(code.slice(0, k) + other + code.slice(k + 1)), null, "опечатка не замечена"); }
  if (j < 300) { const a = build(code), b = build(code); assert.deepEqual(a, b); assert.equal(a.code, code); assert.deepEqual([...new Set(a.tasks.map(t => t.skill))], skills); }
}
for (const x of ["", "привет", "0000-0000-0000", null]) assert.equal(decode(x), null);

/* Уже выданные номера не должны менять содержимое */
const snap = crypto.createHash("sha256").update(JSON.stringify(SKILLS.flatMap((_, i) => [1, 2, 3].map(l => build(create([i], l, 20, 1000 + i)).tasks)))).digest("hex").slice(0, 16), file = path.join(__dirname, "snapshot.txt");
if (!fs.existsSync(file)) { fs.writeFileSync(file, snap + "\n"); console.log("Записан новый снимок вариантов."); }
else assert.equal(snap, fs.readFileSync(file, "utf8").trim(), "Старые номера теперь дают другие задания. Если так и задумано и номера ещё никому не выданы, удалите tests/snapshot.txt.");

console.log(`Проверено заданий: ${n}. Ошибок: ${bad}.`); process.exit(bad ? 1 : 0);
