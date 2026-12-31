// YOUR OWN CLOTHES ON A CHARACTER. A photo of a top or a coat is cut out, its points are found (neck, shoulders, sleeves, armpits, hem), and its cloth is laid around the character on all 12 sides.
// Everything here works on plain pixels, { data, width, height }, so that wrap-work.js can do it beside the page. The page side is app/worn.js, and the measurements of the characters are made by tools/measures.mjs.
const Wrap = (() => {
  const HIGH = 800,
    STEP = 0.004, // the measurements: one line of the character
    LIGHT = 224, // the grey of our layers where they are neither lit nor dark
    PLAIN = 64, // a piece of plain cloth, in points of the photo
    OPEN = { coat: true, jacket: true }; // open in front, and worn on our coat
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
    mix = (a, b, t) => a + (b - a) * t,
    smooth = (a, b, x) => {
      const t = clamp((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    },
    between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)],
    half = (a, b) => between(a, b, 0.5),
    far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    // back and forth between a and b, like a folded paper
    fold = (x, a, b) => {
      const n = b - a,
        m = (((x - a) % (2 * n)) + 2 * n) % (2 * n);
      return a + (m > n ? 2 * n - m : m);
    },
    pct = (v, q) => {
      v.sort((a, b) => a - b);
      return v[Math.min(v.length - 1, Math.floor(q * v.length))];
    };
  // A picture made smaller: each new point is the mean of those it covers.
  function smaller({ data: d, width: W, height: H }, w, h) {
    const out = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      const b = Math.floor((y * H) / h),
        e = Math.max(b + 1, Math.floor(((y + 1) * H) / h));
      for (let x = 0; x < w; x++) {
        const a = Math.floor((x * W) / w),
          c = Math.max(a + 1, Math.floor(((x + 1) * W) / w));
        let r = 0,
          g = 0,
          u = 0,
          o = 0;
        for (let v = b; v < e; v++)
          for (let q = a, i = (v * W + a) * 4; q < c; q++, i += 4) {
            const s = d[i + 3];
            r += d[i] * s;
            g += d[i + 1] * s;
            u += d[i + 2] * s;
            o += s;
          }
        const i = (y * w + x) * 4;
        if (o) {
          out[i] = r / o;
          out[i + 1] = g / o;
          out[i + 2] = u / o;
          out[i + 3] = o / ((e - b) * (c - a));
        }
      }
    }
    return { data: out, width: w, height: h };
  }

  // 1. THE CUT-OUT. It learns the colors at the edge of the photo and in its middle, and finds the best line between them. Then the outline of such a garment is fitted to it, which gives the points. Where the garment looks like the background, the outline helps to find the line.
  // A BETTER CUT-OUT. It learns the colors at the edge of the photo and in its middle, then finds the cheapest line between them (a minimum cut), first small, then sharp.
  function labOf(d, n) {
    const L = new Float32Array(n * 3),
      f = x => (x > 0.008856 ? Math.cbrt(x) : 7.787 * x + 0.1379),
      g = Float32Array.from({ length: 256 }, (_, i) =>
        (i /= 255) <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4,
      );
    for (let i = 0; i < n; i++) {
      const r = g[d[i * 4]],
        a = g[d[i * 4 + 1]],
        b = g[d[i * 4 + 2]],
        x = f((0.4124 * r + 0.3576 * a + 0.1805 * b) / 0.9505),
        y = f(0.2126 * r + 0.7152 * a + 0.0722 * b),
        z = f((0.0193 * r + 0.1192 * a + 0.9505 * b) / 1.089);
      L[i * 3] = 116 * y - 16;
      L[i * 3 + 1] = 500 * (x - y);
      L[i * 3 + 2] = 200 * (y - z);
    }
    return L;
  }
  // Colors in groups, each with its spread.
  function groups(F, all, k) {
    const every = Math.max(1, Math.floor(all.length / 4000)), // a few thousand of them are enough
      idx = every > 1 ? all.filter((_, i) => i % every === 0) : all,
      dim = 3,
      C = [];
    const pick = i => Array.from({ length: dim }, (_, j) => F[idx[i] * dim + j]);
    C.push(pick(idx.length >> 1));
    while (C.length < k) {
      let best = -1,
        at = 0;
      for (let q = 0; q < 400; q++) {
        const i = Math.floor((((q * 7919 + 13) % 997) / 997) * idx.length),
          p = pick(i),
          e = Math.min(...C.map(c => c.reduce((s, v, j) => s + (v - p[j]) ** 2, 0)));
        if (e > best) {
          best = e;
          at = i;
        }
      }
      C.push(pick(at));
    }
    const own = new Uint8Array(idx.length);
    for (let r = 0; r < 8; r++) {
      const S = C.map(() => new Float64Array(dim + 1));
      for (let q = 0; q < idx.length; q++) {
        let b = 1e9,
          o = 0;
        for (let c = 0; c < k; c++) {
          let e = 0;
          for (let j = 0; j < dim; j++) e += (F[idx[q] * dim + j] - C[c][j]) ** 2;
          if (e < b) {
            b = e;
            o = c;
          }
        }
        own[q] = o;
        for (let j = 0; j < dim; j++) S[o][j] += F[idx[q] * dim + j];
        S[o][dim]++;
      }
      S.forEach((s, c) => s[dim] && (C[c] = Array.from({ length: dim }, (_, j) => s[j] / s[dim])));
    }
    const V = C.map(() => new Float64Array(dim + 1));
    for (let q = 0; q < idx.length; q++) {
      const o = own[q];
      for (let j = 0; j < dim; j++) V[o][j] += (F[idx[q] * dim + j] - C[o][j]) ** 2;
      V[o][dim]++;
    }
    return C.map((c, i) => {
      const n = V[i][dim],
        v = c.map((_, j) => V[i][j] / Math.max(1, n) + (j ? 3 : 8));
      return { c, v, w: Math.log((n + 1) / idx.length) - 0.5 * v.reduce((s, x) => s + Math.log(x), 0) };
    }).filter((_, i) => V[i][dim] > idx.length * 0.01);
  }
  const cost = (G, F, i) => {
    const l = F[i * 3],
      p = F[i * 3 + 1],
      q = F[i * 3 + 2];
    let b = 1e9;
    for (let n = 0; n < G.length; n++) {
      const { c, v, w } = G[n],
        e = (l - c[0]) ** 2 / (2 * v[0]) + (p - c[1]) ** 2 / (2 * v[1]) + (q - c[2]) ** 2 / (2 * v[2]) - w;
      if (e < b) b = e;
    }
    return b;
  };
  // The cheapest line between the two sides: a minimum cut on a grid with 8 neighbours. src and snk: how much each point wants to be inside or outside. near: what it costs to part two neighbours. Points inside get 0 or more, the others -1.
  function minCut(W, H, src, snk, near) {
    const N = W * H,
      DX = [1, -1, 0, 0, 1, -1, 1, -1],
      DY = [0, 0, 1, -1, 1, -1, -1, 1],
      cap = new Float32Array(N * 8),
      s = Float32Array.from(src),
      t = Float32Array.from(snk),
      lev = new Int32Array(N),
      it = new Uint8Array(N),
      q = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const m = Math.min(s[i], t[i]);
      s[i] -= m;
      t[i] -= m;
      const x = i % W,
        y = (i / W) | 0;
      for (let k = 0; k < 8; k++) {
        const X = x + DX[k],
          Y = y + DY[k];
        if (X >= 0 && Y >= 0 && X < W && Y < H) cap[i * 8 + k] = near(i, Y * W + X, k > 3);
      }
    }
    const st = Array.from({ length: 8 }, (_, k) => DY[k] * W + DX[k]),
      path = new Int32Array(N * 2),
      pk = new Uint8Array(N * 2),
      E = 1e-4;
    for (let round = 0; round < 400; round++) {
      lev.fill(-1);
      let a = 0,
        z = 0;
      for (let i = 0; i < N; i++)
        if (s[i] > E) {
          lev[i] = 0;
          q[z++] = i;
        }
      let hit = false;
      while (a < z) {
        const i = q[a++];
        if (t[i] > E) hit = true;
        for (let k = 0; k < 8; k++)
          if (cap[i * 8 + k] > E) {
            const j = i + st[k];
            if (lev[j] < 0) {
              lev[j] = lev[i] + 1;
              q[z++] = j;
            }
          }
      }
      if (!hit) break;
      it.fill(0);
      for (let r = 0; r < N; r++) {
        if (lev[r] !== 0) continue;
        while (s[r] > E) {
          let n = 0,
            i = r,
            ok = false;
          path[0] = r;
          for (;;) {
            if (t[i] > E) {
              ok = true;
              break;
            }
            let go = false;
            while (it[i] < 8) {
              const k = it[i];
              if (cap[i * 8 + k] > E && lev[i + st[k]] === lev[i] + 1) {
                pk[n] = k;
                i += st[k];
                path[++n] = i;
                go = true;
                break;
              }
              it[i]++;
            }
            if (!go) {
              if (!n) break;
              i = path[--n];
              it[i]++;
            }
          }
          if (!ok) break;
          let f = Math.min(s[r], t[i]);
          for (let m = 0; m < n; m++) f = Math.min(f, cap[path[m] * 8 + pk[m]]);
          s[r] -= f;
          t[i] -= f;
          for (let m = 0; m < n; m++) {
            cap[path[m] * 8 + pk[m]] -= f;
            cap[path[m + 1] * 8 + (pk[m] ^ 1)] += f;
          }
        }
      }
    }
    return lev;
  }
  // How far inside (plus) or outside (minus) of a shape.
  function away(m, w, h) {
    const n = w * h,
      run = v => {
        const d = new Float32Array(n).fill(1e3);
        for (let i = 0; i < n; i++) if (m[i] === v) d[i] = 0;
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (x) d[i] = Math.min(d[i], d[i - 1] + 1);
            if (y) {
              d[i] = Math.min(d[i], d[i - w] + 1);
              if (x) d[i] = Math.min(d[i], d[i - w - 1] + 1.414);
              if (x < w - 1) d[i] = Math.min(d[i], d[i - w + 1] + 1.414);
            }
          }
        for (let y = h - 1; y >= 0; y--)
          for (let x = w - 1; x >= 0; x--) {
            const i = y * w + x;
            if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
            if (y < h - 1) {
              d[i] = Math.min(d[i], d[i + w] + 1);
              if (x) d[i] = Math.min(d[i], d[i + w - 1] + 1.414);
              if (x < w - 1) d[i] = Math.min(d[i], d[i + w + 1] + 1.414);
            }
          }
        return d;
      },
      a = run(0),
      b = run(1);
    return a.map((x, i) => x - b[i]);
  }
  // One piece without holes.
  function solid(m, w, h, all) {
    const n = w * h,
      lab = new Int32Array(n).fill(-1),
      q = new Int32Array(n),
      run = (v, id, from) => {
        let a = 0,
          z = 0;
        q[z++] = from;
        lab[from] = id;
        while (a < z) {
          const i = q[a++],
            x = i % w;
          for (const [j, ok] of [
            [i - 1, x > 0],
            [i + 1, x < w - 1],
            [i - w, i >= w],
            [i + w, i < n - w],
          ])
            if (ok && lab[j] < 0 && m[j] === v) {
              lab[j] = id;
              q[z++] = j;
            }
        }
        return z;
      };
    let best = -1,
      big = 0,
      id = 0;
    const size = [];
    for (let i = 0; i < n; i++)
      if (lab[i] < 0) {
        const s = run(m[i], id, i);
        size[id] = s;
        if (m[i] && s > big) {
          big = s;
          best = id;
        }
        id++;
      }
    const out = lab[0],
      r = new Uint8Array(n);
    if (all) return r.map((_, i) => (m[i] && size[lab[i]] > n * all ? 1 : 0));
    for (let i = 0; i < n; i++) r[i] = lab[i] === best || (!m[i] && lab[i] !== out && size[lab[i]] < n * 0.004) ? 1 : 0;
    return r;
  }
  // How strong an edge is, compared with those around it.
  function edgesOf(lab, w, h) {
    const g = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        let s = 0;
        for (let c = 0; c < 3; c++) {
          const a = lab[(i + 1) * 3 + c] - lab[(i - 1) * 3 + c],
            b = lab[(i + w) * 3 + c] - lab[(i - w) * 3 + c];
          s += a * a + b * b;
        }
        g[i] = Math.sqrt(s);
      }
    const v = [...g].sort((a, b) => a - b),
      q = v[Math.floor(v.length * 0.93)] || 1;
    const e = g.map(x => Math.min(1, x / q)),
      o = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        let m = 0;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) m = Math.max(m, e[(y + b) * w + x + a] * (a || b ? 0.75 : 1));
        o[y * w + x] = m;
      }
    return o;
  }
  // The outline of a garment, and with it the points: half the width of the body is 1, the shoulders are at 0. "nl" is where the neck begins.
  const FORM = {
      tee: {
        nl: [-0.43, -0.16],
        shoulder: [-0.9, 0],
        outer: [-1.59, 0.93],
        inner: [-1.1, 1.16],
        pit: [-0.98, 1.05],
        hem: [-1, 3],
      },
      long: {
        nl: [-0.46, -0.27],
        shoulder: [-0.97, 0],
        outer: [-1.68, 2.6],
        inner: [-1.17, 2.7],
        pit: [-1, 1.05],
        hem: [-0.96, 2.8],
      },
      coat: {
        nl: [-0.36, -0.36],
        shoulder: [-0.96, 0],
        outer: [-1.86, 3],
        inner: [-1.27, 3.1],
        pit: [-1.02, 1.4],
        hem: [-1.2, 4.3],
      },
    },
    KEYS = ["nl", "shoulder", "outer", "inner", "pit", "hem"];
  // How long our own layers are, in widths of the body, from the shoulders to the hem.
  const TALL = { tee: 1.53, longtee: 1.52, sweater: 1.6, jacket: 2.1, coat: 2.1 };

  function outline(P, bulge) {
    const mid = (a, b, k, s) => [(a[0] + b[0]) / 2 + (b[1] - a[1]) * k * s, (a[1] + b[1]) / 2 - (b[0] - a[0]) * k * s],
      L = P.l,
      R = P.r;
    return [
      L.nl,
      L.shoulder,
      mid(L.shoulder, L.outer, bulge, -1),
      L.outer,
      L.inner,
      L.pit,
      L.hem,
      R.hem,
      R.pit,
      R.inner,
      R.outer,
      mid(R.shoulder, R.outer, bulge, 1),
      R.shoulder,
      R.nl,
    ];
  }
  // The rows of an outline: each(y, from, to) for every piece of a row that is inside. Line by line it is noted where the row is crossed.
  const MOST_CROSSED = 14;
  let crossed = new Float64Array(0),
    times = new Uint8Array(0);
  function rows(poly, w, h, each) {
    if (times.length < h) {
      crossed = new Float64Array(h * MOST_CROSSED);
      times = new Uint8Array(h);
    }
    times.fill(0);
    let first = h,
      last = -1;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const up = poly[i][1] < poly[j][1],
        [ax, ay] = up ? poly[i] : poly[j],
        [bx, by] = up ? poly[j] : poly[i],
        y0 = Math.max(0, Math.ceil(ay - 0.5)),
        y1 = Math.min(h, Math.ceil(by - 0.5)),
        slope = (bx - ax) / (by - ay);
      if (y1 <= y0) continue;
      if (y0 < first) first = y0;
      if (y1 > last) last = y1;
      for (let y = y0; y < y1; y++) {
        // kept in order from left to right
        const x = ax + (y + 0.5 - ay) * slope,
          at = y * MOST_CROSSED;
        let k = at + times[y]++;
        while (k > at && crossed[k - 1] > x) {
          crossed[k] = crossed[k - 1];
          k--;
        }
        crossed[k] = x;
      }
    }
    for (let y = first; y < last; y++)
      for (let k = y * MOST_CROSSED, end = k + times[y]; k + 1 < end; k += 2) {
        const from = Math.max(0, Math.ceil(crossed[k] - 0.5)),
          to = Math.min(w, Math.ceil(crossed[k + 1] - 0.5));
        if (to > from) each(y, from, to);
      }
  }
  function fill(poly, w, h) {
    const out = new Uint8Array(w * h);
    rows(poly, w, h, (y, from, to) => out.fill(1, y * w + from, y * w + to));
    return out;
  }
  // want: for every point how much it wants to be inside (plus) or outside (minus). edges: how strong an edge is there, 0..1.
  function fitForm(cut, want, edges, w, h, box, wE) {
    const F = FORM[cut === "coat" || cut === "tee" ? cut : "long"],
      sums = new Float64Array((w + 1) * h); // of each row up to there, so that a row costs one step instead of a hundred
    let total = 0,
      every = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = want[y * w + x];
        total += Math.abs(v);
        every += v;
        sums[y * (w + 1) + x + 1] = sums[y * (w + 1) + x] + v;
      }
    const [bx, by, bw, bh] = box,
      hw0 = bw / 2 / Math.abs(F.outer[0]);
    // cx, cy, size, turn, then the form: hem y, hem x, sleeve end x y, sleeve width, armpit y, shoulder x, neck x, neck y
    let g = [bx + bw / 2, by + hw0 * 0.3, hw0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      off = new Float32Array(24);
    const build = (g, off) => {
      const [cx, cy, s, a, hy, hx, ox, oy, iw, py, sx, nx, ny] = g,
        c = Math.cos(a),
        n = Math.sin(a),
        f = {
          nl: [F.nl[0] * nx, F.nl[1] * ny],
          shoulder: [F.shoulder[0] * sx, 0],
          outer: [F.outer[0] * ox, F.outer[1] * oy],
          pit: [F.pit[0], F.pit[1] * py],
          hem: [F.hem[0] * hx, F.hem[1] * hy],
        };
      const D = [F.inner[0] - F.outer[0], F.inner[1] - F.outer[1]];
      f.inner = [f.outer[0] + D[0] * iw, f.outer[1] + D[1] * iw];
      const P = { l: {}, r: {} };
      KEYS.forEach((k, i) => {
        for (const [side, m, o] of [
          ["l", 1, 0],
          ["r", -1, 12],
        ]) {
          const x = f[k][0] * m + off[o + i * 2],
            y = f[k][1] + off[o + i * 2 + 1];
          P[side][k] = [cx + s * (x * c - y * n), cy + s * (x * n + y * c)];
        }
      });
      return P;
    };
    const loss = (g, off) => {
      const P = build(g, off),
        poly = outline(P, 0.1);
      let s = every;
      rows(poly, w, h, (y, from, to) => (s -= 2 * (sums[y * (w + 1) + to] - sums[y * (w + 1) + from])));
      let e = 0,
        n = 0;
      if (wE)
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i],
            b = poly[(i + 1) % poly.length],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            m = Math.max(2, Math.ceil(l / 1.5)),
            skip = i === poly.length - 1;
          for (let k = 0; k < m; k++) {
            const x = Math.round(a[0] + ((b[0] - a[0]) * k) / m),
              y = Math.round(a[1] + ((b[1] - a[1]) * k) / m);
            if (!skip) {
              n++;
              if (x >= 0 && y >= 0 && x < w && y < h) e += edges[y * w + x];
            }
          }
        }
      let r = 0;
      for (let i = 4; i < g.length; i++) r += (g[i] - 1) ** 2 * (i === 4 ? 0.02 : i >= 9 ? 0.5 : 0.12);
      r += g[3] ** 2 * 0.3;
      for (let i = 0; i < 24; i++)
        r += off[i] ** 2 * (i % 12 === 8 || i % 12 === 9 || i % 12 === 2 || i % 12 === 3 ? 1.2 : 0.35);
      return s / total - (wE * e) / Math.max(1, n) + r;
    };
    let best = loss(g, off);
    const step = [hw0 * 0.25, hw0 * 0.25, hw0 * 0.12, 0.05, 0.14, 0.1, 0.1, 0.14, 0.12, 0.1, 0.06, 0.1, 0.2];
    for (let r = 0; r < 26; r++) {
      let any = false;
      for (let i = 0; i < g.length; i++)
        for (const s of [1, -1]) {
          for (;;) {
            const q = g.slice();
            q[i] += step[i] * s;
            const l = loss(q, off);
            if (l < best - 1e-6) {
              best = l;
              g = q;
              any = true;
            } else break;
          }
        }
      if (!any) {
        if (step[3] < 0.002) break;
        for (let i = 0; i < step.length; i++) step[i] /= 2;
      }
    }
    let st = 0.12;
    for (let r = 0; r < 14; r++) {
      let any = false;
      for (let i = 0; i < 24; i++)
        for (const s of [1, -1]) {
          const q = off.slice();
          q[i] += st * s;
          const l = loss(g, q);
          if (l < best - 1e-6) {
            best = l;
            off = q;
            any = true;
          }
        }
      if (!any) {
        if (st < 0.012) break;
        st /= 2;
      }
    }
    return { P: build(g, off), loss: best, g, inside: fill(outline(build(g, off), 0.1), w, h) };
  }
  // Back to the full size: along the line, each point goes to the side whose colors nearby it is closer to.
  function sharp(source, m, w, h) {
    const { width: W, height: H } = source,
      d = new Uint8ClampedArray(source.data),
      R = 4,
      near = [new Float32Array(w * h * 4), new Float32Array(w * h * 4)],
      s = smaller(source, w, h).data;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        let band = false;
        for (let v = -2; v <= 2 && !band; v++)
          for (let u = -2; u <= 2; u++) {
            const X = x + u,
              Y = y + v;
            if (X >= 0 && Y >= 0 && X < w && Y < h && m[Y * w + X] !== m[i]) {
              band = true;
              break;
            }
          }
        if (!band) continue;
        for (let v = -R; v <= R; v++)
          for (let u = -R; u <= R; u++) {
            const X = x + u,
              Y = y + v;
            if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
            const j = Y * w + X,
              a = m[j];
            if (m[j - 1] !== a || m[j + 1] !== a || m[j - w] !== a || m[j + w] !== a) continue;
            const g = 1 / (1 + u * u + v * v),
              t = near[a];
            for (let c = 0; c < 3; c++) t[i * 4 + c] += s[j * 4 + c] * g;
            t[i * 4 + 3] += g;
          }
      }
    let x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0;
    const al = new Float32Array(W * H),
      soft = (x, y) => {
        x = clamp(x, 0, w - 1.01);
        y = clamp(y, 0, h - 1.01);
        const a = Math.floor(x),
          b = Math.floor(y),
          f = x - a,
          g = y - b;
        return (
          (m[b * w + a] * (1 - f) + m[b * w + a + 1] * f) * (1 - g) +
          (m[(b + 1) * w + a] * (1 - f) + m[(b + 1) * w + a + 1] * f) * g
        );
      };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const X = ((x + 0.5) * w) / W - 0.5,
          Y = ((y + 0.5) * h) / H - 0.5,
          i = y * W + x,
          j = Math.round(clamp(Y, 0, h - 1)) * w + Math.round(clamp(X, 0, w - 1)),
          f = near[1],
          b = near[0];
        if (!f[j * 4 + 3] && !b[j * 4 + 3]) {
          al[i] = m[j]; // far from the edge
          continue;
        }
        const v = soft(X, Y);
        let a = v;
        if (f[j * 4 + 3] > 0 && b[j * 4 + 3] > 0) {
          let p = 0,
            q = 0;
          for (let c = 0; c < 3; c++) {
            const F = f[j * 4 + c] / f[j * 4 + 3],
              B = b[j * 4 + c] / b[j * 4 + 3];
            p += (d[i * 4 + c] - B) * (F - B);
            q += (F - B) ** 2;
          }
          const t = clamp(q / 1800),
            own = p / (q + 1);
          a = v * (1 - t) + t * clamp((own - 0.5) * 1.4 + 0.5 + (v - 0.5) * 0.9);
        }
        al[i] = clamp((a - 0.5) * 3 + 0.5);
      }
    const S = new Float32Array(W * H);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        let q = 0;
        for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) q += al[i + v * W + u];
        S[i] = clamp((q / 9 - 0.5) * 1.6 + 0.45);
        if (S[i] > 0.5) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
      }
    for (let i = 0; i < W * H; i++) d[i * 4 + 3] = S[i] * 255;
    return x1 > x0 ? { img: { data: d, width: W, height: H }, box: [x0, y0, x1 + 1, y1 + 1] } : null;
  }
  // How deep the neck goes in front: below it the cloth of the front begins. Seen from the middle of the back collar down.
  function neckOf(o, cut) {
    const { left: l, right: r } = o.points,
      lab = labOf(o.img.data, o.img.width * o.img.height),
      W = o.img.width,
      a = o.img.data,
      mid = [(l.nl[0] + r.nl[0]) / 2, (l.nl[1] + r.nl[1]) / 2],
      low = [(l.pit[0] + r.pit[0]) / 2, (l.pit[1] + r.pit[1]) / 2],
      hem = [(l.hem[0] + r.hem[0]) / 2, (l.hem[1] + r.hem[1]) / 2],
      dir = [hem[0] - mid[0], hem[1] - mid[1]],
      D = Math.hypot(...dir),
      u = dir.map(x => x / D),
      v = [-u[1], u[0]],
      wide = Math.hypot(r.nl[0] - l.nl[0], r.nl[1] - l.nl[1]),
      deep = Math.hypot(low[0] - mid[0], low[1] - mid[1]);
    const mean = (t, s, hw, hh) => {
        const q = [0, 0, 0];
        let n = 0;
        for (let y = -hh; y <= hh; y += 2)
          for (let x = -hw; x <= hw; x += 2) {
            const X = Math.round(mid[0] + u[0] * (t + y) + v[0] * (s + x)),
              Y = Math.round(mid[1] + u[1] * (t + y) + v[1] * (s + x)),
              i = Y * W + X;
            if (Y < 0 || !(a[i * 4 + 3] > 200)) continue;
            for (let c = 0; c < 3; c++) q[c] += lab[i * 3 + c];
            n++;
          }
        return n > 3 ? q.map(z => z / n) : null;
      },
      gap = (p, q) => (p && q ? Math.hypot((p[0] - q[0]) * 1.2, p[1] - q[1], p[2] - q[2]) : 0);
    // the inside of the back: a patch under the back collar
    let t0 = 0;
    while (t0 < wide && !mean(t0, 0, 4, 1)) t0 += 2;
    const inside = mean(t0 + 9, 0, wide * 0.14, 5);
    let best = t0 + wide * 0.2,
      top = 0;
    const max = deep * ({ coat: 1, jacket: 1, tee: 0.42 }[cut] ?? 0.6);
    for (let t = t0 + 10; t < max; t += 2) {
      const up = mean(t - 8, 0, 5, 4),
        dn = mean(t + 8, 0, 5, 4),
        e = gap(up, dn),
        like = gap(up, inside),
        other = gap(dn, inside),
        s = e + 0.5 * Math.min(other, 30) - 0.9 * like;
      if (s > top) {
        top = s;
        best = t;
      }
    }
    return { neck: mid.map((x, i) => x + u[i] * best), pointed: best > wide * 0.75 };
  }
  function cutOut(source, cut) {
    const { width: W, height: H } = source,
      k = Math.min(1, 210 / Math.max(W, H)),
      w = Math.round(W * k),
      h = Math.round(H * k),
      lab = labOf(smaller(source, w, h).data, w * h),
      n = w * h,
      F = lab,
      low = cut === "coat" ? 0.78 : 0.66,
      sure = (x, y) => x > 0.35 && x < 0.65 && y > 0.29 && y < low, // there it surely is
      at = i => [((i % w) + 0.5) / w, (Math.floor(i / w) + 0.5) / h],
      rim = i => {
        const [x, y] = at(i);
        return Math.min(x, 1 - x) < 0.045 || Math.min(y, 1 - y) < 0.045;
      };
    let mask = Uint8Array.from({ length: n }, (_, i) => (sure(...at(i)) ? 1 : 0)),
      edge = 0,
      m = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w - 1; x++) {
        const i = y * w + x;
        for (let c = 0; c < 3; c++) edge += (lab[i * 3 + c] - lab[(i + 1) * 3 + c]) ** 2;
        m++;
      }
    const beta = 1 / (2 * (edge / m) + 1e-6);
    for (let round = 0; round < 4; round++) {
      const bg = [],
        fg = [];
      for (let i = 0; i < n; i++)
        if (round ? !mask[i] : rim(i)) bg.push(i);
        else if (mask[i]) fg.push(i);
      if (fg.length < 50 || bg.length < 50) return null;
      const B = groups(F, bg, 6),
        G = groups(F, fg, 6),
        src = new Float32Array(n),
        snk = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const b = Math.min(14, cost(B, F, i)),
          f = Math.min(14, cost(G, F, i));
        src[i] = Math.max(0, b);
        snk[i] = Math.max(0, f);
        const lo = Math.min(src[i], snk[i]);
        src[i] -= lo;
        snk[i] -= lo;
        if (rim(i)) {
          src[i] = 0;
          snk[i] = 999;
        } else if (sure(...at(i))) {
          src[i] = 999;
          snk[i] = 0;
        }
      }
      const lam = 14,
        L = minCut(w, h, src, snk, (i, j, diag) => {
          let e = 0;
          for (let c = 0; c < 3; c++) e += (lab[i * 3 + c] - lab[j * 3 + c]) ** 2;
          return (lam * Math.exp(-beta * e) + 0.6) * (diag ? 0.707 : 1);
        });
      let ch = 0;
      for (let i = 0; i < n; i++) {
        const v = L[i] >= 0 ? 1 : 0;
        ch += v !== mask[i];
        mask[i] = v;
      }
      if (round && ch < n * 0.002) break;
    }
    mask = solid(mask, w, h);
    // the outline of such a piece, and once more with its help
    const edges = edgesOf(lab, w, h),
      boxOf = m => {
        let a = w,
          b = 0,
          c = h,
          d = 0;
        for (let i = 0; i < n; i++)
          if (m[i]) {
            const x = i % w,
              y = (i / w) | 0;
            a = Math.min(a, x);
            b = Math.max(b, x);
            c = Math.min(c, y);
            d = Math.max(d, y);
          }
        return [a, c, b - a, d - c];
      };
    let fit = fitForm(
      cut,
      Float32Array.from(mask, v => (v ? 1 : -0.6)),
      edges,
      w,
      h,
      boxOf(mask),
      0.35,
    );
    const alike = () => {
      let both = 0,
        either = 0;
      for (let i = 0; i < n; i++) {
        both += mask[i] && fit.inside[i];
        either += mask[i] || fit.inside[i];
      }
      return both / either;
    };
    const first = alike();
    if (first < 0.93) {
      // Part of it looks like the background. What is there counts, what is missing hardly does; the edges decide, and the two sides are alike.
      const [bx, by, bw, bh] = boxOf(mask),
        T = Float32Array.from(mask, v => (v ? 1 : -0.22));
      let top = null;
      for (const k of [1, 1.2, 1.4, 1.6])
        for (const dx of [-0.5, 0, 0.5]) {
          const g = (k - 1) * bw,
            q = fitForm(cut, T, edges, w, h, [bx - g / 2 + dx * g, by - (g / 2) * 0.6, bw + g, bh], 1.5);
          if (!top || q.loss < top.loss) top = q;
        }
      fit = top;
      const D = away(fit.inside, w, h),
        bg = [],
        fg = [];
      for (let i = 0; i < n; i++)
        if (D[i] < -5 || rim(i)) bg.push(i);
        else if (D[i] > 5) fg.push(i);
      const B = groups(F, bg, 6),
        G = groups(F, fg, 6),
        src = new Float32Array(n),
        snk = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = clamp(cost(B, F, i) - cost(G, F, i), -6, 6) * 0.5 + clamp(D[i], -12, 12) * 1.6;
        if (rim(i)) snk[i] = 999;
        else if (u > 0) src[i] = u;
        else snk[i] = -u;
      }
      const L = minCut(w, h, src, snk, (i, j, diag) => {
        let e = 0;
        for (let c = 0; c < 3; c++) e += (lab[i * 3 + c] - lab[j * 3 + c]) ** 2;
        return (9 * Math.exp(-beta * e) + 0.6) * (diag ? 0.707 : 1);
      });
      mask = solid(
        Uint8Array.from(L, v => (v >= 0 ? 1 : 0)),
        w,
        h,
      );
      fit = fitForm(
        cut,
        Float32Array.from(mask, v => (v ? 1 : -0.6)),
        edges,
        w,
        h,
        boxOf(mask),
        0.35,
      );
    }
    // Between the sleeve and the body the background often shows. It is hard to tell from a shadow by the outline alone, so the color decides.
    const bg = [],
      fg = [];
    for (let i = 0; i < n; i++) (mask[i] ? fg : bg).push(i);
    if (cut !== "tee" && bg.length > 50 && fg.length > 50) {
      const B = groups(F, bg, 6),
        G = groups(F, fg, 6),
        gap = new Uint8Array(n);
      for (const s of [fit.P.l, fit.P.r]) {
        const wide = Math.abs(fit.P.r.pit[0] - fit.P.l.pit[0]) * 0.17;
        for (let y = Math.round(s.pit[1]); y < Math.min(h, Math.max(s.inner[1], s.hem[1])); y++) {
          const x = mix(s.pit[0], s.hem[0], clamp((y - s.pit[1]) / (s.hem[1] - s.pit[1])));
          for (let q = Math.max(0, Math.round(x - wide)); q < Math.min(w, x + wide); q++) {
            const i = y * w + q;
            if (mask[i] && cost(B, F, i) < cost(G, F, i) - 1) gap[i] = 1;
          }
        }
      }
      const real = solid(gap, w, h, 0.0006);
      for (let i = 0; i < n; i++) if (real[i]) mask[i] = 0;
    }
    const out = sharp(source, mask, w, h);
    if (!out) return null;
    const up = side => Object.fromEntries(Object.entries(side).map(([k, [x, y]]) => [k, [(x * W) / w, (y * H) / h]])),
      points = { left: up(fit.P.l), right: up(fit.P.r) };
    onShoulders(points, out.img, cut);
    return { ...out, sure: Math.min(first, alike()), points: { ...points, ...neckOf({ points, img: out.img }, cut) } };
  }
  // The shoulders are on the edge, above the armpits. The outline alone does not show where a sleeve begins.
  function onShoulders({ left, right }, { data, width: W, height: H }, cut) {
    const top = half(left.nl, right.nl),
      low = half(left.hem, right.hem),
      D = far(top, low),
      ax = (low[0] - top[0]) / D,
      ay = (low[1] - top[1]) / D,
      across = p => (p[0] - top[0]) * -ay + (p[1] - top[1]) * ax,
      wide = (Math.abs(across(left.pit)) + Math.abs(across(right.pit))) / 2;
    for (const s of [left, right]) {
      const a = across(s.pit),
        c = Math.sign(a) * (Math.abs(a) * 0.5 + wide * 0.5) * (cut === "tee" ? 0.94 : 0.95);
      for (let t = -D * 0.15; t < D * 0.4; t++) {
        const x = Math.round(top[0] - ay * c + ax * t),
          y = Math.round(top[1] + ax * c + ay * t);
        if (x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] > 128) {
          s.shoulder = [x, y];
          break;
        }
      }
    }
  }

  // 2. THE PHOTO, READY FOR WEARING. Its own shadows and seams go out, the cloth goes on beyond its edges, and plain places are found for the back.
  // img: the cut-out. The result holds the cloth as a picture and the rest as small numbers, which can be kept.
  function ready(img, points, cut) {
    const { left, right, neck, pointed } = points,
      all = [...Object.values(left), ...Object.values(right), neck],
      out = 24;
    // only the part with the garment
    let [x0, y0, x1, y1] = [img.width, img.height, 0, 0];
    for (let y = 0; y < img.height; y++)
      for (let x = 0; x < img.width; x++)
        if (img.data[(y * img.width + x) * 4 + 3] > 127) {
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
    x0 = Math.floor(Math.max(0, Math.min(x0, ...all.map(q => q[0])) - out));
    y0 = Math.floor(Math.max(0, Math.min(y0, ...all.map(q => q[1])) - out));
    x1 = Math.ceil(Math.min(img.width, Math.max(x1, ...all.map(q => q[0])) + out));
    y1 = Math.ceil(Math.min(img.height, Math.max(y1, ...all.map(q => q[1])) + out));
    const W = x1 - x0,
      H = y1 - y0,
      part = { data: new Uint8ClampedArray(W * H * 4), width: W, height: H },
      move = ([x, y]) => [Math.round((x - x0) * 10) / 10, Math.round((y - y0) * 10) / 10],
      side = s => Object.fromEntries(KEYS.map(k => [k, move(s[k])]));
    for (let y = 0; y < H; y++) {
      const i = ((y + y0) * img.width + x0) * 4;
      part.data.set(img.data.subarray(i, i + W * 4), y * W * 4);
    }
    const p = { cut, left: side(left), right: side(right), neck: move(neck), pointed: !!pointed };
    noSeam(part, p.left);
    noSeam(part, p.right);
    evenLight(part);
    p.cloth = spread(part);
    const { share, ...plain } = plainOf(p, part),
      a = half(p.left.shoulder, p.right.shoulder),
      wide = far(p.left.pit, p.right.pit);
    Object.assign(p, plain);
    p.tall = far(a, half(p.left.hem, p.right.hem)) / wide / TALL[cut];

    p.same = share < 0.03; // a pattern all over goes on at the back, a print does not
    p.collar = collarOf(p);
    p.band = Math.round(wide * 0.05); // so wide is a border
    for (const s of [p.left, p.right]) Object.assign(s, sleeveOf(s, part));
    p.bold = boldOf(p);
    p.edge = hemOf(p);
    p.tall = Math.round(clamp(p.tall, 0.2, 3) * 1000) / 1000;
    p.mid = p.mid?.map(Math.round) ?? [128, 128, 128];
    return p;
  }
  // The outer edge of a sleeve, measured from the straight line between its ends, and how wide the sleeve is: down to its inner line, or to the first gap between it and the body.
  function sleeveOf(s, { data, width: W, height: H }) {
    const { L, ax, ay, sg, across } = sleeveLine(s),
      most = Math.abs(across(s.inner)),
      on = (t, n) => {
        const x = Math.round(s.shoulder[0] + ax * t * L - ay * sg * n),
          y = Math.round(s.shoulder[1] + ay * t * L + ax * sg * n);
        return x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] > 127;
      },
      out = [];
    for (let i = 0; i <= 10; i++) {
      const t = 0.02 + i * 0.096;
      let n = -Math.round(most * 0.4);
      while (n < most * 0.4 && !on(t, n)) n++;
      out.push(n < most * 0.4 ? n : 0);
    }
    let wide = most;
    for (const t of [0.72, 0.8, 0.88]) {
      let n = out[Math.round(t * 10)] + 3;
      while (n < wide && on(t, n)) n++;
      if (n > most * 0.4) wide = n;
    }
    return { out, wide: Math.round(wide) };
  }
  // The line along the outside of a sleeve, and how far a point is along it and across.
  function sleeveLine({ shoulder: [X, Y], outer, pit }) {
    const L = Math.hypot(outer[0] - X, outer[1] - Y),
      ax = (outer[0] - X) / L,
      ay = (outer[1] - Y) / L,
      along = q => (q[0] - X) * ax + (q[1] - Y) * ay,
      across = q => (q[0] - X) * -ay + (q[1] - Y) * ax;
    return { L, ax, ay, along, across, sg: across(pit) > 0 ? 1 : -1 };
  }
  // The mean color of a few places on the cloth.
  function meanOf(p, places) {
    const s = [0, 0, 0],
      t = [0, 0, 0];
    for (const q of places) {
      take(p.cloth, q, t);
      for (let k = 0; k < 3; k++) s[k] += t[k] / places.length;
    }
    return s;
  }
  const unlike = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]));
  // Do the sleeves have another color than the body? Then this is how far outside the armhole that color surely begins, otherwise 0.
  function boldOf(p) {
    const wide = far(p.left.pit, p.right.pit),
      beside = d =>
        [p.left, p.right].flatMap((s, i) =>
          Array.from({ length: 20 }, (_, k) => {
            const [x, y] = between(s.shoulder, s.pit, 0.3 + k * 0.034);
            return [x + (i ? -1 : 1) * wide * d, y];
          }),
        ),
      body = meanOf(p, [...beside(0.05), ...beside(0.08)]),
      sleeve = meanOf(p, [...beside(-0.1), ...beside(-0.13)]);
    if (unlike(body, sleeve) < 42) return 0;
    for (let d = 0; d < 0.12; d += 0.01)
      if (beside(-d).every(q => unlike(meanOf(p, [q]), sleeve) < unlike(meanOf(p, [q]), body)))
        return Math.round(wide * (d + 0.02));
    return Math.round(wide * 0.12);
  }
  // Where a border in another color begins at the hem, from 0.8 to 1. 1: there is none.
  function hemOf(p) {
    const none = p.cut === "tee" || p.cut === "longtee" ? 0.97 : 1, // a seam
      t = [0, 0, 0],
      cloth = g => {
        // is this row still cloth of the body? Seen beside the middle, where no buttons are
        let n = 0;
        for (let i = 0; i < 24; i++) {
          const x = i < 12 ? 0.1 + i * 0.02 : 0.68 + (i - 12) * 0.02;
          take(p.cloth, between(between(p.left.pit, p.left.hem, g), between(p.right.pit, p.right.hem, g), x), t);
          if (unlike(t, p.mid) < 42) n++;
        }
        return n > 13;
      };
    if (!p.mid) return none;
    const tall = far(half(p.left.pit, p.right.pit), half(p.left.hem, p.right.hem)),
      wide = far(p.left.pit, p.right.pit),
      step = 1.5 / tall;
    for (let g = 1 - (0.05 * wide) / tall, n = 0; g > 1 - (0.25 * wide) / tall; g -= step) {
      n = cloth(g) ? n + 1 : 0;
      if (n === 10) return g > 1 - (0.1 * wide) / tall ? none : Math.round((g + 9 * step) * 1000) / 1000;
    }
    return none;
  }
  // The dark line where the sleeve is sewn on goes: from both sides of it the cloth closes over it.
  function noSeam(img, s) {
    const { data: d, width: W, height: H } = img,
      o = d.slice(),
      S = Math.hypot(s.pit[0] - s.shoulder[0], s.pit[1] - s.shoulder[1]),
      ux = (s.pit[0] - s.shoulder[0]) / S,
      uy = (s.pit[1] - s.shoulder[1]) / S,
      R = Math.max(12, S * 0.13),
      at = (x, y) => (Math.round(y) * W + Math.round(x)) * 4;
    for (
      let y = Math.max(1, Math.floor(Math.min(s.pit[1], s.shoulder[1]) - R));
      y < Math.min(H - 1, Math.max(s.pit[1], s.shoulder[1]) + R);
      y++
    )
      for (
        let x = Math.max(1, Math.floor(Math.min(s.pit[0], s.shoulder[0]) - R));
        x < Math.min(W - 1, Math.max(s.pit[0], s.shoulder[0]) + R);
        x++
      ) {
        const qx = x - s.shoulder[0],
          qy = y - s.shoulder[1],
          t = qx * ux + qy * uy,
          n = -qx * uy + qy * ux;
        if (t < -4 || t > S + 4 || Math.abs(n) >= R) continue;
        const a = at(x - uy * (R - n), y + ux * (R - n)),
          b = at(x - uy * (-R - n), y + ux * (-R - n)),
          i = at(x, y);
        if (!(o[a + 3] > 240 && o[b + 3] > 240)) continue;
        const f = (n + R) / (2 * R),
          c = [0, 1, 2].map(k => o[b + k] * (1 - f) + o[a + k] * f),
          L = q => q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11,
          me = [o[i], o[i + 1], o[i + 2]],
          g = L(me) / Math.max(1, L(c));
        if (g < 1 && Math.abs(L([o[a], o[a + 1], o[a + 2]]) - L([o[b], o[b + 1], o[b + 2]])) < 60) {
          const tint = Math.hypot(...me.map((v, k) => v / Math.max(1, L(me)) - c[k] / Math.max(1, L(c)))),
            w = 1 - smooth(0.25, 0.5, tint);
          for (let k = 0; k < 3; k++) d[i + k] = mix(me[k], c[k], w);
        }
      }
  }
  // The photo's own light: how bright a color is compared with the same color elsewhere, seen from afar. It goes; the folds of the character come instead.
  function evenLight(img, much = 0.85) {
    const { data: d, width: W, height: H } = img,
      S = 4,
      w = Math.ceil(W / S),
      h = Math.ceil(H / S),
      n = w * h,
      small = smaller(img, w, h).data,
      lab = labOf(small, n),
      F = new Float32Array(n * 3),
      idx = [];
    for (let i = 0; i < n; i++) {
      F[i * 3] = lab[i * 3] * 0.45;
      F[i * 3 + 1] = lab[i * 3 + 1];
      F[i * 3 + 2] = lab[i * 3 + 2];
      if (small[i * 4 + 3] > 240) idx.push(i);
    }
    if (idx.length < 200) return;
    const G = groups(F, idx, 5),
      lum = i => 0.3 * small[i * 4] + 0.59 * small[i * 4 + 1] + 0.11 * small[i * 4 + 2] + 6,
      own = new Uint8Array(n),
      L = G.map(() => []);
    for (const i of idx) {
      let b = 1e9,
        o = 0;
      G.forEach((g, q) => {
        const e = g.c.reduce((s, v, k) => s + (F[i * 3 + k] - v) ** 2, 0);
        if (e < b) {
          b = e;
          o = q;
        }
      });
      own[i] = o;
      L[o].push(lum(i));
    }
    const ref = L.map(v => (v.length ? pct(v, 0.6) : 1));
    let a = new Float32Array(n),
      m = new Float32Array(n);
    for (const i of idx) {
      a[i] = Math.log(clamp(lum(i) / ref[own[i]], 0.35, 2));
      m[i] = 1;
    }
    const box = (v, r) => {
      const o = new Float32Array(n),
        q = new Float32Array(n);
      for (let y = 0; y < h; y++) {
        let s = 0;
        for (let x = -r; x < w; x++) {
          if (x + r < w) s += v[y * w + x + r];
          if (x - r - 1 >= 0) s -= v[y * w + x - r - 1];
          if (x >= 0) q[y * w + x] = s;
        }
      }
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let y = -r; y < h; y++) {
          if (y + r < h) s += q[(y + r) * w + x];
          if (y - r - 1 >= 0) s -= q[(y - r - 1) * w + x];
          if (y >= 0) o[y * w + x] = s;
        }
      }
      return o;
    };
    for (let k = 0; k < 2; k++) {
      a = box(a, 4);
      m = box(m, 4);
    }
    const f = a.map((x, i) => (m[i] > 1e-3 ? x / m[i] : 0));
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (d[i + 3] < 3) continue;
        const X = clamp(x / S - 0.4, 0, w - 1.01),
          Y = clamp(y / S - 0.4, 0, h - 1.01),
          p = Math.floor(X),
          q = Math.floor(Y),
          e = X - p,
          g = Y - q,
          v =
            (f[q * w + p] * (1 - e) + f[q * w + p + 1] * e) * (1 - g) +
            (f[(q + 1) * w + p] * (1 - e) + f[(q + 1) * w + p + 1] * e) * g,
          k = Math.exp(-v * much);
        for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, d[i + c] * k);
      }
  }
  // Beyond the edge of the cut-out the cloth goes on in the same colors.
  function spread(img) {
    const { data: d, width: W, height: H } = img,
      lv = [];
    let cur = { w: W, h: H, p: new Float32Array(W * H * 4) };
    for (let i = 0; i < W * H; i++) {
      const a =
        d[i * 4 + 3] > 250 &&
        d[(i - 2) * 4 + 3] > 250 &&
        d[(i + 2) * 4 + 3] > 250 &&
        d[(i - 2 * W) * 4 + 3] > 250 &&
        d[(i + 2 * W) * 4 + 3] > 250
          ? 1
          : 0;
      for (let k = 0; k < 3; k++) cur.p[i * 4 + k] = d[i * 4 + k] * a;
      cur.p[i * 4 + 3] = a;
    }
    lv.push(cur);
    while (cur.w > 2 && cur.h > 2) {
      const w = cur.w >> 1,
        h = cur.h >> 1,
        p = new Float32Array(w * h * 4);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          for (let k = 0; k < 4; k++) {
            let s = 0;
            for (const [a, b] of [
              [0, 0],
              [1, 0],
              [0, 1],
              [1, 1],
            ])
              s += cur.p[((y * 2 + b) * cur.w + x * 2 + a) * 4 + k];
            p[(y * w + x) * 4 + k] = s;
          }
      cur = { w, h, p };
      lv.push(cur);
    }
    const out = new Uint8ClampedArray(W * H * 4).fill(255);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        for (let n = 0; n < lv.length; n++) {
          const l = lv[n],
            i = (Math.min(l.h - 1, y >> n) * l.w + Math.min(l.w - 1, x >> n)) * 4;
          if (l.p[i + 3] > 0) {
            for (let k = 0; k < 3; k++) out[(y * W + x) * 4 + k] = l.p[i + k] / l.p[i + 3];
            break;
          }
        }
    return { data: out, width: W, height: H };
  }
  // The color of a picture between its points. "t" is a photo of cloth or a small piece of it.
  const take = (t, [x, y], o) => {
    x = clamp(x, 0, t.width - 1.01);
    y = clamp(y, 0, t.height - 1.01);
    const a = x | 0,
      b = y | 0,
      f = x - a,
      g = y - b,
      i = (b * t.width + a) * 4,
      j = i + t.width * 4,
      d = t.data;
    for (let k = 0; k < 3; k++)
      o[k] = (d[i + k] * (1 - f) + d[i + 4 + k] * f) * (1 - g) + (d[j + k] * (1 - f) + d[j + 4 + k] * f) * g;
    return o;
  };
  // Where the cloth is plain, without print, buttons or shadows: up to four places, and their color. share: how much of the front is like that.
  function plainOf(p, img) {
    const { width: W, data: d } = p.cloth,
      a = img.data,
      n = PLAIN,
      xs = [p.left.pit[0], p.right.pit[0], p.left.hem[0], p.right.hem[0]],
      x0 = Math.max(0, Math.max(xs[0], xs[2]) + 10),
      x1 = Math.min(xs[1], xs[3]) - n - 10,
      y0 = mix(Math.max(p.left.shoulder[1], p.right.shoulder[1]), Math.max(p.left.pit[1], p.right.pit[1]), 0.45),
      y1 = Math.min(p.left.hem[1], p.right.hem[1]) - n - 10,
      all = [];
    for (let y = y0 | 0; y < y1; y += 14)
      for (let x = x0 | 0; x < x1; x += 14) {
        const m = [];
        let ok = true;
        for (let b = 0; b < 4 && ok; b++)
          for (let e = 0; e < 4; e++) {
            const s = [0, 0, 0];
            for (let v = 0; v < 16; v += 2)
              for (let u = 0; u < 16; u += 2) {
                const i = (y + b * 16 + v) * W + x + e * 16 + u;
                if (a[i * 4 + 3] < 235) ok = false;
                for (let k = 0; k < 3; k++) s[k] += d[i * 4 + k] / 64;
              }
            m.push(s);
          }
        if (!ok) continue;
        const mean = [0, 1, 2].map(k => m.reduce((q, z) => q + z[k], 0) / 16),
          dev = Math.sqrt(m.reduce((q, z) => q + z.reduce((w, v, k) => w + (v - mean[k]) ** 2, 0), 0) / 16);
        all.push({ x, y, dev, mean });
      }
    if (!all.length) return { mid: null, places: [], share: 0 };
    all.sort((q, z) => q.dev - z.dev);
    // The color of the cloth is the one at the sides and at the top. A large print is in the middle.
    const calm = all.filter(q => q.dev < 13),
      list = calm.length > 8 ? calm : all.slice(0, Math.max(3, all.length >> 1)),
      out = q => (q.x < mix(x0, x1, 0.12) || q.x > mix(x0, x1, 0.88) || q.y < mix(y0, y1, 0.12) ? 4 : 1),
      step = Math.max(1, Math.floor(list.length / 60));
    let mid = null,
      most = 0;
    for (let i = 0; i < list.length; i += step) {
      const near = list.filter(q => unlike(q.mean, list[i].mean) < 26),
        n = near.reduce((v, q) => v + out(q), 0);
      if (n <= most) continue;
      most = n;
      mid = [0, 1, 2].map(k =>
        pct(
          near.map(q => q.mean[k]),
          0.5,
        ),
      );
    }
    const clean = all.filter(q => q.dev < 13 && Math.hypot(...q.mean.map((v, k) => v - mid[k])) < 26),
      used = [];
    for (const q of clean) {
      if (used.some(z => Math.abs(z.x - q.x) < 34 && Math.abs(z.y - q.y) < 34)) continue;
      used.push(q);
      if (used.length === 4) break;
    }
    return { mid, places: used.map(q => [q.x, q.y]), share: clean.length / all.length };
  }
  // Those places without their slow changes in brightness, ready to be blended.
  const piecesOf = p =>
    p.places.map(([X, Y]) => {
      const n = PLAIN,
        { width: W, height: H, data: d } = p.cloth,
        o = new Float32Array(n * n * 4),
        at = (x, y, k) => d[(clamp(Y + y, 0, H - 1) * W + clamp(X + x, 0, W - 1)) * 4 + k];
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++)
          for (let k = 0; k < 3; k++) {
            let s = 0,
              m = 0;
            for (let v = Math.max(-9, -y); v <= 9 && y + v < n; v += 3)
              for (let u = Math.max(-9, -x); u <= 9 && x + u < n; u += 3) {
                s += at(x + u, y + v, k);
                m++;
              }
            o[(y * n + x) * 4 + k] = at(x, y, k) - s / m;
          }
      return { data: o, width: n, height: n };
    });
  const wave = (x, y, i) =>
    0.5 +
    0.5 *
      Math.sin(
        x * [0.031, 0.043, 0.027, 0.05][i] +
          y * [0.047, -0.029, 0.039, 0.021][i] +
          i * 1.9 +
          1.3 * Math.sin(y * 0.019 + i),
      );
  // Plain cloth at any place: the pieces blended, so that none of them can be seen.
  function clothOf(p, pieces, q, o) {
    const t = [0, 0, 0],
      n = pieces.length;
    let s = 0;
    o[0] = p.mid[0];
    o[1] = p.mid[1];
    o[2] = p.mid[2];
    if (!n) return o;
    const w = [];
    for (let i = 0; i < n; i++) {
      w[i] = wave(q[0], q[1], i) ** 4 + 0.001;
      s += w[i] ** 2;
    }
    s = Math.sqrt(s);
    for (let i = 0; i < n; i++) {
      take(pieces[i], [fold(q[0] + i * 23, 0, PLAIN - 2), fold(q[1] + i * 37, 0, PLAIN - 2)], t);
      for (let k = 0; k < 3; k++) o[k] += (t[k] * w[i]) / s;
    }
    return o;
  }
  // Is there a collar in another color? How wide is it?
  function collarOf(p) {
    if (p.pointed || !p.mid) return 0;
    const [x, y] = p.neck,
      t = [0, 0, 0],
      most = far(p.left.nl, p.right.nl) * 0.45,
      gap = v => {
        const s = [0, 0, 0];
        for (let u = -5; u <= 5; u++) {
          take(p.cloth, [x + u, y + v], t);
          for (let k = 0; k < 3; k++) s[k] += t[k] / 11;
        }
        return Math.hypot(...s.map((q, k) => q - p.mid[k]));
      };
    const on = gap(8);
    if (on < 34) return 0;
    for (let v = 10; v < most; v++) if (gap(v) < on * 0.45) return v;
    return 0;
  }

  // 3. THE CHARACTER. Its layers have 12 sides, 6 in a row, and for each the depth. "m" are its measurements for this layer.
  const spot = (box, away, w, h, x, y, z, i) => {
    const s = 1 - z / away,
      u = ((box[0] + (x / w) * (box[2] - box[0])) / HIGH - 0.5) * s,
      v = ((box[1] + (y / h) * (box[3] - box[1])) / HIGH - EYE(away)) * s,
      a = (i * Math.PI) / 6,
      c = Math.cos(a),
      n = Math.sin(a);
    return [u * c + z * n, v, z * c - u * n];
  };
  const EYE = away => 0.5 - (0.12 * away) / 4.2; // the height of the camera
  // How far each point of a layer stands out, smoothed, because it has only 256 steps, and a little beyond its edge. NaN where there is nothing.
  function depthOf(pic) {
    const { data, width: W, height: H } = pic,
      w = W / 6,
      h = H / 2;
    let a = new Float32Array(W * H).fill(NaN);
    for (let i = 0; i < W * H; i++) if (data[i * 4 + 3] > 127) a[i] = data[i * 4] / 255 - 0.5;
    // offsets of the 5 by 5 around a point; near the edge of a side its neighbours belong to another side
    const DX = [],
      DY = [],
      O = [],
      near = [];
    for (let y = -2; y <= 2; y++)
      for (let x = -2; x <= 2; x++) {
        DX.push(x);
        DY.push(y);
        O.push(y * W + x);
        near.push(Math.abs(x) + Math.abs(y) < 3);
      }
    for (let r = 0; r < 3; r++) {
      const b = a.slice();
      for (let y = 0; y < H; y++) {
        const Y = y % h,
          top = Y < 2 || Y > h - 3;
        for (let x = 0; x < W; x++) {
          const i = y * W + x,
            m = a[i],
            X = x % w,
            rim = top || X < 2 || X > w - 3,
            has = m === m;
          if (
            !has &&
            (r > 1 ||
              (!rim &&
                a[i - 1] !== a[i - 1] &&
                a[i + 1] !== a[i + 1] &&
                a[i - W] !== a[i - W] &&
                a[i + W] !== a[i + W] &&
                a[i - 2] !== a[i - 2] &&
                a[i + 2] !== a[i + 2] &&
                a[i - 2 * W] !== a[i - 2 * W] &&
                a[i + 2 * W] !== a[i + 2 * W]))
          )
            continue;
          let s = 0,
            n = 0;
          for (let k = 0; k < 25; k++) {
            if (rim && (X + DX[k] < 0 || X + DX[k] >= w || Y + DY[k] < 0 || Y + DY[k] >= h)) continue;
            const v = a[i + O[k]];
            if (v === v && (has ? v - m < 0.014 && m - v < 0.014 : near[k])) {
              s += v;
              n++;
            }
          }
          if (n) b[i] = s / n;
        }
      }
      a = b;
    }
    return { z: a, W, H, w, h };
  }
  // The relief of the lapels belongs to our coat, not to the one in the photo: evened out, so that lines run straight over it.
  function evenDepth({ z, W, H, w, h }) {
    const R = 2;
    for (let k = 0; k < 2; k++)
      for (const dir of [1, W]) {
        const o = z.slice();
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++) {
            const i = y * W + x,
              c = o[i];
            if (c !== c) continue;
            const at = dir === 1 ? x % w : y % h,
              end = dir === 1 ? w : h;
            let s = 0,
              m = 0;
            for (let j = -R; j <= R; j++) {
              if (at + j < 0 || at + j >= end) continue;
              const q = o[i + j * dir];
              if (q === q && Math.abs(q - c) < 0.03) {
                s += q;
                m++;
              }
            }
            z[i] = s / m;
          }
      }
  }
  // Where on the cloth is a point of the character? part 0 is the body: u from -1 to 1 across, y the height, down how far below the top edge. Part 1 and 2 are the right and the left sleeve as seen:t along it, arc from outside to inside in true size. back: on the back of it.
  function clothAt(s, [x, y, z]) {
    const X = x - s.cx,
      a = s.at("a", y),
      sg = X > 0 ? 1 : -1,
      A = Math.abs(X);
    if (y <= s.cuff + 0.004 && A > a) {
      const xo = Math.max(s.at("xo", y), a + 0.004),
        zc = s.at(sg > 0 ? "zr" : "zl", y),
        rz = Math.max(0.006, s.at(sg > 0 ? "rr" : "rl", y));
      // around the arm from its outer line inwards in true size, down the arm by height
      const hx = (xo - a) / 2,
        psi = Math.atan2((A - a - hx) / hx, Math.abs(z - zc) / rz) / Math.PI + 0.5;
      return {
        part: sg > 0 ? 1 : 2,
        t: clamp((y - s.sh) / (s.cuff - s.sh)),
        arc: (1 - psi) * (Math.PI / 2) * (hx + rz),
        back: z < zc,
      };
    }
    const b = s.at("b", y),
      cz = s.at("cz", y),
      phi = (Math.atan2(X / a, (z - cz) / b) / Math.PI) * 2,
      k = smooth(s.pit - 0.05, s.pit + 0.005, y),
      back = k > 0.5 ? Math.abs(phi) > 1 : z < cz;
    const round = Math.abs(phi) > 1 ? sg * (2 - Math.abs(phi)) : phi,
      u = clamp(mix(X / a, round, k), -1, 1),
      ei = Math.min(79.99, (clamp(X / s.ap, -1, 1) + 1) * 40),
      ek = Math.floor(ei),
      et = back ? s.back : s.front,
      edge = mix(et[ek], et[ek + 1], ei - ek);
    return {
      part: 0,
      u,
      y,
      down: y - edge,
      back,
    };
  }
  // A point of the photo: g from the shoulders (0) to the hem (1), x from side to side.
  function rowAt(p, f, g, x) {
    const side = s =>
      g < 0
        ? [s.shoulder[0] + f.axis[0] * g * f.long, s.shoulder[1] + f.axis[1] * g * f.long]
        : g < f.mid
          ? between(s.shoulder, s.pit, g / f.mid)
          : between(s.pit, s.hem, (g - f.mid) / (1 - f.mid));
    return between(side(p.left), side(p.right), x);
  }
  // The top edge in the photo, from shoulder to shoulder (f from 0 to 1), through the neck and its deepest point.
  function topAt(p, f) {
    const nl = p.left.nl,
      nm = p.neck,
      nr = p.right.nl,
      A = p.left.shoulder,
      B = p.right.shoulder,
      L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      ux = (B[0] - A[0]) / L,
      uy = (B[1] - A[1]) / L,
      on = q => ((q[0] - A[0]) * ux + (q[1] - A[1]) * uy) / L,
      a = on(nl),
      m = on(nm),
      b = on(nr);
    if (f < a) return between(A, nl, clamp(f / a));
    if (f > b) return between(nr, B, clamp((f - b) / (1 - b)));
    const left = f < m,
      t = left ? (m - f) / (m - a) : (f - m) / (b - m),
      e = left ? nl : nr,
      along = between(nm, e, t),
      r = p.pointed ? t : t * t,
      y = between(nm, e, r),
      nx = -uy,
      ny = ux,
      rise = (y[0] - along[0]) * nx + (y[1] - along[1]) * ny;
    return [along[0] + nx * rise, along[1] + ny * rise];
  }
  // How far is this point inside the opening of the coat, or above it? Below zero: it is on the coat.
  function openAt(p, axis, [x, y]) {
    const A = p.left.shoulder,
      B = p.right.shoulder,
      L = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2,
      f = ((x - A[0]) * (B[0] - A[0]) + (y - A[1]) * (B[1] - A[1])) / L;
    if (f < 0 || f > 1) return -99;
    const t = topAt(p, f);
    return (t[0] - x) * axis[0] + (t[1] - y) * axis[1];
  }
  // And where in the photo is that? "f" is how this photo lies on this character, see fitOf.
  function onPhoto(p, f, c) {
    if (c.part) {
      // A sleeve is laid on in its true shape, from the shoulder along its outer line. Near the shoulder it is as fast as the body, so that stripes meet.
      const s = c.part === 1 ? p.right : p.left,
        { L, ax, ay, along, across, sg } = sleeveLine(s),
        own = L / f.arm,
        t = clamp(c.t),
        pit = along(s.pit),
        deep = Math.abs(across(s.pit));
      let d = 5 + f.lift * (1 - t) + mix(clamp(f.rate, own * 0.75, own * 1.3) * f.arm + f.lift, L, smooth(0, 1, t)) * t;
      if (p.bold && d < pit + p.bold) d = 2 * (pit + p.bold) - d; // the sleeve has another color than the body: stay on it
      d = Math.min(d, L - 4);
      const e = clamp(d / L) * 9.99,
        i = e | 0,
        edge = mix(s.out[i], s.out[i + 1], e - i),
        wide =
          Math.min(s.wide, mix(deep, Math.abs(across(s.inner)), clamp((d - pit) / Math.max(1, along(s.inner) - pit)))) -
          edge,
        n = edge + fold(7 + c.arc * own, 7, Math.max(20, wide * 0.84));
      return [s.shoulder[0] + ax * d - ay * sg * n, s.shoulder[1] + ay * d + ax * sg * n];
    }
    const k = f.even,
      x = (c.u * (k - (k - 1) * c.u * c.u) * 0.955 + 1) / 2,
      down = y => (f.lift + (y - f.from) * f.rate) / f.long;
    if (c.low !== undefined) return rowAt(p, f, c.low, x);
    const q = rowAt(p, f, Math.min(down(c.y), 0.992), x);
    if (OPEN[p.cut]) return q; // its opening is cut out afterwards
    // The collar follows our neckline. Below it the cloth is straight. Where our neckline is higher than the one in the photo, the cloth just below that one fills the place.
    const top = topAt(p, x),
      e = c.down * f.scale,
      band = p.collar || p.band * 0.5;
    if (e < band) return [top[0] + f.axis[0] * (e + 2), top[1] + f.axis[1] * (e + 2)];
    const under = (q[0] - top[0]) * f.axis[0] + (q[1] - top[1]) * f.axis[1] - band - 1;
    return under < 0 ? [q[0] - f.axis[0] * 2 * under, q[1] - f.axis[1] * 2 * under] : q;
  }
  // The layer for this photo: as long as the garment is. What is below the hands is drawn out, or the hem ends higher, but never above the waist.
  function layerFor(p, m, pic, deep) {
    const s = { ...m, box: [...m.box], pic, deep },
      want = m.sh + (m.low - m.sh) * p.tall,
      floor = 0.88 - EYE(m.far),
      end = Math.min(want, OPEN[p.cut] ? floor : m.low + 0.018),
      table = {};
    let line = y => y; // where a height of the longer layer was before
    if (end > m.low + 0.006) {
      const from = OPEN[p.cut] ? Math.min(m.cuff + 0.075, m.low - 0.02) : m.low - 0.06,
        long = (end - from) / (m.low - from),
        row = (from + EYE(m.far)) * HIGH - m.box[1],
        tall = m.box[3] - m.box[1],
        draw = (a, soft) => {
          const h = a.height / 2,
            k = h / tall,
            cut = Math.round(row * k),
            H = Math.round(cut + (h - cut) * long),
            out = new Uint8ClampedArray(a.width * H * 8),
            W = a.width * 4;
          for (let c = 0; c < 2; c++)
            for (let y = 0; y < H; y++) {
              const v = y < cut ? y : Math.min(h - 1, cut + (y - cut) / long),
                i = Math.floor(v),
                f = soft && i < h - 1 ? v - i : 0,
                A = (c * h + i) * W,
                to = (c * H + y) * W;
              if (!f) out.set(a.data.subarray(A, A + W), to);
              else for (let x = 0; x < W; x++) out[to + x] = a.data[A + x] * (1 - f) + a.data[A + W + x] * f;
            }
          return { data: out, width: a.width, height: H * 2 };
        };
      s.pic = draw(pic, true);
      s.deep = draw(deep, false);
      s.box[3] = s.box[1] + row + (tall - row) * long;
      s.low = end;
      line = y => (y < from ? y : from + (y - from) / long);
    } else if (end < m.low - 0.006) s.hem = Math.max(end, m.waist);
    for (const k of ["a", "b", "cz", "xo", "zr", "rr", "zl", "rl"]) table[k] = m[k];
    const n = m.a.length;
    s.at = (k, y) => {
      const i = clamp((line(y) - m.top) / STEP, 0, n - 1.001),
        q = i | 0;
      return mix(table[k][q], table[k][q + 1], i - q);
    };
    return s;
  }
  // How this photo lies on this character. scale: points of the photo for one height of the picture. even: how much wider it is laid than it is, so that prints keep their shape. round: how far a sleeve goes around the arm.
  function fitOf(p, s, low) {
    const y = (s.pit + low) / 2,
      top = half(p.left.shoulder, p.right.shoulder),
      pit = half(p.left.pit, p.right.pit),
      hem = half(p.left.hem, p.right.hem),
      long = far(top, pit) + far(pit, hem),
      all = far(top, hem),
      f = { half: (Math.PI / 4) * (s.at("a", y) + s.at("b", y)), long, mid: far(top, pit) / long, from: s.sh, to: low };
    f.axis = [(hem[0] - top[0]) / all, (hem[1] - top[1]) / all];
    f.scale = far(p.left.pit, p.right.pit) / (2 * f.half);
    f.even = clamp(long / (low - s.sh) / f.scale, 0.8, 1.3);
    f.scale *= f.even;
    f.arm = s.cuff - s.sh;
    // Where our neckline is higher than the one in the photo, all of the cloth moves up a little.
    f.lift = 0;
    f.rate = long / (low - s.sh);
    if (!OPEN[p.cut])
      for (let i = 20; i <= 60; i++) {
        const x = (i / 40 - 1) * s.ap,
          u = (clamp(x / s.at("a", s.sh + 0.02), -1, 1) * 0.955 + 1) / 2,
          t = topAt(p, u),
          e = rowAt(p, f, ((s.front[i] - s.sh) * f.rate) / long, u);
        f.lift = Math.max(f.lift, (t[0] - e[0]) * f.axis[0] + (t[1] - e[1]) * f.axis[1]);
      }
    f.lift = Math.min(f.lift, long * 0.1);
    f.rate = (long - f.lift) / (low - s.sh); // points of the photo down the body, for one height of the picture
    return f;
  }
  // Everything that is the same for all sides. pic and deep: the layer in grey, and its depth at half the size.
  function start(p, back, m, pic, deep) {
    const s = layerFor(p, m, pic, deep),
      D = depthOf(s.deep),
      low = s.hem ?? s.low;
    if (OPEN[p.cut]) evenDepth(D);
    return {
      p,
      back,
      s,
      D,
      low,
      pieces: piecesOf(p),
      fits: [fitOf(p, s, low), back && fitOf(back, s, low)],
      img: { data: new Uint8ClampedArray(s.pic.data), width: s.pic.width, height: s.pic.height },
    };
  }
  // One side, 0 to 11. 0 is the front.
  function side(job, i) {
    const { s, D, img } = job,
      { data: d, width: W } = img,
      w = W / 6,
      h = img.height / 2,
      X0 = (i % 6) * w,
      Y0 = Math.floor(i / 6) * h,
      K = D.W / W,
      o = [0, 0, 0, 1],
      o2 = [0, 0, 0, 1],
      z = [0, 0, 0, 0],
      g = [0, 0, 0, 0];
    for (let y = Y0; y < Y0 + h; y++)
      for (let x = X0; x < X0 + w; x++) {
        const n = (y * W + x) * 4;
        if (d[n + 3] < 3) continue;
        const qx = clamp((x + 0.5) * K - 0.5, (X0 / w) * D.w, (X0 / w + 1) * D.w - 1.01),
          qy = clamp((y + 0.5) * K - 0.5, (Y0 / h) * D.h, (Y0 / h + 1) * D.h - 1.01),
          a = Math.floor(qx),
          b = Math.floor(qy);
        let best = 0,
          near = 0;
        for (let e = 0; e < 4; e++) {
          z[e] = D.z[(b + (e >> 1)) * D.W + a + (e & 1)];
          g[e] = z[e] === z[e] ? (e & 1 ? qx - a : 1 - qx + a) * (e >> 1 ? qy - b : 1 - qy + b) : 0;
          if (g[e] > best) {
            best = g[e];
            near = z[e];
          }
        }
        // At the edge of an arm two depths meet: both are painted and mixed.
        let m = 0,
          sum = 0,
          m2 = 0,
          sum2 = 0;
        for (let e = 0; e < 4; e++)
          if (g[e] > 0)
            if (Math.abs(z[e] - near) < 0.02) {
              m += g[e];
              sum += z[e] * g[e];
            } else {
              m2 += g[e];
              sum2 += z[e] * g[e];
            }
        const grey = (d[n] + d[n + 1] + d[n + 2]) / 3 / LIGHT,
          at = v => spot(s.box, s.far, w, h, x - X0 + 0.5, y - Y0 + 0.5, v, i);
        paint(job, at(m ? sum / m : near), o, w);
        if (m2 > 0.1) {
          paint(job, at(sum2 / m2), o2, w);
          for (let k = 0; k < 4; k++) o[k] = mix(o[k], o2[k], m2 / (m + m2));
        }
        for (let k = 0; k < 3; k++) d[n + k] = Math.min(255, o[k] * grey);
        d[n + 3] *= o[3];
      }
  }
  // The color of one point of the character, and in o[3] how solid it is.
  const plain = [0, 0, 0];
  function paint({ p, back, s, low, pieces, fits }, pt, o, w) {
    const f = fits[0],
      open = !!OPEN[p.cut],
      c = clothAt(s, pt),
      cover = (x, much) => {
        if (much <= 0) return;
        clothOf(p, pieces, [x * f.half * f.scale + 900, pt[1] * f.scale + 600], plain);
        for (let k = 0; k < 3; k++) o[k] = mix(o[k], plain[k], much);
      };
    let shade = 1;
    o[3] = 1;
    if (s.hem !== undefined && !c.part) {
      const over = (s.hem - pt[1]) * HIGH * (w / (s.box[2] - s.box[0]));
      o[3] = clamp(over);
      if (over < 0) return;
      shade = 1 - 0.18 * clamp(1 - over / 3);
    }
    if (c.back && back) {
      take(back.cloth, onPhoto(back, fits[1], { ...c, u: -c.u, part: c.part ? 3 - c.part : 0 }), o);
    } else {
      const g = clamp((pt[1] - s.sh) / (low - s.sh)),
        hem = c.back && !p.same && !c.part && f.mid + (1 - f.mid) * p.edge < g;
      let from = c;
      if (p.same && c.back && !c.part && open)
        from = { ...c, u: fold(c.u * 0.9 + 0.62, 0.34, 0.9), low: fold(g, f.mid + 0.03, 0.97) };
      if (hem) from = { ...c, u: Math.sign(c.u) * fold(Math.abs(c.u) + 0.4, 0.4, 0.85), low: Math.min(g, 0.992) };
      const q = onPhoto(p, f, from);
      if (open && !c.part && !c.back && pt[2] > 0) {
        const cut = openAt(p, f.axis, q);
        if (cut > -2.5) {
          o[3] *= clamp((-cut - 0.5) / 2);
          if (cut > -0.5) return;
        }
        shade *= 1 - 0.3 * clamp(1 + cut / 7);
      }
      take(p.cloth, q, o);
      if (!p.same && !c.part && !hem)
        if (!c.back)
          cover(
            Math.sign(c.u) * (2 - Math.abs(c.u)),
            smooth(0.86, 1, Math.abs(c.u)) * (g < f.mid + (1 - f.mid) * p.edge ? 1 : 0),
          );
        else if (p.collar && Math.abs(c.u) < 0.62) {
          const neck = 1 - smooth(p.collar - 2, p.collar + 1, c.down * f.scale);
          if (neck > 0) take(p.cloth, [p.neck[0] + pt[0] * f.scale * 0.4, p.neck[1] + 2 + c.down * f.scale], o);
          cover(c.u, 1 - neck);
        } else cover(c.u, 1);
      // the back: our own soft folds, and the collar of a coat
      if (c.back && !c.part) {
        const X = c.u,
          side = Math.abs(X);
        shade *=
          1 +
          0.07 * smooth(0.35, 1, g) * Math.sin(X * 9 + 2 * g + 0.6) +
          0.045 * Math.sin(X * 4 - g * 7) * (1 - g) -
          0.1 * smooth(0.55, 1, side);
        if (open && side < 0.66) {
          const e = c.down - 0.036 * (1 - (side / 0.66) ** 2);
          shade *=
            (e < 0 ? 1.06 : 1) *
            (1 - 0.3 * smooth(0.66, 0.4, side) * Math.exp(-((e / 0.0045) ** 2)) * (e > -0.002 ? 1 : 0.35));
        }
      }
    }
    for (let k = 0; k < 3; k++) o[k] *= shade;
  }
  // The depth for turning: only where there is cloth now.
  function deepOf({ s, img }) {
    const { width: w, height: h } = s.deep,
      out = new Uint8ClampedArray(s.deep.data),
      k = img.width / w;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (img.data[(Math.min(img.height - 1, Math.round(y * k)) * img.width + Math.round(x * k)) * 4 + 3] < 128)
          out[(y * w + x) * 4 + 3] = 0;
    return { data: out, width: w, height: h };
  }
  // Only the front, as a picture of its own.
  function frontOf({ img }) {
    const w = img.width / 6,
      h = img.height / 2,
      out = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) out.set(img.data.subarray(y * img.width * 4, (y * img.width + w) * 4), y * w * 4);
    return { data: out, width: w, height: h };
  }
  return { cutOut, ready, start, side, deepOf, frontOf, depthOf, spot, EYE, STEP, LIGHT, clamp, mix, pct };
})();
