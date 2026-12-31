// THE MORNING MESSAGE. The service worker writes it, from what is put aside for it here.
const canPush = () =>
    "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && isSecureContext,
  zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
let aside = "";
async function forMorning() {
  if (!read("morning", null) || !globalThis.caches || !S.place) return;
  const text = JSON.stringify({ L, S: { place: S.place, unit: S.unit, mine: S.mine, clothes: S.clothes } });
  if (text === aside) return;
  aside = text;
  try {
    await (await caches.open("wear-own")).put("/morning.json", new Response(text));
  } catch {}
}
function morningButtons() {
  const on = read("morning", null),
    can = canPush(),
    phone =
      /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  $("bell").hidden = !can;
  $("time").parentElement.hidden = !can;
  $("time").innerHTML = Array.from({ length: 13 }, (_, i) => {
    const m = 300 + i * 30;
    return `<option value="${m}"${m === (on ? on.hour * 60 + on.minute : 420) ? " selected" : ""}>${new Intl.DateTimeFormat(locale(), { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(m * 60000)}</option>`;
  }).join("");
  $("bell").textContent = t(on ? "Turn it off" : "Turn it on");
  $("bell").setAttribute("aria-pressed", !!on);
  $("bellhint").textContent = t(
    can
      ? on
        ? "You'll get today's outfit every morning."
        : "Today's outfit, on your screen before you get dressed."
      : phone
        ? "On iPhone and iPad: tap Share, then Add to Home Screen. Open Wear from there and you can turn this on."
        : "This browser can't show notifications.",
  );
}
async function ring(hour, minute) {
  if (!S.place) throw "Pick your place first.";
  if ((await Notification.requestPermission()) !== "granted")
    throw "Notifications are blocked. Allow them for this site in your browser's settings.";
  const k = await api("GET", "push");
  if (!k.data.key) throw "Something broke on our side. Try again.";
  const r = await navigator.serviceWorker.ready,
    key = Uint8Array.from(atob(k.data.key.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)),
    sub =
      (await r.pushManager.getSubscription()) ??
      (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
  const a = await api("PUT", "push", { endpoint: sub.endpoint, hour, minute, zone: zone() });
  if (!a.ok) throw a.status ? "Something broke on our side. Try again." : "You're offline. Try again in a bit.";
  save("morning", { hour, minute, zone: zone(), endpoint: sub.endpoint });
  aside = "";
  await forMorning();
  return r;
}
async function quiet() {
  const on = read("morning", null);
  try {
    localStorage.removeItem("wear.morning");
  } catch {}
  if (!on) return;
  api("DELETE", "push", { endpoint: on.endpoint });
  try {
    const r = await navigator.serviceWorker.ready;
    await (await r.pushManager.getSubscription())?.unsubscribe();
  } catch {}
}
const chosenTime = () => [Math.floor($("time").value / 60), $("time").value % 60];
$("bell").onclick = async () => {
  $("bell").disabled = true;
  try {
    if (read("morning", null)) await quiet();
    else {
      const r = await ring(...chosenTime());
      r.active?.postMessage("morning");
      toast("Done! Here's what it looks like.");
    }
  } catch (e) {
    toast(typeof e === "string" ? e : "Couldn't turn it on in this browser.");
  }
  $("bell").disabled = false;
  morningButtons();
};
$("time").onchange = async () => {
  if (!read("morning", null)) return;
  try {
    await ring(...chosenTime());
    toast("Saved!");
  } catch (e) {
    toast(typeof e === "string" ? e : "Something broke on our side. Try again.");
  }
};

