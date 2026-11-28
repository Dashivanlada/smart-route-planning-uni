const G = new Graph(NODES, EDGES);
VIS.G = G;
const $ = id => document.getElementById(id);
const S = { start: 'gate', dest: 'hosp', crit: 'distance', algo: 'compare', block: false, pick: 'start', routes: [], results: null, snap: null };
const V = { gen: null, timer: null, finished: false };
const nm = id => G.nodes.get(id).name;

function render() {
  VIS.draw($('map'), G, S);
  $('start').value = S.start; $('dest').value = S.dest;
  [...$('locList').children].forEach(li => { li.className = li.dataset.id === S.start ? 's' : li.dataset.id === S.dest ? 'd' : ''; });
  $('hint').textContent = S.block ? 'Block Road đang bật: bấm vào một đoạn đường để chặn hoặc mở lại.' : `Bấm vào địa điểm trên bản đồ để đặt ${S.pick === 'start' ? 'Start' : 'Destination'}.`;
  const b = $('blockMode'); b.textContent = 'Block Road: ' + (S.block ? 'on' : 'off'); b.setAttribute('aria-pressed', S.block);
}
function invalidate() { vizReset(); S.routes = []; S.results = null; $('info').innerHTML = '<h3>Route Information</h3><p class="muted">Lựa chọn đã thay đổi. Nhấn Find Route để tính lại.</p>'; }
function setLoc(which, id) { S[which] = id; S.pick = which === 'start' ? 'dest' : 'start'; invalidate(); render(); }

function findRoute() {
  vizReset();
  const algos = S.algo === 'compare' ? ['astar', 'gbfs'] : [S.algo];
  S.results = {}; S.routes = [];
  for (const a of algos) {
    const r = runAlgorithm(a, G, S.start, S.dest, S.crit); S.results[a] = r;
    if (r.found && !r.same) S.routes.push({ path: r.path, cls: a === 'astar' ? 'route-astar' : 'route-gbfs' });
  }
  render(); renderInfo();
}
function resCard(a, r) {
  const cls = a === 'astar' ? 'a' : 'g', label = a === 'astar' ? 'A* (tối ưu)' : 'GBFS (heuristic)';
  if (!r.found) return `<div class="res ${cls}"><h4>${label}</h4><div class="warn">Không có tuyến khả thi.</div></div>`;
  return `<div class="res ${cls}"><h4>${label}</h4><div class="big">${fmtCost(r.cost, S.crit)}</div>
    <div class="muted">Stops: ${Math.max(0, r.path.length - 2)} điểm trung gian · Expanded: ${r.expanded} · ${(r.timeMs * 1000).toFixed(0)} µs</div>
    <ol class="stops">${r.path.map(id => `<li>${nm(id)}</li>`).join('')}</ol></div>`;
}
function renderInfo() {
  const R = S.results, el = $('info'), ks = Object.keys(R);
  let h = `<h3>Route Information</h3><p class="muted">${nm(S.start)} → ${nm(S.dest)} · tối ưu theo ${S.crit === 'distance' ? 'khoảng cách' : 'thời gian'}</p>`;
  if (S.start === S.dest) h += '<div class="ok">Điểm xuất phát trùng điểm đến: bạn đã ở đúng nơi cần đến (0).</div>';
  else if (ks.every(k => !R[k].found)) h += `<div class="warn">Không có tuyến đường khả thi giữa hai địa điểm vì các đoạn đường bị chặn (${G.blocked.size}). Hãy mở lại một số đoạn bằng "Restore all roads".</div>`;
  else {
    if (R.astar) h += `<p><b>Recommended:</b> ${R.astar.found ? 'tuyến A*' : '—'}</p>`;
    h += ks.map(k => resCard(k, R[k])).join('');
    if (R.gbfs && !R.astar) h += '<p class="muted">GBFS không đảm bảo tuyến ngắn nhất. Dùng Compare Mode để đối chiếu với A*.</p>';
    if (R.gbfs && R.astar) {
      const f = x => x.found ? fmtCost(x.cost, S.crit) : '—';
      h += `<table><tr><th></th><th>GBFS</th><th>A*</th></tr><tr><td>Total</td><td>${f(R.gbfs)}</td><td>${f(R.astar)}</td></tr><tr><td>Expanded</td><td>${R.gbfs.expanded}</td><td>${R.astar.expanded}</td></tr><tr><td>Runtime</td><td>${(R.gbfs.timeMs * 1000).toFixed(0)} µs</td><td>${(R.astar.timeMs * 1000).toFixed(0)} µs</td></tr></table><p class="muted">${explainCompare(R.gbfs, R.astar, S.crit)}</p>`;
    }
  }
  if (G.blocked.size) h += `<p class="muted">Đang chặn ${G.blocked.size} đoạn đường.</p>`;
  el.innerHTML = h;
}

