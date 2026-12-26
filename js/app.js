"use strict";
{
  const { SKILLS, TOPICS, COURSES, create, decode, build, html } = Engine, $ = id => document.getElementById(id), KEY = "domashka-v1";
  const LEVELS = ["Базовый", "Средний", "Сложный"], COUNTS = [5, 10, 15, 20];
  const TABS = [["$x = ?$", "Уравнения"], ["%", "Проценты"], ["$a^2$", "Степени"], ["$(a+b)^2$", "Формулы"], ["$y = kx$", "Функция"],
    ["½", "Дроби"], ["$-5$", "Числа с минусом"], ["$a : b$", "Пропорции"], ["$√a$", "Корни"], ["$x^2$", "Уравнения"], ["∠", "Углы"], ["△", "Треугольники"]];
  /* Как ошибка выглядит в тетради. Все записи здесь намеренно неверные. Порядок как в каталоге ошибок. */
  const WRONG = ["$3x + 5 = 11$ → $3x = 11 + 5$", "$5 - (x - 2) = 5 - x - 2$", "$8x = 2$ → $x = 4$", "${x|2} + {x|3} = {x|5}$", "$0x = 5$ → $x = 0$",
    "20% от 50 = 2,5", "30% числа = 60 → число 18", "6 г меди и 4 г цинка → меди 150%", "со 100 до 80 → на 25% меньше", "+20%, потом −20% → цена та же",
    "$a^2 * a^3 = a^6$", "$(a^2)^3 = a^5$", "$(2a)^3 = 2a^3$", "$-2^4 = 16$", "$2^3 * 4^2 = 8^5$",
    "$(a + 3)^2 = a^2 + 9$", "$(a - 3)^2 = a^2 - 6a - 9$", "$(a - 3)(a + 3) = a^2 + 9$", "$x^2 - 25 = (x - 5)^2$", "$5 - (a - 3)^2 = 5 - a^2 - 6a + 9$",
    "$y = 2x + 1$, $y = 5$ → $x = 11$", "$A(2; 5)$ лежит на $y = x + 2$", "$y = 2x - 6$ → ось $x$ в $(-6; 0)$", "$y = x + 1$, $y = 3x - 3$ → $(2; 0)$", "$(0; 3)$, $(1; 5)$ → $y = 3x + 2$",
    "${1|2} + {1|3} = {2|5}$", "${2|3} * {4|5} = {10|12}$", "${2|3} : {4|5} = {8|15}$", "$5&{1|4} - 2&{3|4} = 3&{2|4}$",
    "$-7 + 3 = -10$", "$5 - (-3) = 2$", "$-4 * (-5) = -20$", "$-2 + 3 * (-4) = -4$",
    "${x|6} = {5|3}$ → $x = 3.6$", "3 кг за 240 руб. → 5 кг за 144 руб.", "3 рабочих за 8 дней → 6 за 16 дней",
    "$√(9 + 16) = 3 + 4$", "$√2 * √8 = √10$", "$√18 = 9√2$", "$(3√2)^2 = 6$",
    "$x^2 = 5x$ → $x = 5$", "$x^2 - 3x - 4 = 0$ → $D = 9 - 16$", "$x^2 - 5x + 6 = 0$ → $-2$ и $-3$", "$x^2 + 2x + 5 = 0$ → два корня",
    "угол 40° → смежный тоже 40°", "угол 40° → вертикальный 140°", "односторонние углы 70° и 70°",
    "углы 50° и 60° → третий 250°", "при вершине 40° → при основании 40°", "углы 50° и 60° → внешний 70°", "гипотенуза 10 см → катет против 30° 20 см"];
  const SUBJECTS = ["Математика", "Алгебра", "Геометрия"], label = c => `${COURSES[c].subject}, ${COURSES[c].grade} класс`;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const plural = (n, a, b, c) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c}`;
  const day = t => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

  /* Хранилище */
  function cleanStudents(list) {
    return (Array.isArray(list) ? list : []).filter(s => s && typeof s.name === "string" && s.name.trim()).map(s => ({
      id: String(s.id || Math.random().toString(36).slice(2)), name: s.name.trim().slice(0, 40),
      sheets: (Array.isArray(s.sheets) ? s.sheets : []).filter(h => h && decode(h.code)).map(h => ({ code: h.code, at: +h.at || Date.now(), checkedAt: +h.checkedAt || null,
        wrong: Array.isArray(h.wrong) ? h.wrong.filter(i => Number.isInteger(i) && i >= 0 && i < decode(h.code).count) : null })) }));
  }
  let raw = {}, canSave = true; try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const db = { students: cleanStudents(raw.students), who: raw.who || null, picked: (Array.isArray(raw.picked) ? raw.picked : [0, 1]).filter(i => SKILLS[i]),
    level: [1, 2, 3].includes(raw.level) ? raw.level : 1, count: COUNTS.includes(raw.count) ? raw.count : 10, code: decode(raw.code || "") ? raw.code : null, marks: Array.isArray(raw.marks) ? raw.marks : [], mode: raw.mode === "check" ? "check" : "sheet", topic: TOPICS[raw.topic] ? raw.topic : 0, course: 0, bags: {} };
  /* Один лист собирается из заданий одного курса; отмеченное в других курсах ждёт в bags. */
  db.course = db.picked.length ? SKILLS[db.picked[0]].course : COURSES[raw.course] ? raw.course : 0;
  db.picked = db.picked.filter(i => SKILLS[i].course === db.course);
  COURSES.forEach((_, c) => db.bags[c] = (Array.isArray(raw.bags?.[c]) ? raw.bags[c] : []).filter(i => SKILLS[i]?.course === c));
  if (TOPICS[db.topic].course !== db.course) db.topic = TOPICS.findIndex(t => t.course === db.course);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { if (canSave) { canSave = false; say("Браузер не даёт сохранять данные: история пропадёт после закрытия страницы."); } } };
  const me = () => db.students.find(s => s.id === db.who) || null;
  const rec = () => me()?.sheets.find(h => h.code === db.code);
  let sheet = null, marks = new Set();

  let timer; function say(t) { $("msg").textContent = t; $("msg").hidden = false; clearTimeout(timer); timer = setTimeout(() => $("msg").hidden = true, 7000); }

  /* Лист */
  function figure({ k, b }) {
    const S = 210, u = 19, o = S / 2, X = x => o + x * u, Y = y => o - y * u; let g = "";
    for (let i = -5; i <= 5; i++) g += `<path d="M${X(i)} ${Y(5)}V${Y(-5)}M${X(-5)} ${Y(i)}H${X(5)}" stroke="#b9c6dd" stroke-width="${i ? .7 : 0}"/>`;
    const ends = [[-5.2, k * -5.2 + b], [5.2, k * 5.2 + b], [(5.2 - b) / k, 5.2], [(-5.2 - b) / k, -5.2]].filter(([x, y]) => Math.abs(x) <= 5.201 && Math.abs(y) <= 5.201).sort((p, q) => p[0] - q[0]), p = ends[0], q = ends[ends.length - 1];
    return `<svg class="fig" viewBox="0 0 ${S} ${S}" role="img" aria-label="График прямой">${g}<path d="M4 ${o}H${S - 4}m-7-4 7 4-7 4M${o} ${S - 4}V4m-4 7 4-7 4 7" fill="none" stroke="#16182b" stroke-width="1.3"/>
      <g font-size="12" fill="#16182b" font-family="Times New Roman,serif"><text x="${S - 12}" y="${o + 15}" font-style="italic">x</text><text x="${k < 0 ? o + 8 : o - 14}" y="13" font-style="italic">y</text><text x="${X(1) - 3}" y="${o + 14}">1</text><text x="${(1 - b) / k > 0 ? o - 11 : o + 6}" y="${Y(1) + 4}">1</text><text x="${o - 10}" y="${o + 13}">0</text></g>
      <path d="M${X(p[0])} ${Y(p[1])}L${X(q[0])} ${Y(q[1])}" stroke="#2f35a8" stroke-width="2.2"/></svg>`;
  }
  const groups = () => { const out = []; sheet.tasks.forEach((t, i) => { const s = SKILLS[t.skill], g = out[out.length - 1]; g && g.cmd === s.cmd ? g.items.push([i, t]) : out.push({ cmd: s.cmd, wide: s.wide, items: [[i, t]] }); }); return out; };
  const top = title => `<div class="top"><span>${title}</span><span>Вариант ${sheet.code}</span></div>`;
  const paper = () => `<div class="paper">${top(me() ? esc(me().name) : "Имя ______________________")}${groups().map(g => `<h3>${g.cmd}</h3><ol class="tasks${g.wide ? " wide" : ""}">${g.items.map(([i, t]) => `<li><b>${i + 1}.</b><div>${html(t.q)}${t.fig ? figure(t.fig) : ""}</div></li>`).join("")}</ol>`).join("")}</div>`;
  const answers = () => `<div class="paper">${top("Ответы" + (me() ? ". " + esc(me().name) : ""))}<ol class="tasks${groups().some(g => g.wide) ? " wide" : ""}">${sheet.tasks.map((t, i) => `<li><b>${i + 1}.</b><div>${html(t.a)}</div></li>`).join("")}</ol></div>`;
  const checker = () => `<div class="paper">${top("Нажмите на задания с ошибками")}<ol class="check">${sheet.tasks.map((t, i) => `<li><button data-mark="${i}" aria-pressed="${marks.has(i)}"><span class="n">${i + 1}<svg class="ring" viewBox="0 0 50 42" aria-hidden="true"><path pathLength="1" d="M35 5C19-1 4 8 5 21s17 19 30 15 15-17 8-26S22 1 13 8"/></svg></span><span>${html(t.q)}${t.fig ? figure(t.fig) : ""}</span><span class="a">${html(t.a)}</span></button></li>`).join("")}</ol><div class="sum" id="sum"></div></div>`;

  const tally = (tasks, wrong) => { const m = new Map(); tasks.forEach((t, i) => { const c = m.get(t.skill) || { all: 0, bad: 0 }; c.all++; if (wrong.has(i)) c.bad++; m.set(t.skill, c); }); return m; };
  function drawSum() {
    if (!$("sum")) return;
    const bad = [...tally(sheet.tasks, marks)].filter(([, c]) => c.bad);
    $("sum").innerHTML = `<h2>${bad.length ? `Верно ${sheet.tasks.length - marks.size} из ${sheet.tasks.length}` : "Ошибок не отмечено"}</h2>
      <div class="dots" aria-hidden="true">${sheet.tasks.map((_, i) => `<i${marks.has(i) ? ' class="x"' : ""}></i>`).join("")}</div>
      <ul>${bad.map(([s, c]) => `<li><span>${SKILLS[s].err}</span><b>${c.bad} из ${c.all}</b></li>`).join("")}</ul>
      <div class="row">${bad.length ? '<button class="main" data-do="fix">Собрать лист на эти ошибки</button>' : ""}${me() ? `<button data-do="save">${bad.length ? "Только сохранить проверку" : "Сохранить: всё верно"}</button>` : ""}</div>
      ${me() ? "" : '<p class="note" style="color:#575c7c">Чтобы проверка попала в историю, выберите или добавьте ученика.</p>'}`;
  }
  function drawSheet() {
    $("view").innerHTML = db.mode === "check" ? checker() : paper(); drawSum();
    $("m-sheet").setAttribute("aria-pressed", db.mode === "sheet"); $("m-check").setAttribute("aria-pressed", db.mode === "check");
  }
  const lay = () => { const v = $("view"); v.classList.remove("new"); void v.offsetWidth; v.classList.add("new"); };
  function show(code, { mode = "sheet", scroll = true } = {}) {
    sheet = build(code); db.code = sheet.code; db.mode = mode; marks = new Set(rec()?.wrong || []); db.marks = [...marks]; save(); drawSheet(); lay();
    if (scroll && innerWidth <= 900) $("desk").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  /* В историю лист попадает, когда его напечатали или проверили: черновые варианты её не засоряют. */
  function record(wrong) { const s = me(); if (!s) return; let h = rec(); if (!h) s.sheets.unshift(h = { code: db.code, at: Date.now(), wrong: null, checkedAt: null }); if (wrong) { h.wrong = [...wrong].sort((a, b) => a - b); h.checkedAt = Date.now(); } save(); drawStudent(); }

  /* Ученик */
  function drawStudents() {
    $("students").innerHTML = db.students.map(s => `<button data-who="${esc(s.id)}" aria-pressed="${s.id === db.who}"><i aria-hidden="true">${esc([...s.name][0].toUpperCase())}</i>${esc(s.name)}</button>`).join("");
  }
  function progress() {
    const m = new Map(); [...me().sheets].filter(h => h.wrong).sort((a, b) => a.checkedAt - b.checkedAt).forEach(h => { for (const [s, c] of tally(build(h.code).tasks, new Set(h.wrong))) m.set(s, [...(m.get(s) || []), c]); });
    return [...m].filter(([, l]) => l.some(c => c.bad)).map(([s, l]) => ({ s, l, open: l[l.length - 1].bad > 0 })).sort((a, b) => b.open - a.open);
  }
  function drawStudent() {
    const s = me();
    if (!s) { $("student").innerHTML = db.students.length ? '<div class="box card"><h2>История по ученику</h2><p>Выберите ученика, чтобы увидеть его ошибки и листы.</p></div>' : '<div class="box card"><h2>История по ученику</h2><p>Добавьте ученика, и здесь появятся его ошибки, результаты и все листы. Имена и история хранятся только в этом браузере. Уже есть копия с другого устройства?</p><button class="link" data-do="import">Загрузить копию</button></div>'; return; }
    const pr = progress(), open = pr.filter(p => p.open);
    $("student").innerHTML = `<div class="box card"><h2>${esc(s.name)}: ошибки</h2>${pr.length ? `<p class="note" style="margin:0 0 8px">Сколько заданий решено верно, от первой проверки к последней.</p><ul class="map">${pr.map(p => `<li><span>${SKILLS[p.s].err}</span><span class="bars" aria-hidden="true">${p.l.slice(-4).map(c => `<i style="--p:${Math.round((c.all - c.bad) / c.all * 100)}%"></i>`).join("")}</span><b class="${p.open ? "bad" : ""}">${p.l.slice(-4).map(c => `${c.all - c.bad} из ${c.all}`).join(" → ")}</b></li>`).join("")}</ul>${open.length ? '<div class="row" style="margin-top:12px">' + [...new Set(open.map(p => SKILLS[p.s].course))].map((c, _, all) => `<button class="main" data-do="open" data-course="${c}">Собрать лист на неисправленные${all.length > 1 ? `: ${label(c).toLowerCase()}` : ""}</button>`).join("") + "</div>" : "<p>Все найденные ошибки исправлены в последних листах.</p>"}` : `<p>${s.sheets.some(h => h.wrong) ? "В проверенных листах ошибок не было." : "Появятся после первой проверки листа."}</p>`}</div>
      <div class="box card"><h2>${esc(s.name)}: листы</h2>${s.sheets.length ? `<ul class="hist">${s.sheets.map(h => { const c = decode(h.code); return `<li><span>${day(h.at)}, ${h.wrong ? `верно ${c.count - h.wrong.length} из ${c.count}` : "не проверен"}<small>${label(c.course)}, ${LEVELS[c.level - 1].toLowerCase()}, ${plural(c.count, "задание", "задания", "заданий")}, номер ${h.code}</small></span><button class="link" data-show="${h.code}">${h.wrong ? "Открыть" : "Проверить"}</button><button class="link" data-drop="${h.code}">Удалить</button></li>`; }).join("")}</ul>` : "<p>Лист появится здесь, когда вы его напечатаете или проверите.</p>"}
      <p class="note">История хранится только в этом браузере. Чтобы не потерять её, иногда скачивайте копию.</p><div class="row" style="margin-top:4px;gap:4px 20px"><button class="link" data-do="export">Скачать копию истории</button><button class="link" data-do="import">Загрузить копию</button><button class="link" data-do="forget">Удалить ученика</button></div></div>`;
  }

  /* Панель выбора */
  $("topics").innerHTML = TABS.map(([sign, name], ti) => `<button type="button" id="t${ti}" data-topic="${ti}"><span aria-hidden="true">${html(sign)}</span><span>${name}</span><b hidden></b></button>`).join("");
  $("errs").innerHTML = TOPICS.map(({ name }, ti) => `<div class="errs" id="e${ti}" role="group" aria-label="${name}">${SKILLS.map((s, i) => s.ti === ti ? `<label class="err"><input type="checkbox" id="s${i}" data-skill="${i}"><svg class="tick" viewBox="0 0 26 26" aria-hidden="true"><path pathLength="1" d="m6 13 5 7L23 1"/></svg><span>${s.name}<em>${s.err}</em></span><small>${html(WRONG[i])}</small></label>` : "").join("")}<div><button type="button" class="link" data-all="${ti}"></button></div></div>`).join("");
  function drawPicked(expand) {
    if (expand && db.picked.length && !db.picked.some(i => SKILLS[i].ti === db.topic)) db.topic = SKILLS[db.picked[0]].ti;
    const now = COURSES[db.course];
    $("subject").innerHTML = SUBJECTS.map((n, i) => `<button type="button" id="sb${i}" data-subject="${i}" aria-pressed="${n === now.subject}">${n}</button>`).join("");
    $("grade").innerHTML = COURSES.map((c, i) => ({ ...c, i })).filter(c => c.subject === now.subject).sort((a, b) => a.grade - b.grade).map(c => `<button type="button" id="gr${c.i}" data-course="${c.i}" aria-pressed="${c.i === db.course}">${c.grade} класс</button>`).join("");
    SKILLS.forEach((_, i) => $("s" + i).checked = db.picked.includes(i));
    TOPICS.forEach((_, ti) => { const n = db.picked.filter(i => SKILLS[i].ti === ti).length, badge = $("t" + ti).querySelector("b");
      $("t" + ti).hidden = TOPICS[ti].course !== db.course; $("t" + ti).setAttribute("aria-pressed", ti === db.topic); badge.hidden = !n; badge.textContent = n; $("e" + ti).hidden = ti !== db.topic;
      $("e" + ti).querySelector("[data-all]").textContent = n === SKILLS.filter(s => s.ti === ti).length ? "Снять всю тему" : "Отметить всю тему"; });
    $("picked").innerHTML = db.picked.length ? `<span>${plural(db.picked.length, "вид заданий отмечен", "вида заданий отмечены", "видов заданий отмечено")}</span><button type="button" class="link" data-do="none">Снять все</button>` : "";
    $("level").innerHTML = LEVELS.map((t, i) => `<button type="button" id="lv${i + 1}" data-level="${i + 1}" aria-pressed="${db.level === i + 1}">${t}</button>`).join("");
    $("count").innerHTML = COUNTS.map(n => `<button type="button" id="ct${n}" data-count="${n}" aria-pressed="${db.count === n}">${n}</button>`).join("");
    const n = Math.max(db.count, db.picked.length); $("make").disabled = !db.picked.length;
    $("make").textContent = db.picked.length ? `Собрать лист: ${plural(n, "задание", "задания", "заданий")}` : "Отметьте хотя бы одно задание";
  }
  function setCourse(c) { if (c === db.course) return; db.bags[db.course] = db.picked; db.course = c; db.picked = db.bags[c]; db.topic = db.picked.length ? SKILLS[db.picked[0]].ti : TOPICS.findIndex(t => t.course === c); }
  /* Поиск идёт по всем предметам: слова запроса ищутся как начала слов в названии, ошибке, теме и курсе */
  const INDEX = SKILLS.map(s => ` ${s.name} ${s.err} ${s.topic} ${label(s.course)}`.toLowerCase().replace(/ё/g, "е").replace(/[«»,:()]/g, " "));
  function drawFound() {
    const words = $("find").value.toLowerCase().replace(/ё/g, "е").split(/[\s,]+/).filter(Boolean); $("browse").hidden = words.length > 0; $("found").hidden = !words.length; if (!words.length) return;
    const hits = INDEX.map((t, i) => i).filter(i => words.every(w => INDEX[i].includes(" " + (w.length > 4 ? w.slice(0, -1) : w))));
    $("found").innerHTML = hits.length ? hits.map(i => `<button type="button" class="hit" data-go="${i}"><span>${SKILLS[i].name}<em>${label(SKILLS[i].course)}: ${SKILLS[i].topic.toLowerCase()}</em></span></button>`).join("") : "<p>Ничего не нашлось. Попробуйте «дроби», «корни» или «углы».</p>";
  }
  const makeFor = skills => { setCourse(SKILLS[skills[0]].course); db.picked = [...skills]; drawPicked(true); show(create(db.picked, db.level, db.count)); };

  function print(what) {
    const was = document.title; $("print").innerHTML = what === "tasks" ? paper() : answers();
    document.title = `${what === "tasks" ? "Домашка" : "Ответы"} ${me() ? me().name + " " : ""}${sheet.code}`;
    addEventListener("afterprint", () => document.title = was, { once: true }); record(); window.print();
  }
  function selectWho(id) {
    const had = me(); db.who = id; const h = rec();
    if (h) marks = new Set(h.wrong || []); else if (had) marks = new Set();
    db.marks = [...marks]; save(); drawStudents(); drawSheet(); drawStudent();
  }
  const sure = (b, f) => { if (b.dataset.sure) return f(); b.dataset.sure = 1; const t = b.textContent; b.textContent = "Точно удалить?"; setTimeout(() => { if (b.isConnected) { b.textContent = t; delete b.dataset.sure; } }, 4000); };

  const DO = {
    none() { db.picked = []; save(); drawPicked(); $("t" + db.topic).focus(); },
    fix() { const bad = [...tally(sheet.tasks, marks)].filter(([, c]) => c.bad).map(([s]) => s); record(marks); db.level = sheet.level; makeFor(bad); say(me() ? "Проверка сохранена, новый лист готов." : "Новый лист готов."); },
    save() { record(marks); say("Проверка сохранена."); },
    open(b) { makeFor(progress().filter(p => p.open && SKILLS[p.s].course === +b.dataset.course).map(p => p.s)); say("Новый лист готов."); },
    forget(b) { sure(b, () => { db.students = db.students.filter(s => s.id !== db.who); selectWho(null); }); },
    export() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ students: db.students })], { type: "application/json" })); a.download = "istoriya-uchenikov.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); },
    import() { const f = document.createElement("input"); f.type = "file"; f.accept = ".json,application/json"; f.onchange = async () => {
      let list = []; try { list = cleanStudents(JSON.parse(await f.files[0].text()).students); } catch {}
      if (!list.length) return say("В этом файле нет истории учеников.");
      for (const s of list) { const old = db.students.find(o => o.id === s.id); if (!old) { db.students.push(s); continue; }
        for (const h of s.sheets) { const o = old.sheets.find(z => z.code === h.code); if (!o) old.sheets.push(h); else if ((h.checkedAt || 0) > (o.checkedAt || 0)) Object.assign(o, h); } old.sheets.sort((a, b) => b.at - a.at); }
      selectWho(db.who || list[0].id); say(`Загружено: ${plural(list.length, "ученик", "ученика", "учеников")}.`); }; f.click(); }
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.who) selectWho(d.who === db.who ? null : d.who);
    else if (d.all) { const ids = SKILLS.map((_, i) => i).filter(i => SKILLS[i].ti === +d.all), full = ids.every(i => db.picked.includes(i)); db.picked = db.picked.filter(i => !ids.includes(i)).concat(full ? [] : ids); save(); drawPicked(); }
    else if (d.subject) { const n = SUBJECTS[d.subject], g = COURSES[db.course]; if (n !== g.subject) { const own = COURSES.map((c, i) => ({ ...c, i })).filter(c => c.subject === n); setCourse((own.find(c => c.grade === g.grade) || own[0]).i); } save(); drawPicked(); $("sb" + d.subject).focus(); }
    else if (d.course && !d.do) { setCourse(+d.course); save(); drawPicked(); $("gr" + d.course).focus(); }
    else if (d.go) { const i = +d.go; setCourse(SKILLS[i].course); if (!db.picked.includes(i)) db.picked = [...db.picked, i]; db.topic = SKILLS[i].ti; $("find").value = ""; save(); drawFound(); drawPicked(); $("s" + i).focus(); }
    else if (d.topic) { db.topic = +d.topic; save(); drawPicked(); }
    else if (d.level) { db.level = +d.level; save(); drawPicked(); $("lv" + d.level).focus(); }
    else if (d.count) { db.count = +d.count; save(); drawPicked(); $("ct" + d.count).focus(); }
    else if (d.mark) { const i = +d.mark; marks.has(i) ? marks.delete(i) : marks.add(i); b.setAttribute("aria-pressed", marks.has(i)); db.marks = [...marks]; save(); drawSum(); }
    else if (d.show) { show(d.show, { mode: "check", scroll: false }); $("desk").scrollIntoView(); }
    else if (d.drop) sure(b, () => { const s = me(); s.sheets = s.sheets.filter(h => h.code !== d.drop); save(); drawStudent(); });
    else if (d.do) DO[d.do](b);
  });
  document.addEventListener("change", e => { const s = e.target.dataset?.skill; if (s === undefined) return; db.picked = e.target.checked ? [...db.picked, +s] : db.picked.filter(i => i !== +s); save(); drawPicked(); });
  $("find").addEventListener("input", drawFound);
  $("add").addEventListener("submit", e => { e.preventDefault(); const name = $("name").value.trim(); if (!name) return $("name").focus(); const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); db.students.push({ id, name, sheets: [] }); $("name").value = ""; selectWho(id); });
  $("open").addEventListener("submit", e => { e.preventDefault(); const c = decode($("code").value); if (!c) { $("code").focus(); return say("Такого номера нет. Проверьте, все ли 12 знаков введены верно."); } $("code").value = ""; show(Engine.encode(c)); say("Вариант открыт."); });
  $("make").addEventListener("click", () => show(create(db.picked, db.level, db.count)));
  $("again").addEventListener("click", () => show(create(sheet.skills, sheet.level, sheet.count), { scroll: false }));
  $("m-sheet").addEventListener("click", () => { db.mode = "sheet"; save(); drawSheet(); });
  $("m-check").addEventListener("click", () => { db.mode = "check"; save(); drawSheet(); });
  $("p-tasks").addEventListener("click", () => print("tasks"));
  $("p-ans").addEventListener("click", () => print("answers"));

  if (!db.picked.length && !db.code) { db.course = 0; db.topic = 0; db.picked = [0, 1]; }
  const draft = db.marks; drawPicked(true); drawStudents();
  show(db.code || create(db.picked, db.level, db.count), { mode: db.mode, scroll: false });
  marks = new Set(draft.filter(i => Number.isInteger(i) && i < sheet.tasks.length)); db.marks = [...marks]; save(); drawSheet(); drawStudent();
}
