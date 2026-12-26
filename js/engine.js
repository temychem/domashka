"use strict";
/* Движок: каталог ошибок, генераторы заданий, номер варианта. Формулы пишутся внутри $...$:
   x^2 степень, {a|b} дробь, 2&{1|3} смешанное число, √5 и √(9 + 16) корень, * умножение, : деление. Тесты читают те же строки и решают их заново. */
const Engine = (() => {
  const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const mix = (...xs) => xs.reduce((h, x) => { h = Math.imul(h ^ x, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); return h ^ h >>> 16; }, 0x9E3779B9);
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const step = (r, a, b, s) => a + s * int(r, 0, Math.floor((b - a) / s));
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const nz = (r, m, from = 1) => int(r, from, m) * (r() < .5 ? -1 : 1);
  const until = f => { for (let i = 0; i < 5000; i++) { const v = f(); if (v) return v; } throw new Error("не удалось подобрать числа"); };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const whole = x => Math.abs(x - Math.round(x)) < 1e-9;
  const num = n => String(+n.toFixed(6));
  const par = n => n < 0 ? `(${num(n)})` : num(n);
  const poly = (...ts) => { let s = ""; for (const [k, v] of ts) { if (!k) continue; const a = Math.abs(k), body = v && a === 1 ? v : num(a) + v; s += s ? (k < 0 ? " - " : " + ") + body : (k < 0 ? "-" : "") + body; } return s || "0"; };
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return [1, 2, 4, 5, 10, 20, 25].includes(d) ? num(n / d) : (n < 0 ? "-" : "") + `{${Math.abs(n)}|${d}}`; };
  const pw = (v, n) => n === 1 ? v : `${v}^${n}`;
  const txt = n => { const [a, b] = num(n).split("."); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u00a0") : a) + (b ? "," + b : ""); };
  const pl = (n, one, few, many) => `${txt(n)}\u00a0${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
  const rub = n => txt(n) + "\u00a0руб.";
  const pct = n => txt(n) + "%";
  const pupils = n => pl(n, "ученик", "ученика", "учеников"), pages = n => pl(n, "страница", "страницы", "страниц");
  const T = (q, a, x) => ({ q, a, ...x });
  const eq = (l, rt, n, d = 1) => T(`$${l} = ${rt}$`, `$x = ${frac(n, d)}$`);
  const ITEMS = [["рюкзака", 1500, 6000], ["куртки", 3000, 9000], ["самоката", 4000, 9000], ["наушников", 1000, 6000], ["настольной игры", 800, 3000], ["кроссовок", 2500, 9000]];
  const price = (r, s = 100) => { const [w, a, b] = pick(r, ITEMS); return [w, step(r, a, b, s)]; };
  const P = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80];

  const G = {
    /* Линейные уравнения */
    move(r, L) { return until(() => {
      const x = nz(r, L === 1 ? 9 : 12);
      if (L < 3) { const a = L === 1 ? int(r, 3, 9) : nz(r, 9, 2), c = L === 1 ? int(r, 2, 8) : nz(r, 9, 2), b = nz(r, 20), d = a * x + b - c * x;
        if (a === c || (L === 1 && a < c) || (L === 2 && a > 0 && c > 0) || !d || Math.abs(d) > 40) return;
        return L === 2 && r() < .5 ? eq(poly([b, ""], [a, "x"]), poly([c, "x"], [d, ""]), x) : eq(poly([a, "x"], [b, ""]), poly([c, "x"], [d, ""]), x); }
      const a = nz(r, 9, 2), c = nz(r, 9, 2), e = nz(r, 9, 2), b = nz(r, 25), d = (a + c - e) * x + b;
      if (a + c === e || a + c === 0 || !d || Math.abs(d) > 60) return;
      return eq(poly([a, "x"], [b, ""], [c, "x"]), poly([d, ""], [e, "x"]), x);
    }); },
    brackets(r, L) { return until(() => {
      const x = nz(r, 9);
      if (L === 1) { const a = int(r, 2, 9), b = int(r, 2, 9), c = nz(r, 12), d = a * x - (b * x + c); if (a === b || Math.abs(d) > 40) return; return eq(`${a}x - (${poly([b, "x"], [c, ""])})`, num(d), x); }
      if (L === 2) { const a = int(r, 2, 20), m = int(r, 2, 6), b = int(r, 2, 5), c = nz(r, 9), d = nz(r, 7), e = a - m * (b * x + c) - d * x; if (m * b + d === 0 || !e || Math.abs(e) > 60) return; return eq(`${a} - ${m}(${poly([b, "x"], [c, ""])})`, poly([d, "x"], [e, ""]), x); }
      const m = int(r, 2, 5), a = int(r, 2, 5), b = nz(r, 7), n = int(r, 2, 5), c = int(r, 2, 5), d = nz(r, 7), f = int(r, 2, 7), g = nz(r, 9), k = m * a - n * c + f, e = m * (a * x + b) - n * (c * x + d) + f * x + g;
      if (!k || !e || Math.abs(e) > 70) return;
      return eq(`${m}(${poly([a, "x"], [b, ""])}) - ${n}(${poly([c, "x"], [d, ""])})`, `${e} - (${poly([f, "x"], [g, ""])})`, x);
    }); },
    divide(r, L) { return until(() => {
      if (L === 1) { const a = nz(r, 15, 3), b = nz(r, 12); if (Math.abs(b) >= Math.abs(a)) return; return eq(`${a}x`, num(b), b, a); }
      if (L === 2) { const a = nz(r, 12, 3), b = nz(r, 15), c = nz(r, 15), n = c - b; if (!n || n % a === 0) return; return r() < .5 ? eq(poly([a, "x"], [b, ""]), num(c), n, a) : eq(poly([b, ""], [a, "x"]), num(c), n, a); }
      if (r() < .4) { const k = nz(r, 9, 2) / 10, x = nz(r, 30, 2), c = +(k * x).toFixed(4); if (whole(k)) return; return eq(`${num(k)}x`, num(c), x); }
      const a = int(r, 2, 9), b = int(r, 3, 10), c = nz(r, 12), s = r() < .4 ? -1 : 1; if (gcd(a, b) > 1) return; return eq(`${s < 0 ? "-" : ""}{${a}|${b}}x`, num(c), s * c * b, a);
    }); },
    fractions(r, L) { return until(() => {
      const a = int(r, 2, 8), b = int(r, 2, 8); if (a === b) return;
      if (L === 1) { const x = a * b / gcd(a, b) * nz(r, 3), s = r() < .5 ? 1 : -1, c = x / a + s * x / b; if (Math.abs(x) > 60) return; return eq(`{x|${a}} ${s > 0 ? "+" : "-"} {x|${b}}`, num(c), x); }
      const x = nz(r, 15), k = L === 2 ? 1 : int(r, 2, 5), m = L === 2 ? 1 : int(r, 2, 5), u = nz(r, 6), v = nz(r, 6), p = a * u - k * x, q = b * v - m * x, s = L === 2 ? -1 : r() < .7 ? -1 : 1;
      if (!p || !q || Math.abs(p) > 15 || Math.abs(q) > 15 || gcd(gcd(k, p), a) > 1 || gcd(gcd(m, q), b) > 1 || k * b + s * m * a === 0) return;
      return eq(`{${poly([k, "x"], [p, ""])}|${a}} ${s > 0 ? "+" : "-"} {${poly([m, "x"], [q, ""])}|${b}}`, num(u + s * v), x);
    }); },
    special(r, L) { return until(() => {
      const kind = int(r, 0, 2), a = int(r, 2, 9), b = nz(r, 9), done = (l, rt) => T(`$${l} = ${rt}$`, ["нет корней", "любое число", "$x = 0$"][kind]);
      if (L === 1) { const c = kind === 0 ? nz(r, 12) : b, k = kind === 2 ? int(r, 2, 9) : a; if ((kind === 0 && c === b) || (kind === 2 && k === a)) return;
        return kind === 1 ? done(`${a}(${poly([1, "x"], [b, ""])})`, poly([a, "x"], [a * b, ""])) : done(poly([a, "x"], [b, ""]), poly([k, "x"], [c, ""])); }
      const m = L === 2 ? 1 : int(r, 2, 4), n = L === 2 ? 0 : int(r, 2, 9), k0 = a * m - n, k = kind === 2 ? nz(r, 12) : k0, c0 = a * b, c = kind === 0 ? nz(r, 40) : c0;
      if (!k0 || !k || (kind === 0 && c === c0) || (kind === 2 && k === k0)) return;
      return done(`${a}(${poly([m, "x"], [b, ""])})` + (n ? ` - ${n}x` : ""), r() < .5 ? poly([k, "x"], [c, ""]) : poly([c, ""], [k, "x"]));
    }); },

    /* Проценты */
    pctOf(r, L) { return until(() => {
      const p = L === 1 ? pick(r, P) : pick(r, [...P, 4, 8, 12, 16, 24, 36, 55, 65]), t = int(r, 0, L === 1 ? 3 : 2);
      if (L === 1) { const n = [int(r, 20, 34), step(r, 40, 400, 10), int(r, 20, 80), step(r, 20, 900, 10)][t], v = n * p / 100; if (!whole(v) || v < 2 || (t === 0 && (p < 20 || p > 80))) return;
        return [() => T(`В классе ${pupils(n)}, ${pct(p)} из них занимаются спортом. Сколько учеников класса занимаются спортом?`, pupils(v)),
          () => T(`В магазин привезли ${txt(n)} кг яблок и за день продали ${pct(p)} этих яблок. Сколько килограммов яблок продали?`, `${txt(v)} кг`),
          () => T(`Длина маршрута ${n} км. Туристы прошли ${pct(p)} пути. Сколько километров они прошли?`, `${v} км`),
          () => T(`Найдите ${pct(p)} от числа ${txt(n)}.`, txt(v))][t](); }
      if (L === 2) { const [w, c] = price(r), n = [step(r, 120, 480, 10), c, step(r, 40, 400, 5)][t], v = n - n * p / 100; if (!whole(v) || (t === 1 && p > 60)) return;
        return [() => T(`В книге ${pages(n)}. Катя прочитала ${pct(p)} книги. Сколько страниц ей осталось прочитать?`, pages(v)),
          () => T(`Цена ${w} была ${rub(n)}, на распродаже её снизили на ${pct(p)}. Какой стала цена?`, rub(v)),
          () => T(`В саду ${pl(n, "дерево", "дерева", "деревьев")}: ${pct(p)} из них яблони, остальные груши. Сколько груш в саду?`, pl(v, "груша", "груши", "груш"))][t](); }
      const q = pick(r, P), n = [step(r, 120, 480, 10), step(r, 1000, 6000, 100), step(r, 40, 300, 10)][t], a = n * (100 - p) / 100, v = a * (100 - q) / 100; if (!whole(a) || !whole(v) || v < 3) return;
      return [() => T(`В книге ${pages(n)}. В первый день Катя прочитала ${pct(p)} книги, во второй ${pct(q)} оставшихся страниц. Сколько страниц осталось прочитать?`, pages(v)),
        () => T(`У Миши было ${rub(n)} Он потратил ${pct(p)} денег на подарок, а потом ${pct(q)} остатка на цветы. Сколько денег осталось?`, rub(v)),
        () => T(`Нужно отремонтировать ${txt(n)} км дороги. В мае сделали ${pct(p)} работы, в июне ${pct(q)} остатка. Сколько километров осталось отремонтировать?`, `${txt(v)} км`)][t]();
    }); },
    pctWhole(r, L) { return until(() => {
      const p = pick(r, P);
      if (L === 1) { const t = int(r, 0, 2), n = [step(r, 20, 900, 10), step(r, 300, 900, 20), int(r, 20, 80)][t], m = n * p / 100; if (!whole(m) || m < 2 || (t === 1 && p > 20)) return;
        return [() => T(`${pct(p)} числа равны ${txt(m)}. Найдите это число.`, txt(n)),
          () => T(`В школе ${pl(m, "отличник", "отличника", "отличников")}, это ${pct(p)} всех учеников. Сколько всего учеников в школе?`, pupils(n)),
          () => T(`Туристы прошли ${m} км, это ${pct(p)} маршрута. Какова длина всего маршрута?`, `${n} км`)][t](); }
      if (L === 2) { const [w, n] = price(r), up = r() < .5, m = n * (100 + (up ? p : -p)) / 100; if (p > 50 || !whole(m)) return;
        return up ? T(`После повышения на ${pct(p)} цена ${w} стала ${rub(m)} Какой была цена до повышения?`, rub(n)) : T(`После скидки ${pct(p)} цена ${w} стала ${rub(m)} Какой была цена до скидки?`, rub(n)); }
      if (r() < .4) { const [a, b, ps] = pick(r, [["яблоки", "яблок", [80, 82, 84, 85]], ["грибы", "грибов", [88, 90]]]), s = pick(r, ps), n = int(r, 10, 150), m = n * (100 - s) / 100; if (!whole(m)) return;
        return T(`При сушке ${a} теряют ${pct(s)} массы. Сколько килограммов свежих ${b} нужно, чтобы получить ${m} кг сушёных?`, `${n} кг`); }
      const q = pick(r, P), n = step(r, 100, 480, 10), a = n * (100 - p) / 100, m = a * (100 - q) / 100; if (!whole(a) || !whole(m) || m < 10) return;
      return T(`Петя прочитал ${pct(p)} книги, а потом ещё ${pct(q)} оставшихся страниц. После этого осталось ${m} стр. Сколько страниц в книге?`, pages(n));
    }); },
    pctRatio(r, L) { return until(() => {
      const ok = k => k % 10 !== 1;
      if (L === 1) { const t = r() < .5, n = t ? int(r, 20, 34) : step(r, 20, 600, 5), k = int(r, 2, n - 1), v = k * 100 / n; if (!whole(v) || !ok(n) || !ok(k)) return;
        return t ? T(`Задачу решили ${k} из ${n} учеников класса. Сколько процентов учеников решили задачу?`, pct(v)) : T(`Сколько процентов составляет число ${txt(k)} от числа ${txt(n)}?`, pct(v)); }
      if (L === 2) { const t = int(r, 0, 2), a = t === 1 ? int(r, 3, 30) : step(r, 10, 400, 5), b = t === 1 ? int(r, 3, 30) : step(r, 10, 400, 5), v = a * 100 / (a + b); if (!whole(v) || a === b || !ok(a) || !ok(b)) return;
        if (t === 2) { const n = a + b; return b > a / 2 ? null : T(`Посадили ${txt(n)} семян, из них ${b} не взошли. Сколько процентов семян взошло?`, pct(v)); }
        return t ? T(`В коробке ${a} красных и ${b} синих карандашей. Сколько процентов всех карандашей красные?`, pct(v)) : T(`Сплав состоит из ${a} г меди и ${b} г цинка. Сколько процентов меди в сплаве?`, pct(v)); }
      const a = step(r, 100, 900, 50), p = pick(r, [5, 10, 12, 15, 20, 24, 25, 30, 40]), b = step(r, 20, 600, 10), water = r() < .6, v = (a * p + (water ? 0 : b * 100)) / (a + b); if (!whole(v) || v > 50) return;
      return T(`К ${a} г ${p}-процентного раствора сахара добавили ${b} г ${water ? "воды" : "сахара"}. Сколько процентов сахара в новом растворе?`, pct(v));
    }); },
    pctChange(r, L) { return until(() => {
      if (L === 3 && r() < .3) { const [p, v] = pick(r, [[25, 20], [100, 50], [60, 37.5], [150, 60], [300, 75]]), [a, a2, b, b2] = pick(r, [["Рюкзак", "рюкзака", "пенал", "пенала"], ["Самокат", "самоката", "шлем", "шлема"], ["Торт", "торта", "пирог", "пирога"], ["Атлас", "атласа", "словарь", "словаря"]]);
        return T(`${a} дороже ${b2} на ${pct(p)}. На сколько процентов ${b} дешевле ${a2}?`, "на " + pct(v)); }
      const [w, a] = price(r), p = pick(r, L === 3 ? [25, 60, 100, 150] : [...P, 12, 8, 24]), up = L === 1 || L === 3 || r() < .3;
      if (L === 2 && r() < .5) { const n = int(r, 12, 60), m = n + (up ? 1 : -1) * n * p / 100; if (!whole(m) || p > 80 || m < 5) return; return T(`Число учеников в кружке ${up ? "увеличилось" : "уменьшилось"} с ${n} до ${m}. На сколько процентов?`, "на " + pct(p)); }
      const b = a * (100 + (up ? p : -p)) / 100; if (!whole(b) || (L < 3 && p > 60)) return;
      if (L === 3) { const v = (b - a) * 100 / b; if (!whole(v * 10)) return; return T(`Цена ${w} выросла с ${txt(a)} до ${rub(b)}, а потом снова стала ${rub(a)} На сколько процентов она снизилась во второй раз?`, "на " + pct(v)); }
      return T(`Цена ${w} ${up ? "выросла" : "снизилась"} с ${txt(a)} до ${rub(b)} На сколько процентов ${up ? "выросла" : "снизилась"} цена?`, "на " + pct(p));
    }); },
    pctDouble(r, L) { return until(() => {
      const p = pick(r, P.slice(1, 10)), q = pick(r, P.slice(1, 10)), [w, a] = price(r);
      if (L === 2) { const first = r() < .6, k = first ? (100 + p) * (100 - q) : (100 - p) * (100 + q), v = k / 100 - 100; if (!v || !whole(v * 10)) return;
        return T(`Цену ${w} сначала ${first ? "повысили" : "снизили"} на ${pct(p)}, а потом ${first ? "снизили" : "повысили"} на ${pct(q)}. Как и на сколько процентов изменилась цена по сравнению с первоначальной?`, `${v < 0 ? "снизилась" : "повысилась"} на ${pct(Math.abs(v))}`); }
      const s = r() < .5 ? 1 : -1, m = a * (100 + s * p) / 100, z = m * (100 + s * q) / 100; if (!whole(m) || !whole(z) || p > 40 || q > 40) return;
      return L === 1 ? T(`Цена ${w} была ${rub(a)} Её ${s > 0 ? "повысили" : "снизили"} на ${pct(p)}, а потом ещё на ${pct(q)}. Какой стала цена?`, rub(z))
        : T(`Цену ${w} ${s > 0 ? "повысили" : "снизили"} на ${pct(p)}, а потом ещё на ${pct(q)}, и она стала ${rub(z)} Какой была первоначальная цена?`, rub(a));
    }); },

    /* Степени */
    powMul(r, L) { return until(() => {
      const v = pick(r, ["a", "b", "x", "y", "m", "c"]), n = int(r, L === 1 ? 2 : 1, 12), m = int(r, L === 1 ? 2 : 1, 9), k = int(r, 1, 9), j = int(r, 1, 6);
      if (L === 1) { const div = r() < .5, e = div ? n - m : n + m; if (e < 2) return; return T(`$${pw(v, n)} ${div ? ":" : "*"} ${pw(v, m)}$`, `$${pw(v, e)}$`); }
      const e = n + m - k - (L === 3 ? j : 0); if (e < 2 || n === k) return;
      return T(L === 2 ? `$${pw(v, n)} * ${pw(v, m)} : ${pw(v, k)}$` : `\${${pw(v, n)} * ${pw(v, m)}|${pw(v, k)} * ${pw(v, j)}}$`, `$${pw(v, e)}$`);
    }); },
    powPow(r, L) { return until(() => {
      const v = pick(r, ["a", "b", "x", "y", "m", "c"]), n = int(r, 2, 7), m = int(r, 2, 6), k = int(r, 1, 9), i = int(r, 2, 5), j = int(r, 2, 4);
      if (L === 1) return T(`$(${v}^${n})^${m}$`, `$${v}^${n * m}$`);
      if (L === 2) { const div = r() < .5, e = n * m + (div ? -k : k); if (e < 2) return; return T(`$(${v}^${n})^${m} ${div ? ":" : "*"} ${pw(v, k)}$`, `$${pw(v, e)}$`); }
      const z = int(r, 3, 15), e = n * m + i * j - z; if (e < 2 || e > 30) return; return T(`\${(${v}^${n})^${m} * (${v}^${i})^${j}|${pw(v, z)}}$`, `$${pw(v, e)}$`);
    }); },
    powProd(r, L) { return until(() => {
      const [u, v] = pick(r, ["ab", "xy", "mn", "bc"]).split(""), c = int(r, 2, 10), n = int(r, 2, 4), i = int(r, 1, 5), j = int(r, 1, 4); if (c ** n > 1000) return;
      if (L === 1) { const two = r() < .5; return T(`$(${c}${u}${two ? v : ""})^${n}$`, `$${c ** n}${u}^${n}${two ? `${v}^${n}` : ""}$`); }
      if (L === 2) return i * j === 1 ? null : T(`$(${c}${pw(u, i)}${pw(v, j)})^${n}$`, `$${c ** n}${pw(u, i * n)}${pw(v, j * n)}$`);
      if (r() < .5) { if (c > 5) return; const k = (-c) ** n; return T(`$(-${c}${pw(u, i)}${pw(v, j)})^${n}$`, `$${k}${pw(u, i * n)}${pw(v, j * n)}$`); }
      const d = int(r, 2, 5), m = int(r, 2, 3), f = int(r, 1, 3), g = int(r, 1, 3), k = c ** n * d ** m; if (k > 1000) return;
      return T(`$(${c}${pw(u, i)}${v})^${n} * (${d}${pw(u, f)}${pw(v, g)})^${m}$`, `$${k}${pw(u, i * n + f * m)}${pw(v, n + g * m)}$`);
    }); },
    powSign(r, L) { return until(() => {
      const one = lim => until(() => { const b = int(r, 2, 10), n = int(r, 2, 5), f = int(r, 0, 2), v = b ** n; if (v > lim) return; return [[`(-${b})^${n}`, (-b) ** n], [`-${b}^${n}`, -v], [`-(-${b})^${n}`, -((-b) ** n)]][f]; });
      if (L === 1) { const [s, v] = one(1000); return T(`$${s}$`, `$${num(v)}$`); }
      const [s, v] = one(130), b = int(r, 2, 9), n = int(r, 2, 4), w = b ** n; if (w > 130) return;
      if (L === 2) { const plus = r() < .5; return plus ? T(`$${s} + (-${b})^${n}$`, `$${num(v + (-b) ** n)}$`) : T(`$${s} - ${b}^${n}$`, `$${num(v - w)}$`); }
      const c = int(r, 5, 12), sg = r() < .5 ? 1 : -1, z = v * (-b) ** n + sg * (-1) ** c; if (Math.abs(z) > 1500) return;
      return T(`$${s} * (-${b})^${n} ${sg > 0 ? "+" : "-"} (-1)^${c}$`, `$${num(z)}$`);
    }); },
    powNum(r, L) { return until(() => {
      if (L === 1) { const b = pick(r, [2, 3, 5, 7, 10]), n = int(r, 2, 12), m = int(r, 2, 9), k = int(r, 3, 18), e = n + m - k; if (e < 1 || b ** e > 1000 || n === k || m === k) return; return T(`\${${b}^${n} * ${b}^${m}|${b}^${k}}$`, `$${b ** e}$`); }
      if (L === 2) { const [b, i, j] = pick(r, [[2, 2, 3], [2, 3, 2], [2, 4, 3], [2, 3, 4], [3, 2, 3], [3, 3, 2], [5, 2, 3], [2, 5, 2]]), n = int(r, 2, 12), m = int(r, 2, 5), k = int(r, 2, 6), e = n + i * m - j * k; if (e < 0 || b ** e > 1000) return; return T(`\${${b}^${n} * ${b ** i}^${m}|${b ** j}^${k}}$`, `$${b ** e}$`); }
      const [a, b] = pick(r, [[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]), n = int(r, 4, 12), i = int(r, 2, n), j = int(r, 2, n), v = a ** (n - i) * b ** (n - j); if (i === j || v > 700) return;
      return T(`\${${a * b}^${n}|${a}^${i} * ${b}^${j}}$`, `$${v}$`);
    }); },

    /* Формулы сокращённого умножения */
    sqPlus(r, L) { return square(r, L, false); },
    sqMinus(r, L) { return square(r, L, true); },
    diffSq(r, L) { return until(() => {
      const [u, v] = pick(r, ["xy", "ab", "mn"]).split(""), a = L === 1 ? 1 : int(r, 2, 9), b = int(r, 2, 12), swap = r() < .5; if (gcd(a, b) > 1) return;
      if (L < 3) { const m = `(${poly([a, u], [-b, ""])})`, p = `(${L === 2 && r() < .5 ? poly([b, ""], [a, u]) : poly([a, u], [b, ""])})`; return T(`$${swap ? p + m : m + p}$`, `$${poly([a * a, u + "^2"], [-b * b, ""])}$`); }
      if (r() < .5) return T(`$(-${a}${u} - ${b})(${a}${u} - ${b})$`, `$${b * b} - ${a * a}${u}^2$`);
      return b > 9 ? null : T(`$(${a}${u}^2 - ${b}${v})(${b}${v} + ${a}${u}^2)$`, `$${a * a}${u}^4 - ${b * b}${v}^2$`);
    }); },
    factor(r, L) { return until(() => {
      const [u, v] = pick(r, ["xy", "ab", "mn"]).split(""), a = int(r, 2, 9), b = int(r, 2, 12), s = r() < .5 ? 1 : -1;
      if (L === 1) return T(`$${u}^2 - ${b * b}$`, `$(${u} - ${b})(${u} + ${b})$`);
      if (gcd(a, b) > 1) return;
      if (L === 2) return r() < .5 ? T(`$${a * a}${u}^2 - ${b * b}$`, `$(${a}${u} - ${b})(${a}${u} + ${b})$`) : (() => { const c = r() < .5 ? 1 : a; return T(`$${poly([c * c, u + "^2"], [2 * s * c * b, u], [b * b, ""])}$`, `$(${poly([c, u], [s * b, ""])})^2$`); })();
      const t = int(r, 0, 2), k = int(r, 2, 7);
      if (t === 0) return T(`$${k}${u}^2 - ${k * b * b}$`, `$${k}(${u} - ${b})(${u} + ${b})$`);
      if (t === 1) return b > 9 ? null : T(`$${poly([a * a, u + "^2"], [2 * s * a * b, u + v], [b * b, v + "^2"])}$`, `$(${poly([a, u], [s * b, v])})^2$`);
      return a === b ? null : T(`$(${poly([1, u], [s * a, ""])})^2 - ${b * b}$`, `$(${poly([1, u], [s * a - b, ""])})(${poly([1, u], [s * a + b, ""])})$`);
    }); },
    simplify(r, L) { return until(() => {
      const u = pick(r, ["x", "a", "y", "m"]), a = nz(r, 9, 2), b = int(r, 2, 9), sq = u + "^2", out = (q, ...t) => t.every(z => !z[0]) ? null : T(`$${q}$`, `$${poly(...t)}$`);
      if (L === 1) return r() < .5 ? out(`(${poly([1, u], [a, ""])})^2 - ${sq}`, [2 * a, u], [a * a, ""]) : out(`(${u} - ${b})(${u} + ${b}) + ${b * b + Math.abs(a)}`, [1, sq], [Math.abs(a), ""]);
      if (L === 2) return r() < .6 ? out(`(${poly([1, u], [a, ""])})^2 - (${u} - ${b})(${u} + ${b})`, [2 * a, u], [a * a + b * b, ""]) : b === Math.abs(a) ? null : out(`(${poly([1, u], [a, ""])})^2 - (${u} - ${b})^2`, [2 * a + 2 * b, u], [a * a - b * b, ""]);
      const c = int(r, 2, 5), t = r() < .5; if (gcd(c, a) > 1) return;
      return t ? out(`(${poly([c, u], [a, ""])})^2 - (${c}${u} - ${b})(${c}${u} + ${b})`, [2 * a * c, u], [a * a + b * b, ""]) : out(`(${poly([c, u], [a, ""])})^2 - ${c * c}(${u} - ${b})(${u} + ${b})`, [2 * a * c, u], [a * a + c * c * b * b, ""]);
    }); },

    /* Линейная функция */
    fnValue(r, L) { return until(() => {
      const k = L === 1 ? int(r, 2, 9) : r() < .5 ? nz(r, 9, 2) : pick(r, [.5, -.5, 1.5, -1.5, 2.5, -.2, .4]), b = nz(r, 15), x = L === 1 ? int(r, 1, 9) : nz(r, 12), y = k * x + b; if (!whole(y) || Math.abs(y) > 90) return;
      if (L === 3) return Math.abs(x) < 2 ? null : T(`График функции $y = kx ${b < 0 ? "-" : "+"} ${Math.abs(b)}$ проходит через точку $A(${x}; ${num(y)})$. Найдите $k$.`, `$k = ${num(k)}$`);
      return r() < .5 ? T(`Функция задана формулой $y = ${poly([k, "x"], [b, ""])}$. Найдите $y$, если $x = ${x}$.`, `$y = ${num(y)}$`) : T(`Функция задана формулой $y = ${poly([k, "x"], [b, ""])}$. При каком $x$ значение функции равно ${num(y).replace("-", "−")}?`, `$x = ${x}$`);
    }); },
    fnPoint(r, L) { return until(() => {
      const k = L === 1 ? int(r, 2, 6) : nz(r, 9, 2), b = nz(r, 12), f = `$y = ${poly([k, "x"], [b, ""])}$`;
      if (L < 3) { const x = L === 1 ? int(r, 1, 6) : nz(r, 12, 2), y = k * x + b, yes = r() < .5, z = yes ? y : pick(r, [-y, y + 2 * nz(r, 3), k * x - b]); if (!yes && z === y) return;
        return T(`Проходит ли график функции ${f} через точку $A(${x}; ${z})$?`, yes ? "да" : `нет, при $x = ${x}$ получается $y = ${y}$`); }
      const xs = [nz(r, 9), nz(r, 9), nz(r, 9)], on = xs.map(() => r() < .5), ys = xs.map((x, i) => k * x + b + (on[i] ? 0 : nz(r, 6))); if (new Set(xs).size < 3 || on.every(o => !o)) return;
      return T(`Какие из точек ${xs.map((x, i) => `$${"ABC"[i]}(${x}; ${ys[i]})$`).join(", ")} лежат на графике функции ${f}?`, [..."ABC"].filter((_, i) => on[i]).join(", "));
    }); },
    fnAxes(r, L) { return until(() => {
      const k = L === 1 ? int(r, 1, 6) : nz(r, 8), x0 = nz(r, 9), b = L === 1 ? -k * x0 : nz(r, 20), f = `$y = ${poly([k, "x"], [b, ""])}$`; if (Math.abs(b) > 30) return;
      if (L === 2 && (b % k === 0 || 20 % (Math.abs(k) / gcd(k, b)))) return;
      if (L < 3) return T(`Найдите точки пересечения графика функции ${f} с осями координат.`, `с осью $x$: $(${frac(-b, k)}; 0)$, с осью $y$: $(0; ${b})$`);
      const s = b * b / Math.abs(2 * k); return !whole(s * 2) ? null : T(`Прямая ${f} вместе с осями координат ограничивает треугольник. Найдите его площадь.`, `$${num(s)}$`);
    }); },
    fnCross(r, L) { return until(() => {
      const slope = () => L === 1 ? int(r, 1, 7) : L === 2 ? nz(r, 7) : pick(r, [.5, -.5, 1.5, -1.5, 2.5, .2, -.2, 2, -3, 4]), k = slope(), m = slope(), x = L === 3 ? 2 * nz(r, 5) : nz(r, 8), b = nz(r, 15), y = k * x + b, c = y - m * x;
      if (k === m || !whole(c) || !whole(y) || !Math.round(c) || Math.abs(c) > 30 || (L === 3 && whole(k) && whole(m))) return;
      return T(`Не строя графиков, найдите точку пересечения прямых $y = ${poly([k, "x"], [b, ""])}$ и $y = ${poly([m, "x"], [Math.round(c), ""])}$.`, `$(${x}; ${num(y)})$`);
    }); },
    fnFormula(r, L) { return until(() => {
      const k = L === 1 ? nz(r, 3) : L === 2 ? nz(r, 7) : r() < .7 ? nz(r, 6) : pick(r, [.5, -.5, 1.5, -1.5]), b = L === 1 ? int(r, -4, 4) : nz(r, 12), f = `$y = ${poly([k, "x"], [b, ""])}$`;
      if (L === 1) return Math.abs(k + b) > 5 ? null : T("Запишите формулу функции, график которой изображён на рисунке.", f, { fig: { k, b } });
      const x = nz(r, 8), x2 = nz(r, 8), y = k * x + b, y2 = k * x2 + b; if (!whole(y) || !whole(y2)) return;
      if (L === 2) { const c = nz(r, 12); return c === b ? null : T(`Прямая параллельна графику функции $y = ${poly([k, "x"], [c, ""])}$ и проходит через точку $A(${x}; ${y})$. Запишите её формулу.`, f); }
      return x >= x2 ? null : T(`Прямая проходит через точки $A(${x}; ${y})$ и $B(${x2}; ${y2})$. Запишите её формулу.`, f);
    }); },

    /* Математика, 6 класс */
    fracAdd(r, L) { return until(() => {
      const f = () => { const d = int(r, 2, 12), n = int(r, 1, d - 1); return gcd(n, d) > 1 ? f() : [n, d]; }, [a, b] = f(), [c, d] = f(), [e, g] = f(), s = r() < .5 ? 1 : -1, t = r() < .5 ? 1 : -1;
      if (b === d || (L === 1) !== (b % d === 0 || d % b === 0)) return;
      const D = b * d * (L === 3 ? g : 1), n = (a * d + s * c * b) * (L === 3 ? g : 1) + (L === 3 ? t * e * b * d : 0); if (n <= 0 || (L === 3 && (g === b || g === d || D / gcd(b * d, g) / gcd(b, d) > 120))) return;
      return T(`$${fr(a, b)} ${s > 0 ? "+" : "-"} ${fr(c, d)}${L === 3 ? ` ${t > 0 ? "+" : "-"} ${fr(e, g)}` : ""}$`, `$${mixed(n, D)}$`);
    }); },
    fracMul(r, L) { return until(() => mulDiv(r, L, false)); },
    fracDiv(r, L) { return until(() => mulDiv(r, L, true)); },
    fracMixed(r, L) { return until(() => {
      const b = int(r, 3, 12), d = L === 1 ? b : int(r, 2, 12), a = int(r, 1, b - 1), c = int(r, 1, d - 1), w = int(r, 3, 12), v = int(r, 1, w - 2), u = int(r, 1, 5), g = int(r, 2, 6), e = int(r, 1, g - 1);
      if (gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(e, g) > 1 || a * d >= c * b || (L > 1 && b === d) || b * d / gcd(b, d) > 60) return;
      let n = (w * b + a) * d - (v * d + c) * b, D = b * d; if (L === 3) { n = n * g + (u * g + e) * D; D *= g; if (D / gcd(b * d, g) / gcd(b, d) > 120) return; }
      return T(`$${w}&${fr(a, b)} - ${v}&${fr(c, d)}${L === 3 ? ` + ${u}&${fr(e, g)}` : ""}$`, `$${mixed(n, D)}$`);
    }); },
    negAdd(r, L) { return until(() => {
      const k = L === 2 ? 10 : 1, m = L === 2 ? 99 : 30, a = nz(r, m, 2), b = nz(r, m, 2), c = nz(r, 30, 2), d = nz(r, 30, 2); if (a * b > 0 || (k > 1 && (a % 10 === 0 || b % 10 === 0)) || a + b === 0) return;
      if (L === 3) return a > 0 || a + b + c + d === 0 ? null : T(`$${a} + ${par(b)} + ${par(c)} + ${par(d)}$`, `$${a + b + c + d}$`);
      return T(`$${num(a / k)} + ${par(b / k)}$`, `$${num((a + b) / k)}$`);
    }); },
    negSub(r, L) { return until(() => {
      const k = L === 2 ? 10 : 1, m = L === 2 ? 99 : 30, a = nz(r, m, 2), b = int(r, 2, m), c = int(r, 2, 30), d = int(r, 2, 30); if (k > 1 && (a % 10 === 0 || b % 10 === 0)) return;
      return L === 3 ? T(`$${a} - (-${b}) + (-${c}) - ${d}$`, `$${a + b - c - d}$`) : T(`$${num(a / k)} - (-${num(b / k)})$`, `$${num((a + b) / k)}$`);
    }); },
    negMul(r, L) { return until(() => {
      const a = nz(r, 12, 2), b = nz(r, 12, 2), c = nz(r, 9, 2); if (a > 0 && b > 0) return;
      if (L === 1) return r() < .5 ? T(`$${a} * ${par(b)}$`, `$${a * b}$`) : T(`$${a * b} : ${par(b)}$`, `$${a}$`);
      if (L === 2) return r() < .5 ? T(`$${a} * ${par(b)} * ${par(c)}$`, `$${a * b * c}$`) : a % 10 === 0 ? null : T(`$${num(a / 10)} * ${par(b)}$`, `$${num(a * b / 10)}$`);
      return Math.abs(a * b) > 100 ? null : T(`$${a * b} : ${par(b)} * ${par(c)}$`, `$${a * c}$`);
    }); },
    negOrder(r, L) { return until(() => {
      const a = nz(r, 20, 2), b = int(r, 2, 9), c = int(r, 2, 9), d = nz(r, 9, 2), e = nz(r, 9, 2);
      if (L === 1) return T(`$${a} + ${b} * (-${c})$`, `$${a - b * c}$`);
      if (L === 2) return b === c ? null : T(`$(${b} - ${b + c}) * ${par(d)} - ${par(e)}$`, `$${-c * d - e}$`);
      return a > 0 && d > 0 ? null : T(`$${a} * ${par(d)} - ${b} * (${e} - ${c})$`, `$${a * d - b * (e - c)}$`);
    }); },
    propEq(r, L) { return until(() => {
      const a = int(r, 2, 15), b = int(r, 2, 15), c = int(r, 2, 15), v = a * b / c; if (gcd(b, c) > 1 || a === c || (L === 1 ? !whole(v) : whole(v) || !whole(v * 10)) && L < 3) return;
      if (L === 3) { const p = nz(r, 9); return !whole(v) || v === p ? null : T(`$${fr(poly([1, "x"], [p, ""]), a)} = ${fr(b, c)}$`, `$x = ${num(v - p)}$`); }
      return r() < .5 ? T(`$${fr("x", a)} = ${fr(b, c)}$`, `$x = ${num(v)}$`) : T(`$${fr(a, "x")} = ${fr(c, b)}$`, `$x = ${num(v)}$`);
    }); },
    propDirect(r, L) { return until(() => {
      if (L === 1) { const w = pick(r, ["яблок", "груш", "винограда", "печенья"]), k = step(r, 60, 250, 10), a = int(r, 2, 5), b = int(r, 2, 9); return a === b ? null : T(`За ${a} кг ${w} заплатили ${rub(a * k)} Сколько рублей стоят ${b} кг ${w} по той же цене?`, rub(b * k)); }
      if (L === 2) { const k = int(r, 5, 10), a = step(r, 100, 400, 50), b = step(r, 100, 600, 10), u = a * k / 100, v = b * k / 100; return a === b || !whole(u) || !whole(v * 10) ? null : T(`На ${a} км пути автомобиль тратит ${u} л бензина. Сколько литров ему нужно на ${b} км?`, `${txt(v)} л`); }
      const k = pick(r, [2, 2.5, 4, 5, 7.5, 10]), a = int(r, 2, 9), b = int(r, 5, 60), v = b / k; return !whole(a * k) || !whole(v * 10) || v < 1 || v === a ? null : T(`Отрезок ${a} см на карте соответствует ${a * k} км на местности. Сколько сантиметров на карте между городами, если между ними ${b} км?`, `${txt(v)} см`);
    }); },
    propInverse(r, L) { return until(() => {
      const n = int(r, 2, 15), m = int(r, 2, 18), d = int(r, 3, 24), v = n * d / m, days = x => pl(x, "день", "дня", "дней"); 
      if (L === 2) { const s = step(r, 40, 90, 5), z = step(r, 40, 120, 5), t = int(r, 2, 9), q = s * t / z; return s === z || !whole(q * 10) || q < 1 ? null : T(`Поезд прошёл путь за ${t} ч со скоростью ${s} км/ч. За сколько часов он пройдёт этот путь со скоростью ${z} км/ч?`, `${txt(q)} ч`); }
      if (n === m || !whole(v) || v < 2) return;
      if (L === 1) return T(`${n} рабочих выполняют заказ за ${days(d)}. За сколько дней этот заказ выполнят ${m} рабочих?`, days(v));
      return m < n + 2 ? null : T(`${n} рабочих выполняют заказ за ${days(d)}. На сколько дней быстрее они справятся, если к ним присоединятся ещё ${m - n} рабочих?`, "на " + days(d - v));
    }); },

    /* Алгебра, 8 класс */
    rootCalc(r, L) { return until(() => {
      const [p, q, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = int(r, 1, 6), [a, b, c] = r() < .5 ? [p * k, q * k, h * k] : [q * k, p * k, h * k]; if (c > 30) return;
      const plus = r() < .5, root = plus ? `√(${a * a} + ${b * b})` : `√(${c * c} - ${a * a})`, v = plus ? c : b, m = int(r, 2, 12), g = int(r, 2, 5), t = int(r, 2, 9);
      if (L === 1) return T(`$${root}$`, `$${v}$`);
      if (L === 2) return T(`$${root} - ${g}√${m * m}$`, `$${v - g * m}$`);
      return T(`$√${num(t * t / 100)} * ${root} - √${m * m}$`, `$${num(t * v / 10 - m)}$`);
    }); },
    rootProd(r, L) { return until(() => {
      const m = pick(r, [2, 3, 5, 6, 7, 10]), p = int(r, 1, 9), q = int(r, 1, 6), a = m * p * p, b = m * q * q; if (p === q || a > 300) return;
      if (L === 1) return T(`$√${a} * √${b}$`, `$${m * p * q}$`);
      if (L === 2) return p % q ? null : q === 1 && p === 2 ? null : T(`$√${a} : √${b}$`, `$${p / q}$`);
      const l = [2, 3, 5, 6, 7, 10, 11], x = pick(r, l), y = pick(r, l), z = pick(r, l); return new Set([x, y, z]).size < 3 || x * y * z > 400 ? null : T(`$√${x * y} * √${y * z} * √${x * z}$`, `$${x * y * z}$`);
    }); },
    rootOut(r, L) { return until(() => {
      const m = pick(r, [2, 3, 5, 6, 7]), k = int(r, 2, 10), c = int(r, 2, 6), p = int(r, 2, 7), q = int(r, 2, 7), s = r() < .5 ? 1 : -1;
      if (L === 1) return T(`$√${k * k * m}$`, `$${k}√${m}$`);
      if (L === 2) return T(`$${c}√${k * k * m}$`, `$${c * k}√${m}$`);
      const v = k + s * p - q; return v < 1 || p === q || k === q || k === p ? null : T(`$√${k * k * m} ${s > 0 ? "+" : "-"} √${p * p * m} - √${q * q * m}$`, `$${poly([v, "√" + m])}$`);
    }); },
    rootSq(r, L) { return until(() => {
      const N = [2, 3, 5, 6, 7, 10, 11, 13], a = int(r, 2, 9), b = pick(r, N), c = int(r, 2, 5), d = pick(r, N), s = r() < .5 ? 1 : -1;
      if (L === 1) return T(`$(${s < 0 ? "-" : ""}${a}√${b})^2$`, `$${a * a * b}$`);
      if (L === 2) return b === d || a * a * b === c * c * d ? null : T(`$(${a}√${b})^2 ${s > 0 ? "+" : "-"} (${c}√${d})^2$`, `$${a * a * b + s * c * c * d}$`);
      if (r() < .5) return b === d ? null : T(`$(√${b} - √${d})(√${b} + √${d})$`, `$${b - d}$`);
      return T(`$(√${b} ${s > 0 ? "+" : "-"} ${a})^2$`, `$${poly([b + a * a, ""], [2 * s * a, "√" + b])}$`);
    }); },
    quadInc(r, L) { return until(() => {
      const a = L === 1 ? 1 : int(r, 2, 9), b = nz(r, L === 1 ? 15 : 12), c = int(r, 2, 12); if (L > 1 && gcd(a, c) > 1) return;
      if (L < 3) return r() < .5 ? T(`$${poly([a, "x^2"], [b, "x"])} = 0$`, roots([0, 1], [-b, a])) : T(`$${poly([a * a, "x^2"], [-c * c, ""])} = 0$`, roots([-c, a], [c, a]));
      const t = int(r, 0, 2); return t === 0 ? T(`$${a}x^2 = ${poly([b, "x"])}$`, roots([0, 1], [b, a])) : t === 1 ? T(`$${a * a}x^2 = ${c * c}$`, roots([-c, a], [c, a])) : T(`$${a}x^2 + ${c * a} = 0$`, roots());
    }); },
    quadDisc(r, L) { return until(() => {
      const a = L === 1 ? 1 : int(r, 2, 5), p = nz(r, 9), q = nz(r, L === 1 ? 9 : 5), b = -(a * q + p), c = p * q, U = [a, "x^2"], V = [b, "x"], W = [c, ""]; // (ax - p)(x - q)
      if (gcd(a, p) > 1 || p === a * q || !b || Math.abs(c) > 60) return;
      if (L < 3) return T(`$${poly(U, V, W)} = 0$`, roots([p, a], [q, 1]));
      if (r() < .25) { const m = nz(r, 9), n = int(r, 1, 30); return m * m - 4 * a * n >= 0 ? null : T(`$${poly(U, [m, "x"], [n, ""])} = 0$`, roots()); }
      return r() < .5 ? T(`$${poly(U, W)} = ${poly([-b, "x"])}$`, roots([p, a], [q, 1])) : T(`$${poly(U)} = ${poly([-b, "x"], [-c, ""])}$`, roots([p, a], [q, 1]));
    }); },
    quadVieta(r, L) { return until(() => {
      const p = nz(r, 9), q = nz(r, 9), e = `$${poly([1, "x^2"], [-p - q, "x"], [p * q, ""])} = 0$`; if (Math.abs(p) === Math.abs(q)) return;
      if (L === 1) return T(`Не решая уравнение ${e}, найдите сумму и произведение его корней.`, `сумма $${p + q}$, произведение $${p * q}$`);
      if (L === 2) return T(`Один из корней уравнения $x^2 + px ${p * q < 0 ? "-" : "+"} ${Math.abs(p * q)} = 0$ равен $${p}$. Найдите второй корень и число $p$.`, `второй корень $${q}$, $p = ${-p - q}$`);
      return T(`Составьте приведённое квадратное уравнение с корнями $${p}$ и $${q}$.`, e);
    }); },
    quadCount(r, L) { return until(() => {
      const a = L === 1 ? 1 : int(r, 2, 9), b = nz(r, 12), c = int(r, 1, 30), D = b * b - 4 * a * c;
      if (L === 3) { const k = Math.sqrt(4 * a * c); return !whole(k) ? null : T(`При каких $k$ уравнение $${a}x^2 + kx + ${c} = 0$ имеет ровно один корень?`, `$k = -${k}$; $k = ${k}$`); }
      const kind = int(r, 0, 2), ask = (...t) => T(`Сколько корней имеет уравнение $${poly(...t)} = 0$?`, ["ни одного", "один", "два"][kind]);
      if (kind === 1) { const k = L === 1 ? 1 : int(r, 2, 4), m = nz(r, 11); return gcd(k, m) > 1 ? null : ask([k * k, "x^2"], [2 * k * m, "x"], [m * m, ""]); }
      return kind === 0 ? D < 0 ? ask([a, "x^2"], [b, "x"], [c, ""]) : null : D > 0 ? ask([a, "x^2"], [b, "x"], [c, ""]) : null;
    }); },

    /* Геометрия, 7 класс */
    angAdj(r, L) { return until(() => {
      const a = int(r, 15, 165), d = 2 * int(r, 5, 70), k = pick(r, [2, 3, 4, 5, 8, 9]), [m, n] = pick(r, [[1, 2], [2, 3], [4, 5], [1, 5], [5, 7], [7, 8], [1, 8], [3, 7], [7, 11], [2, 7]]); if (a === 90) return;
      if (L === 1) return T(`Один из смежных углов равен ${a}°. Найдите другой угол.`, `${180 - a}°`);
      if (L === 2) return r() < .75 ? T(`Один из смежных углов на ${d}° больше другого. Найдите эти углы.`, `${90 - d / 2}° и ${90 + d / 2}°`) : T(`Один из смежных углов в ${pl(k, "раз", "раза", "раз")} больше другого. Найдите эти углы.`, `${180 / (k + 1)}° и ${180 * k / (k + 1)}°`);
      const x = 180 / (m + n); if (!whole(x)) return; return r() < .4 ? T(`Смежные углы относятся как ${m} : ${n}. Найдите эти углы.`, `${m * x}° и ${n * x}°`) : T(`Один из смежных углов равен ${a}°. Найдите угол между биссектрисой другого угла и их общей стороной.`, `${txt((180 - a) / 2)}°`);
    }); },
    angVert(r, L) { return until(() => {
      const a = int(r, 15, 165), b = 180 - a; if (a === 90) return; const all = `${a}°, ${b}°, ${a}°, ${b}°`;
      return L === 1 ? T(`Две прямые пересекаются, один из углов равен ${a}°. Найдите остальные три угла.`, `${b}°, ${a}°, ${b}°`)
        : L === 2 ? T(`Сумма двух вертикальных углов равна ${2 * a}°. Найдите все четыре угла, образованные этими прямыми.`, all) : T(`Две прямые пересекаются. Сумма трёх из четырёх углов равна ${360 - a}°. Найдите все четыре угла.`, all);
    }); },
    angPar(r, L) { return until(() => {
      const a = int(r, 20, 160), d = 2 * int(r, 5, 65), t = int(r, 0, 2); if (a === 90) return; const lead = "Две параллельные прямые пересечены секущей. ";
      if (L === 1) return T(`${lead}Один из ${["односторонних", "накрест лежащих", "соответственных"][t]} углов равен ${a}°. Найдите другой.`, `${t ? a : 180 - a}°`);
      if (L === 2) return T(`${lead}Сумма двух ${t ? "накрест лежащих" : "соответственных"} углов равна ${2 * a}°. Найдите угол, смежный с одним из них.`, `${180 - a}°`);
      const k = pick(r, [2, 3, 4, 5, 8]); return r() < .8 ? T(`${lead}Один из односторонних углов на ${d}° больше другого. Найдите эти углы.`, `${90 - d / 2}° и ${90 + d / 2}°`) : T(`${lead}Один из односторонних углов в ${pl(k, "раз", "раза", "раз")} больше другого. Найдите эти углы.`, `${180 / (k + 1)}° и ${180 * k / (k + 1)}°`);
    }); },
    triSum(r, L) { return until(() => {
      const a = int(r, 20, 110), b = int(r, 20, 110), c = 180 - a - b; if (c < 15) return;
      if (L === 1) return T(`Два угла треугольника равны ${a}° и ${b}°. Найдите третий угол.`, `${c}°`);
      if (L === 2) { const d = 2 * int(r, 3, 30), x = (180 - a - d) / 2; return !whole(x) || x < 15 ? null : T(`Один угол треугольника равен ${a}°, а из двух других один на ${d}° больше другого. Найдите эти два угла.`, `${x}° и ${x + d}°`); }
      const k = int(r, 1, 9), m = int(r, k, 9), n = int(r, m, 12), x = 180 / (k + m + n); return !whole(x) || k === n || gcd(gcd(k, m), n) > 1 || k * x < 10 ? null : T(`Углы треугольника относятся как ${k} : ${m} : ${n}. Найдите эти углы.`, `${k * x}°, ${m * x}° и ${n * x}°`);
    }); },
    triIso(r, L) { return until(() => {
      const b = int(r, 20, 80), v = 180 - 2 * b, s = int(r, 5, 25), o = int(r, 4, 30); if (b === 60) return;
      if (L === 1) return r() < .5 ? T(`В равнобедренном треугольнике угол при основании равен ${b}°. Найдите угол при вершине.`, `${v}°`) : T(`В равнобедренном треугольнике угол при вершине равен ${v}°. Найдите угол при основании.`, `${b}°`);
      if (L === 2) return o >= 2 * s || o === s ? null : r() < .5 ? T(`Периметр равнобедренного треугольника равен ${2 * s + o} см, основание равно ${o} см. Найдите боковую сторону.`, `${s} см`) : T(`Периметр равнобедренного треугольника равен ${2 * s + o} см, боковая сторона равна ${s} см. Найдите основание.`, `${o} см`);
      return r() < .5 ? T(`Внешний угол при основании равнобедренного треугольника равен ${180 - b}°. Найдите все углы треугольника.`, `${b}°, ${b}° и ${v}°`) : T(`Внешний угол при вершине равнобедренного треугольника, противолежащей основанию, равен ${180 - v}°. Найдите все углы треугольника.`, `${b}°, ${b}° и ${v}°`);
    }); },
    triExt(r, L) { return until(() => {
      const a = int(r, 20, 100), b = int(r, 20, 100), e = a + b; if (e > 165 || a === b) return;
      if (L === 1) return T(`Два угла треугольника равны ${a}° и ${b}°. Найдите внешний угол при третьей вершине.`, `${e}°`);
      if (L === 2) return T(`Внешний угол треугольника равен ${e}°, один из не смежных с ним углов равен ${a}°. Найдите второй не смежный с ним угол.`, `${b}°`);
      return a > b ? null : T(`Внешний угол треугольника равен ${e}°. Из двух не смежных с ним углов один на ${b - a}° больше другого. Найдите эти два угла.`, `${a}° и ${b}°`);
    }); },
    triRight(r, L) { return until(() => {
      const a = int(r, 10, 80), h = int(r, 3, 40), d = 2 * int(r, 3, 35); if (a === 45) return;
      if (L === 1) return T(`Один из острых углов прямоугольного треугольника равен ${a}°. Найдите другой острый угол.`, `${90 - a}°`);
      if (L === 2) return r() < .5 ? T(`В прямоугольном треугольнике один из углов равен 30°, гипотенуза равна ${2 * h} см. Найдите катет, лежащий против этого угла.`, `${h} см`) : T(`В прямоугольном треугольнике катет, лежащий против угла 30°, равен ${h} см. Найдите гипотенузу.`, `${2 * h} см`);
      return T(`Один из острых углов прямоугольного треугольника на ${d}° больше другого. Найдите эти углы.`, `${45 - d / 2}° и ${45 + d / 2}°`);
    }); }
  };
  const fr = (a, b) => `{${a}|${b}}`;
  const mixed = (n, d) => { const g = gcd(n, d); n /= g; d /= g; const w = Math.floor(n / d), k = n % d; return !k ? num(w) : w ? `${w}&${fr(k, d)}` : fr(k, d); };
  const roots = (...l) => !l.length ? "нет корней" : l.sort((a, b) => a[0] / a[1] - b[0] / b[1]).map(([n, d]) => `$x = ${frac(n, d)}$`).join("; ");
  function mulDiv(r, L, div) {
    const M = [9, 25, 12][L - 1], b = int(r, 2, M), a = int(r, 1, L === 3 ? b * 3 : b - 1), d = int(r, 2, M), c = int(r, 1, L === 3 ? d * 3 : d - 1), [n, m] = div ? [a * d, b * c] : [a * c, b * d];
    if (gcd(a, b) > 1 || gcd(c, d) > 1 || (L > 1 && (div ? gcd(a, c) === 1 || gcd(b, d) === 1 : gcd(a, d) === 1 || gcd(b, c) === 1)) || (L === 3 && (a < b || c < d || b > 12 || d > 12)) || m / gcd(n, m) > 100 || (div && a === c && b === d)) return;
    return T(`$${mixed(a, b)} ${div ? ":" : "*"} ${mixed(c, d)}$`, `$${mixed(n, m)}$`);
  }
  function square(r, L, minus) { return until(() => {
    const [u, v] = pick(r, ["xy", "ab", "mn"]).split(""), a = L === 1 ? 1 : int(r, 2, 9), b = int(r, 2, L === 1 ? 15 : 9), s = minus ? -1 : 1; if (gcd(a, b) > 1) return;
    const E = (q, ...t) => T(`$(${q})^2$`, `$${poly(...t)}$`);
    if (L < 3) return L === 2 && r() < .4 ? E(poly([b, ""], [s * a, u]), [b * b, ""], [2 * s * a * b, u], [a * a, u + "^2"]) : E(poly([a, u], [s * b, ""]), [a * a, u + "^2"], [2 * s * a * b, u], [b * b, ""]);
    if (minus) return r() < .5 ? E(`-${a}${u} - ${b}`, [a * a, u + "^2"], [2 * a * b, u], [b * b, ""]) : E(`-${a}${u} + ${b}${v}`, [a * a, u + "^2"], [-2 * a * b, u + v], [b * b, v + "^2"]);
    return r() < .5 ? E(`${a}${u} + ${b}${v}`, [a * a, u + "^2"], [2 * a * b, u + v], [b * b, v + "^2"]) : E(`${a}${u}^2 + ${b}${v}`, [a * a, u + "^4"], [2 * a * b, `${u}^2${v}`], [b * b, v + "^2"]);
  }); }

  /* [генератор, ошибка словами репетитора, что тренируем, заголовок для ученика, задания во всю ширину].
     Порядок зашит в номера вариантов: новые ошибки дописывать только в конец последней темы курса, не больше 25 на курс. */
  const EQ = "Решите уравнения.", TASK = "Решите задачи.", SIM = "Упростите выражения.", CALC = "Вычислите.", OPEN = "Раскройте скобки.", FN = "Линейная функция.";
  const ALGEBRA7 = [
    ["Линейные уравнения", [
      ["move", "Не меняет знак при переносе", "Перенос слагаемых", EQ],
      ["brackets", "Теряет минус перед скобкой", "Уравнения со скобками", EQ],
      ["divide", "Путает, что на что делить в конце", "Последний шаг: ax = b", EQ],
      ["fractions", "Ошибается с общим знаменателем", "Уравнения с дробями", EQ],
      ["special", "Не видит «нет корней» и «любое число»", "Особые случаи", EQ]]],
    ["Проценты", [
      ["pctOf", "Неверно находит процент от числа", "Процент от числа и остаток", TASK, 1],
      ["pctWhole", "Умножает там, где надо делить", "Число по его проценту", TASK, 1],
      ["pctRatio", "Делит не на целое", "Сколько процентов составляет", TASK, 1],
      ["pctChange", "Считает изменение не от той величины", "На сколько процентов изменилось", TASK, 1],
      ["pctDouble", "Складывает проценты подряд", "Два изменения подряд", TASK, 1]]],
    ["Степени", [
      ["powMul", "Перемножает показатели вместо сложения", "Умножение и деление степеней", SIM],
      ["powPow", "Складывает показатели вместо умножения", "Степень степени", SIM],
      ["powProd", "Забывает возвести коэффициент", "Степень произведения", SIM],
      ["powSign", "Путает (−2)⁴ и −2⁴", "Знак и степень", CALC],
      ["powNum", "Не приводит к одному основанию", "Вычисления со степенями", CALC]]],
    ["Формулы сокращённого умножения", [
      ["sqPlus", "Забывает удвоенное произведение", "Квадрат суммы", OPEN],
      ["sqMinus", "Путает знаки в квадрате разности", "Квадрат разности", OPEN],
      ["diffSq", "Не узнаёт разность квадратов", "Произведение суммы и разности", OPEN],
      ["factor", "Не сворачивает формулу обратно", "Разложение на множители", "Разложите на множители."],
      ["simplify", "Теряет знаки, когда формул несколько", "Упрощение выражений", SIM]]],
    ["Линейная функция", [
      ["fnValue", "Путает x и y при подстановке", "Значение функции и аргумента", FN, 1],
      ["fnPoint", "Не проверяет точку подстановкой", "Принадлежит ли точка графику", FN, 1],
      ["fnAxes", "Не находит пересечения с осями", "Пересечение с осями", FN, 1],
      ["fnCross", "Не находит общую точку прямых", "Пересечение графиков", FN, 1],
      ["fnFormula", "Не может составить формулу", "Формула по графику и точкам", FN, 1]]]
  ];
  const GEO = "Решите задачи.";
  const MATH6 = [
    ["Обыкновенные дроби", [
      ["fracAdd", "Складывает знаменатели", "Сложение и вычитание дробей", CALC],
      ["fracMul", "Умножает крест-накрест", "Умножение дробей", CALC],
      ["fracDiv", "Не переворачивает вторую дробь", "Деление дробей", CALC],
      ["fracMixed", "Не занимает единицу при вычитании", "Смешанные числа", CALC]]],
    ["Отрицательные числа", [
      ["negAdd", "Складывает числа, не глядя на знаки", "Сложение чисел с разными знаками", CALC],
      ["negSub", "Теряет два минуса подряд", "Вычитание отрицательных чисел", CALC],
      ["negMul", "Ошибается в знаке произведения", "Умножение и деление", CALC],
      ["negOrder", "Считает слева направо", "Порядок действий", CALC]]],
    ["Пропорции", [
      ["propEq", "Умножает не те члены пропорции", "Уравнение-пропорция", EQ],
      ["propDirect", "Путает, что на что делить", "Прямая пропорциональность", TASK, 1],
      ["propInverse", "Принимает обратную за прямую", "Обратная пропорциональность", TASK, 1]]]];
  const ALGEBRA8 = [
    ["Квадратные корни", [
      ["rootCalc", "Извлекает корень из каждого слагаемого", "Вычисление корней", CALC],
      ["rootProd", "Складывает числа под корнями", "Произведение и частное корней", CALC],
      ["rootOut", "Выносит множитель, не извлекая корень", "Вынесение множителя из-под корня", SIM],
      ["rootSq", "Не возводит в квадрат множитель", "Квадрат выражения с корнем", SIM]]],
    ["Квадратные уравнения", [
      ["quadInc", "Теряет второй корень", "Неполные уравнения", EQ],
      ["quadDisc", "Путает знак в дискриминанте", "Формула корней", EQ],
      ["quadVieta", "Путает знак суммы корней", "Теорема Виета", TASK, 1],
      ["quadCount", "Не смотрит на знак дискриминанта", "Число корней", TASK, 1]]]];
  const GEOMETRY7 = [
    ["Углы", [
      ["angAdj", "Считает смежные углы равными", "Смежные углы", GEO, 1],
      ["angVert", "Дополняет вертикальные углы до 180°", "Вертикальные углы", GEO, 1],
      ["angPar", "Путает накрест лежащие и односторонние", "Параллельные прямые и секущая", GEO, 1]]],
    ["Треугольники", [
      ["triSum", "Берёт сумму углов за 360°", "Сумма углов треугольника", GEO, 1],
      ["triIso", "Путает углы при основании и вершине", "Равнобедренный треугольник", GEO, 1],
      ["triExt", "Путает внешний угол с внутренним", "Внешний угол", GEO, 1],
      ["triRight", "Путает катет против 30° и гипотенузу", "Прямоугольный треугольник", GEO, 1]]]];
  /* Номер курса стоит в начале номера варианта, поэтому порядок курсов не менять. Всего их может быть 15. */
  const COURSES = [["Алгебра", 7, ALGEBRA7], ["Математика", 6, MATH6], ["Алгебра", 8, ALGEBRA8], ["Геометрия", 7, GEOMETRY7]].map(([subject, grade, topics]) => ({ subject, grade, topics }));
  const TOPICS = COURSES.flatMap((c, course) => c.topics.map(([name, list]) => ({ name, list, course })));
  const SKILLS = TOPICS.flatMap(({ name, list, course }, ti) => list.map(([gen, err, title, cmd, wide]) => ({ gen, err, name: title, cmd, wide: !!wide, topic: name, ti, course })));
  const first = COURSES.map((_, c) => SKILLS.findIndex(s => s.course === c));

  const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", MAXSEED = 2 ** 19;
  const sum = ds => ds.reduce((s, d, i) => s + d * (i + 1), 0) % 31;
  function encode({ skills, level, count, seed }) {
    const course = SKILLS[skills[0]].course; let n = BigInt(course + 1); const push = (v, bits) => { n = n << BigInt(bits) | BigInt(v); };
    push(skills.reduce((m, i) => m + 2 ** (i - first[course]), 0), 25); push(level, 2); push(count, 5); push(seed, 19);
    const ds = []; for (let i = 0; i < 11; i++) { ds.unshift(Number(n & 31n)); n >>= 5n; }
    ds.push(sum(ds)); return ds.map(d => ABC[d]).join("").replace(/(.{4})(?=.)/g, "$1-");
  }
  const LOOK = { А: "A", В: "B", С: "C", Е: "E", Н: "H", К: "K", М: "M", О: "0", Р: "P", Т: "T", Х: "X", У: "Y", З: "3", O: "0", I: "1", L: "1" };
  function decode(text) {
    const s = [...String(text).toUpperCase()].map(c => LOOK[c] || c).join("").replace(/[^0-9A-Z]/g, ""), ds = [...s].map(c => ABC.indexOf(c));
    if (ds.length !== 12 || ds.includes(-1) || sum(ds.slice(0, 11)) !== ds[11]) return null;
    let n = ds.slice(0, 11).reduce((a, d) => a << 5n | BigInt(d), 0n); const pop = bits => { const v = Number(n & (1n << BigInt(bits)) - 1n); n >>= BigInt(bits); return v; };
    const seed = pop(19), count = pop(5), level = pop(2), mask = pop(25), course = Number(n) - 1, skills = SKILLS.map((_, i) => i).filter(i => SKILLS[i].course === course && mask >> i - first[course] & 1);
    return !COURSES[course] || !level || !skills.length || count < skills.length ? null : { course, skills, level, count, seed };
  }
  function build(code) {
    const c = decode(code); if (!c) return null;
    const tasks = [], seen = new Set();
    c.skills.forEach((s, i) => { const n = Math.floor(c.count / c.skills.length) + (i < c.count % c.skills.length ? 1 : 0);
      for (let j = 0; j < n; j++) { const r = rng(mix(c.seed, s + 1, j + 1, c.level));
        const t = until(() => { const t = G[SKILLS[s].gen](r, c.level), key = t.q + JSON.stringify(t.fig || ""); if (seen.has(key)) return; seen.add(key); return t; });
        tasks.push({ skill: s, ...t }); } });
    return { ...c, code: encode(c), tasks };
  }
  const create = (skills, level, count, seed = Math.floor(Math.random() * MAXSEED)) => encode({ skills: [...skills].sort((a, b) => a - b), level, count: Math.max(count, skills.length), seed });
  const math = s => s.replace(/\{([^|{}]*)\|([^{}]*)\}/g, "\u0001$1\u0002$2\u0003").replace(/&/g, "").replace(/√\(([^()]*)\)|√(\d+(?:\.\d+)?|[a-z])/g, (_, a, b) => `√\u0004${a || b}\u0005`).replace(/(\d)\.(\d)/g, "$1,$2").replace(/-/g, "−").replace(/ ?\* ?/g, " · ")
    .replace(/[a-z]/g, "<i>$&</i>").replace(/\^(\d+)/g, "<sup>$1</sup>").replace(/\u0001/g, '<span class="fr"><span>').replace(/\u0002/g, "</span><span>").replace(/\u0003/g, "</span></span>").replace(/\u0004/g, '<span class="rt">').replace(/\u0005/g, "</span>");
  const html = s => s.replace(/\$([^$]*)\$/g, (_, m) => `<span class="m">${math(m)}</span>`);
  return { SKILLS, TOPICS, COURSES, G, MAXSEED, create, encode, decode, build, html };
})();
if (typeof module !== "undefined") module.exports = Engine;
