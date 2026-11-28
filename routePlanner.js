const ALGOS = { gbfs: { name: 'GBFS', gen: gbfsSteps }, astar: { name: 'A*', gen: astarSteps } };
function runAlgorithm(algo, G, s, t, crit) {
  if (s === t) return { done: true, found: true, same: true, path: [s], cost: 0, expanded: 0, explored: [], timeMs: 0 };
  const t0 = performance.now(); let last;
  for (const st of ALGOS[algo].gen(G, s, t, crit, false)) last = st;
  last.timeMs = performance.now() - t0;
  return last;
}
function explainCompare(g, a, crit) {
  if (!g.found || !a.found) return 'Không có tuyến khả thi nên không thể so sánh.';
  const out = [], d = g.cost - a.cost;
  if (d > 1e-9) out.push(`GBFS cho tuyến dài hơn ${fmtCost(d, crit)} vì chỉ nhìn h(n) (nút trông gần đích) mà bỏ qua chi phí đã đi g(n). A* dùng f = g + h nên cho tuyến tối ưu.`);
  else out.push(g.path.join() === a.path.join() ? 'Hai thuật toán chọn cùng một tuyến tối ưu trên dữ liệu này.' : 'Hai tuyến khác nhau nhưng cùng chi phí (hòa).');
  out.push(g.expanded === a.expanded ? `Cả hai mở rộng ${g.expanded} nút.` : `Số nút mở rộng: GBFS ${g.expanded}, A* ${a.expanded} — đây là kết quả đo thực tế, không phải quy luật cố định.`);
  out.push('Thời gian thực thi cỡ micro-giây nên dao động giữa các lần chạy.');
  return out.join(' ');
}
