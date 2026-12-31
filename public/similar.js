// A SIMILAR PIECE FROM THE WARDROBE, in place of someone's own clothes: the same kind, and the closest color. For when a photo is not to be seen, and for "Try this look".
const labOf = hex => {
  const [r, g, b] = [0, 2, 4].map(i => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92;
    }),
    f = v => Math.cbrt(v),
    l = f(0.4122 * r + 0.5363 * g + 0.0515 * b),
    m = f(0.2119 * r + 0.6807 * g + 0.1074 * b),
    s = f(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [
    0.2105 * l + 0.7936 * m - 0.0041 * s,
    1.978 * l - 2.4286 * m + 0.4506 * s,
    0.0259 * l + 0.7828 * m - 0.8087 * s,
  ];
};
function similar(kind, { color, pattern } = {}) {
  const all = [...new Set(Object.keys(SETS).flatMap(s => WARDROBE[kind]?.[s] ?? []))].filter(
      a => DOLL[a] && !Array.isArray(NAMES[a]), // a dress is no T-shirt
    ),
    to = labOf(/^[0-9A-F]{6}$/i.test(color ?? "") ? color : "8A8F98");
  let best = all[0],
    least = Infinity;
  for (const a of all) {
    const at = labOf(DOLL[a].color),
      d =
        Math.hypot(at[0] - to[0], 1.6 * (at[1] - to[1]), 1.6 * (at[2] - to[2])) +
        (!!DOLL[a].mark === !!pattern ? 0 : 0.05) +
        (["tee", "longtee"].includes(kind) && DOLL[a].shape !== kind ? 0.2 : 0); // a tank top is no T-shirt
    if (d < least) [best, least] = [a, d];
  }
  return best;
}
