function buildPath(parent, goal) { const p = []; for (let n = goal; n != null; n = parent.get(n)) p.unshift(n); return p; }
function pathCost(G, path, crit) {   // tính lại độc lập từ cạnh của đồ thị
  let c = 0; for (let i = 0; i < path.length - 1; i++) c += G.edge(path[i], path[i + 1])[crit]; return c;
}
function fmtCost(v, crit) { return crit === 'distance' ? `${Math.round(v)} m` : `${v.toFixed(1)} min`; }
function finishResult(G, parent, s, t, found, expanded, explored, crit) {
  const path = found ? buildPath(parent, t) : [];
  return { done: true, found, path, cost: found ? pathCost(G, path, crit) : Infinity, expanded, explored: [...explored] };
}
function makeSnap(u, closed, frontierIds, rowFn, msg) {
  const ids = [...new Set(frontierIds)].filter(x => !closed.has(x));
  return { current: u, explored: [...closed], frontier: ids, rows: [u, ...ids].map(rowFn), msg };
}
