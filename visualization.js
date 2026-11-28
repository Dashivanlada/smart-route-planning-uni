const VIS = {
  draw(svg, G, S) {
    const crit = S.crit, N = id => G.nodes.get(id), h = [];
    svg.classList.toggle('blockmode', S.block);
    for (const e of G.edges) {
      const A = N(e.a), B = N(e.b), bl = G.blocked.has(e.id);
      h.push(`<g data-edge="${e.id}"><line class="e${bl ? ' blocked' : ''}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/><line class="hit" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}"/></g>`);
    }
    for (const r of S.routes) {
      if (r.path.length < 2) continue;
      h.push(`<polyline class="r ${r.cls}" points="${r.path.map(id => N(id).x + ',' + N(id).y).join(' ')}"/>`);
    }
    for (const e of G.edges) {
      const A = N(e.a), B = N(e.b), bl = G.blocked.has(e.id);
      const txt = crit === 'distance' ? `${e.distance} m` : `${e.time.toFixed(1)} min`, w = txt.length * 6.2 + 8;
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      h.push(`<rect class="wb${bl ? ' blocked' : ''}" x="${mx - w / 2}" y="${my - 9}" width="${w}" height="18" rx="9"/><text class="wl" x="${mx}" y="${my + 4}">${bl ? '✕ ' : ''}${txt}</text>`);
    }
    const v = S.snap, onPath = new Set(S.routes.flatMap(r => r.path));
    for (const n of G.nodes.values()) {
      let c = 'n';
      if (v) { if (v.explored.includes(n.id)) c += ' explored'; if (v.frontier.includes(n.id)) c += ' frontier'; if (v.current === n.id) c += ' current'; }
      if (n.id === S.start) c += ' start'; if (n.id === S.dest) c += ' dest';
      h.push(`<g class="${c}" data-node="${n.id}" tabindex="0" role="button" aria-label="${n.name}"><title>${n.name}</title><circle cx="${n.x}" cy="${n.y}" r="19"/><text class="i" x="${n.x}" y="${n.y}">${n.icon}</text><text class="l" x="${n.x}" y="${n.y + 36}">${n.name}</text></g>`);
    }
    svg.innerHTML = h.join('');
  },
  table(tbody, snap, crit) {
    if (!snap) { tbody.innerHTML = ''; return; }
    const f = x => crit === 'distance' ? x.toFixed(0) : x.toFixed(2);
    tbody.innerHTML = snap.rows.map((r, i) => `<tr class="${i ? '' : 'cur'}"><td>${i ? '' : '▶ '}${VIS.G.nodes.get(r.id).name}</td><td>${f(r.g)}</td><td>${f(r.h)}</td><td>${f(r.f)}</td></tr>`).join('');
  }
};
