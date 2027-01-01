// THE OUTFIT AS A PICTURE, without the place.
const drawn = src =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
// The character, and where it stands.
async function posed(o, who, W, H, top, fa) {
  const pic = o.made
      ? await layersOf(who, madeLook(who, o.weather)).then(dressedFront)
      : await drawn(personPic(who, o.weather)),
    h = H - 80 - top,
    w = (h * (pic.naturalWidth ?? pic.width)) / (pic.naturalHeight ?? pic.height),
    [from, to] = o.made ? figureOf.made[1](who) : (PLACES[who + "-" + o.weather] ?? [0, 1]),
    wide = (to - from) * w;
  return { pic, h, w, from, wide, x: fa ? 72 : W - 72 - wide };
}
// The names of the clothes beside it.
async function posing(g, o, who, W, H, top, font, fa, css, i, glow) {
  const { h, w, from, wide, x } = i,
    room = W - 72 * 2 - 40 - wide;
  g.save();
  g.translate(x - from * w + w / 2, top + h * 0.948);
  g.scale(1, 0.12);
  const shade = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.36);
  shade.addColorStop(0, "#0007");
  shade.addColorStop(1, "#0000");
  g.fillStyle = shade;
  g.fillRect(-w, -w, w * 2, w * 2);
  g.restore();
  g.drawImage(i.pic, x - from * w, top, w, h);
  glow();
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
// The background of the picture: the sky on the screen, or the one that was chosen for the post.
function coloursOf(sky, css) {
  const [kind, night] = (sky ?? "").split("-");
  return isPlace(sky)
    ? SCENES[sky].colours.split(" ")
    : SKIES[kind]
      ? SKIES[kind][night ? 1 : 0].split(" ")
      : ["--high", "--mid", "--low"].map(k => css.getPropertyValue(k).trim());
}
// A place, with its floor under the feet of the character, and darker where the words are.
async function standing(g, name, x, top, h, W, H, fa) {
  const pic = await drawn(`/scenes/${name}.webp`),
    [wide, up, down] = SCENE_SIZE.wide,
    { top: dark, low } = SCENES[name].shade,
    bottom = top + h,
    shade = (colour, a) => `rgba(${colour},${Math.min(1, a).toFixed(3)})`;
  g.drawImage(pic, x - (wide * h) / 2, bottom - up * h, wide * h, (up + down) * h);
  const over = (from, to, ...stops) => {
    const s = g.createLinearGradient(...from, ...to);
    stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
  };
  over([0, 0], [0, top + h * 0.3], shade(dark[0], dark[1] * 1.9), shade(dark[0], dark[1] * 1.5), shade(dark[0], 0));
  over([fa ? W : 0, 0], [fa ? W * 0.35 : W * 0.65, 0], shade(dark[0], 0.62), shade(dark[0], 0.5), shade(dark[0], 0));
  over([0, H - 190], [0, H], shade(low[0], 0), shade(low[0], low[1] * 1.9));
}
async function poster(chosen) {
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
    css = getComputedStyle(document.documentElement),
    place = [chosen ?? document.documentElement.dataset.place].find(isPlace);
  const sky = g.createLinearGradient(0, 0, 0, H);
  coloursOf(chosen ?? place, css)
    .slice(0, 3)
    .forEach((c, i) => sky.addColorStop(i / 2, c));
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const font = getComputedStyle(document.body).fontFamily;
  g.direction = fa ? "rtl" : "ltr";
  g.textAlign = "start";
  g.fillStyle = "#F1F4F0";
  g.font = `600 78px ${font}`;
  let line = "";
  const lines = [];
  for (const word of advice(v.items, v.hours, w).split(" ")) {
    if (line && g.measureText(line + " " + word).width > W - 144) {
      lines.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  lines.push(line);
  let y = 150;
  const who = person(),
    top = y + 90 * lines.length + 40,
    outfit = who && outfitOf(who, v.items, v.hours),
    figure = who && (await posed(outfit, who, W, H, top, fa));
  if (figure && place)
    await standing(g, place, figure.x + (0.5 - figure.from) * figure.w, top, figure.h, W, H, fa).catch(() => {});
  // In front of a place the words get a dark glow.
  const glow = () => {
    if (!place) return;
    g.shadowColor = SCENES[place].colours.split(" ")[3];
    g.shadowBlur = 22;
  };
  glow();
  g.fillStyle = "#F1F4F0";
  for (const x of lines) {
    g.fillText(x, X, y);
    y += 90;
  }
  g.fillStyle = css.getPropertyValue("--soft").trim();
  g.font = `500 36px ${font}`;
  g.fillText(`${range(v.hours)}${fa ? "، " : ", "}${skyOf(v.hours)}`, X, y - 14);
  g.shadowColor = "transparent";
  const rowsOf =
      items.length > 3
        ? [items.slice(0, Math.floor(items.length / 2)), items.slice(Math.floor(items.length / 2))]
        : [items],
    room = (H - 90 - top) / rowsOf.length;
  if (who) {
    await posing(g, outfit, who, W, H, top, font, fa, css, figure, glow);
    g.shadowColor = "transparent";
  } else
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
  // Like a photo when there is a place on it, else with sharp edges.
  return new Promise(ok => c.toBlob(ok, ...(place ? ["image/jpeg", 0.92] : ["image/png"])));
}
async function savePicture(button, sky) {
  button.disabled = true;
  try {
    const blob = await poster(sky),
      name = blob.type === "image/jpeg" ? "wear.jpg" : "wear.png",
      file = new File([blob], name, { type: blob.type });
    if (navigator.canShare?.({ files: [file] }) && matchMedia("(pointer:coarse)").matches)
      await navigator.share({ files: [file] });
    else {
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 9000);
      toast("Saved the picture. Send it to a friend!");
    }
  } catch (e) {
    if (e.name !== "AbortError") toast("Couldn't make the picture. Try again.");
  }
  button.disabled = false;
}