/* ---- Visualization ---- */
function vizReset() {
  clearInterval(V.timer); V.timer = null; V.gen = null; V.finished = false; S.snap = null;
  VIS.table($('vTable').tBodies[0], null); $('vStatus').textContent = 'Sẵn sàng.'; $('vPause').textContent = 'Pause';
  if (typeof render === 'function' && S.routes.length === 0) render();
}
function vizStep() {
  if (V.finished) return;
  if (!V.gen) {
    if (S.start === S.dest) { $('vStatus').textContent = 'Start trùng Destination: không cần tìm đường.'; return; }
    S.routes = []; S.results = null;
    V.gen = ALGOS[$('vizAlgo').value].gen(G, S.start, S.dest, S.crit, true);
  }
  const v = V.gen.next().value;
  if (v && v.done) {
    V.finished = true; clearInterval(V.timer); V.timer = null;
    S.routes = v.found ? [{ path: v.path, cls: $('vizAlgo').value === 'astar' ? 'route-astar' : 'route-gbfs' }] : [];
    $('vStatus').textContent = v.found ? `Hoàn tất: ${fmtCost(v.cost, S.crit)}, mở rộng ${v.expanded} nút.` : 'Không tìm thấy đường đi khả thi.';
  } else if (v) { S.snap = v; $('vStatus').textContent = v.msg; VIS.table($('vTable').tBodies[0], v, S.crit); }
  render();
}
function vizRun() { if (V.finished) vizReset(); clearInterval(V.timer); $('vPause').textContent = 'Pause'; vizStep(); V.timer = setInterval(vizStep, 1100 - $('speed').value * 100); }
function vizPause() {
  if (V.timer) { clearInterval(V.timer); V.timer = null; $('vPause').textContent = 'Resume'; }
  else if (V.gen && !V.finished) { V.timer = setInterval(vizStep, 1100 - $('speed').value * 100); $('vPause').textContent = 'Pause'; }
}

/* ---- Init ---- */
function route() {
  const p = (location.hash || '#home').slice(1); const page = ['home', 'planner', 'about'].includes(p) ? p : 'home';
  document.querySelectorAll('.page').forEach(s => s.classList.toggle('active', s.id === page));
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === page));
}
const opts = [...G.nodes.values()].map(n => `<option value="${n.id}">${n.name}</option>`).join('');
$('start').innerHTML = opts; $('dest').innerHTML = opts;
$('locList').innerHTML = [...G.nodes.values()].map(n => `<li data-id="${n.id}">${n.icon} ${n.name}</li>`).join('');
$('start').onchange = e => setLoc('start', e.target.value);
$('dest').onchange = e => setLoc('dest', e.target.value);
$('swap').onclick = () => { [S.start, S.dest] = [S.dest, S.start]; invalidate(); render(); };
document.querySelectorAll('[name=crit]').forEach(r => r.onchange = () => { S.crit = r.value; invalidate(); render(); });
$('algo').onchange = e => { S.algo = e.target.value; invalidate(); render(); };
$('find').onclick = findRoute;
$('blockMode').onclick = () => { S.block = !S.block; render(); };
$('clearBlocks').onclick = () => { G.clearBlocks(); afterBlockChange(); };
$('locList').onclick = e => { const li = e.target.closest('li'); if (li) setLoc(S.pick, li.dataset.id); };
function afterBlockChange() { const had = !!S.results; vizReset(); S.routes = []; if (had) findRoute(); else { S.results = null; render(); } }
function mapAct(t) {
  const n = t.closest('[data-node]'), e = t.closest('[data-edge]');
  if (S.block && e) { G.toggleBlock(e.dataset.edge); afterBlockChange(); }
  else if (!S.block && n) setLoc(S.pick, n.dataset.node);
}
$('map').onclick = ev => mapAct(ev.target);
$('map').onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); mapAct(ev.target); } };
$('vRun').onclick = vizRun; $('vStep').onclick = vizStep; $('vPause').onclick = vizPause; $('vReset').onclick = () => { vizReset(); S.routes = []; render(); };
$('speed').oninput = () => { if (V.timer) { clearInterval(V.timer); V.timer = setInterval(vizStep, 1100 - $('speed').value * 100); } };
$('hcheck').textContent = `distance ${checkHeuristic(G, 'distance') ? '✔' : '✘'}, time ${checkHeuristic(G, 'time') ? '✔' : '✘'}.`;
window.addEventListener('hashchange', route); route(); render();
