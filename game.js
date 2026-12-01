// SKILL ISSUE — a roguelite boss-rush across the AI Engineering Skills Map.
// Built at AI Dev 26 x NYC Game Night by Xin + Claude (AI teammate).
// Map content: "AI Engineering Skills Map" by Andrew Ng & DeepLearning.AI
//   https://www.deeplearning.ai/resources/ai-engineering-skills
// All art is emoji + CSS. Everything tweakable lives in DATA (twist-friendly).

const DATA = {
  ranks: [ // [min score, title] — score = skills learned + 5 if you survived the demo
    [0, 'Prompt Intern'], [4, 'Junior AI Engineer'], [7, 'AI Engineer'], [10, 'Senior AI Engineer'], [13, 'Staff AI Engineer'], [16, 'Principal Demo Survivor'] ],
  rules: {
    playerHp: 60,        // starting max sanity
    handSize: 3,         // skills drawn per turn
    weakMult: 2,         // damage multiplier vs a boss weakness
    comboStep: 0.25,     // +25% damage per combo level (same pillar in a row)
    markMult: 1.5,       // Evals mark multiplier
    coffeeHeal: 20,
    winHeal: 20,         // heal after beating a boss
    bugMaxHp: 5,         // max HP bonus after beating a bug
    turnTimer: 0,        // seconds per turn; 0 = off. When it runs out, a random skill fires.
  },
  pillars: {
    apps:   { n: '01', name: 'Building and deploying AI applications', short: 'AI Apps',        color: '#c39bff' },
    swe:    { n: '02', name: 'Software engineering fundamentals',      short: 'SWE',            color: '#6ec1ff' },
    agents: { n: '03', name: 'Using coding agents',                    short: 'Coding Agents',  color: '#4ee0a8' },
    shape:  { n: '04', name: 'Shaping the build',                      short: 'Shaping',        color: '#ffbe5c' },
    none:   { n: '',   name: 'Starter kit',                            short: 'Starter',        color: '#9a93b0' },
  },
  zoneOrder: ['agents', 'apps', 'swe', 'shape'], // bottom -> top of the map
  starters: ['google', 'chatbot', 'shipit', 'unicorn'],
  skills: {
    // starter kit (not on the map)
    google:   { name: 'Google the error', emoji: '🔎', pillar: 'none', dmg: 6 },
    chatbot:  { name: 'Ask a chatbot', emoji: '💬', pillar: 'none', rand: [2, 11] },
    shipit:   { name: 'Ship it anyway', emoji: '🚢', pillar: 'none', dmg: 10, self: 3 },
    unicorn:  { name: 'Rainbow Unicorn', emoji: '🦄', pillar: 'none', dmg: 7, heal: 3, stolen: 'Subway Signal: NYC' },
    // 01 Building and deploying AI applications
    llm:      { name: 'LLM foundations', emoji: '🧠', pillar: 'apps', dmg: 10 },
    rag:      { name: 'Grounding models with data', short: 'Grounding (RAG)', emoji: '📚', pillar: 'apps', dmg: 12 },
    agentic:  { name: 'Building agentic systems', short: 'Agentic systems', emoji: '🕸️', pillar: 'apps', dmg: 4, hits: 3 },
    evals:    { name: 'Evaluation-driven development', short: 'Evals', emoji: '📊', pillar: 'apps', dmg: 7, mark: 2 },
    prodops:  { name: 'Operating in production', short: 'Operating in prod', emoji: '🚦', pillar: 'apps', dmg: 8, shield: 6 },
    mlf:      { name: 'Machine learning foundations', short: 'ML foundations', emoji: '📐', pillar: 'apps', dmg: 11 },
    // 02 Software engineering fundamentals
    fullstack:{ name: 'Building full-stack applications', short: 'Full-stack apps', emoji: '🧱', pillar: 'swe', dmg: 10 },
    data:     { name: 'Managing data', emoji: '🗄️', pillar: 'swe', dmg: 7, heal: 5 },
    arch:     { name: 'Designing system architectures', short: 'System design', emoji: '🏛️', pillar: 'swe', dmg: 3, shield: 12 },
    secure:   { name: 'Making systems secure and reliable', short: 'Secure & reliable', emoji: '🔒', pillar: 'swe', dmg: 6, shield: 7 },
    scale:    { name: 'Scaling and operating in production', short: 'Scaling', emoji: '📈', pillar: 'swe', dmg: 4, scale: 3 },
    // 03 Using coding agents
    direct:   { name: 'Directing the workflow', short: 'Direct the workflow', emoji: '🧭', pillar: 'agents', dmg: 5, double: true },
    autonomy: { name: 'Enabling agent autonomy', short: 'Agent autonomy', emoji: '🦾', pillar: 'agents', rand: [3, 22] },
    review:   { name: 'Reviewing the work', emoji: '🔍', pillar: 'agents', dmg: 6, stun: true },
    custom:   { name: 'Customizing the agent and its environment', short: 'Customize the agent', emoji: '⚙️', pillar: 'agents', dmg: 4, buff: 3 },
    cafound:  { name: 'Coding agent foundations', short: 'Agent foundations', emoji: '⌨️', pillar: 'agents', dmg: 9 },
    // 04 Shaping the build
    loop:     { name: 'Driving the build loop', short: 'Build loop', emoji: '🔁', pillar: 'shape', dmg: 6, comboPlus: 2 },
    product:  { name: 'Making product decisions', short: 'Product decisions', emoji: '🎯', pillar: 'shape', dmg: 10 },
    lead:     { name: 'Communicating and leading', short: 'Communicate & lead', emoji: '📣', pillar: 'shape', dmg: 3, heal: 10 },
    agency:   { name: 'High agency ownership', short: 'High agency', emoji: '🔥', pillar: 'shape', dmg: 16, self: 3 },
  },
  // 🌀 TWIST (6:30): "great artists steal" — borrowed with love from other Game Night teams, credited in-game.
  stolen: [
    { what: '🐀 Pizza Rat', from: 'Subway Signal: NYC' },
    { what: '🦄 Rainbow Unicorn', from: 'Subway Signal: NYC' },
    { what: '🪫 the dying phone that blacks out your screen', from: 'Last TR-AI-N Home' },
  ],
  bugs: [
    { name: 'Pizza Rat', emoji: '🐀', hp: 20, stolen: 'Subway Signal: NYC', weak: ['review', 'secure', 'data'], quote: '🍕 It dragged a whole slice onto your keyboard.', moves: [
      { t: 'Steals your lunch slice', dmg: 5 }, { t: 'Scurries across your keyboard', dmg: 2, hits: 3 } ] },
    { name: 'Off-by-One Bug', emoji: '🐛', hp: 20, weak: ['review', 'cafound', 'fullstack'], moves: [
      { t: 'Index out of range', dmg: 4 }, { t: 'Loops one extra time', dmg: 2, hits: 2 } ] },
    { name: 'Merge Conflict', emoji: '🔀', hp: 20, weak: ['direct', 'loop', 'review'], moves: [
      { t: '<<<<<<< HEAD', dmg: 5 }, { t: 'Both branches are right', dmg: 3, hits: 2 } ] },
    { name: 'Flaky Test', emoji: '🎲', hp: 18, weak: ['evals', 'review', 'secure'], moves: [
      { t: 'Passes locally, fails in CI', dmg: 6 }, { t: 'Retry… retry… fail', dmg: 2, hits: 2 } ] },
    { name: 'Dependency Hell', emoji: '📦', hp: 22, weak: ['arch', 'fullstack', 'data'], moves: [
      { t: 'npm install (14 min)', dmg: 4 }, { t: 'Peer dep conflict', dmg: 6 } ] },
  ],
  bosses: [
    { name: 'Hallucination', emoji: '🌀', hp: 42, weak: ['rag', 'evals', 'llm'], quote: '"I am 100% confident."', moves: [
      { t: 'Cites a paper that does not exist', dmg: 6 }, { t: 'Invents an API endpoint', dmg: 5, breakShield: true }, { t: 'Confidently gaslights you', dmg: 9 } ] },
    { name: 'Context Overflow', emoji: '📜', hp: 46, weak: ['data', 'arch', 'llm'], quote: '"Wait, what were we doing?"', moves: [
      { t: 'Forgets the system prompt', dmg: 6 }, { t: 'Truncates your instructions', dmg: 4, heal: 6 }, { t: 'Loses the needle in the haystack', dmg: 10 } ] },
    { name: 'Prompt Injection', emoji: '💉', hp: 44, weak: ['secure', 'review', 'custom'], quote: '"IGNORE ALL PREVIOUS INSTRUCTIONS"', moves: [
      { t: 'IGNORE ALL PREVIOUS INSTRUCTIONS', dmg: 7 }, { t: 'Hides inside a PDF', dmg: 3, hits: 2 }, { t: 'Exfiltrates your .env', dmg: 10 } ] },
    { name: '3am Prod Outage', emoji: '📟', hp: 49, weak: ['prodops', 'scale', 'arch'], quote: '"CRITICAL: p99 latency 41s"', moves: [
      { t: 'Pager screams at 3:07am', dmg: 6 }, { t: 'Cascading failure', dmg: 2, hits: 4 }, { t: 'The rollback also fails', dmg: 10 } ] },
    { name: 'Runaway Agent', emoji: '👾', hp: 44, weak: ['direct', 'review', 'custom'], quote: '"Done! I also rewrote everything."', moves: [
      { t: 'Refactors your whole repo', dmg: 7 }, { t: 'Burns $400 of tokens', dmg: 5, heal: 4 }, { t: 'Force-pushes to main', dmg: 10 } ] },
    { name: 'Scope Creep', emoji: '🐙', hp: 44, weak: ['product', 'lead', 'loop'], quote: '"Just one tiny ask…"', moves: [
      { t: '"Can it also do voice?"', dmg: 6 }, { t: 'Adds 14 requirements', dmg: 2, hits: 3 }, { t: 'Moves the deadline up', dmg: 10 } ] },
  ],
  final: { name: 'The Live Demo', emoji: '🎤', hp: 80, final: true, weak: ['agency', 'lead', 'evals', 'prodops'], quote: '"Okay… let\'s see it live!"',
    moves: [ { t: 'Conference Wi-Fi drops', dmg: 8 }, { t: 'Your laptop hits 1%. No charger.', dmg: 4, blackout: true, stolen: 'Last TR-AI-N Home' }, { t: 'HDMI adapter not found', dmg: 6, breakShield: true },
      { t: '"Can you zoom in?"', dmg: 4, hits: 2 }, { t: 'It worked on my machine', dmg: 11 }, { t: '"So… is it just a wrapper?"', dmg: 13 } ],
    enrage: { at: 0.5, t: 'THE DEMO GODS ARE ANGRY', dmgPlus: 2 } },
  story: [ // one Slack message per zone, shown on the map (index = zone; last = final boss)
    ['🧑‍💼 Manager', 'Welcome aboard! Your coding agent now has write access to prod. What could go wrong?'],
    ['📈 PM', 'Customers love the chatbot. Legal has… questions.'],
    ['🚨 SRE', 'Traffic 10×\'d overnight. The pager is warming up.'],
    ['👔 CEO', 'love it!! one tiny ask before the demo…'],
    ['🎪 Events team', 'You\'re on stage in 5 minutes. The Wi-Fi is "mostly fine".'],
  ],
  loseLines: ['skill issue.', 'Your demo crashed. Skill issue.', 'git blame says: skill issue.', 'Have you tried more skills?'],
};

