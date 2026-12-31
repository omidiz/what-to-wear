// The browser part of measures.mjs: measures the layers on which photos of the visitor's own clothes are laid, and makes a closed coat out of the open one. It needs boxes.js, doll.js and wrap.js.
const { depthOf, spot, EYE, STEP, clamp, mix, pct } = Wrap;
const px = (src, w = src.naturalWidth ?? src.width, h = src.naturalHeight ?? src.height, soft = true) => {
  const c = sheetOf(w, h),
    g = c.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingEnabled = soft;
  g.imageSmoothingQuality = "high";
  g.drawImage(src, 0, 0, w, h);
  return g.getImageData(0, 0, w, h);
};
// Slices through a layer: for each height, all points around.
function slices(d, box, away) {
  const out = new Map();
  for (let r = 0; r < d.H; r++)
    for (let q = 0; q < d.W; q++) {
      const z = d.z[r * d.W + q];
      if (z !== z) continue;
      const i = Math.floor(q / d.w) + 6 * Math.floor(r / d.h),
        p = spot(box, away, d.w, d.h, (q % d.w) + 0.5, (r % d.h) + 0.5, z, i),
        k = Math.round(p[1] / STEP);
      if (!out.has(k)) out.set(k, []);
      out.get(k).push(p);
    }
  return out;
}
// For each height: how wide and deep the body is, and where the arms are. The tank top shows the body without sleeves.
function shapeOf(layer, box, slim, away, name) {
  const d = depthOf(layer),
    S = slices(d, box, away),
    T = slim,
    keys = [...S.keys()].filter(k => S.get(k).length > 40).sort((a, b) => a - b),
    rows = new Map();
  const mid = p => {
    const xs = p.map(q => q[0]);
    return (pct(xs, 0.01) + pct(xs, 0.99)) / 2;
  };
  let cx = [...T.keys()].filter(k => T.get(k).length > 80).map(k => mid(T.get(k)));
  cx = pct(cx, 0.5);
  const deep = (P, c, r) => {
    const z = P.filter(p => Math.abs(p[0] - c) < r).map(p => p[2]);
    return z.length > 6 ? [pct(z, 0.04), pct(z, 0.96)] : null;
  };
  for (const k of keys) {
    const P = S.get(k),
      t = T.get(k),
      X = P.map(p => Math.abs(p[0] - cx)),
      xo = pct(X, 0.985),
      zz = deep(P, cx, 0.022);
    if (!zz) continue;
    const cz = (zz[0] + zz[1]) / 2,
      b = (zz[1] - zz[0]) / 2;
    let a = null;
    if (t && t.length > 60) {
      const tz = deep(t, cx, 0.022),
        ta = pct(
          t.map(p => Math.abs(p[0] - cx)),
          0.97,
        );
      if (tz) a = ta + clamp(b - (tz[1] - tz[0]) / 2, 0, 0.03);
    }
    // how thick it is beside the body: where the arm begins there is a waist
    rows.set(k, { a, b, cz, xo, P, y: k * STEP });
  }
  const R = [...rows.values()];
  // the arms end where nothing is far out any more
  const wide = Math.max(...R.map(r => r.xo)),
    low = R[R.length - 1].y,
    top = R[0].y;
  let cuff = null;
  for (const r of R) {
    const next = R.find(q => q.y > r.y + 0.018);
    if (next && r.xo > wide * 0.8 && next.xo < r.xo * 0.86) cuff = r.y + 0.009;
  }
  cuff ??= low;
  // the armpit: the first height where, beside the body, it gets clearly thinner than the arm further out
  let pit = null;
  for (const r of R) {
    if (!r.a || r.y > cuff) continue;
    const at = f => {
        const x = r.a * f,
          z = r.P.filter(p => Math.abs(Math.abs(p[0] - cx) - x) < 0.004).map(p => p[2]);
        return z.length > 4 ? pct(z, 0.95) - pct(z, 0.05) : 0;
      },
      neck = Math.min(...[1, 1.06, 1.12, 1.2].map(at)),
      arm = Math.max(
        ...[0.35, 0.5, 0.65].map(f => {
          const x = r.a + (r.xo - r.a) * f,
            z = r.P.filter(p => Math.abs(Math.abs(p[0] - cx) - x) < 0.004).map(p => p[2]);
          return z.length > 4 ? pct(z, 0.95) - pct(z, 0.05) : 0;
        }),
      );
    r.neck = neck;
    r.arm = arm;
    if (pit === null && neck < arm * 0.86 && r.y > top + 0.04) pit = r.y;
  }
  pit ??= mix(top, cuff, 0.55);
  const ap =
    R.find(r => r.y >= pit)?.a ??
    pct(
      R.filter(r => r.a).map(r => r.a),
      0.6,
    );
  for (const r of R) {
    if (r.y > cuff) r.a = r.xo;
    else if (r.y < pit || !r.a) r.a = r.y < pit ? ap : (r.a ?? ap);
    const out = r.P.filter(p => Math.abs(p[0] - cx) > r.a + (r.xo - r.a) * 0.3);
    r.az = [1, -1].map(s => {
      const z = out.filter(p => (p[0] - cx) * s > 0).map(p => p[2]);
      return z.length > 4 ? [(pct(z, 0.03) + pct(z, 0.97)) / 2, (pct(z, 0.97) - pct(z, 0.03)) / 2] : [r.cz, r.b * 0.6];
    });
  }
  // everything a little smoother from height to height
  const n = Math.round((low - top) / STEP) + 1,
    table = {};
  const row = i => R.reduce((m, r) => (Math.abs(r.y - top - i * STEP) < Math.abs(m.y - top - i * STEP) ? r : m), R[0]);
  for (const [f, get] of Object.entries({
    a: r => r.a,
    b: r => r.b,
    cz: r => r.cz,
    xo: r => r.xo,
    zr: r => r.az[0][0],
    rr: r => r.az[0][1],
    zl: r => r.az[1][0],
    rl: r => r.az[1][1],
  })) {
    let v = Float32Array.from({ length: n }, (_, i) => get(row(i)));
    for (let k = 0; k < 3; k++)
      v = v.map((x, i) => {
        const y = top + i * STEP;
        let s = 0,
          m = 0;
        for (let j = -2; j <= 2; j++) {
          const q = v[i + j];
          if (q === undefined || y <= cuff !== top + (i + j) * STEP <= cuff) continue;
          s += q;
          m++;
        }
        return s / m;
      });
    table[f] = v;
  }
  // where the top edge is, seen from the front: the neckline and the shoulders
  const edge = {};
  {
    const N = 81,
      t = new Float32Array(N).fill(NaN);
    for (let q = 0; q < d.w; q++)
      for (let r = 0; r < d.h; r++) {
        const z = d.z[r * d.W + q];
        if (z !== z) continue;
        const p = spot(box, away, d.w, d.h, q + 0.5, r + 0.5, z, 0),
          i = Math.round(((p[0] - cx) / ap + 1) * 40);
        if (i >= 0 && i < N && !(t[i] <= p[1]) && z > -0.02) t[i] = p[1];
      }
    for (let i = 1; i < N; i++) if (t[i] !== t[i]) t[i] = t[i - 1];
    for (let i = N - 2; i >= 0; i--) if (t[i] !== t[i]) t[i] = t[i + 1];
    edge.t = t;
  }
  const back = {};
  {
    const N = 81,
      t = new Float32Array(N).fill(NaN),
      i0 = 6 % 12;
    for (let q = 0; q < d.w; q++)
      for (let r = 0; r < d.h; r++) {
        const z = d.z[(r + d.h) * d.W + q];
        if (z !== z) continue;
        const p = spot(box, away, d.w, d.h, q + 0.5, r + 0.5, z, i0),
          i = Math.round(((p[0] - cx) / ap + 1) * 40);
        if (i >= 0 && i < N && !(t[i] <= p[1])) t[i] = p[1];
      }
    for (let i = 1; i < N; i++) if (t[i] !== t[i]) t[i] = t[i - 1];
    for (let i = N - 2; i >= 0; i--) if (t[i] !== t[i]) t[i] = t[i + 1];
    const s = pct([...t], 0.5);
    back.t = t.map(x => Math.min(x, s + 0.03));
  }
  // both sides are alike; where hair hides one, the other counts
  back.t = back.t.map((x, i, t) => Math.min(x, t[80 - i]));
  edge.t = edge.t.map((x, i, t) => Math.min(x, t[80 - i]));
  const calm = (t, n) => {
      for (let k = 0; k < n; k++)
        t = t.map(
          (x, i) =>
            (t[Math.max(0, i - 2)] + t[Math.max(0, i - 1)] + x + t[Math.min(80, i + 1)] + t[Math.min(80, i + 2)]) / 5,
        );
      return t;
    },
    high = Math.min(back.t[6], back.t[74]);
  // An opening in front is a neckline only as deep as it is; beside it the shoulders are as high as at the back.
  edge.t = edge.t.map((x, i) => (Math.abs(i - 40) > 26 ? Math.min(x, back.t[i] + 0.012) : x));
  edge.t = calm(
    edge.t.map((x, i, t) => (x + t[80 - i]) / 2),
    name === "coat" ? 5 : 1,
  );
  back.t = calm(back.t, 5);
  const Ysh = high + 0.004;
  return { far: away, box, cx, top, low, cuff, pit, ap, sh: Ysh, front: edge.t, back: back.t, ...table };
}
// Our coat is open in front by a hair. This closes it.
function close(img, most, copy) {
  const d = img.data,
    W = img.width,
    w = W / 6,
    h = img.height / 2;
  for (const i of [0, 1, 11])
    for (let y = 0; y < h; y++) {
      const row = (Math.floor(i / 6) * h + y) * W + (i % 6) * w;
      let last = -1;
      for (let x = Math.round(w * 0.25); x < w * 0.75; x++) {
        if (d[(row + x) * 4 + 3] <= 200) continue;
        if (last >= 0 && x - last > 1 && x - last < most)
          for (let q = last + 1; q < x; q++) {
            for (let k = 0; k < 3; k++) d[(row + q) * 4 + k] = d[(row + (copy === "left" ? last : x)) * 4 + k];
            d[(row + q) * 4 + 3] = 255;
          }
        last = x;
      }
    }
}
// Our own coat's seams, buttons and lapels go out of the grey picture, its large folds stay. Worked out at half the size.
function folds(img, w, h) {
  const { data: d, width: W, height: H } = img;
  let v = new Float32Array(W * H),
    m = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    v[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
    m[i] = d[i * 4 + 3] > 100;
  }
  const X2 = W >> 1,
    Y2 = H >> 1,
    w2 = X2 / 6,
    h2 = Y2 / 2,
    M = new Uint8Array(X2 * Y2);
  let q = new Float32Array(X2 * Y2);
  for (let y = 0; y < Y2; y++)
    for (let x = 0; x < X2; x++) {
      let t = 0,
        n = 0;
      for (const j of [0, 1, W, W + 1]) {
        const i = y * 2 * W + x * 2 + j;
        if (m[i]) {
          t += v[i];
          n++;
        }
      }
      if (n) {
        q[y * X2 + x] = t / n;
        M[y * X2 + x] = 1;
      }
    }
  const pass = (v, r, dir, f) => {
    const o = new Float32Array(X2 * Y2),
      step = dir ? X2 : 1;
    for (let y = 0; y < Y2; y++)
      for (let x = 0; x < X2; x++) {
        const i = y * X2 + x;
        if (!M[i]) continue;
        const at = Math.floor(dir ? y % h2 : x % w2),
          end = Math.floor(dir ? h2 : w2),
          a = Math.max(-r, -at),
          b = Math.min(r, end - 1 - at);
        let s = f === 0 ? -1 : 999,
          n = 0,
          t = 0;
        for (let k = a; k <= b; k++) {
          const j = i + k * step;
          if (!M[j]) continue;
          const c = v[j];
          if (f === 0) s = c > s ? c : s;
          else if (f === 1) s = c < s ? c : s;
          else {
            t += c;
            n++;
          }
        }
        o[i] = f === 2 ? t / n : s;
      }
    return o;
  };
  for (const [f, r] of [
    [0, 4],
    [1, 4],
    [2, 2],
    [2, 2],
  ])
    q = pass(pass(q, r, 0, f), r, 1, f);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!m[i]) continue;
      const a = Math.min(X2 - 2, Math.max(0, (x - 0.5) / 2)),
        b = Math.min(Y2 - 2, Math.max(0, (y - 0.5) / 2)),
        c = a | 0,
        e = b | 0;
      let s = 0,
        n = 0;
      for (let k = 0; k < 4; k++) {
        const j = (e + (k >> 1)) * X2 + c + (k & 1),
          g = (k & 1 ? a - c : 1 - a + c) * (k >> 1 ? b - e : 1 - b + e) + 1e-4;
        if (M[j]) {
          s += q[j] * g;
          n += g;
        }
      }
      if (n) v[i] = s / n;
    }
  return v;
}
// The coat, closed up to the neck: the open part is filled with the chest of the sweater, moved out to the coat.
async function shut(who) {
  const get = async f => [await loadPic(layerPic(who, f)), await loadPic(layerPic(who, f + "-depth"))],
    [pic, deep] = await get("coat"),
    [sp, sd] = await get("sweater"),
    box = [...BOXES[who].coat],
    sb = BOXES[who].sweater,
    away = AWAY[who],
    W = pic.naturalWidth,
    k = W / 6 / (box[2] - box[0]),
    top = box[1] / HIGH - EYE(away),
    up = 2 * Math.ceil((Math.max(0, box[1] - sb[1]) * k) / 2);
  const filled = (src, own, scale, soft) => {
    // once for the picture, once for the depth at half the size
    const A = px(src, W * scale, pic.naturalHeight * scale, soft),
      w = A.width / 6,
      h = A.height / 2,
      high = up * scale,
      nh = h + high,
      out = new ImageData(A.width, nh * 2),
      P = px(own, sp.naturalWidth * scale, sp.naturalHeight * scale, soft),
      Z = px(sd, P.width, P.height, false),
      sw = P.width / 6,
      sh = P.height / 2,
      kx = k * scale,
      y0 = box[1] - up / k;
    for (let c = 0; c < 2; c++)
      out.data.set(A.data.subarray(c * h * A.width * 4, (c + 1) * h * A.width * 4), (c * nh + high) * A.width * 4);
    for (const i of [0, 1, 2, 3, 9, 10, 11])
      for (let y = 0; y < nh; y++)
        for (let x = 0; x < w; x++) {
          const n = (Math.floor(i / 6) * nh + y) * A.width + (i % 6) * w + x;
          if (out.data[n * 4 + 3] > 200) continue;
          const X = Math.floor(((box[0] + (x + 0.5) / kx - sb[0]) / (sb[2] - sb[0])) * sw),
            Y = Math.floor(((y0 + (y + 0.5) / kx - sb[1]) / (sb[3] - sb[1])) * sh);
          if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue;
          const m = (Math.floor(i / 6) * sh + Y) * P.width + (i % 6) * sw + X;
          if (P.data[m * 4 + 3] < 128 || Z.data[m * 4 + 3] < 128) continue;
          const z = Z.data[m * 4] / 255 - 0.5,
            q = spot(sb, away, sw, sh, X + 0.5, Y + 0.5, z, i);
          if (Math.abs(q[0]) > 0.05 || q[2] < 0 || q[1] > top + 0.17) continue;
          if (soft) for (let c = 0; c < 4; c++) out.data[n * 4 + c] = P.data[m * 4 + c];
          else {
            const e = Math.round(clamp(z + 0.012 * Math.cos((i * Math.PI) / 6) + 0.5) * 255);
            out.data.set([e, e, e, 255], n * 4);
          }
        }
    return out;
  };
  const a = filled(pic, sp, 1, true),
    b = filled(deep, sd, 0.5, false);
  close(a, 9, "left");
  close(b, 5, "right");
  const v = folds(a, W / 6, a.height / 2);
  for (let i = 0; i < v.length; i++) a.data[i * 4] = a.data[i * 4 + 1] = a.data[i * 4 + 2] = v[i];
  return { pic: a, deep: b, box: [box[0], box[1] - up / k, box[2], box[3]] };
}
const packed = async (img, quality) => {
  const c = sheetOf(img.width, img.height);
  c.getContext("2d").putImageData(img, 0, 0);
  const b = await new Promise(ok => c.toBlob(ok, "image/webp", quality)),
    r = new FileReader();
  return new Promise(ok => {
    r.onload = () => ok(r.result.split(",")[1]);
    r.readAsDataURL(b);
  });
};
const round = v => (typeof v === "number" ? Math.round(v * 10000) / 10000 : Array.from(v, round));
async function measure(who) {
  const away = AWAY[who],
    slim = slices(depthOf(px(await loadPic(layerPic(who, "tank-depth")))), BOXES[who].tank, away),
    waist = BOXES[who].jeans[1] / HIGH - EYE(away) + 0.014,
    coat = await shut(who),
    out = {};
  for (const name of ["tee", "longtee", "sweater"])
    out[name] = shapeOf(px(await loadPic(layerPic(who, name + "-depth"))), BOXES[who][name], slim, away, name);
  out.coat = shapeOf(coat.deep, coat.box, slim, away, "coat");
  for (const x of Object.values(out)) {
    x.waist = waist;
    for (const k in x) x[k] = round(x[k]);
  }
  return { json: JSON.stringify(out), pic: await packed(coat.pic, 0.86), deep: await packed(coat.deep, 1) };
}
