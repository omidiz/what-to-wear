// YOUR OWN CLOTHES. The photo is cut out here, hung on a hanger and made small. Only that picture goes to the server.
const HANG = {
  coat: "ownhanger",
  jacket: "ownhanger",
  raincoat: "ownhanger",
  sweater: "ownhanger",
  longtee: "ownhanger",
  tee: "ownhanger",
  tunic: "ownhanger",
  jeans: "ownclips",
  shorts: "ownclips",
  scarf: "ownclip",
  woolhat: "ownclip",
  sunhat: "ownclip",
  umbrella: "ownclip",
  headscarf: "ownclip",
}; // shoes stand on the floor
let photo = null;
// Takes the background away: from the edges inwards, as long as the color stays that of the edges.
function cutOut(source) {
  const c = document.createElement("canvas"),
    W = (c.width = source.width),
    H = (c.height = source.height),
    g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(source, 0, 0);
  const img = g.getImageData(0, 0, W, H),
    d = img.data,
    n = W * H,
    edge = [];
  for (let x = 0; x < W; x++) edge.push(x, n - 1 - x);
  for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
  const mid = k => {
      const v = edge.map(i => d[i * 4 + k]).sort((a, b) => a - b);
      return v[v.length >> 1];
    },
    bg = [mid(0), mid(1), mid(2)],
    away = i => {
      const j = i * 4,
        r = d[j] - bg[0],
        gr = d[j + 1] - bg[1],
        b = d[j + 2] - bg[2],
        l = (r + gr + b) / 3;
      return Math.hypot(r - l, gr - l, b - l) * 1.6 + Math.abs(l) * 0.75;
    },
    step = (i, k) =>
      Math.abs(d[i * 4] - d[k * 4]) + Math.abs(d[i * 4 + 1] - d[k * 4 + 1]) + Math.abs(d[i * 4 + 2] - d[k * 4 + 2]);
  const seen = new Uint8Array(n),
    line = new Int32Array(n);
  let a = 0,
    z = 0;
  const go = (i, from) => {
    if (seen[i]) return;
    const far = away(i);
    if (far < 26 || (far < 62 && from >= 0 && step(i, from) < 15)) {
      seen[i] = 1;
      line[z++] = i;
    }
  };
  for (const i of edge) go(i, -1);
  while (a < z) {
    const i = line[a++],
      x = i % W;
    if (x) go(i - 1, i);
    if (x < W - 1) go(i + 1, i);
    if (i >= W) go(i - W, i);
    if (i < n - W) go(i + W, i);
  }
  const left = 1 - z / n;
  if (left < 0.05 || left > 0.9) return null; // nothing found, or no plain background
  let x0 = W,
    x1 = 0,
    y0 = H,
    y1 = 0;
  const alpha = new Float32Array(n);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      let s = 0;
      for (const k of [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1]) s += seen[i + k] ? 0 : 1;
      alpha[i] = s < 5 ? 0 : (s - 4) / 5;
    }
  const cols = new Uint32Array(W),
    lines = new Uint32Array(H);
  for (let i = 0; i < n; i++) {
    d[i * 4 + 3] = alpha[i] * 255;
    if (alpha[i] > 0.5) {
      cols[i % W]++;
      lines[(i / W) | 0]++;
    }
  }
  for (let x = 0; x < W; x++)
    if (cols[x] > 3) {
      x0 = Math.min(x0, x);
      x1 = x;
    }
  for (let y = 0; y < H; y++)
    if (lines[y] > 3) {
      y0 = Math.min(y0, y);
      y1 = y;
    }
  if (x1 <= x0 || y1 <= y0) return null;
  g.putImageData(img, 0, 0);
  return { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
async function hangUp(cut) {
  const c = $("ownpic"),
    g = c.getContext("2d"),
    hook = HANG[kindOpen],
    part = (cut && photo.cut) || { c: photo.whole, x: 0, y: 0, w: photo.whole.width, h: photo.whole.height },
    top = !hook ? 34 : hook === "ownhanger" ? 17.4 : hook === "ownclips" ? 20 : 23,
    low = !hook ? 112 : 119,
    wide = 92,
    k = Math.min(wide / part.w, (low - top) / part.h) * 7,
    w = part.w * k,
    h = part.h * k,
    x = 350 - w / 2,
    y = hook ? top * 7 : low * 7 - h;
  g.clearRect(0, 0, 700, 868);
  const art = hook && (await drawn(`/clothes/${hook}.webp?1`));
  if (hook === "ownhanger") g.drawImage(art, 0, 0, 700, 868);
  g.save();
  g.shadowColor = "#0008";
  g.shadowBlur = 20;
  g.shadowOffsetX = 5;
  g.shadowOffsetY = 16;
  if (!cut || !photo.cut) {
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect ? g.roundRect(x, y, w, h, 18) : g.rect(x, y, w, h);
    g.fill();
    g.shadowColor = "transparent";
    g.clip();
  }
  g.drawImage(part.c, part.x, part.y, part.w, part.h, x, y, w, h);
  g.restore();
  if (hook && hook !== "ownhanger") g.drawImage(art, 0, 0, 700, 868);
}
$("addown").onclick = () => {
  if (!S.user) {
    $("pick").close();
    if (!$("profile").open) $("me").click();
    toast("Make a free account first, so your photos have a home.");
    $("join1").focus();
    return;
  }
  if (S.clothes.length >= 20) return toast("You've got 20 already. Delete one first.");
  $("file").value = "";
  $("file").click();
};
$("file").onchange = async () => {
  const f = $("file").files[0];
  if (!f) return;
  let bmp;
  try {
    bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
  } catch {
    return toast("Can't open that photo. Try another one.");
  }
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height)),
    whole = Object.assign(document.createElement("canvas"), {
      width: Math.round(bmp.width * k),
      height: Math.round(bmp.height * k),
    });
  whole.getContext("2d").drawImage(bmp, 0, 0, whole.width, whole.height);
  bmp.close?.();
  photo = { whole, cut: cutOut(whole) };
  $("owncut").hidden = !photo.cut;
  $("owncut").setAttribute("aria-pressed", true);
  $("ownhint").textContent = t(
    photo.cut
      ? "Looks good? Give it a name."
      : "I couldn't cut this one out. A photo on a plain background works best.",
  );
  $("ownname").value = "";
  $("ownbad").hidden = true;
  $("owndress").parentElement.hidden = !["longtee", "tee", "tunic"].includes(kindOpen);
  $("owndress").checked = false;
  await hangUp(true);
  if (!$("own").open) $("own").showModal();
};
$("owncut").onclick = () => {
  const on = $("owncut").getAttribute("aria-pressed") !== "true";
  $("owncut").setAttribute("aria-pressed", on);
  hangUp(on);
};
$("again").onclick = () => $("file").click();
// WebP where the browser can write it, else a smaller PNG.
async function small(c) {
  for (const w of [560, 440, 350, 260]) {
    const s = Object.assign(document.createElement("canvas"), { width: w, height: Math.round(w * 1.24) }),
      g = s.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(c, 0, 0, s.width, s.height);
    const b = await new Promise(ok => s.toBlob(ok, "image/webp", 0.84));
    if (b && b.size < 380000) return b;
  }
}
$("ownform").onsubmit = async e => {
  e.preventDefault();
  const name = $("ownname").value.trim(),
    bad = $("ownbad");
  bad.hidden = true;
  if (!name) {
    fail(bad, "Give it a name first.");
    return $("ownname").focus();
  }
  $("ownsave").disabled = true;
  let r;
  try {
    const q = new URLSearchParams({ wardrobe: set(), kind: kindOpen, name, whole: +$("owndress").checked }),
      a = await fetch("/api/clothes?" + q, { method: "PUT", body: await small($("ownpic")), signal: within(40000) });
    r = { ok: a.ok, status: a.status, data: await a.json().catch(() => ({})) };
  } catch {
    r = { ok: false, status: 0, data: {} };
  }
  $("ownsave").disabled = false;
  if (r.status === 401) {
    closeAll();
    return forget();
  }
  if (!r.ok)
    return fail(
      bad,
      r.status === 409
        ? "You've got 20 already. Delete one first."
        : r.status === 507
          ? "The wardrobe is full for everyone right now. Try again later."
          : r,
    );
  S.clothes = [...S.clothes, r.data];
  save("clothes", S.clothes);
  take({ [set() + "." + kindOpen]: r.data.id });
  $("own").close();
  $("pick").close();
  draw();
  if ($("profile").open) wardrobe();
  toast("It's on the rail!");
};
$("drop").onclick = async () => {
  if (dressing) return wearIt(takeOff(outfit.who, outfit.worn, SLOT[kindOpen]));
  const id = design(kindOpen)[0],
    x = own(id);
  if (!x) return;
  if ($("drop").dataset.sure !== id) {
    $("drop").dataset.sure = id;
    $("drop").textContent = t("Sure? Tap again to delete {0}", x.name);
    return;
  }
  const r = await api("DELETE", "clothes/" + id);
  if (!r.ok) return toast(r.status ? "Something broke on our side. Try again." : "You're offline. Try again in a bit.");
  S.clothes = S.clothes.filter(y => y.id !== id);
  save("clothes", S.clothes);
  for (const box of [S.mine, read("unsent", {})]) {
    for (const k in box) if (box[k] === id) delete box[k];
    save(box === S.mine ? "mine" : "unsent", box);
  }
  fillPick();
  draw();
  if ($("profile").open) wardrobe();
};
const closeAll = () => {
  for (const d of document.querySelectorAll("dialog[open]")) d.close();
};