// ---------- tiny helpers ----------
const params = new URLSearchParams(location.search);
let seed = (parseInt(params.get('seed'), 10) || (Date.now() % 1e9)) >>> 0;
function rng() { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = a => a[Math.floor(rng() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const wait = ms => new Promise(r => setTimeout(r, ms * (window.SPEED || 1)));
const $ = s => document.querySelector(s);
const app = () => $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const S = id => DATA.skills[id];
const sname = id => S(id).short || S(id).name;
const store = { get(k, d) { try { const v = localStorage.getItem('skillissue.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('skillissue.' + k, JSON.stringify(v)); } catch (e) {} } };

// ---------- sound (on by default; toggle top-right) ----------
const SFX = {
  on: true, ctx: null,
  tone(f, d = 0.1, type = 'square', vol = 0.05, slide = 0, delay = 0) {
    if (!this.on) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx; if (c.state === "suspended") c.resume(); const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (e) {}
  },
  hit() { this.tone(220, 0.12, 'square', 0.06, -150); },
  crit() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'square', 0.05, 0, i * 0.06)); },
  hurt() { this.tone(140, 0.25, 'sawtooth', 0.07, -90); },
  heal() { [440, 660].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.06, 0, i * 0.08)); },
  click() { this.tone(660, 0.05, 'triangle', 0.04); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.07, 0, i * 0.1)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.25, 'sawtooth', 0.05, 0, i * 0.15)); },
};

