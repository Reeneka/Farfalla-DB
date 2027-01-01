const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;'
}[c]));

let tl = 'en';
let level = 10;
let sort = ['date', -1];
let f = {};
let tab = 'stats';
let max = 1;
let rar = null;     // null = highest available
let affLv = null;   // null = highest available
let selectedSkill = 0;
let mq = '';
let mrar = '';

function val([mode, p], l) {
  let a = p[0];
  let b = null;
  for (const x of p) {
    if (x[0] <= l) {
      a = x;
    } else {
      b = x;
      break;
    }
  }
  const v = mode === 'Linear' && b && l > a[0]
    ? a[1] + (b[1] - a[1]) * (l - a[0]) / (b[0] - a[0])
    : a[1];
  return Math.round(v * 100) / 100;
}

function getSkillText(s, lang = tl) {
  const [, , , enDesc, tags, , jpDesc] = s;
  const desc = lang === 'jp' ? jpDesc : enDesc;
  const raw = (desc.filter(d => d[0] <= level).pop() || desc[0] || [0, ''])[1]
    .replace(/\\n/g, '\n')
    .replace(/<[^>]*>/g, '');
  const html = esc(raw).replace(/\{(.+?)\}/g, (m, k) => (
    tags[k] ? '<b class="v">' + val(tags[k], level) + '</b>' : m
  ));
  return { raw, html };
}

function skill(id, showCost) {
  const s = D.s[id];
  if (!s) return '';
  const [enName, type, cost, , , jpName] = s;
  const name = tl === 'jp' ? jpName : enName;
  const { html } = getSkillText(s);
  return `<article data-s="${id}"><h3>${esc(name)}</h3><small>${esc(type)}${showCost && cost != null ? ', ' + (COST_LABEL[type] || 'Cost') + ' ' + cost : ''}, ID ${id}</small>\n${html}</article>`;
}

const COST_LABEL = { Active: 'AP Cost', Passive: 'PP Cost', Extra: 'EX Gauge Cost' };
const TYPE_LABEL = { Active: 'Active Skill', Passive: 'Passive Skill', Extra: 'EX Skill' };

// Every value written as "{x} Power" in the text, at the current level
function skillPower(s) {
  const { raw } = getSkillText(s, 'en');
  const found = [...raw.matchAll(/\{([^}]+)\}\s*Power/gi)]
    .filter(m => s[4][m[1]])
    .map(m => val(s[4][m[1]], level));
  return [...new Set(found)].join(' / ');
}

// Game skill icons, embedded. Which one is used is guessed from the skill text.
const SKILL_ICONS = {
  attack: 'data:image/png;base64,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',
  interference: 'data:image/png;base64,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',
  recovery: 'data:image/png;base64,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',
  support: 'data:image/png;base64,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'
};

function skillKind(s) {
  const t = (s[3][0]?.[1] || '').replace(/<[^>]*>/g, '');
  const first = t.split(/\.\s/)[0];
  if (/restor|heal|regen|recover/i.test(first)) return 'recovery';
  if (/^(\d+-hit )?(EN )?attacks?\b|\{[^}]+\} Power|\d-hit/i.test(first)) return 'attack';
  if (/shield|barrier|nullif|evad|block|damage taken -/i.test(first)) return 'support';
  if (/lower|reduc|stun|poison|curse|enem[^.]*(-\{|damage taken \+)/i.test(first)) return 'interference';
  return 'support';
}

const skillIcon = s => `<img loading="lazy" decoding="async" class="sk-ico" src="${SKILL_ICONS[skillKind(s)]}" alt="">`;

// Icons on a smile-shaped curve: ends high, middle low. Order: EX, Active, Passive.
const ARC_DEPTH = 40;
const ARC_ORDER = { Extra: 0, Active: 1, Passive: 2 };

// skill level priority badge under each arc icon (see priority.js)
function rankBadge(id, n) {
  const r = (PRIO[id] || [])[n];
  return r ? `<em class="rank rank-${r.toLowerCase().replace('+', '-plus')}">${r}</em>` : '';
}

