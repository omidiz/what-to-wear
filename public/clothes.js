// THE CLOTHES. Their pictures are clothes/<name>.webp, 700 x 868, and clothes/small/<name>.webp, 350 x 434. The programs in drawings/ make them.
// THE WARDROBE. The names of the designs ("whole": it covers the legs too), and the kinds of garment with 5 designs for women and 5 for men. The first of each is the one that "Choose the rest for me" takes.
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
};
const WARDROBE = {
  coat: { title: "Coats", women: ["wrap", "princess", "cape", "coat", "puffer"], men: ["overcoat", "peacoat", "parka", "coat", "puffer"] },
  jacket: { title: "Jackets", women: ["jacket", "tweed", "bomber", "biker", "fleece"], men: ["varsity", "jacket", "blazer", "chore", "fleece"] },
  raincoat: { title: "Raincoats", women: ["pinkrain", "trench", "dropcoat", "poncho", "raincoat"], men: ["raincoat", "storm", "mac", "anorak", "trench"] },
  sweater: { title: "Sweaters", women: ["cable", "heart", "bowknit", "cardigan", "hoodie"], men: ["sweater", "shawl", "quarterzip", "gymhoodie", "block"] },
  longtee: { title: "Long sleeves", women: ["longtee", "blouse", "wraptop", "dotblouse", "rollneck"], men: ["oxford", "flannel", "henley", "rugby", "longtee"] },
  tee: { title: "Warm-day tops", women: ["tee", "sundress", "daisydress", "frilltop", "offshoulder"], men: ["pocket", "polo", "leaf", "jersey", "tank"] },
  jeans: { title: { women: "Trousers and long skirts", men: "Trousers" }, women: ["flared", "wide", "midi", "tiered", "slim"], men: ["jeans", "chinos", "cargo", "checked", "joggers"] },
  shorts: { title: { women: "Shorts and short skirts", men: "Shorts" }, women: ["cutoffs", "shorts", "mini", "tennis", "paperbag"], men: ["chinoshorts", "cargoshorts", "swim", "sporty", "linen"] },
  shoes: { title: "Shoes", women: ["sneakers", "ballet", "maryjanes", "hightops", "slipons"], men: ["sneakers", "brogues", "loafers", "runners", "hightops"] },
  sandals: { title: "Sandals", women: ["straps", "wedges", "bows", "espadrilles", "clogs"], men: ["slides", "sport", "flipflops", "straps", "clogs"] },
  boots: { title: "Boots", women: ["boots", "tall", "cowboy", "ankle", "snowboots"], men: ["boots", "chelsea", "hikers", "desert", "winter"] },
  scarf: { title: "Scarves", women: ["scarf", "flowerscarf", "heartscarf", "chunky", "snood"], men: ["tartan", "ribbed", "college", "twotone", "snood"] },
  woolhat: { title: "Warm hats", women: ["woolhat", "beret", "earwarmer", "cloche", "cat"], men: ["beanie", "docker", "flatcap", "trapper", "woolhat"] },
  sunhat: { title: "Sun hats", women: ["sunhat", "floppy", "visor", "kerchief", "bucket"], men: ["cap", "panama", "trucker", "khaki", "safari"] },
  umbrella: { title: "Umbrellas", women: ["umbrella", "frilled", "compact", "duck", "rainbow"], men: ["city", "tartanbrolly", "plain", "duck", "rainbow"] },
};
// The picture of a design, for a height on the page. Browsers keep it for 30 days: raise the number when pictures change.
const pic = (art, h = 350) => `<img class="cloth" src="/clothes/${h * Math.min(devicePixelRatio, 2) > 440 ? "" : "small/"}${art}.webp?1" alt="" width="100" height="124" draggable="false" decoding="async">`;
