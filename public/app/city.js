// MY CITY: picking one, and whether one's own looks show up there too. The choice stays on this device, like the place.
// The server gets the number of the city when its looks are asked for, and keeps it only with today's look, when that is wanted.
let cities;
const allCities = () =>
  (cities ??= Promise.all([get("cities.json"), L === "fa" ? get("cities-fa.json") : null])
    .then(([d, fa]) => citiesFrom(d, fa))
    .catch(e => {
      cities = null;
      throw e;
    }));
const isLand = id => /^[A-Z]{2}$/.test(id); // a whole country was picked
const cityNow = () => (isLand(S.city.id) ? landName(S.city.id) : S.city.name);
// A look in a city can be found in the list of the whole country as well.
const foundIn = x => (isLand(x.id) ? landName(x.land) : t("{0} and in all of {1}", x.name, landName(x.land)));
// After a change of language the name has to be looked up again.
async function nameCity(then) {
  const c = S.city;
  if (!c || c.lang === L || isLand(c.id)) return;
  try {
    const x = (await allCities()).find(x => x.id === +c.id);
    if (!x || S.city !== c) return;
    Object.assign(c, { name: x.name, lang: L });
    save("city", c);
    then();
  } catch {}
}
function keepCity(x, on) {
  S.city = { id: String(x.id), land: x.land, name: x.name, lang: L, on };
  save("city", S.city);
}
function loseCity() {
  S.city = null;
  save("city", null);
}

// The window. "share": it was opened from the share window, and the next look carries the choice. Else it is done at once.
let offered = [],
  fromShare = false;
async function pickCity(share = false) {
  if (!S.place) {
    shutAll();
    go("home");
    return toast("Pick your place first, then try it again.");
  }
  let near;
  const slow = setTimeout(() => toast("Looking for cities near you…"), 400);
  try {
    near = choicesNear(await allCities(), S.place);
  } catch {
    return toast("You're offline. Try again in a bit.");
  } finally {
    clearTimeout(slow);
  }
  $("toast").hidden = true;
  fromShare = share;
  const home = near.find(x => isLand(x.id)).land;
  if (S.city && !near.some(x => String(x.id) === S.city.id)) near.unshift({ ...S.city, name: cityNow() });
  offered = near;
  $("citypick").innerHTML = near
    .map((x, i) => {
      const name = isLand(x.id)
        ? t("All of {0}", x.name)
        : [x.name, ...(x.land === home ? [] : [landName(x.land)])].join(L === "fa" ? "، " : ", ");
      return `<option value="${i}"${String(x.id) === S.city?.id ? " selected" : ""}>${esc(name)}</option>`;
    })
    .join("");
  $("cityon").checked = share || !!S.city?.on;
  $("citygo").disabled = false;
  sayCity();
  raise($("citybox"));
}
function sayCity() {
  const x = offered[$("citypick").value];
  $("cityonsay").textContent = t("Show my looks in {0} too", x.name);
  $("citywho").textContent = t(
    "Everyone can find them in {0}, even people without an account. You can turn it off at any time.",
    foundIn(x),
  );
}
$("citypick").onchange = sayCity;
$("cityform").onsubmit = e => {
  e.preventDefault();
  const x = offered[$("citypick").value],
    on = $("cityon").checked;
  if (fromShare) {
    keepCity(x, on);
    $("citybox").close();
    $("postin").checked = on;
    return sayPost();
  }
  if (!on || (S.person && !S.person.stopped)) return setCity(x, on);
  keepCity(x, false); // looking works without an account
  whenMember(() => setCity(x, true));
};
async function setCity(x, on) {
  const was = !!S.city?.on;
  let looks = 0;
  // Turning it off always goes to the server: today's look may have been shown there from another device.
  if (S.person) {
    $("citygo").disabled = true;
    const r = await api("PUT", "city", { city: on ? String(x.id) : "" });
    $("citygo").disabled = false;
    if (r.status === 401) {
      shutAll();
      return forget();
    }
    if (r.data.error === "city") return toast("That city isn't there any more. Pick another one.");
    if (!r.ok) return oops(r);
    looks = r.data.looks;
  }
  keepCity(x, on);
  $("citybox").close();
  sift.of = "city";
  nearby = null;
  drawExplore();
  fetchLooks();
  if (on) toast(t(looks ? "Your look from today is in {0} now." : "Your next looks show up in {0} too.", cityNow()));
  else if (was || looks) toast("Your looks no longer show up in a city.");
}