function skillArc(c) {
  const list = c.skills.filter(id => D.s[id]).map((id, i) => ({ id, i, s: D.s[id] }))
    .sort((a, b) => ARC_ORDER[a.s[1]] - ARC_ORDER[b.s[1]]);
  const buttons = list.map(({ id, i, s }, n) => {
    const t = list.length > 1 ? n / (list.length - 1) * 2 - 1 : 0;
    const name = esc(tl === 'jp' ? s[5] : s[0]);
    return `<button type="button" class="type-${s[1].toLowerCase()}" data-i="${i}" style="--y:${Math.round((1 - t * t) * ARC_DEPTH)}px" title="${name}" aria-label="${name}" aria-pressed="${tab === 'skills' && i === selectedSkill}" onclick="tab='skills';selectedSkill=${i};render()">
      <b>${{ Extra: 'EX', Active: 'A', Passive: 'P' }[s[1]] || ''}</b>${skillIcon(s)}<img loading="lazy" decoding="async" src="/wiki/img/skills/${id}.png" alt="" onerror="this.remove()">${rankBadge(c.id, n)}
    </button>`;
  }).join('');
  return `<div class="arc">${buttons}</div>`;
}

function skillList(c) {
  const items = c.skills.filter(id => D.s[id]).map((id, i) => {
    const s = D.s[id];
    return `<button type="button" class="sk-pick type-${s[1].toLowerCase()}" aria-pressed="${i === selectedSkill}" onclick="selectSkill(${i},${c.id})">
      ${skillIcon(s)}<span>${esc(tl === 'jp' ? s[5] : s[0])}</span><small>${esc(TYPE_LABEL[s[1]] || s[1])}</small>
    </button>`;
  }).join('');
  return `<div class="sk-list">${items}</div>`;
}

const LIMITS = {
  ExecutedOncePerBattle: 'Once per battle',
  HasExecutionRestriction: 'Simultaneous activation limit',
  SureHit: 'Sure hit',
  PreemptiveAttack: 'Preemptive',
  RequiresCharging: 'Needs charging',
  PenetratesDefense: 'Ignores DEF'
};

function skillExtra(id) {
  const [cd, timing, limits] = SKILL_INFO[id] || [0, null, []];
  const unit = timing === 'TurnEnd' ? 'turn' : 'action';
  return [
    cd && `<span>Cooldown<b>${cd} ${unit}${cd > 1 ? 's' : ''}</b></span>`,
    ...limits.map(f => `<span><b>${esc(LIMITS[f] || f)}</b></span>`)
  ];
}

