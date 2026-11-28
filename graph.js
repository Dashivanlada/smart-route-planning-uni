// Dữ liệu MÔ PHỎNG: bản đồ khuôn viên giả lập (không phải dữ liệu thực / thời gian thực).
const SCALE = 0.6;                                    // 1 đơn vị SVG = 0.6 m
const SPEEDS = { path: 75, road: 95, stairs: 55 };    // m/phút theo loại đường
const NODES = [
  { id: 'gate',  name: 'Main Gate',           x: 60,  y: 250, icon: '🚪' },
  { id: 'admin', name: 'University Building', x: 200, y: 250, icon: '🏛️' },
  { id: 'lib',   name: 'Library',             x: 200, y: 120, icon: '📚' },
  { id: 'lec',   name: 'Lecture Hall',        x: 360, y: 150, icon: '🎓' },
  { id: 'lab',   name: 'Laboratory',          x: 520, y: 70,  icon: '🔬' },
  { id: 'stu',   name: 'Student Center',      x: 400, y: 280, icon: '🤝' },
  { id: 'caf',   name: 'Cafeteria',           x: 400, y: 410, icon: '☕' },
  { id: 'park',  name: 'Parking Area',        x: 150, y: 430, icon: '🅿️' },
  { id: 'sport', name: 'Sports Center',       x: 660, y: 400, icon: '🏟️' },
  { id: 'hosp',  name: 'University Hospital', x: 710, y: 230, icon: '🏥' }
];
// [a, b, hệ số quanh co (>=1), loại đường]
const EDGES = [
  ['gate','admin',1.0,'road'], ['gate','park',1.15,'path'], ['admin','lib',1.0,'path'],
  ['admin','stu',1.05,'road'], ['admin','park',1.1,'path'], ['lib','lec',1.0,'path'],
  ['lec','lab',1.1,'stairs'],  ['lec','stu',1.0,'path'],    ['stu','caf',1.0,'path'],
  ['stu','hosp',1.0,'road'],   ['lab','hosp',1.35,'path'],  ['caf','sport',1.1,'road'],
  ['caf','park',1.0,'path'],   ['sport','hosp',1.0,'road'], ['lib','lab',1.45,'path']
];
class Graph {
  constructor(nodes, edges) {
    this.nodes = new Map(nodes.map(n => [n.id, n]));
    this.adj = new Map(nodes.map(n => [n.id, []]));
    this.blocked = new Set();
    this.edges = edges.map(([a, b, f, t]) => {
      const A = this.nodes.get(a), B = this.nodes.get(b);
      const distance = Math.ceil(Math.hypot(A.x - B.x, A.y - B.y) * SCALE * f);
      const e = { id: Graph.key(a, b), a, b, type: t, distance, time: +(distance / SPEEDS[t]).toFixed(2) };
      this.adj.get(a).push({ to: b, e }); this.adj.get(b).push({ to: a, e });
      return e;
    });
  }
  static key(a, b) { return [a, b].sort().join('~'); }
  edge(a, b) { return this.edges.find(e => e.id === Graph.key(a, b)); }
  neighbors(id, crit) {   // bỏ qua đường bị chặn
    return this.adj.get(id).filter(x => !this.blocked.has(x.e.id)).map(x => ({ to: x.to, w: x.e[crit], edgeId: x.e.id }));
  }
  toggleBlock(edgeId) { this.blocked.has(edgeId) ? this.blocked.delete(edgeId) : this.blocked.add(edgeId); }
  clearBlocks() { this.blocked.clear(); }
}
