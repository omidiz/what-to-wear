// THE VISITOR'S OWN CLOTHES ON A CHARACTER. The photo is laid around our layer of the same kind. That is worked out beside the page (wrap-work.js) and kept on this device, for each character.
const DRAFT = "own-draft"; // the piece that is being added, see own.js
const wrapper = (() => {
  let work = null,
    n = 0,
    rest = 0;
  const waits = new Map(),
    end = why => {
      work?.terminate();
      work = null;
      for (const x of waits.values()) x.no(Error(why));
      waits.clear();
    };
  return (what, given, step) =>
    new Promise((ok, no) => {
      clearTimeout(rest);
      if (!work) {
        work = new Worker("/wrap-work.js");
        work.onerror = e => {
          e.preventDefault?.();
          end("worker");
        };
        work.onmessage = ({ data }) => {
          const x = waits.get(data.id);
          if (!x) return;
          if (data.step) return x.step?.(data.step);
          waits.delete(data.id);
          if (data.error) x.no(Error(data.error));
          else x.ok(data.result);
          if (!waits.size) rest = setTimeout(() => end("rest"), 60000); // gives the memory back
        };
      }
      waits.set(++n, { ok, no, step });
      work.postMessage({ id: n, what, ...given });
    });
})();
const pixels = src => {
  const c = sheetOf(src.naturalWidth || src.width, src.naturalHeight || src.height),
    g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
  return { data, width, height };
};
const put = (canvas, { data, width, height }) =>
  canvas.getContext("2d").putImageData(new ImageData(data, width, height), 0, 0);
const picture = (w, h) => Object.assign(sheetOf(w, h), { naturalWidth: w, naturalHeight: h }); // doll.js asks for these

// The photos of a piece with their points: { front, back }, each as wrap.js wants it.
const photos_ = new Map();
const photosOf = id => {
  if (!photos_.has(id)) {
    const side = async name => {
        const r = await fetch(`/api/clothes/${id}/${name}`, { signal: within(20000) });
        if (!r.ok) throw Error(r.status);
        const p = JSON.parse(r.headers.get("x-points")),
          pic = await createImageBitmap(await r.blob());
        p.cloth = pixels(pic);
        pic.close?.();
        return [p, r.headers.get("x-back") === "1"];
      },
      all = (async () => {
        const [front, more] = await side("front");
        return { front, back: more ? (await side("back"))[0] : null };
      })();
    all.catch(() => photos_.delete(id));
    photos_.set(id, all);
    if (photos_.size > 6) photos_.delete([...photos_.keys()].find(k => k !== DRAFT));
  }
  return photos_.get(id);
};
const measures_ = new Map();
const measuresOf = who => {
  if (!measures_.has(who)) {
    const m = fetch(`/people/layers/${who}/measures.json?1`).then(r => (r.ok ? r.json() : Promise.reject(r.status)));
    m.catch(() => measures_.delete(who));
    measures_.set(who, m);
  }
  return measures_.get(who);
};

// FINISHED PIECES: { pic, deep, box, rest }, like a layer of our own. The front is there first. "rest" is done when all sides are.
const made_ = new Map(),
  MOST_MADE = 12,
  madeAt = (id, who) => `/made/1/${id}/${who}/`;
function forgetMade(id) {
  photos_.delete(id);
  for (const k of made_.keys()) if (k.startsWith(id + "=")) made_.delete(k);
  if (id !== DRAFT)
    globalThis.caches
      ?.open("wear-own")
      .then(async c => {
        for (const x of await c.keys()) if (new URL(x.url).pathname.includes(`/${id}`)) await c.delete(x);
      })
      .catch(() => {});
}
function wornOn(id, who) {
  const key = id + "=" + who;
  if (!made_.has(key)) {
    const x = (async () => (id !== DRAFT && (await keptMade(id, who))) || (await wrapNow(id, who)))();
    x.catch(() => made_.delete(key));
    made_.set(key, x);
    if (made_.size > 6) made_.delete(made_.keys().next().value);
  }
  return made_.get(key);
}
async function wrapNow(id, who) {
  const as = OWN_AS[own(id).kind],
    file = as === "coat" ? "coatshut" : as,
    [{ front, back }, m, pic, deep] = await Promise.all([
      photosOf(id),
      measuresOf(who),
      loadPic(layerPic(who, file)),
      loadPic(layerPic(who, file + "-depth")),
    ]);
  return new Promise((ok, no) => {
    let made;
    const rest = wrapper("wrap", { p: front, back, m: m[as], pic: pixels(pic), deep: pixels(deep) }, step => {
      made = {
        pic: picture(step.width, step.height),
        deep: picture(step.width >> 1, step.height >> 1),
        box: step.box,
        rest,
      };
      put(made.pic, step.front);
      ok(made);
    }).then(all => {
      put(made.pic, all.pic);
      if (made.deep.width !== all.deep.width || made.deep.height !== all.deep.height)
        Object.assign(made.deep, {
          width: all.deep.width,
          height: all.deep.height,
          naturalWidth: all.deep.width,
          naturalHeight: all.deep.height,
        });
      put(made.deep, all.deep);
      if (id !== DRAFT) idle().then(() => keepMade(id, who, made));
    });
    rest.catch(e => {
      made_.delete(id + "=" + who);
      no(e);
    });
  });
}
async function keptMade(id, who) {
  try {
    const c = await caches.open("wear-own"),
      at = madeAt(id, who),
      [a, b] = await Promise.all([c.match(at + "pic"), c.match(at + "deep")]);
    if (!a || !b) return null;
    const get = async r => {
      const i = await createImageBitmap(await r.blob()),
        p = picture(i.width, i.height);
      p.getContext("2d").drawImage(i, 0, 0);
      i.close?.();
      return p;
    };
    return { pic: await get(a), deep: await get(b), box: JSON.parse(a.headers.get("x-box")), rest: null };
  } catch {
    return null;
  }
}
async function keepMade(id, who, { pic, deep, box }) {
  try {
    if (!S.clothes.some(x => x.id === id)) return; // deleted meanwhile
    const c = await caches.open("wear-own"),
      at = madeAt(id, who),
      blob = (p, type) => new Promise((ok, no) => p.toBlob(b => (b ? ok(b) : no()), type, 0.92)),
      headers = { "x-box": JSON.stringify(box) };
    await c.put(at + "pic", new Response(await blob(pic, "image/webp"), { headers }));
    await c.put(at + "deep", new Response(await blob(deep, "image/png"))); // exactly as it is
    const all = (await c.keys()).filter(x => new URL(x.url).pathname.startsWith("/made/"));
    for (const x of all.slice(0, Math.max(0, all.length - 2 * MOST_MADE))) await c.delete(x);
  } catch {}
}
