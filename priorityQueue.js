class MinHeap {   // binary heap, hòa thì ưu tiên phần tử vào trước
  constructor() { this.h = []; this.c = 0; }
  get size() { return this.h.length; }
  lt(a, b) { return a.p < b.p || (a.p === b.p && a.c < b.c); }
  push(item, p) {
    const h = this.h; h.push({ item, p, c: this.c++ });
    let i = h.length - 1;
    while (i > 0) { const q = (i - 1) >> 1; if (!this.lt(h[i], h[q])) break; [h[i], h[q]] = [h[q], h[i]]; i = q; }
  }
  pop() {
    const h = this.h; if (!h.length) return null;
    const top = h[0], last = h.pop();
    if (h.length) {
      h[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < h.length && this.lt(h[l], h[m])) m = l;
        if (r < h.length && this.lt(h[r], h[m])) m = r;
        if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m;
      }
    }
    return top;
  }
  items() { return this.h.map(n => n.item); }
}