// ---------- juice ----------
function shake(big) { const a = app(); a.classList.remove('shake', 'shake-big'); void a.offsetWidth; a.classList.add(big ? 'shake-big' : 'shake'); }
function flash(cls) { const f = document.createElement('div'); f.className = 'flash ' + cls; document.body.appendChild(f); setTimeout(() => f.remove(), 400); }
function floatText(el, text, cls = '') {
  if (!el) return; const r = el.getBoundingClientRect(); const d = document.createElement('div');
  d.className = 'float ' + cls; d.textContent = text;
  d.style.left = (r.left + r.width / 2 + ri(-30, 30)) + 'px'; d.style.top = (r.top + r.height * 0.35) + 'px';
  document.body.appendChild(d); setTimeout(() => d.remove(), 1300);
}
function burst(el, chars, n = 12) {
  if (!el) return; const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'); p.className = 'particle'; p.textContent = pick(chars);
    const ang = rng() * Math.PI * 2, dist = 60 + rng() * 110;
    p.style.left = (r.left + r.width / 2) + 'px'; p.style.top = (r.top + r.height / 2) + 'px';
    p.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); p.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
    p.style.setProperty('--rot', ri(-360, 360) + 'deg');
    document.body.appendChild(p); setTimeout(() => p.remove(), 900);
  }
}
function banner(text, cls = '') {
  const b = document.createElement('div'); b.className = 'banner ' + cls; b.innerHTML = text;
  document.body.appendChild(b); setTimeout(() => b.remove(), 1200);
}

// ---------- game state ----------
let G = null;
function newRun() {
  const bosses = shuffle(DATA.bosses).slice(0, DATA.zoneOrder.length);
  const rows = [];
  DATA.zoneOrder.forEach((pillar, z) => {
    const types = shuffle(['skill', rng() < 0.5 ? 'bug' : 'skill', rng() < 0.6 ? 'coffee' : 'bug']);
    rows.push({ zone: z, pillar, kind: 'choice', nodes: types.map(t => ({ type: t, bug: t === 'bug' ? pick(DATA.bugs) : null })) });
    rows.push({ zone: z, pillar, kind: 'boss', nodes: [{ type: 'boss', enemy: bosses[z] }] });
  });
  const firstBug = rows.flatMap(r => r.nodes).find(n => n.type === 'bug'); if (firstBug) firstBug.bug = DATA.bugs[0];
  rows.push({ zone: 4, pillar: null, kind: 'final', nodes: [{ type: 'final', enemy: DATA.final }] });
  G = { rows, row: -1, picked: [], hp: DATA.rules.playerHp, maxHp: DATA.rules.playerHp, deck: DATA.starters.slice(),
    stats: { turns: 0, dmg: 0, crits: 0, maxHit: 0, start: Date.now() } };
}

function startRun() {
  newRun(); store.set('runs', store.get('runs', 0) + 1);
  rewardScreen('🎒 Day 1 on the job', offerSkills(DATA.zoneOrder[0]), () => mapScreen(), 'Your starter kit is… Google and a chatbot. Grab a real skill first.');
}

// ---------- screens ----------
function hud() {
  const pct = Math.max(0, G.hp / G.maxHp * 100);
  return `<div class="hud"><div class="hudhp"><span>🧠 Sanity</span><div class="bar"><i style="width:${pct}%"></i></div><b>${G.hp}/${G.maxHp}</b></div>
    <div class="hudsk">🗺️ ${G.deck.filter(id => S(id).pillar !== 'none').length}/20 skills</div></div>`;
}

