// Made by tools/known.mjs from the files of the app: what a post may contain.
export const CAST = "puffs jam joy fluff pink cap bob messy tall long bun tache quiff hoodie beanie kid specs pony silver beard braids stars moss storm".split(" ");
export const SKY = "clear clear-night partly partly-night clouds clouds-night fog fog-night drizzle drizzle-night rain rain-night pour pour-night snow snow-night thunder thunder-night street park beach room".split(" ");
// Where each kind of clothing goes, and all the designs for each place.
export const SLOT = {"coat":"outer","raincoat":"outer","jacket":"outer","sweater":"sweater","longtee":"top","tee":"top","jeans":"legs","shorts":"legs","socks":"socks","shoes":"feet","sandals":"feet","boots":"feet","scarf":"scarf","woolhat":"hat","sunhat":"hat","umbrella":"umbrella"};
export const DESIGNS = {
  outer: new Set("wrap princess cape coat puffer overcoat peacoat parka bearcoat colorpuffer starcoat rosecoat puffscoldcoat jamcoldcoat joycoldcoat fluffcoldcoat pinkcoldcoat capcoldcoat bobcoldcoat messycoldcoat tallcoldcoat longcoldcoat buncoldcoat tachecoldcoat quiffcoldcoat hoodiecoldcoat beaniecoldcoat kidcoldcoat specscoldcoat ponycoldcoat silvercoldcoat beardcoldcoat braidscoldcoat starscoldcoat starscoolcoat mosscoldcoat stormcoldcoat pinkrain trench dropcoat poncho raincoat mac anorak storm frogcoat ladybird fishcoat puffsrainraincoat jamrainraincoat joyrainraincoat fluffrainraincoat pinkrainraincoat caprainraincoat bobrainraincoat messyrainraincoat tallrainraincoat longrainraincoat bunrainraincoat tacherainraincoat quiffrainraincoat hoodierainraincoat beanierainraincoat kidrainraincoat specsrainraincoat ponyrainraincoat silverrainraincoat beardrainraincoat braidsrainraincoat starsrainraincoat mossrainraincoat stormcoolraincoat stormrainraincoat jacket tweed bomber biker fleece blazer varsity chore suitjacket patchjacket stripebomber dinofleece trackjacket jamcooljacket capcooljacket messycooljacket tachecooljacket quiffcooljacket beaniecooljacket silvercooljacket braidscooljacket mosscooljacket".split(" ")),
  sweater: new Set("cable heart bowknit cardigan hoodie gymhoodie sweater shawl quarterzip block dinosweater rocketsweater bunnysweater rainbowknit puffscoolsweater joycoolsweater fluffcoolsweater pinkcoolsweater capcoolsweater bobcoolsweater messycoolsweater tallcoolsweater longcoolsweater buncoolsweater tachecoolsweater hoodiecoolsweater kidcoolsweater specscoolsweater beardcoolsweater".split(" ")),
  top: new Set("longtee blouse wraptop dotblouse rollneck whiteshirt henley oxford flannel rugby redstripe foxtop moontop berrytop puffsmildlongtee joymildlongtee fluffmildlongtee capmildlongtee messymildlongtee buncoollongtee bunmildlongtee tachemildlongtee quiffcoollongtee quiffmildlongtee hoodiemildlongtee beaniemildlongtee kidmildlongtee ponymildlongtee silvercoollongtee silvermildlongtee beardmildlongtee braidsmildlongtee starsmildlongtee mossmildlongtee stormmildlongtee tee sundress daisydress frilltop offshoulder jersey evening pocket polo leaf tank bandshirt suntee whaletee icetee berrydress puffshottee jammildtee jamhottee joycooltee joyhottee fluffhottee pinkcooltee pinkmildtee pinkhottee caphottee bobmildtee bobhottee messyhottee tallcooltee tallmildtee tallhottee longmildtee longhottee bunhottee tachehottee quiffhottee hoodiehottee beaniehottee kidhottee specsmildtee specshottee ponycooltee ponyhottee silverhottee beardhottee braidscooltee braidshottee starshottee mosscooltee mosshottee stormhottee".split(" ")),
  legs: new Set("flared wide midi tiered slim suittrousers leggings joggers jeans chinos cargo checked patchjeans dungarees starleggings stripejoggers cordpants puffscoldjeans puffscooljeans puffsmildjeans puffsrainjeans jamcoldjeans jammildjeans jamrainjeans joycoldjeans joycooljeans joymildjeans joyrainjeans fluffcoldjeans fluffcooljeans fluffmildjeans fluffrainjeans pinkcoldjeans pinkcooljeans pinkmildjeans pinkrainjeans capcoldjeans capcooljeans capmildjeans caprainjeans bobcoldjeans bobmildjeans bobrainjeans messycoldjeans messycooljeans messymildjeans messyrainjeans tallcoldjeans tallcooljeans tallmildjeans tallrainjeans longcoldjeans longcooljeans longmildjeans longrainjeans buncoldjeans buncooljeans bunmildjeans bunrainjeans tachecoldjeans tachecooljeans tachemildjeans tacherainjeans quiffcoldjeans quiffcooljeans quiffmildjeans quiffrainjeans hoodiecoldjeans hoodiecooljeans hoodiemildjeans hoodierainjeans beaniecoldjeans beaniecooljeans beaniemildjeans beanierainjeans kidcoldjeans kidcooljeans kidmildjeans kidrainjeans specscoldjeans specscooljeans specsrainjeans ponycoldjeans ponycooljeans ponymildjeans ponyrainjeans silvercoldjeans silvercooljeans silvermildjeans silverrainjeans beardcoldjeans beardcooljeans beardmildjeans beardrainjeans braidscoldjeans braidscooljeans braidsmildjeans braidsrainjeans starscoldjeans starscooljeans starsmildjeans starsrainjeans mosscoldjeans mosscooljeans mossmildjeans mossrainjeans stormcoldjeans stormcooljeans stormmildjeans stormrainjeans cutoffs shorts mini tennis paperbag sporty chinoshorts cargoshorts swim linen palmshorts dungashorts tutu stripeshorts puffshotshorts jamcoolshorts jamhotshorts joyhotshorts fluffhotshorts caphotshorts messyhotshorts tallhotshorts tachehotshorts quiffhotshorts hoodiehotshorts beaniehotshorts kidhotshorts specsmildshorts specshotshorts beardhotshorts braidshotshorts starshotshorts".split(" ")),
  socks: new Set("jamcoolsocks bobcoolsocks specsmildsocks".split(" ")),
  feet: new Set("sneakers ballet maryjanes hightops slipons loafers runners heels brogues velcros startrainers puffscoolshoes puffsmildshoes jamcoolshoes jammildshoes jamhotshoes joycoolshoes joymildshoes fluffcoolshoes fluffmildshoes pinkcoolshoes pinkmildshoes capcoolshoes capmildshoes bobcoolshoes bobmildshoes messycoolshoes messymildshoes messyhotshoes tallcoolshoes tallmildshoes longcoolshoes longmildshoes buncoolshoes bunmildshoes tachecoolshoes tachemildshoes quiffcoolshoes quiffmildshoes hoodiecoolshoes hoodiemildshoes beaniecoolshoes beaniemildshoes kidcoolshoes kidmildshoes specscoolshoes specsmildshoes ponycoolshoes ponymildshoes silvercoolshoes silvermildshoes beardcoolshoes beardmildshoes braidscoolshoes braidsmildshoes braidshotshoes starsmildshoes mossmildshoes stormmildshoes straps wedges bows espadrilles clogs slides sport flipflops kidclogs jellies puffshotsandals joyhotsandals fluffhotsandals pinkhotsandals caphotsandals bobhotsandals tallhotsandals longhotsandals bunhotsandals tachehotsandals quiffhotsandals hoodiehotsandals beaniehotsandals kidhotsandals specshotsandals ponyhotsandals silverhotsandals beardhotsandals starshotsandals mosshotsandals stormhotsandals boots tall cowboy ankle snowboots hikers chelsea desert winter frogboots dotboots puffscoldboots puffsrainboots jamcoldboots jamrainboots joycoldboots joyrainboots fluffcoldboots fluffrainboots pinkcoldboots pinkrainboots capcoldboots caprainboots bobcoldboots bobrainboots messycoldboots messyrainboots tallcoldboots tallrainboots longcoldboots longrainboots buncoldboots bunrainboots tachecoldboots tacherainboots quiffcoldboots quiffrainboots hoodiecoldboots hoodierainboots beaniecoldboots beanierainboots kidcoldboots kidrainboots specscoldboots specsrainboots ponycoldboots ponyrainboots silvercoldboots silverrainboots beardcoldboots beardrainboots braidscoldboots braidsrainboots starscoldboots starscoolboots starsrainboots mosscoldboots mosscoolboots mossrainboots stormcoldboots stormcoolboots stormrainboots".split(" ")),
  scarf: new Set("scarf flowerscarf heartscarf chunky snood tartan ribbed college twotone rainbowscarf foxscarf puffscoldscarf jamcoldscarf joycoldscarf fluffcoldscarf pinkcoldscarf capcoldscarf bobcoldscarf messycoldscarf tallcoldscarf longcoldscarf buncoldscarf tachecoldscarf quiffcoldscarf hoodiecoldscarf beaniecoldscarf kidcoldscarf specscoldscarf ponycoldscarf silvercoldscarf beardcoldscarf starscoldscarf stormcoldscarf".split(" ")),
  hat: new Set("woolhat beret earwarmer cloche cat beanie docker flatcap trapper bobblehat bearhat puffscoldwoolhat jamcoldwoolhat beaniecoldwoolhat beaniecoolwoolhat beaniemildwoolhat beanierainwoolhat beardcoldwoolhat braidscoldwoolhat starscoldwoolhat mosscoldwoolhat sunhat floppy visor kerchief bucket cap panama trucker khaki safari dinocap frogbucket pinkhotsunhat capcoldsunhat capcoolsunhat capmildsunhat caphotsunhat caprainsunhat longhotsunhat beaniehotsunhat silverhotsunhat mosshotsunhat".split(" ")),
  umbrella: new Set("umbrella frilled compact duck rainbow city tartanbrolly plain frogbrolly starbrolly puffsrainumbrella jamrainumbrella joyrainumbrella fluffrainumbrella pinkrainumbrella caprainumbrella bobrainumbrella messyrainumbrella tallrainumbrella longrainumbrella bunrainumbrella tacherainumbrella quiffrainumbrella hoodierainumbrella beanierainumbrella kidrainumbrella specsrainumbrella ponyrainumbrella silverrainumbrella beardrainumbrella braidsrainumbrella starsrainumbrella mossrainumbrella stormcoolumbrella stormrainumbrella".split(" ")),
};
// The theme of the day, as in public/themes.js.
const DAILY = {"yellow":{"text":"Something yellow","some":["yellow"]},"hat":{"text":"A hat","slot":"hat"},"blue":{"text":"Something blue","some":["blue"]},"pattern":{"text":"A pattern","pattern":true},"earth":{"text":"The colors of the earth","some":["brown"]},"one":{"text":"All in one color","one":true},"green":{"text":"Something green","some":["green"]},"sea":{"text":"Blue and white, like the sea","all":["blue","white"]},"red":{"text":"Something red","some":["red"]},"many":{"text":"Four different colors","many":4},"white":{"text":"Something white","some":["white"]},"sky":{"text":"Yellow and blue, like sun and sky","all":["yellow","blue"]},"berries":{"text":"Red and white, like strawberries and cream","all":["red","white"]}},
  SHADES = {"mustard":"yellow","navy":"blue","turquoise":"blue","burgundy":"red","beige":"brown"},
  lch = hex => {
  const [r, g, b] = [0, 2, 4].map(i => {
      const x = Math.min(1, parseInt(hex.slice(i, i + 2), 16) / 232); // as "dye" in doll.js shows it
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    }),
    [p, q, s] = [
      0.4122 * r + 0.5363 * g + 0.0515 * b,
      0.2119 * r + 0.6807 * g + 0.1074 * b,
      0.0883 * r + 0.2817 * g + 0.63 * b,
    ].map(Math.cbrt),
    A = 1.978 * p - 2.4286 * q + 0.4506 * s,
    B = 0.026 * p + 0.7828 * q - 0.8088 * s;
  return {
    l: 0.2105 * p + 0.7936 * q - 0.0041 * s,
    c: Math.hypot(A, B),
    h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  };
},
  colorName = ({ l, c, h }) => {
  if (c < 0.022 || (l < 0.36 && c < 0.035) || (l < 0.31 && c < 0.045))
    return l > 0.93 ? "white" : l > 0.42 ? "grey" : "black";
  if (h > 76 && h < 102 && c > 0.085 && l > 0.52 && l < 0.74) return "mustard";
  if ((h > 335 || h < 25) && l < 0.52 && c < 0.135 && c > 0.05) return "burgundy";
  if (h > 45 && h < 100 && c < (h < 60 ? 0.07 : 0.098))
    return l > 0.93 && c < 0.075 ? "white" : l > 0.72 ? "beige" : "brown";
  if (h >= 325 || h < 12) return l > 0.64 ? "pink" : h > 200 && h < 352 && c < 0.12 ? "purple" : "red";
  if (h < 40)
    return l > 0.72 && c < 0.13
      ? "pink"
      : l < 0.52 && c < 0.1
        ? "brown"
        : h > 32 && l > 0.63 && c > 0.15
          ? "orange"
          : "red";
  if (h < 72) return l < 0.62 || (l < 0.73 && c < 0.115) ? "brown" : "orange";
  if (h < 112) return l < 0.65 ? (h < 100 ? "brown" : "green") : c < 0.06 && l > 0.93 ? "white" : "yellow";
  if (h < 170 || (h < 200 && l < 0.5)) return "green";
  if (h < 215) return "turquoise";
  if (h < 280) return l < 0.42 ? "navy" : "blue";
  return "purple";
};
const COLOR = {};
for (const [color, all] of Object.entries({
  beige: "wrap longcoldcoat trench bomber fleece blouse quiffcoollongtee chinos joycoldjeans joycooljeans longcoldjeans longcooljeans longmildjeans longrainjeans buncoldjeans buncooljeans bunrainjeans ponycoldjeans cargoshorts bobcoolshoes bobmildshoes longcoolshoes specscoolshoes specsmildshoes clogs desert longrainboots chunky sunhat khaki safari silverhotsunhat mosshotsunhat",
  pink: "princess rosecoat pinkrain pinkrainraincoat bunnysweater pinkcoolsweater frilltop icetee tiered shorts tutu ballet startrainers bows jellies pinkcoldscarf frilled pinkrainumbrella",
  purple: "cape capcoldcoat braidscoldcoat starscoldcoat puffsrainraincoat caprainraincoat stormcoolraincoat capcooljacket braidscooljacket bowknit hoodie puffscoolsweater moontop puffsmildlongtee offshoulder braidshottee starleggings capmildjeans braidsmildjeans starscooljeans starsmildjeans starsrainjeans stormcoldjeans stormcooljeans stormrainjeans puffshotshorts caphotshorts stormmildshoes stormhotsandals ankle snowboots puffscoldboots braidscoldboots braidsrainboots stormcoldboots stormrainboots stormcoldscarf woolhat capcoldsunhat capcoolsunhat capmildsunhat caphotsunhat caprainsunhat compact caprainumbrella braidsrainumbrella stormcoolumbrella stormrainumbrella",
  red: "coat fluffcoldcoat kidcoldcoat silvercoldcoat poncho ladybird fluffrainraincoat bobrainraincoat trackjacket block bobcoolsweater wraptop flannel messymildlongtee silvermildlongtee beardmildlongtee sundress berrydress bobmildtee bobhottee sporty kidhotshorts maryjanes hightops heels messycoolshoes messymildshoes messyhotshoes silvercoolshoes fluffhotsandals silverhotsandals dotboots pinkrainboots capcoldboots messycoldboots messyrainboots silverrainboots heartscarf bobcoldscarf beret earwarmer beanie kerchief tallrainumbrella beardrainumbrella",
  blue: "puffer peacoat colorpuffer starcoat jamcoldcoat ponycoldcoat stormcoldcoat dropcoat mac anorak fishcoat quiffrainraincoat beardrainraincoat starsrainraincoat stormrainraincoat jacket patchjacket stripebomber jamcooljacket silvercooljacket gymhoodie quarterzip rocketsweater kidcoolsweater dotblouse oxford daisydress pocket leaf suntee kidhottee ponyhottee silverhottee stormhottee flared jeans patchjeans dungarees puffscoldjeans puffscooljeans puffsmildjeans puffsrainjeans joymildjeans joyrainjeans fluffmildjeans messymildjeans tachecoldjeans tachecooljeans tachemildjeans tacherainjeans hoodiecoldjeans hoodiecooljeans hoodiemildjeans hoodierainjeans kidcoldjeans kidcooljeans kidmildjeans kidrainjeans ponycooljeans ponymildjeans ponyrainjeans beardmildjeans cutoffs chinoshorts swim jamhotshorts tachehotshorts hoodiehotshorts jamcoolsocks slipons runners silvermildshoes espadrilles slides kidhotsandals winter jamrainboots kidrainboots ponyrainboots stormcoolboots tartan twotone quiffcoldscarf docker bobblehat cap city starbrolly jamrainumbrella kidrainumbrella ponyrainumbrella silverrainumbrella",
  grey: "overcoat beaniecoldcoat joggers checked stripejoggers pinkcoldjeans pinkcooljeans pinkmildjeans pinkrainjeans quiffcooljeans beaniemildjeans specscooljeans bobcoldboots tallcoldboots quiffcoldboots beaniecoldboots specscoldboots",
  green: "parka joycoldcoat bobcoldcoat buncoldcoat hoodiecoldcoat specscoldcoat beardcoldcoat frogcoat hoodierainraincoat beanierainraincoat specsrainraincoat braidsrainraincoat mossrainraincoat dinofleece beaniecooljacket mosscooljacket joycoolsweater messycoolsweater tallcoolsweater buncoolsweater hoodiecoolsweater evening polo tallmildtee tallhottee beaniehottee mosshottee midi cargo messycoldjeans messyrainjeans bunmildjeans braidscooljeans mosscoldjeans linen messyhotshorts braidshotshorts bobcoolsocks braidsmildshoes mossmildshoes sport kidclogs joyhotsandals bobhotsandals hoodiehotsandals beaniehotsandals boots frogboots joyrainboots bobrainboots tallrainboots bunrainboots beardrainboots ribbed tallcoldscarf beaniecoldscarf beaniecoldwoolhat beaniecoolwoolhat beaniemildwoolhat beanierainwoolhat bucket dinocap frogbucket beaniehotsunhat frogbrolly puffsrainumbrella joyrainumbrella bobrainumbrella messyrainumbrella bunrainumbrella hoodierainumbrella beanierainumbrella",
  brown: "bearcoat pinkcoldcoat tallcoldcoat quiffcoldcoat biker blazer messycooljacket shawl henley mosscooltee wide tallcoldjeans tallcooljeans tallmildjeans tallrainjeans quiffmildjeans quiffrainjeans beardcoldjeans beardcooljeans mosscooljeans mossmildjeans mossrainjeans tallhotshorts quiffhotshorts loafers brogues tallcoolshoes tallmildshoes tachecoolshoes tachemildshoes hoodiecoolshoes hoodiemildshoes beardcoolshoes beardmildshoes straps tallhotsandals longhotsandals bunhotsandals tachehotsandals quiffhotsandals ponyhotsandals beardhotsandals starshotsandals mosshotsandals cowboy hikers chelsea pinkcoldboots longcoldboots buncoldboots tachecoldboots hoodiecoldboots ponycoldboots silvercoldboots beardcoldboots starscoldboots starscoolboots mosscoldboots cat flatcap trapper bearhat floppy",
  orange: "puffscoldcoat messycoldcoat mosscoldcoat storm messyrainraincoat ponyrainraincoat tachecooljacket rainbowknit capcoolsweater capmildlongtee jamhottee joycooltee joyhottee pinkcooltee pinkmildtee pinkhottee messyhottee longmildtee specsmildtee specshottee paperbag puffscoolshoes puffsmildshoes joycoolshoes joymildshoes capcoolshoes capmildshoes kidcoolshoes kidmildshoes ponymildshoes wedges puffshotsandals pinkhotsandals caphotsandals puffsrainboots joycoldboots caprainboots quiffrainboots hoodierainboots kidcoldboots specsrainboots rainbowscarf foxscarf jamcoldscarf capcoldscarf specscoldscarf jamcoldwoolhat beardcoldwoolhat trucker umbrella rainbow quiffrainumbrella specsrainumbrella",
  navy: "tachecoldcoat starscoolcoat varsity suitjacket jersey starshottee suittrousers leggings jamcoldjeans silvercoldjeans silverrainjeans starscoldjeans stormmildjeans beardhotshorts jamcoolshoes jammildshoes jamcoldboots tacherainboots college starscoldwoolhat tacherainumbrella starsrainumbrella",
  yellow: "raincoat jamrainraincoat joyrainraincoat tallrainraincoat bunrainraincoat tacherainraincoat kidrainraincoat silverrainraincoat chore sweater dinosweater tank fluffhottee tachehottee hoodiehottee cordpants mini dungashorts velcros fluffcoolshoes fluffmildshoes starsmildshoes fluffcoldboots fluffrainboots starsrainboots mosscoolboots mossrainboots fluffcoldscarf tachecoldscarf kidcoldscarf silvercoldscarf starscoldscarf puffscoldwoolhat pinkhotsunhat longhotsunhat duck mossrainumbrella",
  turquoise: "longrainraincoat longcoolsweater foxtop puffshottee longhottee palmshorts flipflops puffscoldscarf longcoldscarf plain longrainumbrella",
  white: "tweed cable heart beardcoolsweater longtee whiteshirt rugby redstripe berrytop joymildlongtee fluffmildlongtee buncoollongtee bunmildlongtee tachemildlongtee quiffmildlongtee hoodiemildlongtee kidmildlongtee ponymildlongtee silvercoollongtee braidsmildlongtee starsmildlongtee mossmildlongtee stormmildlongtee tee bandshirt whaletee jammildtee caphottee tallcooltee bunhottee quiffhottee ponycooltee beardhottee braidscooltee fluffcooljeans bobmildjeans silvermildjeans tennis stripeshorts joyhotshorts fluffhotshorts starshotshorts specsmildsocks sneakers jamhotshoes pinkcoolshoes pinkmildshoes longmildshoes buncoolshoes bunmildshoes beaniecoolshoes beaniemildshoes ponycoolshoes braidscoolshoes braidshotshoes flowerscarf joycoldscarf messycoldscarf buncoldscarf hoodiecoldscarf ponycoldscarf beardcoldscarf braidscoldwoolhat mosscoldwoolhat visor panama",
  black: "quiffcooljacket tachecoolsweater specscoolsweater beaniemildlongtee jammildjeans jamrainjeans fluffcoldjeans fluffrainjeans capcoldjeans capcooljeans caprainjeans bobcoldjeans bobrainjeans messycooljeans quiffcoldjeans beaniecoldjeans beaniecooljeans beanierainjeans specscoldjeans specsrainjeans beardrainjeans braidscoldjeans braidsrainjeans jamcoolshorts beaniehotshorts specsmildshorts specshotshorts quiffcoolshoes quiffmildshoes specshotsandals beanierainboots fluffrainumbrella",
  burgundy: "cardigan rollneck slim tall scarf cloche tartanbrolly",
  mustard: "fluffcoolsweater silvercooljeans snood",
}))
  for (const art of all.split(" ")) COLOR[art] = color;
