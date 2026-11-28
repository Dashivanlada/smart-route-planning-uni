// A*: f(n) = g(n) + h(n). Bỏ qua mục cũ (stale) trong hàng đợi, cập nhật g tốt hơn.
function* astarSteps(G, s, t, crit, trace) {
  const h = makeHeuristic(G, crit), pq = new MinHeap();
  const parent = new Map([[s, null]]), gb = new Map([[s, 0]]), closed = new Set();
  const row = id => ({ id, g: gb.get(id), h: h(id, t), f: gb.get(id) + h(id, t) });
  let expanded = 0;
  pq.push({ id: s, g: 0 }, h(s, t));
  while (pq.size) {
    const it = pq.pop().item, u = it.id;
    if (it.g > gb.get(u) + 1e-12 || closed.has(u)) continue;   // stale entry
    closed.add(u); expanded++;
    const found = u === t;
    if (!found) for (const n of G.neighbors(u, crit)) {
      const ng = it.g + n.w;
      if (!gb.has(n.to) || ng < gb.get(n.to) - 1e-12) {
        gb.set(n.to, ng); parent.set(n.to, u); closed.delete(n.to);
        pq.push({ id: n.to, g: ng }, ng + h(n.to, t));
      }
    }
    if (trace) yield makeSnap(u, closed, pq.items().filter(i => i.g === gb.get(i.id)).map(i => i.id), row, `Mở rộng ${G.nodes.get(u).name}, chọn theo f = g + h nhỏ nhất`);
    if (found) { yield finishResult(G, parent, s, t, true, expanded, closed, crit); return; }
  }
  yield finishResult(G, parent, s, t, false, expanded, closed, crit);
}
