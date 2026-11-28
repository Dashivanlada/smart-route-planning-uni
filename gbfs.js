// Greedy Best-First Search: ưu tiên theo h(n) — không đảm bảo tối ưu.
function* gbfsSteps(G, s, t, crit, trace) {
  const h = makeHeuristic(G, crit), pq = new MinHeap();
  const parent = new Map([[s, null]]), g = new Map([[s, 0]]), closed = new Set();
  const row = id => ({ id, g: g.get(id), h: h(id, t), f: h(id, t) });
  let expanded = 0;
  pq.push({ id: s }, h(s, t));
  while (pq.size) {
    const u = pq.pop().item.id;
    if (closed.has(u)) continue;
    closed.add(u); expanded++;
    const found = u === t;
    if (!found) for (const n of G.neighbors(u, crit)) {
      if (closed.has(n.to) || parent.has(n.to)) continue;
      parent.set(n.to, u); g.set(n.to, g.get(u) + n.w); pq.push({ id: n.to }, h(n.to, t));
    }
    if (trace) yield makeSnap(u, closed, pq.items().map(i => i.id), row, `Mở rộng ${G.nodes.get(u).name}, chọn theo h(n) nhỏ nhất`);
    if (found) { yield finishResult(G, parent, s, t, true, expanded, closed, crit); return; }
  }
  yield finishResult(G, parent, s, t, false, expanded, closed, crit);
}