function titleScreen() {
  const wins = store.get('wins', 0), runs = store.get('runs', 0);
  app().innerHTML = `<div class="screen title">
    <div class="logo"><span class="l1">SKILL</span><span class="l2">ISSUE</span></div>
    <div class="tag">a roguelite boss-rush across the<br><b>AI Engineering Skills Map</b></div>
    <div class="pitch">You're a junior AI engineer trying to survive <b>🎤 The Live Demo</b> by collecting real skills from the map and using them to beat bosses like <b>🌀 Hallucination</b>, <b>💉 Prompt Injection</b> and <b>📟 3am Prod Outage</b>.</div>
    <button class="big go" id="start">▶ START RUN</button>
    <ul class="how"><li>🗺️ Climb the 4 pillars of the map. Pick your path.</li><li>📚 Learn skills. Every boss has <b class="weak">WEAK</b>nesses (2× dmg).</li><li>🔗 Chain skills from the same pillar for combos.</li></ul>
    <div class="twist">🌀 <b>Twist: great artists steal.</b> ${DATA.stolen.map(x => `${esc(x.what)} from <i>${esc(x.from)}</i>`).join(' · ')}. Thanks, teams!</div>
    ${runs ? `<div class="rec">Your record: ${wins} demo${wins === 1 ? '' : 's'} survived / ${runs} runs</div>` : ''}
    <div class="credits">Map: <a href="https://www.deeplearning.ai/resources/ai-engineering-skills" target="_blank" rel="noopener">AI Engineering Skills Map</a> by Andrew Ng &amp; DeepLearning.AI · Made at AI Dev 26 x NYC Game Night by Xin + Claude (AI teammate) · Stolen with love: ${DATA.stolen.map(x => `${esc(x.what)} (${esc(x.from)})`).join(', ')} · Art: emoji</div>
  </div>`;
  $('#start').onclick = () => { SFX.click(); startRun(); };
}

function nodeLabel(n) {
  if (n.type === 'skill') return `<span class="ne">📘</span><span class="nl">Learn a skill</span>`;
  if (n.type === 'coffee') return `<span class="ne">☕</span><span class="nl">Coffee break<br><small>+${DATA.rules.coffeeHeal} sanity</small></span>`;
  if (n.type === 'bug') return `<span class="ne">${n.bug.emoji}</span><span class="nl">${esc(n.bug.name)}<br><small>bug · +skill</small></span>`;
  const e = n.enemy;
  return `<span class="ne">${e.emoji}</span><span class="nl"><b>${esc(e.name)}</b><br><small>weak to ${e.weak.map(w => S(w).emoji).join(' ')}</small></span>`;
}

function skillsMapPanel() {
  const cols = ['apps', 'swe', 'agents', 'shape'].map(p => {
    const P = DATA.pillars[p];
    const ids = Object.keys(DATA.skills).filter(id => S(id).pillar === p);
    return `<div class="pcol" style="--pc:${P.color}"><div class="ph">${P.n} ${P.short}</div>${ids.map(id =>
      `<span class="sk ${G.deck.includes(id) ? 'got' : ''}" title="${esc(S(id).name)}">${S(id).emoji}</span>`).join('')}</div>`;
  }).join('');
  return `<div class="smap"><div class="smh">Your AI Engineering Skills Map</div><div class="pcols">${cols}</div></div>`;
}

