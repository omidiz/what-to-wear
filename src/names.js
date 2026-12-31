// Public names that nobody can have: those that look like the app or its owner, and rude ones, also written with digits or _ in between.
const words = s => s.split(" "),
  KEPT = new Set(
    words(
      "wear mywear admin administrator owner mod moderator support help staff team official system root api null undefined anonymous everyone nobody me you settings explore today privacy omidiz",
    ),
  ),
  ANYWHERE = words(
    "fuck nigger nigga faggot whore rapist pussy penis vagina dildo hitler pedoph paedoph asshole jerkoff blowjob kosnane koskesh jakesh madarjende haroomzade",
  ),
  AT_ENDS = words("shit cunt bitch porn slut"),
  ALONE = words("rape nazi kkk pedo paedo wank cock dick kosse kir kiri kos koon kooni jende"), // these are parts of ordinary names too
  DIGITS = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b" };
export function nameTaken(name) {
  const plain = name.toLowerCase(),
    bare = plain.replace(/_/g, ""),
    read = bare.replace(/\d/g, d => DIGITS[d] ?? ""),
    parts = plain.split(/[_\d]+/);
  return (
    [plain, bare, read, bare.replace(/\d+$/, "")].some(n => KEPT.has(n)) ||
    /^(my)?wear(app|team|admin|support|official)/.test(read) ||
    [bare, read].some(
      n =>
        ANYWHERE.some(w => n.includes(w)) ||
        AT_ENDS.some(w => n.startsWith(w) || n.endsWith(w)) ||
        ALONE.some(w => n === w),
    ) ||
    parts.some(p => ALONE.includes(p))
  );
}
