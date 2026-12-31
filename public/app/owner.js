// THE OWNER'S PAGE: what was reported, and new clothes from photos. Loaded only for the owner of the app; the server answers nobody else.
{
  const box = document.createElement("dialog");
  box.id = "deskbox";
  box.className = "sheet";
  box.setAttribute("aria-labelledby", "desktitle");
  box.innerHTML = `<div class="top"><h2 id="desktitle"></h2><button class="link" type="button" id="deskclose"></button></div><p id="deskuse"></p>
    <label class="tick"><input type="checkbox" id="deskfirst"><span></span></label>
    <h3 id="deskh1"></h3><div id="desk1" class="cases"></div><h3 id="deskh2"></h3><div id="desk2" class="cases"></div><section id="deskstopped"><h3></h3><ul></ul></section>`;
  document.body.append(box);
  $("deskclose").onclick = () => box.close();
  const act = async (what, more) => {
      const r = await api("POST", "desk", { do: what, ...more });
      if (!r.ok) return oops(r);
      await fill();
    },
    WHYS = { picture: "The clothes in the photo", name: "The name", other: "Something else" };
  const caseOf = x => {
    const el = document.createElement("div"),
      photo = Object.values(x.cloth ?? {}).some(c => c.state !== "removed"),
      why = Object.entries(Object.groupBy?.(x.why ?? [], w => w) ?? {}).map(
        ([w, l]) => `${t(WHYS[w])}: ${D(l.length)}`,
      );
    el.className = "case";
    el.append(cardOf(x, y => openLook({ ...y, mine: false }), why.join(", ") || ago(x.at)));
    const row = document.createElement("div");
    row.innerHTML = [
      ["fine", "Fine"],
      ...(photo ? [["clothes", "Remove the clothes"]] : []),
      ["remove", "Remove the look"],
      ["stop", "Stop this person"],
    ]
      .map(
        ([k, text]) =>
          `<button class="${k === "fine" ? "pill" : "link"}" type="button" data-do="${k}">${t(text)}</button>`,
      )
      .join("");
    let sure = null;
    row.onclick = e => {
      const k = e.target.closest("[data-do]")?.dataset.do;
      if (!k) return;
      if (k !== "fine" && sure !== k) {
        sure = k;
        return toast("Sure? Tap again.");
      }
      act(k, k === "stop" ? { name: x.by } : { id: x.id });
    };
    el.append(row);
    return el;
  };
  async function fill() {
    const r = await api("GET", "desk");
    if (!r.ok) return oops(r);
    const d = r.data;
    $("desktitle").textContent = t("Reports and new photos");
    $("deskclose").textContent = t("Close");
    $("deskuse").textContent = t(
      "People with a public name: {0}. Looks today: {1}. Photos: {2} of {3} MB.",
      D(d.use.people),
      D(d.use.posts),
      D(Math.round(d.use.bytes / 1e6)),
      D(d.use.room / 1e6),
    );
    $("deskfirst").checked = d.first;
    $("deskfirst").nextSibling.textContent = t("Show new photos only after my OK");
    $("deskh1").textContent = t("Reported");
    $("deskh2").textContent = t("New clothes from photos");
    for (const [id, list, none] of [
      ["desk1", d.reported, "Nothing was reported."],
      ["desk2", d.pieces.filter(x => !d.reported.some(y => y.id === x.id)), "Nothing new."],
    ]) {
      for (const el of $(id).querySelectorAll(".lookcard")) {
        sight.unobserve(el);
        cards.delete(el);
      }
      $(id).replaceChildren(...list.map(caseOf));
      if (!list.length) $(id).textContent = t(none);
    }
    const s = $("deskstopped");
    s.hidden = !d.stopped.length;
    s.firstChild.textContent = t("Stopped");
    s.lastChild.innerHTML = d.stopped
      .map(
        n =>
          `<li><bdi>${esc(n)}</bdi> <button class="link" type="button" data-name="${esc(n)}">${t("Let them post again")}</button></li>`,
      )
      .join("");
  }
  $("deskfirst").onchange = e => act("first", { on: e.target.checked });
  $("deskstopped").onclick = e => {
    const name = e.target.closest("[data-name]")?.dataset.name;
    if (name) act("free", { name });
  };
  globalThis.openDesk = async () => {
    await fill();
    if (!box.open) box.showModal();
  };
}