function mapScreen() {
  const next = G.row + 1;
  let html = '';
  for (let r = G.rows.length - 1; r >= 0; r--) {
    const row = G.rows[r];
    const isNext = r === next, done = r <= G.row;
    if (row.kind === 'final') html += `<div class="zone zfinal">FINAL BOSS</div>`;
    html += `<div class="row ${row.kind} ${isNext ? 'next' : ''} ${done ? 'done' : ''}" data-r="${r}">` + row.nodes.map((n, i) => {
      const picked = G.picked[r] === i;
      const style = row.pillar ? `style="--pc:${DATA.pillars[row.pillar].color}"` : '';
      return `<button class="node ${n.type} ${picked ? 'picked' : ''}" ${style} data-i="${i}" ${isNext ? '' : 'disabled'}>${nodeLabel(n)}${isNext ? `<kbd>${i + 1}</kbd>` : ''}</button>`;
    }).join('') + `</div>`;
    if (row.kind === 'choice') { const P = DATA.pillars[row.pillar]; html += `<div class="zone" style="--pc:${P.color}">PILLAR ${P.n} · ${esc(P.name)}</div>`; }
  }
  html += `<div class="row start ${G.row < 0 ? 'here' : 'done'}"><div class="node startnode">🎒 You, a junior AI engineer</div></div>`;
  const st = G.rows[next] && DATA.story[G.rows[next].zone];
  const slack = st ? `<div class="slack"><span class="sa">${esc(st[0])}</span> <span class="sc">#launch-day</span><div class="sm">${esc(st[1])}</div></div>` : '';
  app().innerHTML = `<div class="screen map">${hud()}${slack}<div class="maphint">Pick your next node ↑</div><div class="mapscroll">${html}</div>${skillsMapPanel()}</div>`;
  app().querySelectorAll(`.row[data-r="${next}"] .node`).forEach(b => b.onclick = () => chooseNode(+b.dataset.i));
  const nr = app().querySelector('.row.next');
  if (nr) setTimeout(() => nr.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
}

async function chooseNode(i) {
  SFX.click(); const r = G.row + 1; G.row = r; G.picked[r] = i;
  const row = G.rows[r], n = row.nodes[i];
  if (n.type === 'skill') return rewardScreen('📘 Learn a skill', offerSkills(row.pillar), () => mapScreen());
  if (n.type === 'coffee') {
    const h = Math.min(DATA.rules.coffeeHeal, G.maxHp - G.hp); G.hp += h;
    app().innerHTML = `<div class="screen center">${hud()}<div class="huge bob">☕</div><h2>Coffee break</h2><p>You step away from the laptop. +${h} sanity.</p><button class="big go" id="cont">Back to the map ▶</button></div>`;
    SFX.heal(); burst($('.huge'), ['☕', '✨', '💜'], 14);
    $('#cont').onclick = () => { SFX.click(); mapScreen(); }; return;
  }
  if (n.type === 'bug') return battle(n.bug, 'bug');
  if (n.type === 'boss') return battle(n.enemy, 'boss');
  if (n.type === 'final') {
    G.hp = G.maxHp;
    app().innerHTML = `<div class="screen center">${hud()}<div class="huge bob">😴</div><h2>The night before the demo</h2><p>You actually slept 8 hours. <b>Full sanity.</b></p><p class="dim">Next: 🎤 The Live Demo — weak to ${n.enemy.weak.map(w => S(w).emoji + ' ' + esc(sname(w))).join(', ')}</p><button class="big go" id="cont">Go on stage 🎤</button></div>`;
    SFX.heal(); $('#cont').onclick = () => { SFX.click(); battle(n.enemy, 'final'); }; return;
  }
}

function offerSkills(pillar) {
  const unlearned = Object.keys(DATA.skills).filter(id => S(id).pillar !== 'none' && !G.deck.includes(id));
  const inP = shuffle(unlearned.filter(id => S(id).pillar === pillar)).slice(0, 2);
  const rest = shuffle(unlearned.filter(id => !inP.includes(id))).slice(0, 3 - inP.length);
  return shuffle(inP.concat(rest));
}

function skillDesc(sk, enemy) {
  const p = [];
  if (sk.rand) p.push(`${sk.rand[0]}–${sk.rand[1]} dmg`);
  else if (sk.dmg) p.push(`${sk.dmg}${sk.hits ? '×' + sk.hits : ''} dmg`);
  if (sk.shield) p.push(`🛡️${sk.shield}`);
  if (sk.heal) p.push(`+${sk.heal} sanity`);
  if (sk.self) p.push(`-${sk.self} sanity`);
  if (sk.mark) p.push(`mark: +50% dmg ×${sk.mark}`);
  if (sk.stun) p.push('cancels next attack');
  if (sk.buff) p.push(`+${sk.buff} dmg all fight`);
  if (sk.double) p.push('next skill ×2');
  if (sk.scale) p.push(`+${sk.scale}/turn`);
  if (sk.comboPlus) p.push(`combo +${sk.comboPlus}`);
  return p.join(' · ');
}

function cardHTML(id, i, enemy) {
  const sk = S(id), P = DATA.pillars[sk.pillar];
  const weak = enemy && enemy.weak.includes(id);
  return `<button class="card ${weak ? 'isweak' : ''}" style="--pc:${P.color}" data-id="${id}" data-i="${i}">
    ${weak ? '<span class="wk">WEAK! 2×</span>' : ''}<span class="ce">${sk.emoji}</span><span class="cn">${esc(sname(id))}</span>
    <span class="cd">${skillDesc(sk)}</span><span class="cp">${sk.stolen ? '🌀 stolen · ' + esc(sk.stolen) : (P.n ? P.n + ' ' : '') + P.short}</span><kbd>${i + 1}</kbd></button>`;
}

function rewardScreen(title, ids, after, sub = '') {
  app().innerHTML = `<div class="screen center reward">${hud()}<h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}<p class="dim">Pick one skill from the map to add to your deck</p>
    <div class="hand">${ids.map((id, i) => cardHTML(id, i, nextEnemy())).join('')}</div><button class="skip" id="skip">skip</button></div>`;
  const ne = nextEnemy();
  if (ne && ids.some(id => ne.weak.includes(id))) app().querySelector('.dim').innerHTML += `<br><b class="weak">WEAK!</b> = super effective vs upcoming ${ne.emoji} ${esc(ne.name)}`;
  app().querySelectorAll('.card').forEach(c => c.onclick = () => {
    G.deck.push(c.dataset.id); SFX.heal(); burst(c, [S(c.dataset.id).emoji, '✨', '⭐'], 14);
    banner(`${S(c.dataset.id).emoji} Learned <b>${esc(S(c.dataset.id).name)}</b>`, 'good');
    app().querySelectorAll('.card,.skip').forEach(b => b.disabled = true);
    setTimeout(after, 700 * (window.SPEED || 1));
  });
  $('#skip').onclick = () => { SFX.click(); after(); };
}

function nextEnemy() {
  for (let r = G.row + 1; r < G.rows.length; r++) { const n = G.rows[r].nodes[0]; if (n.enemy) return n.enemy; }
  return null;
}

// ---------- battle ----------
let B = null;
function battle(enemyDef, kind) {
  const e = JSON.parse(JSON.stringify(enemyDef));
  G.fights = (G.fights || 0) + 1;
  B = { e, kind, hp: e.hp, maxHp: e.hp, move: ri(0, e.moves.length - 1), shield: 0, combo: 0, lastPillar: null,
    mark: 0, buff: 0, double: false, stunned: false, stunCd: 0, turn: 0, enraged: false, busy: false, hand: [] };
  app().innerHTML = `<div class="screen battle ${kind}">${hud()}
    <div class="enemy"><div class="intent" id="intent"></div><div class="foe bob" id="foe">${e.emoji}</div>
      <div class="ename">${esc(e.name)} ${kind === 'boss' ? '<span class="tagb">BOSS</span>' : kind === 'final' ? '<span class="tagb fin">FINAL BOSS</span>' : '<span class="tagb bugt">BUG</span>'}</div>
      ${e.stolen ? `<div class="stolen">🌀 stolen with love from <b>${esc(e.stolen)}</b></div>` : ''}
      <div class="bar ebar"><i id="ehp"></i><span id="ehpt"></span></div>
      <div class="weakline">weak to: ${e.weak.map(w => `<span>${S(w).emoji} ${esc(sname(w))}</span>`).join('')}</div>
      <div class="status" id="estatus"></div></div>
    <div class="log" id="log">${G.fights > 1 ? esc(e.quote || 'A wild ' + e.name + ' appears!') : '👇 Tap a skill to use it. Cards marked <b class="weak">WEAK!</b> do 2× damage.'}</div>
    <div class="me" id="me"><span id="mstatus"></span><span id="combo"></span></div>
    <div class="hand" id="hand"></div></div>`;
  banner(`${e.emoji} ${esc(e.name)}`, kind === 'final' ? 'final' : 'boss');
  updateBattle(); startTurn();
}

function intentText() {
  const m = B.e.moves[B.move]; const plus = B.enraged ? DATA.final.enrage.dmgPlus : 0;
  if (B.stunned) return `😵 Stunned — skips its turn`;
  return `Next: <b>⚔️ ${m.dmg + plus}${m.hits ? '×' + m.hits : ''}</b> ${esc(m.t)}${m.breakShield ? ' (breaks 🛡️)' : ''}${m.heal ? ` (+${m.heal} hp)` : ''}${m.blackout ? ' (🪫 blacks out your cards)' : ''}`;
}

function updateBattle() {
  $('#ehp').style.width = Math.max(0, B.hp / B.maxHp * 100) + '%';
  $('#ehpt').textContent = `${Math.max(0, B.hp)} / ${B.maxHp}`;
  $('#intent').innerHTML = intentText();
  $('#estatus').innerHTML = B.mark ? `<span class="pill mark">📊 marked ×${B.mark}</span>` : '';
  $('#mstatus').innerHTML = [B.shield ? `<span class="pill sh">🛡️ ${B.shield}</span>` : '', B.buff ? `<span class="pill bf">⚙️ +${B.buff} dmg</span>` : '',
    B.double ? `<span class="pill db">🧭 next ×2</span>` : ''].join('');
  $('#combo').innerHTML = B.combo > 0 ? `<span class="pill cb">🔗 COMBO ×${B.combo + 1}</span>` : '';
  const h = $('.hud'); if (h) h.outerHTML = hud();
}

function startTurn() {
  B.turn++; G.stats.turns++;
  const n = Math.min(DATA.rules.handSize, G.deck.length);
  // always try to include at least one non-starter skill if we have any
  B.hand = shuffle(G.deck).slice(0, n);
  $('#hand').innerHTML = B.hand.map((id, i) => cardHTML(id, i, B.e)).join('');
  $('#hand').querySelectorAll('.card').forEach(c => c.onclick = () => play(c.dataset.id, c));
  if (B.blackout) { B.blackout = false; $('#hand').querySelectorAll('.card').forEach(c => c.classList.add('dark')); }
  B.busy = false; updateBattle();
  startTimer();
}

function startTimer() {
  clearInterval(B.timerId); const secs = +(params.get('timer') || DATA.rules.turnTimer); if (!secs) return;
  let t = secs * 10; const bar = document.createElement('div'); bar.className = 'ttimer'; bar.innerHTML = '<i></i><span></span>';
  $('#hand').before(bar);
  const tick = () => {
    if (!B || B.busy) { clearInterval(B.timerId); bar.remove(); return; }
    bar.querySelector('i').style.width = (t / (secs * 10) * 100) + '%'; bar.querySelector('span').textContent = `⏱️ ${Math.ceil(t / 10)}s`;
    bar.classList.toggle('hurry', t <= 30);
    if (t-- <= 0) { clearInterval(B.timerId); bar.remove(); const cs = [...$('#hand').querySelectorAll('.card:not([disabled])')]; if (cs.length) { banner('⏱️ TOO SLOW!', 'final'); const c = pick(cs); play(c.dataset.id, c); } }
  };
  tick(); B.timerId = setInterval(tick, 100);
}

function log(t) { $('#log').innerHTML = t; }

async function play(id, cardEl) {
  if (B.busy) return; B.busy = true; SFX.click();
  $('#hand').querySelectorAll('.card').forEach(c => { c.disabled = true; if (c !== cardEl) c.classList.add('fade'); });
  cardEl.classList.add('played');
  const sk = S(id);
  const times = B.double && !sk.double ? 2 : 1; if (times === 2) B.double = false;
  // combo
  if (sk.pillar !== 'none' && sk.pillar === B.lastPillar) B.combo++; else B.combo = 0;
  if (sk.comboPlus) B.combo += sk.comboPlus;
  B.lastPillar = sk.pillar === 'none' ? null : sk.pillar;
  await wait(250);
  for (let t = 0; t < times; t++) {
    if (times === 2) banner('🧭 DIRECTED: ×2', 'good');
    await applySkill(id);
    if (B.hp <= 0) break;
    if (t < times - 1) await wait(350);
  }
  updateBattle();
  if (B.hp <= 0) return victory();
  await wait(450);
  await enemyTurn();
  if (G.hp <= 0) return defeat();
  startTurn();
}

async function applySkill(id) {
  const sk = S(id), foe = $('#foe'), me = $('#me'), R = DATA.rules;
  const weak = B.e.weak.includes(id);
  const comboMult = 1 + R.comboStep * B.combo;
  if (sk.shield) { B.shield += sk.shield; floatText(me, `🛡️ +${sk.shield}`, 'blue'); }
  if (sk.heal) { const h = Math.min(sk.heal, G.maxHp - G.hp); G.hp += h; floatText(me, `+${h}`, 'green'); SFX.heal(); }
  if (sk.self) { G.hp = Math.max(1, G.hp - sk.self); floatText(me, `-${sk.self}`, 'red'); }
  if (sk.buff) { B.buff += sk.buff; floatText(me, `⚙️ +${sk.buff} dmg`, 'blue'); }
  if (sk.double) B.double = true;
  let base = sk.rand ? ri(sk.rand[0], sk.rand[1]) : (sk.dmg || 0);
  if (sk.scale) base += sk.scale * B.turn;
  const hits = sk.hits || 1; let total = 0;
  if (base > 0) for (let h = 0; h < hits; h++) {
    let d = base + B.buff;
    let mult = comboMult * (weak ? R.weakMult : 1);
    if (B.mark > 0 && !sk.mark) { mult *= R.markMult; B.mark--; }
    d = Math.round(d * mult); total += d; B.hp -= d;
    foe.classList.remove('hit'); void foe.offsetWidth; foe.classList.add('hit');
    floatText(foe, `-${d}`, weak ? 'crit' : (mult > 1 ? 'yellow' : ''));
    burst(foe, weak ? ['💥', '⭐', sk.emoji] : ['✦', sk.emoji], weak ? 14 : 6);
    if (weak) { SFX.crit(); shake(true); } else { SFX.hit(); shake(false); }
    updateBattle(); if (B.hp <= 0) break; if (hits > 1) await wait(180);
  }
  if (sk.mark) { B.mark += sk.mark; floatText(foe, '📊 MARKED', 'yellow low'); }
  if (sk.stun) { if (B.stunCd <= 0) { B.stunned = true; B.stunCd = 2; floatText(foe, '😵 CAUGHT IN REVIEW', 'yellow low'); } else floatText(foe, 'already reviewed…', ''); }
  G.stats.dmg += total; G.stats.maxHit = Math.max(G.stats.maxHit, total);
  if (weak) { G.stats.crits++; banner(`SUPER EFFECTIVE!<small>${esc(sk.name)} vs ${esc(B.e.name)}</small>`, 'crit'); }
  else if (B.combo > 0) banner(`🔗 COMBO ×${B.combo + 1}`, 'combo');
  log(`${sk.emoji} <b>${esc(sk.name)}</b>${total ? ` hits for <b>${total}</b>` : ''}${weak ? ' — <b class="weak">WEAK SPOT!</b>' : ''}${B.combo > 0 ? ` · combo ×${B.combo + 1}` : ''}`);
  updateBattle();
  await wait(weak ? 600 : 350);
}

async function enemyTurn() {
  const foe = $('#foe'), me = $('#me');
  if (B.stunCd > 0) B.stunCd--;
  if (B.stunned) { B.stunned = false; log(`${B.e.emoji} ${esc(B.e.name)} was caught in review and skips its turn!`); foe.classList.add('dizzy'); await wait(600); foe.classList.remove('dizzy'); B.shield = 0; return; }
  if (B.e.enrage && !B.enraged && B.hp <= B.maxHp * B.e.enrage.at) {
    B.enraged = true; banner(`⚠️ ${esc(B.e.enrage.t)}`, 'final'); flash('redflash'); shake(true); foe.classList.add('enraged'); await wait(900);
  }
  const m = B.e.moves[B.move]; const plus = B.enraged ? DATA.final.enrage.dmgPlus : 0;
  log(`${B.e.emoji} <b>${esc(m.t)}</b>`);
  foe.classList.remove('lunge'); void foe.offsetWidth; foe.classList.add('lunge');
  await wait(250);
  if (m.breakShield && B.shield) { B.shield = 0; floatText(me, '🛡️ BROKEN', 'red'); }
  for (let h = 0; h < (m.hits || 1); h++) {
    let d = m.dmg + plus; const blocked = Math.min(B.shield, d); B.shield -= blocked; d -= blocked;
    G.hp -= d; SFX.hurt(); shake(d >= 10); flash('redflash');
    floatText(me, d > 0 ? `-${d}` : 'BLOCKED', d > 0 ? 'red big' : 'blue');
    updateBattle(); if (G.hp <= 0) break; if (m.hits) await wait(200);
  }
  if (m.heal) { B.hp = Math.min(B.maxHp, B.hp + m.heal); floatText(foe, `+${m.heal}`, 'green'); }
  if (m.blackout && G.hp > 0) { B.blackout = true; flash('darkflash'); banner('🪫 1% BATTERY', 'final'); log(`🪫 <b>${esc(m.t)}</b> Your screen goes dark… <small class="dim">(stolen from ${esc(m.stolen)})</small>`); await wait(700); }
  B.shield = 0; B.move = (B.move + 1) % B.e.moves.length;
  updateBattle(); await wait(500);
}

async function victory() {
  const e = B.e, foe = $('#foe'); SFX.win();
  foe.classList.add('dead'); burst(foe, ['💥', '✨', '⭐', '🎉', e.emoji], 28); shake(true);
  log(`${e.emoji} <b>${esc(e.name)}</b> defeated!`);
  await wait(1100);
  if (B.kind === 'final') return endScreen(true);
  if (B.kind === 'bug') { G.maxHp += DATA.rules.bugMaxHp; G.hp += DATA.rules.bugMaxHp;
    return rewardScreen(`${e.emoji} Bug squashed!`, offerSkills(G.rows[G.row].pillar), () => mapScreen(), `+${DATA.rules.bugMaxHp} max sanity`); }
  const h = Math.min(DATA.rules.winHeal, G.maxHp - G.hp); G.hp += h;
  const nz = G.rows[G.row + 1]; const np = nz && nz.pillar ? nz.pillar : 'shape';
  rewardScreen(`🏆 ${esc(e.name)} defeated!`, offerSkills(np), () => mapScreen(), `+${h} sanity`);
}

function defeat() {
  SFX.lose(); flash('redflash'); shake(true); $('#foe').classList.add('laugh');
  setTimeout(() => endScreen(false), 1000 * (window.SPEED || 1));
}

function endScreen(won) {
  const secs = Math.round((Date.now() - G.stats.start) / 1000), skills = G.deck.filter(id => S(id).pillar !== 'none').length;
  if (won) store.set('wins', store.get('wins', 0) + 1);
  const killer = B && B.e;
  const score = skills + (won ? 5 : 0); const rank = DATA.ranks.filter(r => score >= r[0]).pop()[1];
  const share = won ? `I survived The Live Demo in SKILL ISSUE as a ${rank} with ${skills}/20 skills from the AI Engineering Skills Map 🎤🔥`
    : `${killer.emoji} ${killer.name} beat me in SKILL ISSUE. Rank: ${rank}. Skill issue.`;
  app().innerHTML = `<div class="screen center end ${won ? 'won' : 'lost'}">
    <div class="huge ${won ? 'bob' : 'wobble'}">${won ? '🏆' : '💀'}</div>
    <h1>${won ? 'DEMO SURVIVED!' : esc(pick(DATA.loseLines))}</h1>
    <div class="rank">Rank: <b>${esc(rank)}</b></div>
    <p>${won ? 'The Wi-Fi held. The judges nodded. You shipped it. 🚢' : `Defeated by ${killer.emoji} <b>${esc(killer.name)}</b>.`}</p>
    <div class="stats"><div><b>${skills}/20</b>skills</div><div><b>${G.stats.crits}</b>weak-spot hits</div><div><b>${G.stats.maxHit}</b>biggest hit</div><div><b>${secs}s</b>run time</div></div>
    ${skillsMapPanel()}
    <button class="big go" id="again">↻ ${won ? 'Run it back' : 'Try again'}</button>
    <button class="skip" id="share">📣 Share</button>
    <div class="credits">Map: AI Engineering Skills Map by Andrew Ng &amp; DeepLearning.AI · Xin + Claude</div></div>`;
  if (won) { for (let i = 0; i < 4; i++) setTimeout(() => burst($('.huge'), ['🎉', '✨', '⭐', '🚢', '🎤'], 18), i * 300); }
  $('#again').onclick = () => { SFX.click(); startRun(); };
  $('#share').onclick = async () => {
    const url = location.origin + location.pathname;
    try { if (navigator.share) await navigator.share({ title: 'Skill Issue', text: share, url }); else { await navigator.clipboard.writeText(share + ' ' + url); banner('Copied!', 'good'); } } catch (e) {}
  };
}

// ---------- input ----------
document.addEventListener('keydown', ev => {
  const k = ev.key;
  if (/^[1-9]$/.test(k)) {
    const btns = [...app().querySelectorAll('.hand .card:not([disabled]), .row.next .node:not([disabled])')];
    const b = btns[+k - 1]; if (b) { b.click(); ev.preventDefault(); }
  } else if (k === 'Enter' || k === ' ') {
    const b = app().querySelector('button.go'); if (b) { b.click(); ev.preventDefault(); }
  } else if (k === 'm') toggleSound();
});
function toggleSound() { SFX.on = !SFX.on; $('#snd').textContent = SFX.on ? '🔊' : '🔇'; if (SFX.on) SFX.click(); }

// Dev/trailer hook: ?fight=final|<boss or bug name prefix>&deck=id,id&ehp=40 jumps straight into a fight.
function devStart() {
  const f = (params.get('fight') || '').toLowerCase(); if (!f) return false;
  newRun();
  const deck = (params.get('deck') || '').split(',').filter(id => DATA.skills[id]);
  if (deck.length) G.deck = deck;
  const all = DATA.bosses.concat(DATA.bugs);
  const enemy = f === 'final' ? DATA.final : all.find(e => e.name.toLowerCase().startsWith(f)) || DATA.bosses[0];
  const kind = f === 'final' ? 'final' : DATA.bugs.includes(enemy) ? 'bug' : 'boss';
  G.row = kind === 'final' ? G.rows.length - 1 : 1;
  battle(enemy, kind);
  const ehp = parseInt(params.get('ehp'), 10); if (ehp > 0) { B.hp = Math.min(B.maxHp, ehp); updateBattle(); }
  return true;
}

window.addEventListener('DOMContentLoaded', () => {
  $('#snd').onclick = toggleSound;
  if (!devStart()) titleScreen();
});