const birthday = id => {
  const [m, d] = PROFILE[id] || [];
  return m && d ? new Date(2000, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : '?';
};

function skillDetailCard(id) {
  const s = D.s[id];
  if (!s) return '';
  const [enName, type, cost, , , jpName] = s;
  const power = skillPower(s);
  const nums = [
    power && `<span>Power<b>${esc(power)}</b></span>`,
    cost != null && `<span>${COST_LABEL[type] || 'Cost'}<b>${esc(cost)}</b></span>`,
    ...skillExtra(id)
  ].filter(Boolean).join('');

  return `<div id="sk-detail" data-s="${id}">
    <h2 class="sk-name">${esc(tl === 'jp' ? jpName : enName)}</h2>
    ${nums ? `<p class="sk-nums">${nums}</p>` : ''}
    <p class="sk-text">${getSkillText(s).html}</p>
  </div>`;
}

function selectSkill(idx, charId) {
  selectedSkill = idx;
  const c = D.c.find(x => x.id === charId);
  if (!c) return;
  const skills = c.skills.filter(id => D.s[id]);
  if (selectedSkill >= skills.length) selectedSkill = 0;

  document.querySelectorAll('.sk-pick').forEach((el, i) => {
    el.setAttribute('aria-pressed', String(i === selectedSkill));
  });

  document.querySelectorAll('.arc button').forEach(el => {
    el.setAttribute('aria-pressed', String(+el.dataset.i === selectedSkill));
  });

  const panel = document.getElementById('sk-detail');
  if (panel) {
    panel.outerHTML = skillDetailCard(skills[selectedSkill]);
  }
}

const img = (path, w) => `<img loading="lazy" decoding="async" src="/wiki/img/${path}" width="${w}" loading="lazy" alt="" onerror="this.remove()">`;

const LABEL = {
  Sr: 'SR',
  Ssr: 'SSR',
  Ur: 'UR',
  FrontBack: 'Flex',
  Energy: 'EN',
  Agility: 'Agile',
  IntelligenceAttacker: 'EN Attacker',
  PhysicalAttacker: 'Phys Attacker'
};

const label = v => LABEL[v] || v;

const ICON = {
  rarity: { R: 1, Sr: 3, Ssr: 5, Ur: 7 },
  attr: { Aggressive: 1, Smart: 2, Shy: 3, Cute: 4, Comical: 5, Clever: 6 },
  role: { PhysicalAttacker: 1, IntelligenceAttacker: 2, Tank: 3, Support: 4, Control: 5 },
  type: { Physical: 1, Energy: 2, Agility: 3 }
};

const icon = (k, c) => {
  const n = k === 'team' ? c.teamId : k === 'school' ? c.schoolId : ICON[k]?.[c[k]];
  return n
    ? `<img loading="lazy" decoding="async" class="ic" src="/wiki/img/icons/${k === 'attr' ? 'attribute' : k}-${n}.png" alt="${esc(label(c[k]))}" title="${esc(label(c[k]))}" onerror="this.replaceWith(this.alt)">`
    : esc(label(c[k] ?? ''));
};

const icons = (k, c) => icon(k, c) + (k === 'attr' && c.attr2 ? ' ' + icon(k, { attr: c.attr2 }) : '');

function setLevel(v) {
  level = +v;
  const lvEl = document.getElementById('lv');
  if (lvEl) lvEl.textContent = v;

  const panel = document.getElementById('sk-detail');
  if (panel) {
    panel.outerHTML = skillDetailCard(+panel.dataset.s);
  }

  document.querySelectorAll('article[data-s]').forEach(a => {
    a.outerHTML = skill(+a.dataset.s, !a.closest('.mskills'));
  });
}

const toggle = () => ['en', 'jp']
  .map(l => `<button onclick="tl='${l}';render()" aria-pressed="${tl === l}">${l.toUpperCase()}</button>`)
  .join(' ');

const tx = (c, k) => c[tl][k] || c.jp[k] || '';

const slider = () => `<label>Skill level <b id="lv">${level}</b> <input type="range" min="1" max="15" value="${level}" oninput="setLevel(this.value)"></label>`;

const RAR = r => r.replace(/Plus(\d*)/, '+$1').toUpperCase();

function statRows(c) {
  const ri = !max ? 0 : Math.min(rar ?? c.ups.length - 1, c.ups.length - 1);
  const [rn, cap, acap, hp, atk, def, spd, crt, ap, pp] = c.ups[ri];
  const lv = max ? cap : 1;
  const al = Math.min(affLv ?? acap, acap);
  const [ahp, aatk, adef, aspd, aap, app] = D.aff[c.type][al - 1];
  const at = k => Math.round(c[k][0] + (c[k][1] - c[k][0]) * D.lerp[lv]).toLocaleString();
  const m = max ? 1 : 0;

  const stat = (l, v, g, cls = '', a = 0, r = 0, unit = '') => `<div class="stat"><div class="row ${cls}">${l}<b>${v ?? ''}</b><i>${esc(g || '-')}</i></div>${
    [['Affinity', a], ['Rarity', r]]
      .filter(x => x[1])
      .map(([n, x]) => `<div class="add">${n}<b>+${x.toLocaleString()}${unit}</b></div>`)
      .join('')
  }</div>`;

  const picker = max
    ? `<p class="picker">${c.ups.map((u, i) => `${u[0] === 'Lr' ? '<span style="flex-basis:100%"></span>' : ''}<button aria-pressed="${i === ri}" onclick="rar=${i};render()">${RAR(u[0])}</button>`).join(' ')}</p>`
    : '';

  return `${picker}
<p><label>Affinity <b>${al}</b>/${acap} <input type="range" min="1" max="${acap}" value="${al}" oninput="setAff(this.value,${c.id})"></label></p>
<p>${RAR(rn)}, level ${lv}</p>
${stat('Combat Power', (c.CombatPower[m] ?? 0).toLocaleString(), '', 'power')}
<small>Combat Power is unchanged because it counts many more stat sources.</small>
${stat('HP', at('Hp'), c.grade.Hp, '', ahp, hp)}
${stat('ATK', at('Attack'), c.grade.Attack, '', aatk, atk)}
${stat('DEF', at('Defense'), c.grade.Defense, '', adef, def)}
${stat('CRT', Math.round((c.crit || 0) * 100) + '%', c.grade.CriticalRate, '', 0, Math.round(crt * 100), '%')}
${stat('Speed', at('Speed'), c.grade.Speed, '', aspd, spd)}
${stat('AP', c.ap, '', '', aap, ap)}
${stat('PP', c.pp, '', '', app, pp)}`;
}

// Update the numbers while dragging without replacing the slider
function setAff(v, id) {
  affLv = +v;
  const box = document.getElementById('st');
  const t = document.createElement('div');
  t.innerHTML = statRows(D.c.find(x => x.id === id));
  const a = [...box.children];
  const b = [...t.children];
  a.forEach((el, i) => {
    if (el.querySelector('input')) {
      el.querySelector('b').textContent = v;
    } else {
      el.replaceWith(b[i]);
    }
  });
}

const key = (c, k) => Array.isArray(c[k]) ? c[k][1] : c[k] ?? '';

function rows() {
  const q = (f.q || '').toLowerCase();
  return D.c
    .filter(c =>
      ['rarity', 'attr', 'type', 'role', 'team', 'school'].every(k => (
        !f[k] || c[k] === f[k] || (k === 'attr' && c.attr2 === f[k])
      )) &&
      (!q || (
        [
          c.name, c.title, c.jp.name, c.jp.title, c.en.title, c.date,
          ...['rarity', 'attr', 'type', 'role', 'pos', 'team', 'school'].map(k => label(c[k])),
          c.attr2
        ].join(' ') +
        c.skills.map(i => D.s[i]?.[0] + ' ' + D.s[i]?.[5] + ' ' + JSON.stringify([D.s[i]?.[3], D.s[i]?.[6]])).join()
      ).toLowerCase().includes(q))
    )
    .sort((a, b) => {
      const x = key(a, sort[0]);
      const y = key(b, sort[0]);
      return (typeof x === 'number' ? x - y : String(x).localeCompare(y, 'ja')) * sort[1];
    });
}

function grid() {
  document.getElementById('list').innerHTML = rows().map(c => `<a class="card" href="/characters/${c.id}" title="${esc(c.en.title || c.title)}">
  <div class="pic">
    ${img(`units/${c.id}.png`, 200)}
    <div class="pow">Power<b>${(c.CombatPower[1] ?? 0).toLocaleString()}</b></div>
    <div class="side">${icons('attr', c)}${icon('role', c)}</div>
    <div class="rar">${icon('rarity', c)}</div>
  </div>
  <div class="nm">${esc(c.name)}</div>
  ${sort[0] === 'date' ? `<small>${esc(c.date || '?')}</small>` : ''}
</a>`).join('') || 'No characters match. Clear a filter or the search.';
}

const pick = (k, v) => {
  f[k] = v;
  render();
};

function list() {
  const uniq = k => [...new Set(D.c.map(c => c[k]).filter(Boolean))].sort();
  view.innerHTML = `<div id="filters">
  <button class="all" aria-pressed="${!f.attr}" onclick="pick('attr','')">All</button>
  ${Object.keys(ICON.attr).map(a => `<button class="dot" aria-label="${a}" aria-pressed="${f.attr === a}" onclick="pick('attr','${a}')">${icon('attr', { attr: a })}</button>`).join('')}
</div>
<div id="filters">
  <input id="q" placeholder="Search" value="${esc(f.q || '')}">
  ${['rarity', 'type', 'role', 'team', 'school'].map(k => `<select aria-label="${k}" onchange="pick('${k}',this.value)"><option value="">All ${k}</option>${uniq(k).map(v => `<option value="${esc(v)}"${f[k] === v ? ' selected' : ''}>${esc(label(v))}</option>`).join('')}</select>`).join('')}
  <select aria-label="Sort by" onchange="sort[0]=this.value;render()">
    ${[['date', 'Released'], ['CombatPower', 'Power'], ['name', 'Name'], ['Hp', 'HP'], ['Attack', 'ATK'], ['Defense', 'DEF'], ['Speed', 'Speed']].map(([k, l]) => `<option value="${k}"${sort[0] === k ? ' selected' : ''}>${l}</option>`).join('')}
  </select>
  <button onclick="sort[1]*=-1;render()">${sort[1] < 0 ? 'Descending' : 'Ascending'}</button>
</div>
<div class="grid" id="list"></div>`;
  document.getElementById('q').oninput = e => {
    f.q = e.target.value;
    grid();
  };
  grid();
}

function detail(c) {
  const skills = c.skills.filter(id => D.s[id]);
  if (selectedSkill >= skills.length) selectedSkill = 0;

  const body = {
    stats: `<p><button aria-pressed="${!max}" onclick="max=0;render()">Min</button> <button aria-pressed="${!!max}" onclick="max=1;render()">Max</button></p>
<p class="icons">${icons('attr', c)} ${icon('type', c)} ${icon('role', c)} <span>Position: <b>${esc(label(c.pos))}</b></span></p>
<div id="st">${statRows(c)}</div>`,

    skills: `<div class="sk-controls">${toggle()} ${slider()}</div>${skillDetailCard(skills[selectedSkill])}${skillList(c)}`,

    info: `<p>${toggle()}</p>
<article>${esc(tx(c, 'desc').replace(/\\n/g, '\n'))}</article>
<dl>
  ${[['hobby', 'Hobby'], ['birth', 'Birthplace'], ['fav', 'Likes']].map(([k, l]) => `<dt>${l}<dd>${esc(tx(c, k))}`).join('')}
  <dt>Birthday<dd>${esc(birthday(c.id))}
  <dt>Height<dd>${PROFILE[c.id]?.[2] ? esc(PROFILE[c.id][2]) + ' cm' : '?'}
  <dt>Released<dd>${esc(c.date || '?')}
  <dt>Team<dd>${icon('team', c)}
  <dt>School<dd>${icon('school', c)}
</dl>`
  };

  view.innerHTML = `<div class="detail">
  <div class="art">
    <img class="small" src="/wiki/img/units/${c.id}.png" alt="" onerror="this.remove()">
    <div>${icon('rarity', c)}</div>
    <div>${esc(tx(c, 'title'))}</div>
    <h1>${esc(tx(c, 'name'))}</h1>
    ${skillArc(c)}
    ${(PRIO[c.id] || []).some(Boolean) ? `<p class="rank-note">${esc(PRIO_ALL)}</p>` : ''}${PRIO_NOTE[c.id] ? `<p class="rank-note">Note: ${esc(PRIO_NOTE[c.id])}</p>` : ''}
  </div>
  <div class="panel">
    <div class="tabs">
      ${[['stats', 'Stats'], ['skills', 'Skills'], ['info', 'Student info']].map(([k, l]) => `<button aria-pressed="${tab === k}" onclick="tab='${k}';render()">${l}</button>`).join('')}
    </div>
    ${body[tab]}
  </div>
</div>`;
}

function relicDesc(s) {
  return esc(String(s || '').replace(/\\n/g, '\n'))
    .replace(/&lt;color=[^&]*&gt;([\s\S]*?)&lt;\/color&gt;/g, '<b class="v">$1</b>')
    .replace(/&lt;[^&]*&gt;/g, '');
}

function relic(r) {
  const [id, asset, enName, jpName, tiers] = r;
  const name = tl === 'jp' ? jpName : enName;
  const heading = tl === 'jp' ? 'メイズ探索効果' : 'Maze Dive Bonus';
  const lines = tiers
    .map(([rk, enD, jpD]) => `${tiers.length > 1 ? `<span class="rtier">${esc(label(rk))}:</span> ` : ''}${relicDesc(tl === 'jp' ? jpD : enD)}`)
    .join('\n');
  return `<article class="relic"><div class="rhead">${img(`relics/${asset}.png`, 32)}<div><h3>${esc(name)}</h3><small>${heading}, Relic ID ${id}</small></div></div>${lines}</article>`;
}

// where to get the memory
function source(m) {
  if (!m.src) return '';
  const expired = m.until && Date.now() > new Date(m.until) ? (tl === 'jp' ? '（終了）' : ' (expired)') : '';
  return `<article><h3>${tl === 'jp' ? '入手方法' : 'Source'}</h3>${esc(tl === 'jp' ? m.srcJp : m.src)}${expired}</article>`;
}

function memList() {
  const q = mq.trim().toLowerCase();
  const found = mid ? D.m.filter(m => m.id === mid) : D.m.filter(m =>
    (!mrar || m.rarity === mrar) &&
    (!q || [
      m.name, m.en,
      ...m.skills.flatMap(i => {
        const s = D.s[i];
        return s ? [s[0], s[5], JSON.stringify([s[3], s[6]])] : [];
      }),
      ...(m.relics || []).flatMap(r => [r[2], r[3], JSON.stringify(r[4])]),
      ...(m.tags ? m.tags.flat() : [])
    ].join(' ').toLowerCase().includes(q))
  );

  document.getElementById('mlist').innerHTML = (mid ? '' : `<p>${found.length} of ${D.m.length} memories</p>`) + found.map(m => {
    const tags = m.tags ? `<div class="mtags">${(m.tags[tl === 'jp' ? 1 : 0] || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '';
    return `<section class="mem">
  <h2><a href="/memories/${m.id}">${esc(tl === 'jp' ? m.name : m.en || m.name)}</a> ${icon('rarity', m)}</h2>
  ${tags}
  <div class="mrow">
    <div class="mpic"><img loading="lazy" decoding="async" src="/wiki/img/memoria/small/${m.art}.png" width="200" loading="lazy" alt="" onerror="this.onerror=()=>this.remove();this.src='/wiki/img/units/${m.art}.png'"></div>
    <div class="mskills">${m.skills.map(i => skill(i)).join('')}${(m.relics || []).map(relic).join('')}${source(m)}</div>
  </div>
</section>`;
  }).join('');
}

const memFind = () => {
  mq = document.getElementById('mq').value;
  memList();
};

let mid = 0;

function memories() {
  if (mid) {
    view.innerHTML = `<p>${toggle()}</p><div id="mlist"></div>`;
    memList();
    return;
  }
  view.innerHTML = `<p>${toggle()}</p>
<div class="tabs">
  ${['', 'Sr', 'Ssr', 'Ur'].map(r => `<button aria-pressed="${mrar === r}" onclick="mrar='${r}';render()">${r ? label(r) : 'All'}</button>`).join('')}
</div>
<div class="tabs">
  <input id="mq" aria-label="Search memories" placeholder="Name or effect" value="${esc(mq)}" oninput="memFind()">
</div>
<div id="mlist"></div>`;
  memList();
}

let ctab = 'dmg';

function combat() {
  const card = (title, body = '') => `<article><h3>${title}</h3>${body}</article>`;
  const tab = (k, name) => `<a href="/combat/${k === 'dmg' ? 'damage-formula' : 'abnormal-status'}"><button aria-pressed="${ctab === k}">${name}</button></a>`;
  const body = ctab === 'dmg'
    ? card('Damage Formula', '(ATK − Enemy DEF) × Skill Power × (1 + Type DMG %) × (1 + Weakness 25% + Attribute DMG %) × Crit (1.5 + CRT DMG %)')
      + card('Attack Formula', '(Base + Rarity + Affinity + Module + Academy Type + Academy Attribute + Maze Gear) × (1 + Module ATK %) × (1 + Synergy % − Row Penalty %) × (1 + Skill ATK %) + Memory Flat ATK')
      + '<p><small>Notes: these apply outside Maze. Decimals are dropped by the game (rounded down).</small></p>'
    : [["Poison", "At the start of the Affected Unit’s actions, the Unit takes damage equal to 10% of its current HP (capped at 100% of the Applier’s ATK). Some Units deal different Poison damage, e.g. Lucia’s EX deals 30% of current HP (still capped by the 100% Applier’s ATK lol). Poison Damage ignores DEF."], ["Burn", "At the start of the Affected Unit’s actions, the Unit takes damage equal to 30% of the Applier’s ATK. Burn Damage ignores DEF."], ["Stun", "The Affected Unit can’t act. Cancels a charging skill (like the balls). The Unit will lose their AP on their turn to cleanse the Stun. If the Unit has a maxed EX Gauge, all EX Gauge will be lost too. Can’t be self-cleansed since the Unit can’t act duh. Cleanse from another source will cleanse it."], ["Freeze", "The Affected Unit can’t act. Cancels a charging skill (like the balls). The Unit will lose their AP on their turn to cleanse the Freeze. If the Unit has a maxed EX Gauge, all EX Gauge will be lost too. Can’t be self-cleansed since the Unit can’t act duh. Cleanse from another source will cleanse it.\nIf the Unit is hit during Freeze, they take 50% more damage and the Freeze is removed."], ["Confusion", "The Affected Unit’s Active Skill attacks hit their own side, and their damage is reduced by a % set by the Applier’s skill. If the Confused attacker’s ATK is equal to or lower than the target’s DEF, 10% of ATK is used instead of the usual (ATK − DEF)."], ["Blindness", "The Affected Unit’s skills have a chance to miss, set by the Applier’s skill (up to 100%)."]].map(([n, t]) => card(n, t)).join('');
  view.innerHTML = `<div class="tabs">${tab('dmg', 'Damage Formula')}${tab('status', 'Abnormal Status')}</div>${body}`;
}

// browser tab name
function setTitle(section, sub, c) {
  const id = Number(sub);
  const m = section === 'memories' && D.m.find(x => x.id === id);
  const page = c ? c.en?.name || c.name
    : m ? m.en || m.name
    : section === 'combat' ? (sub === 'abnormal-status' ? 'Abnormal Status' : sub ? 'Damage Formula' : 'Combat')
    : { characters: 'Characters', memories: 'Memories' }[section];
  document.title = page ? `${page} | FarfallaDB` : 'FarfallaDB';
}

function render() {
  const [, section, sub] = location.pathname.split('/');
  const c = section === 'characters' && D.c.find(x => String(x.id) === sub);
  mid = section === 'memories' ? Number(sub) || 0 : 0;
  setTitle(section, sub, c);
  if (c) {
    detail(c);
  } else if (section === 'memories') {
    memories();
  } else if (section === 'combat') {
    ctab = sub === 'abnormal-status' ? 'status' : 'dmg';
    combat();
  } else {
    list();
  }
}

const topBtn = document.getElementById('top');
const syncTop = () => topBtn && topBtn.classList.toggle('show', (window.scrollY || document.documentElement.scrollTop || document.body.scrollTop) > 150);

const navigate = () => {
  rar = null;
  affLv = null;
  selectedSkill = 0;
  render();
  window.scrollTo(0, 0);
  syncTop();
};

addEventListener('scroll', syncTop, { passive: true });
addEventListener('load', syncTop);
// old #links keep working
const old = location.hash.match(/^#(c(\d*)|m|k)$/);
if (old) {
  history.replaceState(null, '', old[1] === 'm' ? '/memories' : old[1] === 'k' ? '/combat' : '/characters' + (old[2] ? '/' + old[2] : ''));
}

// switch pages without reloading
addEventListener('click', e => {
  const a = e.target.closest('a[href^="/"]:not([data-full])');
  if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (a.getAttribute('href') === location.pathname) return;
  history.pushState(null, '', a.getAttribute('href'));
  navigate();
});
addEventListener('popstate', () => render());

render();
syncTop();
  