// h(n) = khoảng cách Euclid (m) tới đích; với tiêu chí thời gian chia cho tốc độ tối đa thực tế của đồ thị.
function makeHeuristic(G, crit) {
  const eu = (a, b) => { const A = G.nodes.get(a), B = G.nodes.get(b); return Math.hypot(A.x - B.x, A.y - B.y) * SCALE; };
  const div = crit === 'time' ? Math.max(...G.edges.map(e => eu(e.a, e.b) / e.time)) : 1;
  const h = (n, goal) => eu(n, goal) / div;
  return h;
}
// Kiểm tra nhất quán: h(a) <= w(a,b) + h(b) với mọi cạnh/đích (nhất quán => admissible vì h(goal)=0).
function checkHeuristic(G, crit) {
  const h = makeHeuristic(G, crit);
  for (const goal of G.nodes.keys())
    for (const e of G.edges)
      if (h(e.a, goal) > e[crit] + h(e.b, goal) + 1e-9 || h(e.b, goal) > e[crit] + h(e.a, goal) + 1e-9) return false;
  return true;
}
