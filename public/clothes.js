// THE CLOTHES. Their pictures are clothes/<name>.webp, 700 x 868, and clothes/small/<name>.webp, 350 x 434. The programs in drawings/ make them.
// THE WARDROBE. The names of the designs ("whole": it covers the legs too), and the kinds of garment with 5 designs for women 5 for men and 5 for children. The first of each is the one that "Choose the rest for me" takes.
const NAMES = {
  overcoat: "Wool coat", coat: "Duffle coat", puffer: "Puffer coat", parka: "Parka", wrap: "Wrap coat", princess: "Flared coat", cape: "Cape", peacoat: "Pea coat",
  jacket: "Denim jacket", bomber: "Bomber jacket", blazer: "Blazer", fleece: "Fleece jacket", chore: "Work jacket", tweed: "Tweed jacket", biker: "Biker jacket", varsity: "Varsity jacket",
  raincoat: "Yellow raincoat", trench: "Trench coat", poncho: "Rain poncho", dropcoat: "Raindrop coat", anorak: "Anorak", pinkrain: "Pink raincoat", storm: "Storm coat", mac: "Mac coat",
  cable: "Cable sweater", sweater: "Patterned sweater", hoodie: "Star hoodie", cardigan: "Cardigan", block: "Block sweater", heart: "Heart sweater", bowknit: "Bow sweater", shawl: "Shawl cardigan", quarterzip: "Zip-neck sweater", gymhoodie: "Sport hoodie",
  longtee: "Striped top", oxford: "Oxford shirt", flannel: "Flannel shirt", blouse: "Bow blouse", rollneck: "Roll-neck top", wraptop: "Wrap top", dotblouse: "Dotted blouse", henley: "Henley shirt", rugby: "Rugby shirt",
  pocket: "Pocket T-shirt", tee: "Citrus T-shirt", leaf: "Leaf shirt", sundress: ["Summer dress", "whole"], tank: "Tank top", daisydress: ["Daisy dress", "whole"], frilltop: "Frill top", offshoulder: "Off-shoulder top", polo: "Polo shirt", jersey: "Sport jersey",
  jeans: "Jeans", chinos: "Chinos", wide: "Wide trousers", midi: "Long skirt", joggers: "Joggers", flared: "Flared jeans", tiered: "Tiered skirt", slim: "Slim trousers", cargo: "Cargo trousers", checked: "Checked trousers",
  cutoffs: "Denim shorts", shorts: "Flower shorts", sporty: "Sport shorts", mini: "Button skirt", linen: "Linen shorts", tennis: "Tennis skirt", paperbag: "Bow shorts", cargoshorts: "Cargo shorts", swim: "Swim shorts", chinoshorts: "Chino shorts",
  sneakers: "Sneakers", hightops: "High-tops", loafers: "Loafers", runners: "Running shoes", slipons: "Slip-ons", ballet: "Ballet flats", maryjanes: "Mary Janes", brogues: "Brogues",
  straps: "Strap sandals", slides: "Slides", clogs: "Clogs", espadrilles: "Espadrilles", flipflops: "Flip-flops", wedges: "Wedges", bows: "Bow sandals", sport: "Sport sandals",
  boots: "Rain boots", chelsea: "Chelsea boots", hikers: "Lace-up boots", snowboots: "Snow boots", ankle: "Ankle boots", tall: "Tall boots", cowboy: "Cowboy boots", winter: "Winter boots", desert: "Desert boots",
  scarf: "Striped scarf", tartan: "Tartan scarf", chunky: "Pompom scarf", snood: "Loop scarf", twotone: "Two-tone scarf", flowerscarf: "Flower scarf", heartscarf: "Heart scarf", ribbed: "Ribbed scarf", college: "College scarf",
  woolhat: "Pompom hat", beanie: "Beanie", trapper: "Earflap hat", beret: "Beret", cat: "Cat hat", earwarmer: "Ear warmer", cloche: "Cloche", docker: "Docker hat", flatcap: "Flat cap",
  sunhat: "Straw hat", cap: "Cap", bucket: "Daisy bucket hat", panama: "Panama hat", floppy: "Floppy hat", visor: "Visor", kerchief: "Head scarf", trucker: "Trucker cap", khaki: "Bucket hat", safari: "Safari hat",
  umbrella: "Dotted umbrella", rainbow: "Rainbow umbrella", duck: "Yellow umbrella", compact: "Small umbrella", plain: "Mint umbrella", frilled: "Frilled umbrella", tartanbrolly: "Tartan umbrella", city: "City umbrella",
  bearcoat: "Bear coat", colorpuffer: "Color puffer", starcoat: "Star coat", rosecoat: "Rose coat", patchjacket: "Patch jacket", stripebomber: "Rainbow bomber", dinofleece: "Dino fleece", trackjacket: "Track jacket", frogcoat: "Frog raincoat", ladybird: "Ladybird raincoat", fishcoat: "Fish raincoat",
  dinosweater: "Dino sweater", rocketsweater: "Rocket sweater", bunnysweater: "Bunny sweater", rainbowknit: "Rainbow sweater", redstripe: "Red stripes", foxtop: "Fox top", moontop: "Moon top", berrytop: "Strawberry top", suntee: "Sunny T-shirt", whaletee: "Whale T-shirt", icetee: "Ice cream T-shirt", berrydress: ["Strawberry dress", "whole"],
  patchjeans: "Patch jeans", dungarees: "Dungarees", starleggings: "Star leggings", stripejoggers: "Stripe joggers", cordpants: "Corduroys", palmshorts: "Palm shorts", dungashorts: "Short dungarees", tutu: "Tutu", stripeshorts: "Striped shorts", velcros: "Velcro trainers", startrainers: "Star trainers", kidclogs: "Garden clogs", jellies: "Jelly sandals", frogboots: "Frog boots", dotboots: "Dotty boots",
  rainbowscarf: "Rainbow scarf", foxscarf: "Fox scarf", bobblehat: "Bobble hat", bearhat: "Bear hat", dinocap: "Dino cap", frogbucket: "Frog hat", frogbrolly: "Frog umbrella", starbrolly: "Star umbrella",
  linentunic: "Linen tunic", manteau: "Open manteau", shirtdress: "Belted tunic", maxidress: ["Long flower dress", "whole"], kaftan: ["Kaftan", "whole"], bandshirt: "Band-collar shirt", silkscarf: "Flower headscarf", bordersquare: "Paisley headscarf", plainshawl: "Linen shawl", pleatshawl: "Pleated shawl", leafshawl: "Leaf shawl",
  suitjacket: "Suit jacket", suittrousers: "Suit trousers", whiteshirt: "White shirt", evening: ["Evening dress", "whole"], heels: "Heels", leggings: "Leggings",
};
const WARDROBE = {
  coat: { title: "Coats", women: ["wrap", "princess", "cape", "coat", "puffer"], men: ["overcoat", "peacoat", "parka", "coat", "puffer"], children: ["bearcoat", "colorpuffer", "starcoat", "rosecoat", "coat"] },
  jacket: { title: "Jackets", women: ["jacket", "tweed", "bomber", "biker", "fleece"], men: ["varsity", "jacket", "blazer", "chore", "fleece"], children: ["patchjacket", "stripebomber", "dinofleece", "trackjacket", "varsity"] },
  raincoat: { title: "Raincoats", women: ["pinkrain", "trench", "dropcoat", "poncho", "raincoat"], men: ["raincoat", "storm", "mac", "anorak", "trench"], children: ["frogcoat", "ladybird", "fishcoat", "raincoat", "dropcoat"] },
  sweater: { title: "Sweaters", women: ["cable", "heart", "bowknit", "cardigan", "hoodie"], men: ["sweater", "shawl", "quarterzip", "gymhoodie", "block"], children: ["dinosweater", "rocketsweater", "bunnysweater", "rainbowknit", "hoodie"] },
  longtee: { title: "Long sleeves", women: ["longtee", "blouse", "wraptop", "dotblouse", "rollneck"], men: ["oxford", "flannel", "henley", "rugby", "longtee"], children: ["redstripe", "foxtop", "moontop", "berrytop", "flannel"] },
  tee: { title: "Warm-day tops", women: ["tee", "sundress", "daisydress", "frilltop", "offshoulder"], men: ["pocket", "polo", "leaf", "jersey", "tank"], children: ["suntee", "whaletee", "icetee", "berrydress", "jersey"] },
  jeans: { title: { women: "Trousers and long skirts", men: "Trousers", children: "Trousers" }, women: ["flared", "wide", "midi", "tiered", "slim"], men: ["jeans", "chinos", "cargo", "checked", "joggers"], children: ["patchjeans", "dungarees", "starleggings", "stripejoggers", "cordpants"] },
  shorts: { title: { women: "Shorts and short skirts", men: "Shorts", children: "Shorts and skirts" }, women: ["cutoffs", "shorts", "mini", "tennis", "paperbag"], men: ["chinoshorts", "cargoshorts", "swim", "sporty", "linen"], children: ["palmshorts", "dungashorts", "tutu", "stripeshorts", "swim"] },
  shoes: { title: "Shoes", women: ["sneakers", "ballet", "maryjanes", "hightops", "slipons"], men: ["sneakers", "brogues", "loafers", "runners", "hightops"], children: ["velcros", "startrainers", "maryjanes", "hightops", "runners"] },
  sandals: { title: "Sandals", women: ["straps", "wedges", "bows", "espadrilles", "clogs"], men: ["slides", "sport", "flipflops", "straps", "clogs"], children: ["kidclogs", "jellies", "straps", "sport", "flipflops"] },
  boots: { title: "Boots", women: ["boots", "tall", "cowboy", "ankle", "snowboots"], men: ["boots", "chelsea", "hikers", "desert", "winter"], children: ["frogboots", "dotboots", "boots", "snowboots", "winter"] },
  scarf: { title: "Scarves", women: ["scarf", "flowerscarf", "heartscarf", "chunky", "snood"], men: ["tartan", "ribbed", "college", "twotone", "snood"], children: ["rainbowscarf", "foxscarf", "heartscarf", "chunky", "snood"] },
  woolhat: { title: "Warm hats", women: ["woolhat", "beret", "earwarmer", "cloche", "cat"], men: ["beanie", "docker", "flatcap", "trapper", "woolhat"], children: ["bobblehat", "bearhat", "cat", "woolhat", "trapper"] },
  sunhat: { title: "Sun hats", women: ["sunhat", "floppy", "visor", "kerchief", "bucket"], men: ["cap", "panama", "trucker", "khaki", "safari"], children: ["dinocap", "frogbucket", "bucket", "sunhat", "trucker"] },
  umbrella: { title: "Umbrellas", women: ["umbrella", "frilled", "compact", "duck", "rainbow"], men: ["city", "tartanbrolly", "plain", "duck", "rainbow"], children: ["frogbrolly", "starbrolly", "rainbow", "duck", "umbrella"] },
  tunic: { title: "Tunics and long dresses", women: ["linentunic", "manteau", "shirtdress", "maxidress", "kaftan"] },
  headscarf: { title: "Headscarves", women: ["silkscarf", "bordersquare", "plainshawl", "pleatshawl", "leafshawl"] },
};
// The designs that suit an occasion. A choice that is among them stays, else the first of them hangs there.
const OCCASIONS = {
  work: {
    women: { coat: "wrap princess", jacket: "blazer tweed", raincoat: "trench mac", sweater: "cardigan cable", longtee: "whiteshirt blouse dotblouse rollneck", tee: "frilltop daisydress", jeans: "suittrousers wide slim midi", shorts: "midi tiered", shoes: "ballet maryjanes loafers", sandals: "wedges espadrilles", boots: "ankle tall", scarf: "flowerscarf", woolhat: "beret cloche", umbrella: "city compact", tunic: "shirtdress manteau linentunic", headscarf: "plainshawl pleatshawl" },
    men: { coat: "overcoat peacoat", jacket: "blazer suitjacket", raincoat: "trench mac", sweater: "quarterzip shawl", longtee: "whiteshirt oxford", tee: "polo bandshirt", jeans: "suittrousers chinos", shorts: "chinos", shoes: "brogues loafers", sandals: "loafers", boots: "chelsea desert", scarf: "ribbed tartan", woolhat: "docker flatcap", sunhat: "panama", umbrella: "city" },
    children: { sandals: "velcros startrainers" },
  },
  sport: {
    women: { coat: "puffer", jacket: "fleece", raincoat: "anorak", sweater: "gymhoodie hoodie", longtee: "longtee henley", tee: "jersey tee", jeans: "leggings joggers", shorts: "sporty tennis", shoes: "runners", sandals: "runners", boots: "hikers", scarf: "snood", woolhat: "earwarmer beanie", sunhat: "visor cap", umbrella: "compact", tunic: "linentunic", headscarf: "plainshawl" },
    men: { coat: "puffer parka", jacket: "fleece", raincoat: "anorak", sweater: "gymhoodie", longtee: "henley longtee", tee: "jersey", jeans: "joggers", shorts: "sporty", shoes: "runners", sandals: "runners", boots: "hikers", scarf: "snood", woolhat: "beanie", sunhat: "cap", umbrella: "plain" },
    children: { jacket: "trackjacket", sweater: "hoodie", tee: "jersey suntee whaletee icetee", jeans: "stripejoggers starleggings", shorts: "stripeshorts palmshorts swim", shoes: "runners velcros", sandals: "runners velcros" },
  },
  party: {
    women: { coat: "princess wrap", jacket: "tweed biker", raincoat: "trench", sweater: "bowknit cardigan", longtee: "wraptop blouse", tee: "evening offshoulder", jeans: "midi slim", shorts: "mini midi", shoes: "heels ballet", sandals: "bows wedges", boots: "tall ankle", scarf: "flowerscarf", woolhat: "beret", sunhat: "floppy", umbrella: "frilled", tunic: "kaftan maxidress", headscarf: "silkscarf bordersquare" },
    men: { coat: "overcoat", jacket: "suitjacket blazer", raincoat: "mac", sweater: "shawl", longtee: "whiteshirt rollneck", tee: "bandshirt leaf", jeans: "suittrousers chinos", shorts: "chinos", shoes: "brogues", sandals: "loafers", boots: "chelsea", scarf: "tartan", woolhat: "flatcap", sunhat: "panama", umbrella: "city" },
    children: { coat: "rosecoat starcoat", jacket: "varsity patchjacket", longtee: "flannel berrytop", tee: "berrydress icetee", jeans: "cordpants dungarees", shorts: "tutu dungashorts", shoes: "maryjanes startrainers" },
  },
};
// Not for those who dress modestly. Their shorts become trousers, women's warm-day tops become tunics, with a headscarf.
const BARE = "sundress daisydress frilltop offshoulder tank evening mini cutoffs shorts tennis paperbag".split(" ");
// The picture of a design, for a height on the page. Browsers keep it for 30 days: raise the number when pictures change.
const pic = (art, h = 350) => `<img class="cloth" src="${art.startsWith("own-") ? "/api/clothes/" + art : `/clothes/${h * Math.min(devicePixelRatio, 2) > 440 ? "" : "small/"}${art}.webp?1`}" alt="" width="100" height="124" draggable="false" decoding="async">`;
