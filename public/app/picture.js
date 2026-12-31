// THE OUTFIT AS A PICTURE, without the place.
const drawn = src =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
// The character with the names of the clothes beside it.
async function posing(g, o, who, W, H, top, font, fa, css) {
  const i = o.made
      ? await layersOf(who, madeLook(who, o.weather)).then(dressedFront)
      : await drawn(personPic(who, o.weather)),
    h = H - 80 - top,
    w = (h * (i.naturalWidth ?? i.width)) / (i.naturalHeight ?? i.height),
    [from, to] = o.made ? figureOf.made[1](who) : (PLACES[who + "-" + o.weather] ?? [0, 1]),
    wide = (to - from) * w,
    room = W - 72 * 2 - 40 - wide,
    x = fa ? 72 : W - 72 - wide;
  g.save();
  g.translate(x - from * w + w / 2, top + h * 0.948);
  g.scale(1, 0.12);
  const shade = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.36);
  shade.addColorStop(0, "#0007");
  shade.addColorStop(1, "#0000");
  g.fillStyle = shade;
  g.fillRect(-w, -w, w * 2, w * 2);
  g.restore();
  g.drawImage(i, x - from * w, top, w, h);
  const X = fa ? W - 72 : 72,
    all = [...o.worn, ...o.more.map(x => ({ ...x, extra: true }))],
    step = Math.min(104, (h * 0.84) / all.length);
  let y = top + (h - step * all.length) / 2 + 30;
  for (const x of all) {
    g.fillStyle = x.extra ? css.getPropertyValue("--soft").trim() : "#F1F4F0";
    g.font = `600 ${Math.min(46, step * 0.46)}px ${font}`;
    g.fillText((x.extra ? "+ " : "") + t(x.name), X, y, room);
    y += step;
  }
}
async function poster() {
  const w = S.w,
    all = views(w, Date.now()),
    v = all.find(x => x.name === view) ?? all[0],
    items = dress(v.items).map(x => design(x.key)),
    W = 1080,
    H = 1350,
    c = Object.assign(document.createElement("canvas"), { width: W, height: H }),
    g = c.getContext("2d"),
    fa = L === "fa",
    X = fa ? W - 72 : 72,
    css = getComputedStyle(document.documentElement);
  const sky = g.createLinearGradient(0, 0, 0, H);
  ["--high", "--mid", "--low"].forEach((k, i) => sky.addColorStop(i / 2, css.getPropertyValue(k).trim()));
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const font = getComputedStyle(document.body).fontFamily;
  g.direction = fa ? "rtl" : "ltr";
  g.textAlign = "start";
  g.fillStyle = "#F1F4F0";
  g.font = `600 78px ${font}`;
  let y = 150,
    line = "";
  const lines = [];
  for (const word of advice(v.items, v.hours, w).split(" ")) {
    if (line && g.measureText(line + " " + word).width > W - 144) {
      lines.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  lines.push(line);
  for (const x of lines) {
    g.fillText(x, X, y);
    y += 90;
  }
  g.fillStyle = css.getPropertyValue("--soft").trim();
  g.font = `500 36px ${font}`;
  g.fillText(`${range(v.hours)}${fa ? "، " : ", "}${skyOf(v.hours)}`, X, y - 14);
  const top = y + 40,
    rowsOf =
      items.length > 3
        ? [items.slice(0, Math.floor(items.length / 2)), items.slice(Math.floor(items.length / 2))]
        : [items],
    room = (H - 90 - top) / rowsOf.length;
  const who = person();
  if (who) await posing(g, outfitOf(who, v.items, v.hours), who, W, H, top, font, fa, css);
  else
    for (const [r, row] of rowsOf.entries()) {
      const wide = (W - 60) / row.length,
        h = Math.min(room - 74, wide * 1.24, 520),
        y0 = top + r * room;
      const bar = g.createLinearGradient(0, y0, 0, y0 + 10);
      bar.addColorStop(0, "#F2F5F5");
      bar.addColorStop(0.45, "#AAB6B9");
      bar.addColorStop(1, "#5B6A6E");
      g.fillStyle = bar;
      g.fillRect(0, y0, W, 10);
      const pics = await Promise.all(
        row.map(x => drawn(x[0].startsWith("own-") ? "/api/clothes/" + x[0] : `/clothes/${x[0]}.webp?1`)),
      );
      row.forEach((x, i) => {
        const cx = fa ? W - 30 - wide * (i + 0.5) : 30 + wide * (i + 0.5),
          hw = h / 1.24;
        g.drawImage(pics[i], cx - hw / 2, y0 + 5 - h * 0.027, hw, h);
        g.fillStyle = "#F1F4F0";
        g.font = `600 28px ${font}`;
        g.textAlign = "center";
        g.fillText(x[1], cx, y0 + h + 38, wide - 14);
        g.textAlign = "start";
      });
    }
  g.fillStyle = css.getPropertyValue("--soft").trim();
  g.font = `600 28px ${font}`;
  g.textAlign = "center";
  g.direction = "ltr";
  g.fillText("mywear.pages.dev", W / 2, H - 34);
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
$("share").onclick = async () => {
  $("share").disabled = true;
  try {
    const blob = await poster(),
      file = new File([blob], "wear.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] }) && matchMedia("(pointer:coarse)").matches)
      await navigator.share({ files: [file] });
    else {
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "wear.png" });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 9000);
      toast("Saved the picture. Send it to a friend!");
    }
  } catch (e) {
    if (e.name !== "AbortError") toast("Couldn't make the picture. Try again.");
  }
  $("share").disabled = false;
};

