"use strict";
{
  const { SKILLS, TOPICS, create, decode, build, html } = Engine, $ = id => document.getElementById(id), KEY = "domashka-v1";
  const LEVELS = ["Базовый", "Средний", "Сложный"], COUNTS = [5, 10, 15, 20];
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
    level: [1, 2, 3].includes(raw.level) ? raw.level : 1, count: COUNTS.includes(raw.count) ? raw.count : 10, code: decode(raw.code || "") ? raw.code : null, marks: Array.isArray(raw.marks) ? raw.marks : [], mode: raw.mode === "check" ? "check" : "sheet" };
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
    return `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="График прямой">${g}<path d="M4 ${o}H${S - 4}m-7-4 7 4-7 4M${o} ${S - 4}V4m-4 7 4-7 4 7" fill="none" stroke="#16182b" stroke-width="1.3"/>
      <g font-size="12" fill="#16182b" font-family="Times New Roman,serif"><text x="${S - 12}" y="${o + 15}" font-style="italic">x</text><text x="${k < 0 ? o + 8 : o - 14}" y="13" font-style="italic">y</text><text x="${X(1) - 3}" y="${o + 14}">1</text><text x="${(1 - b) / k > 0 ? o - 11 : o + 6}" y="${Y(1) + 4}">1</text><text x="${o - 10}" y="${o + 13}">0</text></g>
      <path d="M${X(p[0])} ${Y(p[1])}L${X(q[0])} ${Y(q[1])}" stroke="#2f35a8" stroke-width="2.2"/></svg>`;
  }
  const groups = () => { const out = []; sheet.tasks.forEach((t, i) => { const s = SKILLS[t.skill], g = out[out.length - 1]; g && g.cmd === s.cmd ? g.items.push([i, t]) : out.push({ cmd: s.cmd, wide: s.wide, items: [[i, t]] }); }); return out; };
  const top = title => `<div class="top"><span>${title}</span><span>Вариант ${sheet.code}</span></div>`;
  const paper = () => `<div class="paper">${top(me() ? esc(me().name) : "Имя ______________________")}${groups().map(g => `<h3>${g.cmd}</h3><ol class="tasks${g.wide ? " wide" : ""}">${g.items.map(([i, t]) => `<li><b>${i + 1}.</b><div>${html(t.q)}${t.fig ? figure(t.fig) : ""}</div></li>`).join("")}</ol>`).join("")}</div>`;
  const answers = () => `<div class="paper">${top("Ответы" + (me() ? ". " + esc(me().name) : ""))}<ol class="tasks${groups().some(g => g.wide) ? " wide" : ""}">${sheet.tasks.map((t, i) => `<li><b>${i + 1}.</b><div>${html(t.a)}</div></li>`).join("")}</ol></div>`;
  const checker = () => `<div class="paper">${top("Нажмите на задания с ошибками")}<ol class="check">${sheet.tasks.map((t, i) => `<li><button data-mark="${i}" aria-pressed="${marks.has(i)}"><span class="n">${i + 1}</span><span>${html(t.q)}${t.fig ? figure(t.fig) : ""}</span><span class="a">${html(t.a)}</span></button></li>`).join("")}</ol><div class="sum" id="sum"></div></div>`;

  const tally = (tasks, wrong) => { const m = new Map(); tasks.forEach((t, i) => { const c = m.get(t.skill) || { all: 0, bad: 0 }; c.all++; if (wrong.has(i)) c.bad++; m.set(t.skill, c); }); return m; };
  function drawSum() {
    if (!$("sum")) return;
    const bad = [...tally(sheet.tasks, marks)].filter(([, c]) => c.bad);
    $("sum").innerHTML = `<h2 style="margin-top:22px">${bad.length ? `Верно ${sheet.tasks.length - marks.size} из ${sheet.tasks.length}` : "Ошибок не отмечено"}</h2>
      <ul>${bad.map(([s, c]) => `<li><span>${SKILLS[s].err}</span><b>${c.bad} из ${c.all}</b></li>`).join("")}</ul>
      <div class="row">${bad.length ? '<button class="main" data-do="fix">Собрать лист на эти ошибки</button>' : ""}${me() ? `<button data-do="save">${bad.length ? "Только сохранить проверку" : "Сохранить: всё верно"}</button>` : ""}</div>
      ${me() ? "" : '<p class="note" style="color:#575c7c">Чтобы проверка попала в историю, выберите или добавьте ученика.</p>'}`;
  }
  function drawSheet() {
    $("view").innerHTML = db.mode === "check" ? checker() : paper(); drawSum();
    $("m-sheet").setAttribute("aria-pressed", db.mode === "sheet"); $("m-check").setAttribute("aria-pressed", db.mode === "check");
  }
  function show(code, { mode = "sheet", scroll = true } = {}) {
    sheet = build(code); db.code = sheet.code; db.mode = mode; marks = new Set(rec()?.wrong || []); db.marks = [...marks]; save(); drawSheet();
    if (scroll && innerWidth <= 960) $("desk").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  /* В историю лист попадает, когда его напечатали или проверили: черновые варианты её не засоряют. */
  function record(wrong) { const s = me(); if (!s) return; let h = rec(); if (!h) s.sheets.unshift(h = { code: db.code, at: Date.now(), wrong: null, checkedAt: null }); if (wrong) { h.wrong = [...wrong].sort((a, b) => a - b); h.checkedAt = Date.now(); } save(); drawStudent(); }

  /* Ученик */
  function drawStudents() {
    $("students").innerHTML = db.students.map(s => `<button data-who="${esc(s.id)}" aria-pressed="${s.id === db.who}">${esc(s.name)}</button>`).join("");
  }
  function progress() {
    const m = new Map(); [...me().sheets].filter(h => h.wrong).sort((a, b) => a.checkedAt - b.checkedAt).forEach(h => { for (const [s, c] of tally(build(h.code).tasks, new Set(h.wrong))) m.set(s, [...(m.get(s) || []), c]); });
    return [...m].filter(([, l]) => l.some(c => c.bad)).map(([s, l]) => ({ s, l, open: l[l.length - 1].bad > 0 })).sort((a, b) => b.open - a.open);
  }
  function drawStudent() {
    const s = me();
    if (!s) { $("student").innerHTML = db.students.length ? '<div class="box"><h2>История по ученику</h2><p>Выберите ученика, чтобы увидеть его ошибки и листы.</p></div>' : '<div class="box"><h2>История по ученику</h2><p>Добавьте ученика, и здесь появятся его ошибки, результаты и все листы. Уже есть копия с другого устройства?</p><button class="link" data-do="import">Загрузить копию</button></div>'; return; }
    const pr = progress(), open = pr.filter(p => p.open);
    $("student").innerHTML = `<div class="box"><h2>${esc(s.name)}: ошибки</h2>${pr.length ? `<p class="note" style="margin:0 0 8px">Сколько заданий решено верно, от первой проверки к последней.</p><ul class="map">${pr.map(p => `<li><span>${SKILLS[p.s].err}</span><b class="${p.open ? "bad" : ""}">${p.l.slice(-4).map(c => `${c.all - c.bad} из ${c.all}`).join(" → ")}</b></li>`).join("")}</ul>${open.length ? '<div class="row" style="margin-top:12px"><button class="main" data-do="open">Собрать лист на неисправленные</button></div>' : "<p>Все найденные ошибки исправлены в последних листах.</p>"}` : `<p>${s.sheets.some(h => h.wrong) ? "В проверенных листах ошибок не было." : "Появятся после первой проверки листа."}</p>`}</div>
      <div class="box"><h2>${esc(s.name)}: листы</h2>${s.sheets.length ? `<ul class="hist">${s.sheets.map(h => { const c = decode(h.code); return `<li><span>${day(h.at)}, ${h.wrong ? `верно ${c.count - h.wrong.length} из ${c.count}` : "не проверен"}<small>${h.code}, ${LEVELS[c.level - 1].toLowerCase()}, ${plural(c.count, "задание", "задания", "заданий")}</small></span><button class="link" data-show="${h.code}">${h.wrong ? "Открыть" : "Проверить"}</button><button class="link" data-drop="${h.code}">Удалить</button></li>`; }).join("")}</ul>` : "<p>Лист появится здесь, когда вы его напечатаете или проверите.</p>"}
      <div class="row" style="margin-top:12px;gap:4px 20px"><button class="link" data-do="export">Скачать копию истории</button><button class="link" data-do="import">Загрузить копию</button><button class="link" data-do="forget">Удалить ученика</button></div></div>`;
  }

  /* Панель выбора */
  $("errs").innerHTML = TOPICS.map(([name], ti) => `<details data-ti="${ti}"><summary>${name}<b></b></summary><div class="errs"><button type="button" class="link" data-all="${ti}"></button>${SKILLS.map((s, i) => s.ti === ti ? `<label><input type="checkbox" id="s${i}" data-skill="${i}"><span>${s.err}<small>${s.name}</small></span></label>` : "").join("")}</div></details>`).join("");
  function drawPicked(expand) {
    SKILLS.forEach((_, i) => $("s" + i).checked = db.picked.includes(i));
    document.querySelectorAll("details").forEach((d, ti) => { const ids = SKILLS.map((_, i) => i).filter(i => SKILLS[i].ti === ti), n = ids.filter(i => db.picked.includes(i)).length; d.querySelector("b").textContent = n ? `отмечено ${n}` : ""; d.querySelector("[data-all]").textContent = n === ids.length ? "Снять всю тему" : "Отметить всю тему"; if (expand) d.open = n > 0; });
    $("level").innerHTML = LEVELS.map((t, i) => `<button type="button" id="lv${i + 1}" data-level="${i + 1}" aria-pressed="${db.level === i + 1}">${t}</button>`).join("");
    $("count").innerHTML = COUNTS.map(n => `<button type="button" id="ct${n}" data-count="${n}" aria-pressed="${db.count === n}">${n}</button>`).join("");
    const n = Math.max(db.count, db.picked.length); $("make").disabled = !db.picked.length;
    $("make").textContent = db.picked.length ? `Собрать лист: ${plural(n, "задание", "задания", "заданий")}` : "Отметьте хотя бы одну ошибку";
  }
  const makeFor = skills => { db.picked = [...skills]; drawPicked(true); show(create(db.picked, db.level, db.count)); };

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
    fix() { const bad = [...tally(sheet.tasks, marks)].filter(([, c]) => c.bad).map(([s]) => s); record(marks); db.level = sheet.level; makeFor(bad); say(me() ? "Проверка сохранена, новый лист готов." : "Новый лист готов."); },
    save() { record(marks); say("Проверка сохранена."); },
    open() { makeFor(progress().filter(p => p.open).map(p => p.s)); say("Новый лист готов."); },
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
    else if (d.level) { db.level = +d.level; save(); drawPicked(); $("lv" + d.level).focus(); }
    else if (d.count) { db.count = +d.count; save(); drawPicked(); $("ct" + d.count).focus(); }
    else if (d.mark) { const i = +d.mark; marks.has(i) ? marks.delete(i) : marks.add(i); b.setAttribute("aria-pressed", marks.has(i)); db.marks = [...marks]; save(); drawSum(); }
    else if (d.show) { show(d.show, { mode: "check", scroll: false }); $("desk").scrollIntoView(); }
    else if (d.drop) sure(b, () => { const s = me(); s.sheets = s.sheets.filter(h => h.code !== d.drop); save(); drawStudent(); });
    else if (d.do) DO[d.do](b);
  });
  document.addEventListener("change", e => { const s = e.target.dataset?.skill; if (s === undefined) return; db.picked = e.target.checked ? [...db.picked, +s] : db.picked.filter(i => i !== +s); save(); drawPicked(); });
  $("add").addEventListener("submit", e => { e.preventDefault(); const name = $("name").value.trim(); if (!name) return $("name").focus(); const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); db.students.push({ id, name, sheets: [] }); $("name").value = ""; selectWho(id); });
  $("open").addEventListener("submit", e => { e.preventDefault(); const c = decode($("code").value); if (!c) { $("code").focus(); return say("Такого номера нет. Проверьте, все ли 12 знаков введены верно."); } $("code").value = ""; show(Engine.encode(c)); say("Вариант открыт."); });
  $("make").addEventListener("click", () => show(create(db.picked, db.level, db.count)));
  $("again").addEventListener("click", () => show(create(sheet.skills, sheet.level, sheet.count), { scroll: false }));
  $("m-sheet").addEventListener("click", () => { db.mode = "sheet"; save(); drawSheet(); });
  $("m-check").addEventListener("click", () => { db.mode = "check"; save(); drawSheet(); });
  $("p-tasks").addEventListener("click", () => print("tasks"));
  $("p-ans").addEventListener("click", () => print("answers"));

  if (!db.picked.length) db.picked = [0, 1];
  const draft = db.marks; drawPicked(true); drawStudents();
  show(db.code || create(db.picked, db.level, db.count), { mode: db.mode, scroll: false });
  marks = new Set(draft.filter(i => Number.isInteger(i) && i < sheet.tasks.length)); db.marks = [...marks]; save(); drawSheet(); drawStudent();
}