const PATTERNED = new Set("colorpuffer puffscoldcoat jamcoldcoat messycoldcoat hoodiecoldcoat kidcoldcoat braidscoldcoat mosscoldcoat anorak varsity stripebomber trackjacket jamcooljacket heart hoodie sweater block rainbowknit joycoolsweater bobcoolsweater specscoolsweater longtee dotblouse flannel rugby redstripe moontop berrytop puffsmildlongtee joymildlongtee fluffmildlongtee messymildlongtee tachemildlongtee hoodiemildlongtee beaniemildlongtee kidmildlongtee ponymildlongtee silvercoollongtee silvermildlongtee beardmildlongtee braidsmildlongtee starsmildlongtee mossmildlongtee stormmildlongtee tee daisydress suntee berrydress jammildtee pinkhottee bobmildtee bobhottee messyhottee tallhottee longhottee bunhottee quiffhottee hoodiehottee specshottee ponyhottee silverhottee beardhottee starshottee mosshottee stormhottee checked starleggings stripejoggers shorts palmshorts stripeshorts scarf flowerscarf heartscarf tartan college twotone rainbowscarf joycoldscarf fluffcoldscarf bobcoldscarf quiffcoldscarf umbrella tartanbrolly".split(" "));
export const THEMES = Object.keys(DAILY);
export function themeOf(day) {
  const all = Object.keys(DAILY);
  return all[Math.floor(Date.parse(day + "T12:00:00Z") / 86400000) % all.length];
}
function fitsTheme(theme, pieces) {
  const on = slot => pieces.some(x => x.slot === slot),
    seen = pieces.filter(
      x =>
        x.slot !== "socks" &&
        !(x.slot === "sweater" && on("outer")) &&
        !(x.slot === "top" && (on("outer") || on("sweater"))),
    ),
    colors = list => [...new Set(list.map(x => SHADES[x.color] ?? x.color))],
    has = colors(seen),
    d = DAILY[theme];
  if (d.some) return d.some.some(c => has.includes(c));
  if (d.all) return d.all.every(c => has.includes(c));
  if (d.slot) return seen.some(x => x.slot === d.slot);
  if (d.pattern) return seen.some(x => x.pattern);
  if (d.many) return has.length >= d.many;
  const main = seen.filter(x => !["feet", "umbrella"].includes(x.slot)); // shoes may be another color
  return main.length > 1 && colors(main).length === 1;
}
// "worn" as in a post, "own": the colors and patterns of clothes from photos. The theme that it fits on that day, or an empty text.
export function themeFor(day, worn, own = {}) {
  const pieces = worn.split("|").map(x => {
      const [kind, art] = x.split(":"),
        my = own[art];
      return {
        slot: SLOT[kind],
        color: my ? colorName(lch(my.color)) : COLOR[art],
        pattern: my ? !!my.pattern : PATTERNED.has(art),
      };
    }),
    theme = themeOf(day);
  return fitsTheme(theme, pieces) ? theme : "";
}
