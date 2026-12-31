// THE CHARACTERS. Each has an outfit for five kinds of weather: people/<name>-<weather>.webp from the front, people/<name>-<weather>-turn.webp with the 11 other sides in one row, and people/small/<name>.webp for choosing.
// What they wear, as "kind:name". The kinds are those of outfit.js, so that the hours of the plan go with them. "+" covers the legs too.
const PEOPLE = {
  puffs: { cold: "coat:Puffer coat|scarf:Chunky scarf|woolhat:Earmuffs|jeans:Jeans|boots:Fluffy boots", cool: "sweater:Knit hoodie|jeans:Jeans|shoes:Sneakers", mild: "longtee:Striped top|jeans:Jeans|shoes:Sneakers", hot: "tee:Tank top|shorts:Denim shorts|sandals:Sandals", rain: "raincoat:Violet raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  jam: { cold: "coat:Puffer coat|scarf:Chunky scarf|woolhat:Earmuffs|jeans:Slim trousers|boots:Winter boots", cool: "jacket:Patterned hoodie|shorts:Sport shorts|socks:Long socks|shoes:Sneakers", mild: "tee:Printed T-shirt|jeans:Slim trousers|shoes:Sneakers", hot: "tee:Basketball top|shorts:Sport shorts|shoes:Sneakers", rain: "raincoat:Yellow raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  joy: { cold: "coat:Teddy coat|scarf:Striped scarf|jeans:Slim trousers|boots:Fluffy boots", cool: "sweater:Striped cardigan|tee:T-shirt|jeans:Fluffy trousers|shoes:Sneakers", mild: "longtee:Striped top|jeans:Wide jeans|shoes:Sneakers", hot: "tee:T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Yellow raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  fluff: { cold: "coat:Shaggy coat|scarf:Striped scarf|jeans:Slim trousers|boots:Fluffy boots", cool: "sweater:Fluffy sweater|jeans:Joggers|shoes:Sneakers", mild: "longtee:Color-block top|jeans:Jeans|shoes:Sneakers", hot: "tee:Tank top|shorts:Shorts|sandals:Slides", rain: "raincoat:Red raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  pink: { cold: "coat:Camel coat|scarf:Chunky scarf|jeans:Jeans|boots:Lace-up boots", cool: "sweater:Chunky cardigan|tee:Tank top|jeans:Ripped jeans|shoes:Sneakers", mild: "tee:T-shirt|jeans:Wide jeans|shoes:Sneakers", hot: "+tee:Summer dress|sunhat:Straw hat|sandals:Sandals", rain: "raincoat:Pink raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  cap: { cold: "coat:Long puffer|scarf:Big knit collar|jeans:Slim trousers|boots:Lace-up boots|sunhat:Cap", cool: "jacket:Long coat|sweater:Roll-neck sweater|jeans:Slim trousers|shoes:Sneakers|sunhat:Cap", mild: "longtee:Long-sleeve top|jeans:Slim trousers|shoes:Sneakers|sunhat:Cap", hot: "tee:Tank top|shorts:Shorts|sandals:Slides|sunhat:Cap", rain: "raincoat:Violet raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella|sunhat:Cap" },
  bob: { cold: "coat:Long coat|scarf:Checked scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "+sweater:Oversized sweater|socks:Long socks|shoes:Sneakers", mild: "tee:Checked top|jeans:Wide trousers|shoes:Lace-up shoes", hot: "+tee:Checked dress|sandals:Sandals", rain: "raincoat:Red raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  messy: { cold: "coat:Puffer coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Winter boots", cool: "jacket:Fleece jacket|sweater:Hoodie|jeans:Cargo trousers|shoes:High-tops", mild: "longtee:Checked shirt|jeans:Jeans|shoes:Sneakers", hot: "tee:Printed T-shirt|shorts:Shorts|shoes:Sneakers", rain: "raincoat:Orange raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  tall: { cold: "coat:Long coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "sweater:Cardigan|tee:T-shirt|jeans:Wide trousers|shoes:Sneakers", mild: "tee:T-shirt|jeans:Flared trousers|shoes:Sneakers", hot: "tee:Striped T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Yellow raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  long: { cold: "coat:Camel coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "sweater:Fluffy sweater|jeans:Wide trousers|shoes:Platform shoes", mild: "tee:T-shirt|jeans:Wide trousers|shoes:Sneakers", hot: "+tee:Dotted dress|sunhat:Straw hat|sandals:Sandals", rain: "raincoat:Sea-green raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  bun: { cold: "coat:Long coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "sweater:Chunky cardigan|longtee:White shirt|jeans:Wide trousers|shoes:Sneakers", mild: "longtee:Long-sleeve top|jeans:Straight trousers|shoes:Sneakers", hot: "+tee:Striped dress|sandals:Sandals", rain: "raincoat:Yellow raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  tache: { cold: "coat:Peacoat|scarf:Chunky scarf|jeans:Jeans|boots:Lace-up boots", cool: "jacket:Knit jacket|sweater:Sweater|jeans:Turned-up jeans|shoes:Ankle boots", mild: "longtee:Striped top|jeans:Jeans|shoes:Lace-up shoes", hot: "tee:Holiday shirt|shorts:Denim shorts|sandals:Sandals", rain: "raincoat:Yellow raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  quiff: { cold: "coat:Camel coat|scarf:Checked scarf|jeans:Slim trousers|boots:Winter boots", cool: "jacket:Light coat|longtee:Henley|jeans:Turned-up trousers|shoes:Sneakers", mild: "longtee:Long-sleeve top|jeans:Straight trousers|shoes:Sneakers", hot: "tee:Striped T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Blue raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  hoodie: { cold: "coat:Puffer coat|scarf:Chunky scarf|jeans:Jeans|boots:Winter boots", cool: "sweater:Hoodie|jeans:Turned-up jeans|shoes:Sneakers", mild: "longtee:Baseball top|jeans:Jeans|shoes:Sneakers", hot: "tee:Printed T-shirt|shorts:Denim shorts|sandals:Slides", rain: "raincoat:Green raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  beanie: { cold: "coat:Puffer coat|scarf:Chunky scarf|woolhat:Beanie|jeans:Slim trousers|boots:Winter boots", cool: "jacket:Harness jacket|woolhat:Beanie|jeans:Cargo trousers|shoes:Sneakers", mild: "longtee:Striped top|woolhat:Beanie|jeans:Straight trousers|shoes:Sneakers", hot: "tee:Tank top|shorts:Shorts|sandals:Slides|sunhat:Cap", rain: "raincoat:Lime raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella|woolhat:Beanie" },
  kid: { cold: "coat:Puffer coat|scarf:Chunky scarf|jeans:Jeans|boots:Fluffy boots", cool: "sweater:Oversized sweater|jeans:Turned-up jeans|shoes:Sneakers", mild: "longtee:Striped top|jeans:Jeans|shoes:Sneakers", hot: "tee:Star T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Yellow raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  specs: { cold: "coat:Long coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "sweater:Striped sweater|jeans:Straight trousers|shoes:Sneakers", mild: "tee:Open shirt|shorts:Wide shorts|socks:Long socks|shoes:Sneakers", hot: "tee:Striped T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Green raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  pony: { cold: "coat:Long coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "tee:Polo shirt|jeans:Wide jeans|shoes:Sneakers", mild: "longtee:Striped top|jeans:Straight jeans|shoes:Sneakers", hot: "+tee:Dotted dress|sandals:Sandals", rain: "raincoat:Red raincoat|jeans:Jeans|boots:Rain boots|umbrella:Umbrella" },
  silver: { cold: "coat:Long coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "jacket:Work jacket|longtee:Striped top|jeans:Wide trousers|shoes:Sneakers", mild: "longtee:Long-sleeve top|jeans:Wide trousers|shoes:Sneakers", hot: "+tee:Summer dress|sunhat:Straw hat|sandals:Sandals", rain: "raincoat:Yellow raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  beard: { cold: "coat:Long coat|scarf:Chunky scarf|woolhat:Beanie|jeans:Slim trousers|boots:Lace-up boots", cool: "sweater:Cable sweater|jeans:Corduroys|shoes:Lace-up shoes", mild: "longtee:Checked shirt|jeans:Straight jeans|shoes:Lace-up shoes", hot: "tee:Striped T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Sea-green raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  braids: { cold: "coat:Puffer coat|woolhat:Earmuffs|jeans:Slim trousers|boots:Fluffy boots", cool: "jacket:Track jacket|tee:Tank top|jeans:Wide trousers|shoes:Sneakers", mild: "longtee:Striped top|jeans:Wide trousers|shoes:Sneakers", hot: "tee:Tank top|shorts:Shorts|shoes:Sneakers", rain: "raincoat:Green raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  stars: { cold: "coat:Long coat|scarf:Chunky scarf|woolhat:Beanie|jeans:Slim trousers|boots:Lace-up boots", cool: "coat:Star coat|jeans:Slim trousers|boots:Winter boots", mild: "longtee:Striped top|jeans:Straight trousers|shoes:Sneakers", hot: "tee:Star T-shirt|shorts:Shorts|sandals:Sandals", rain: "raincoat:Sea-green raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  moss: { cold: "coat:Puffer coat|woolhat:Earmuffs|jeans:Slim trousers|boots:Lace-up boots", cool: "jacket:Cape|tee:Summer dress|jeans:Slim trousers|boots:Rain boots", mild: "longtee:Striped top|jeans:Corduroys|shoes:Sneakers", hot: "+tee:Daisy dress|sunhat:Straw hat|sandals:Sandals", rain: "raincoat:Green raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
  storm: { cold: "coat:Long coat|scarf:Chunky scarf|jeans:Slim trousers|boots:Lace-up boots", cool: "raincoat:Violet raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella", mild: "longtee:Striped top|jeans:Wide trousers|shoes:Sneakers", hot: "+tee:Summer dress|sandals:Sandals", rain: "raincoat:Blue raincoat|jeans:Slim trousers|boots:Rain boots|umbrella:Umbrella" },
};
// Where the figure stands in its picture: from the left edge to the right one, as parts of the width.
const PLACES = {"puffs-cold": [0.276, 0.754], "puffs-cool": [0.244, 0.723], "puffs-mild": [0.276, 0.754], "puffs-hot": [0.276, 0.754], "puffs-rain": [0.235, 0.805], "jam-cold": [0.287, 0.72], "jam-cool": [0.228, 0.757], "jam-mild": [0.29, 0.716], "jam-hot": [0.3, 0.716], "jam-rain": [0.196, 0.733], "joy-cold": [0.281, 0.69], "joy-cool": [0.056, 0.936], "joy-mild": [0.281, 0.662], "joy-hot": [0.281, 0.665], "joy-rain": [0.251, 0.786], "fluff-cold": [0.155, 0.711], "fluff-cool": [0.181, 0.802], "fluff-mild": [0.155, 0.675], "fluff-hot": [0.155, 0.684], "fluff-rain": [0.154, 0.734], "pink-cold": [0.301, 0.728], "pink-cool": [0.186, 0.721], "pink-mild": [0.315, 0.728], "pink-hot": [0.318, 0.766], "pink-rain": [0.256, 0.832], "cap-cold": [0.285, 0.713], "cap-cool": [0.22, 0.669], "cap-mild": [0.32, 0.705], "cap-hot": [0.309, 0.691], "cap-rain": [0.267, 0.822], "bob-cold": [0.312, 0.69], "bob-cool": [0.098, 0.876], "bob-mild": [0.296, 0.684], "bob-hot": [0.325, 0.69], "bob-rain": [0.262, 0.837], "messy-cold": [0.264, 0.718], "messy-cool": [0.296, 0.86], "messy-mild": [0.271, 0.689], "messy-hot": [0.306, 0.701], "messy-rain": [0.243, 0.837], "tall-cold": [0.297, 0.703], "tall-cool": [0.297, 0.701], "tall-mild": [0.26, 0.741], "tall-hot": [0.311, 0.703], "tall-rain": [0.261, 0.843], "long-cold": [0.291, 0.681], "long-cool": [0.195, 0.759], "long-mild": [0.291, 0.651], "long-hot": [0.284, 0.669], "long-rain": [0.249, 0.843], "bun-cold": [0.311, 0.909], "bun-cool": [0.159, 0.901], "bun-mild": [0.301, 0.909], "bun-hot": [0.326, 0.909], "bun-rain": [0.155, 0.807], "tache-cold": [0.291, 0.714], "tache-cool": [0.216, 0.766], "tache-mild": [0.286, 0.671], "tache-hot": [0.321, 0.726], "tache-rain": [0.257, 0.863], "quiff-cold": [0.307, 0.686], "quiff-cool": [0.221, 0.719], "quiff-mild": [0.316, 0.672], "quiff-hot": [0.32, 0.682], "quiff-rain": [0.195, 0.767], "hoodie-cold": [0.27, 0.726], "hoodie-cool": [0.237, 0.774], "hoodie-mild": [0.275, 0.716], "hoodie-hot": [0.275, 0.691], "hoodie-rain": [0.251, 0.834], "beanie-cold": [0.255, 0.745], "beanie-cool": [0.225, 0.775], "beanie-mild": [0.266, 0.703], "beanie-hot": [0.302, 0.718], "beanie-rain": [0.258, 0.857], "kid-cold": [0.27, 0.805], "kid-cool": [0.215, 0.79], "kid-mild": [0.278, 0.805], "kid-hot": [0.281, 0.805], "kid-rain": [0.168, 0.77], "specs-cold": [0.318, 0.689], "specs-cool": [0.3, 0.651], "specs-mild": [0.275, 0.694], "specs-hot": [0.338, 0.694], "specs-rain": [0.182, 0.748], "pony-cold": [0.305, 0.695], "pony-cool": [0.33, 0.676], "pony-mild": [0.299, 0.676], "pony-hot": [0.32, 0.69], "pony-rain": [0.239, 0.854], "braids-cold": [0.251, 0.749], "braids-cool": [0.276, 0.77], "braids-mild": [0.261, 0.715], "braids-hot": [0.275, 0.715], "braids-rain": [0.302, 0.823], "silver-cold": [0.245, 0.755], "silver-cool": [0.198, 0.799], "silver-mild": [0.209, 0.748], "silver-hot": [0.16, 0.801], "silver-rain": [0.269, 0.856], "beard-cold": [0.22, 0.78], "beard-cool": [0.191, 0.811], "beard-mild": [0.228, 0.776], "beard-hot": [0.22, 0.784], "beard-rain": [0.287, 0.878], "stars-cold": [0.29, 0.71], "stars-cool": [0.292, 0.708], "stars-mild": [0.284, 0.685], "stars-hot": [0.287, 0.679], "stars-rain": [0.31, 0.808], "moss-cold": [0.231, 0.769], "moss-cool": [0.212, 0.774], "moss-mild": [0.242, 0.709], "moss-hot": [0.217, 0.814], "moss-rain": [0.262, 0.849], "storm-cold": [0.29, 0.71], "storm-cool": [0.286, 0.715], "storm-mild": [0.284, 0.691], "storm-hot": [0.32, 0.688], "storm-rain": [0.276, 0.809]};
// THEIR CLOTHES as things of the wardrobe. Each has a name of its own: who, the weather, the kind (jamcoldcoat), a picture like every design of clothes.js, and a small one without the hook, people/clothes/<id>.webp. How each looks on another character: its shape and colors, as in doll.js. "own" is what belongs to the head of its character.
const CUT = `puffscoldcoat puffer E8702C y 5A48B0
puffscoldscarf scarf 35ABA3
puffscoldwoolhat muffs F0A544
puffscoldjeans jeans 536690
puffscoldboots boots 6A4AB0
puffscoolsweater hoodie 6E5CC4
puffscooljeans jeans 4C5D82
puffscoolshoes sneakers F07A28
puffsmildlongtee longtee 917CD2 s 3B9793
puffsmildjeans jeans 5D6E91
puffsmildshoes sneakers F07A28
puffshottee tank 3CA096
puffshotshorts shorts 7764A4
puffshotsandals sandals E88838
puffsrainraincoat raincoat 7B65CB
puffsrainjeans jeans 44557A
puffsrainboots wellies E77C38
puffsrainumbrella brolly 1D665F
jamcoldcoat puffer 2C60D8 y 262A3C
jamcoldscarf scarf FC7442
jamcoldwoolhat muffs EF6A43
jamcoldjeans slim 373C49
jamcoldboots boots 34384C
jamcooljacket hoodie 4C88E8
jamcoolshorts shorts 2E3034
jamcoolsocks socks CAD1E7
jamcoolshoes sneakers 3A3C48
jammildtee tee F2EFE8 y 2E62DC
jammildjeans slim 2D323B
jammildshoes sneakers 3A3C48
jamhottee tank EE6D40
jamhotshorts shorts 3056C9
jamhotshoes sneakers F4F2F2
jamrainraincoat raincoat F2C237
jamrainjeans slim 2C313A
jamrainboots wellies 3461CE
jamrainumbrella brolly 2C50B8
joycoldcoat teddy 719D68
joycoldscarf scarf F7EACB s F17C3D
joycoldjeans slim D3C8B2
joycoldboots boots C47830
joycoolsweater cardigan 618254 s C37934
joycooltee tee F2902C
joycooljeans wide DAD1B8
joycoolshoes sneakers E09A3C
joymildlongtee longtee FAF0D1 s E2923F
joymildjeans wide 7687A0
joymildshoes sneakers E09A3C
joyhottee tee FEA24E
joyhotshorts shorts F0E7D3
joyhotsandals sandals 4C8C58
joyrainraincoat raincoat F9C841
joyrainjeans jeans 5B6C86
joyrainboots wellies 589864
joyrainumbrella brolly 3C8A4C
fluffcoldcoat teddy C63D2B
fluffcoldscarf scarf F6CA35 s 48443C
fluffcoldjeans slim 2A2C30
fluffcoldboots boots E0B030
fluffcoolsweater sweater C18D23
fluffcooljeans slim E5DDCB
fluffcoolshoes sneakers E0A838
fluffmildlongtee longtee F4EDDB y DA4C2B
fluffmildjeans jeans 838E9F
fluffmildshoes sneakers E0A838
fluffhottee tank FFD73A
fluffhotshorts shorts E1D8C4
fluffhotsandals sandals E04C38
fluffrainraincoat raincoat D33F2F
fluffrainjeans slim 282A2E
fluffrainboots wellies E6B633
fluffrainumbrella brolly 1B1C1E
pinkcoldcoat coat C68857
pinkcoldscarf scarf EF94A4
pinkcoldjeans jeans 6D747D
pinkcoldboots boots 8A5038
pinkcoolsweater cardigan DC818B
pinkcooltee tank D89056
pinkcooljeans jeans 717780
pinkcoolshoes sneakers F6F0EE
pinkmildtee tee DF975A
pinkmildjeans wide 727880
pinkmildshoes sneakers FFF8E6
pinkhottee dress F09848 d FBE8D0
pinkhotsunhat sunhat E0C078
pinkhotsandals sandals B06438
pinkrainraincoat raincoat E18092
pinkrainjeans jeans 757C84
pinkrainboots wellies C83C40
pinkrainumbrella brolly DC7890
capcoldcoat puffer 3C3A78
capcoldscarf scarf F65629
capcoldjeans slim 2A2A3B
capcoldboots boots C94E2E
capcoldsunhat cap 5B4CB4
capcooljacket coat 696899
capcoolsweater rollneck FA5A2E
capcooljeans slim 282739
capcoolshoes sneakers F06038
capcoolsunhat cap 5B4CB4
capmildlongtee longtee F2562A
capmildjeans slim 48467C
capmildshoes sneakers F06038
capmildsunhat cap 5B4CB4
caphottee tank FEFAFE
caphotshorts shorts 584FA4
caphotsandals sandals F0583C
caphotsunhat cap 5B4CB4
caprainraincoat raincoat 655EC8
caprainjeans slim 272738
caprainboots wellies EC5B37
caprainumbrella brolly 3A3852
caprainsunhat cap 5B4CB4
bobcoldcoat coat 425E55
bobcoldscarf scarf E6503D c 3C534A
bobcoldjeans slim 2E3336
bobcoldboots boots 4F5357
bobcoolsweater sweater D8402C c 2F5548
bobcoolsocks socks 3C574C
bobcoolshoes sneakers DCCDA9
bobmildtee tee D74935 c 364E43
bobmildjeans wide E1D5B9
bobmildshoes sneakers DCCDA9
bobhottee dress E0503C c 2F5548
bobhotsandals sandals 2F5548
bobrainraincoat raincoat CD3F30
bobrainjeans slim 2E3336
bobrainboots wellies 2F5548
bobrainumbrella brolly 2F5548
messycoldcoat puffer E0602C y 4E5434
messycoldscarf scarf F5E4BB
messycoldjeans slim 595D4A
messycoldboots boots A02C28
messycooljacket teddy A54B28
messycoolsweater hoodie 5F6151
messycooljeans wide 434337
messycoolshoes hightops 8F3332
messymildlongtee shirt BE5439 c CFA588
messymildjeans jeans 566272
messymildshoes sneakers A82C2C
messyhottee tee D9642E
messyhotshorts shorts 585B44
messyhotshoes sneakers A82C2C
messyrainraincoat raincoat D06132
messyrainjeans slim 444736
messyrainboots wellies C8302C
messyrainumbrella brolly 5A6240
tallcoldcoat coat 8B6341
tallcoldscarf scarf 55A34D
tallcoldjeans slim 443427
tallcoldboots boots 584C47
tallcoolsweater cardigan 437741
tallcooltee tee F8F4E8
tallcooljeans wide 634932
tallcoolshoes sneakers 6A5646
tallmildtee tee 4F7244
tallmildjeans flared 56422F
tallmildshoes sneakers 6A5646
tallhottee tee 82BD52 s F0ECDB
tallhotshorts shorts 835E3B
tallhotsandals sandals 7A5434
tallrainraincoat raincoat EDB637
tallrainjeans slim 503A29
tallrainboots wellies 2E8A34
tallrainumbrella brolly C0342C
longcoldcoat coat CEAF87
longcoldscarf scarf 63A5A2
longcoldjeans slim D9D2C3
longcoldboots boots 8E715E
longcoolsweater sweater 80AAA6
longcooljeans wide BFAB8F
longcoolshoes sneakers DCC49C
longmildtee tee E89B7A
longmildjeans wide CAB493
longmildshoes sneakers FFFEE8
longhottee dress 5CB4A8 d D8ECE4
longhotsunhat sunhat E8D080
longhotsandals sandals B88454
longrainraincoat raincoat 5EA09F
longrainjeans slim CABEAA
longrainboots wellies D8B888
longrainumbrella brolly 3E9488
buncoldcoat coat 7F9C82
buncoldscarf scarf FCFAE9
buncoldjeans slim B5A78C
buncoldboots boots 8E7A68
buncoolsweater cardigan 9AB39C
buncoollongtee shirt F6F0E7
buncooljeans wide B0A28E
buncoolshoes sneakers E8E0D4
bunmildlongtee longtee FFFFF6
bunmildjeans jeans 85A085
bunmildshoes sneakers FFFDF1
bunhottee dress F4F2E0
bunhotsandals sandals B88C58
bunrainraincoat raincoat E6C76D
bunrainjeans slim B0A288
bunrainboots wellies 5E9478
bunrainumbrella brolly 7FA88C
tachecoldcoat coat 323E53
tachecoldscarf scarf E8A832
tachecoldjeans jeans 3B4E64
tachecoldboots boots 6F422D
tachecooljacket cardigan D38D25
tachecoolsweater sweater 3F3C41
tachecooljeans jeans 405F77
tachecoolshoes boots 9A5030
tachemildlongtee longtee FAF5E7 s 34405B
tachemildjeans jeans 3F5A73
tachemildshoes sneakers 8A4C2C
tachehottee tee E0A434
tachehotshorts shorts 4B6881
tachehotsandals sandals 944E2C
tacherainraincoat raincoat F2B53B
tacherainjeans jeans 3C4E63
tacherainboots wellies 313D58
tacherainumbrella brolly 2C3C66
quiffcoldcoat coat 9D6A3F
quiffcoldscarf scarf 3C495F c EADFC9
quiffcoldjeans slim 2C323B
quiffcoldboots boots 565150
quiffcooljacket coat 29333E
quiffcoollongtee longtee D5CBBB
quiffcooljeans jeans 534B44
quiffcoolshoes sneakers 3A3A3C
quiffmildlongtee longtee FFF5DE
quiffmildjeans jeans 625245
quiffmildshoes sneakers 3A3A3C
quiffhottee tee FEF7E3 s 3E4C64
quiffhotshorts shorts 816446
quiffhotsandals sandals 54402E
quiffrainraincoat raincoat 4B638E
quiffrainjeans slim 56483D
quiffrainboots wellies C06A34
quiffrainumbrella brolly B8783C
hoodiecoldcoat puffer 5E9458 y D89840
hoodiecoldscarf scarf FCF0D4
hoodiecoldjeans jeans 526278
hoodiecoldboots boots AE7F53
hoodiecoolsweater hoodie 606E5B
hoodiecooljeans jeans 576474
hoodiecoolshoes sneakers C08A50
hoodiemildlongtee longtee F4EEDF y 6A8361
hoodiemildjeans jeans 5F6E82
hoodiemildshoes sneakers C08A50
hoodiehottee tee EBB455
hoodiehotshorts shorts 798A9E
hoodiehotsandals sandals 688C4C
hoodierainraincoat raincoat 62936D
hoodierainjeans jeans 516176
hoodierainboots wellies D3994C
hoodierainumbrella brolly 4C8A5C
beaniecoldcoat puffer 47484A
beaniecoldscarf scarf C4E941
beaniecoldwoolhat beanie A8BC50
beaniecoldjeans slim 36373C
beaniecoldboots boots 4F5255
beaniecooljacket bomber A0C12F
beaniecoolwoolhat beanie A8BC50
beaniecooljeans wide 28292B
beaniecoolshoes sneakers F4F5F0
beaniemildlongtee longtee 303034 s B3D53F
beaniemildwoolhat beanie A8BC50
beaniemildjeans jeans 64656B
beaniemildshoes sneakers F0F0EE
beaniehottee tank CFF44C
beaniehotshorts shorts 303034
beaniehotsandals sandals A8E028
beaniehotsunhat cap A8E028
beanierainraincoat raincoat B4DB3D
beanierainjeans slim 2D2D32
beanierainboots wellies 2E2F32
beanierainumbrella brolly A0D02C
beanierainwoolhat beanie A8BC50
kidcoldcoat puffer DC4434 y 3060B0
kidcoldscarf scarf F9CC3E
kidcoldjeans jeans 506174
kidcoldboots boots CE964F
kidcoolsweater sweater 658AA9
kidcooljeans jeans 5A6A7C
kidcoolshoes sneakers B87838
kidmildlongtee longtee F2EEE4 s D8583C
kidmildjeans jeans 4F6072
kidmildshoes sneakers B87838
kidhottee tee 5392CB
kidhotshorts shorts C6503A
kidhotsandals sandals 3C78C8
kidrainraincoat raincoat F6C33A
kidrainjeans jeans 4B5C6F
kidrainboots wellies 4077BF
kidrainumbrella brolly 3C78C8
specscoldcoat coat 35463F
specscoldscarf scarf DC6F34
specscoldjeans slim 242827
specscoldboots boots 504F4C
specscoolsweater sweater 333E38 s C06635
specscooljeans jeans 444943
specscoolshoes sneakers CDB694
specsmildtee tee C0602C
specsmildshorts shorts 222926
specsmildsocks socks DDD9D0
specsmildshoes sneakers CDB694
specshottee tee E07038 s 3A3A32
specshotshorts shorts 2F3A34
specshotsandals sandals 3A3630
specsrainraincoat raincoat 416656
specsrainjeans slim 252A28
specsrainboots wellies E87C38
specsrainumbrella brolly D8783C
ponycoldcoat coat 5F7FB4
ponycoldscarf scarf FBF6E2
ponycoldjeans slim D1C8B8
ponycoldboots boots 83583E
ponycooltee tee F6F0E3
ponycooljeans wide 607799
ponycoolshoes sneakers FFFFFF
ponymildlongtee longtee FBF6EA s 34496E
ponymildjeans jeans 7F99BB
ponymildshoes sneakers DE6F52
ponyhottee dress 7391C4 d FBF4E6
ponyhotsandals sandals A8764E
ponyrainraincoat raincoat E2694D
ponyrainjeans jeans 495971
ponyrainboots wellies 3B5078
ponyrainumbrella brolly 5A78AC
silvercoldcoat coat C34437
silvercoldscarf scarf F0AB31
silvercoldjeans slim 333A5F
silvercoldboots boots 806255
silvercooljacket blazer 4D66C7
silvercoollongtee longtee F9F3E7 s 334484
silvercooljeans wide C28A26
silvercoolshoes sneakers B6413A
silvermildlongtee longtee EB6754 d FFF7EE
silvermildjeans wide E3DBCA
silvermildshoes sneakers 4156A9
silverhottee dress 3756BF d F7F3E9
silverhotsunhat sunhat E6C68C
silverhotsandals sandals CC4A3C
silverrainraincoat raincoat ECB33A
silverrainjeans slim 2F365A
silverrainboots wellies C6433C
silverrainumbrella brolly 3754BA
beardcoldcoat coat 385C4A
beardcoldscarf scarf F9EDD3
beardcoldwoolhat beanie D16843
beardcoldjeans slim 613928
beardcoldboots boots 815F51
beardcoolsweater sweater EEE2C7
beardcooljeans wide 7D402A
beardcoolshoes sneakers 917562
beardmildlongtee shirt AB5E4B c E0C4A6
beardmildjeans jeans 4E617E
beardmildshoes sneakers 967863
beardhottee tee FFF6DC s 64826D
beardhotshorts shorts 374758
beardhotsandals sandals 7E553C
beardrainraincoat raincoat 457A88
beardrainjeans slim 36312D
beardrainboots wellies 3A4638
beardrainumbrella brolly B0543A
braidscoldcoat puffer AE99DE y 2C5243
braidscoldwoolhat muffs F0F2EA
braidscoldjeans slim 293A35
braidscoldboots boots 8D7CC1
braidscooljacket bomber A08BCD
braidscooltee tank F7F3E9
braidscooljeans wide 284A3E
braidscoolshoes sneakers FFFDF5
braidsmildlongtee longtee FEFAEF s 7F6FB8
braidsmildjeans wide 9883C3
braidsmildshoes sneakers 2C5243
braidshottee tank B29BE1
braidshotshorts shorts 294D40
braidshotshoes sneakers FFFFF4
braidsrainraincoat raincoat 3B8168
braidsrainjeans slim 2B2C35
braidsrainboots wellies 8D7CC1
braidsrainumbrella brolly 9883C3
starscoldcoat coat 5B3957
starscoldscarf scarf EFB54D
starscoldwoolhat beanie 2A3568
starscoldjeans slim 252E56
starscoldboots boots 71574C
starscoolcoat coat 2B325C
starscooljeans slim 4B344E
starscoolboots boots 694A3A
starsmildlongtee longtee FFF7E3 s 2D3568
starsmildjeans jeans 583753
starsmildshoes sneakers E3AE4A
starshottee tee 2D3562 e E6B84C
starshotshorts shorts E2D6BD
starshotsandals sandals 70483A
starsrainraincoat raincoat 2F5B70
starsrainjeans slim 2D293C
starsrainboots wellies DCA648
starsrainumbrella brolly 2D3568
mosscoldcoat puffer C9783B y 4C7A42
mosscoldwoolhat muffs EAE2C4
mosscoldjeans slim 39422E
mosscoldboots boots 6E4F39
mosscooljacket cardigan 536C3E
mosscooltee dress AF6D41
mosscooljeans slim 573F35
mosscoolboots wellies F1B83F
mossmildlongtee longtee FCF3DC s 5D7546
mossmildjeans wide 93552F
mossmildshoes sneakers 4A7A45
mosshottee dress 6A9450 d F7EED2
mosshotsunhat sunhat E6C68C
mosshotsandals sandals A8643C
mossrainraincoat raincoat 80A24C
mossrainjeans slim 523D34
mossrainboots wellies E3AF3E
mossrainumbrella brolly E3AF3E
stormcoldcoat coat 546184
stormcoldscarf scarf 916FD2
stormcoldjeans slim 2F2E41
stormcoldboots boots 6A6280
stormcoolraincoat raincoat 6E4DA7
stormcooljeans slim 302F42
stormcoolboots wellies 444A6C
stormcoolumbrella brolly 4A3583
stormmildlongtee longtee F6F7FD s 6B45A6
stormmildjeans wide 373D5F
stormmildshoes sneakers 9273C2
stormhottee dress 6E8FC8 d F4F6FC
stormhotsandals sandals 8054B4
stormrainraincoat raincoat 394780
stormrainjeans slim 2C2B3D
stormrainboots wellies 8C6FC6
stormrainumbrella brolly 6B45A6`;
const CLOTHES_OF = {}; for (const who in PEOPLE) for (const weather in PEOPLE[who]) for (const x of PEOPLE[who][weather].split("|")) { const [kind, name] = x.replace("+", "").split(":"), id = who + weather + kind; CLOTHES_OF[id] = { id, who, weather, kind, name, whole: x[0] === "+" }; NAMES[id] = x[0] === "+" ? [name, "whole"] : name; }
// The same garment comes back in other weather: the wardrobe shows it once.
const CLOSET = (() => { const seen = new Set(), looks = Object.fromEntries(CUT.split(/[|\n]/).map(x => [x.split(" ")[0], x.split(" ").slice(1).join(" ")])); return Object.values(CLOTHES_OF).filter(x => { const k = [x.who, x.kind, x.name, looks[x.id]].join(); if (x.kind === "socks" || seen.has(k)) return false; seen.add(k); return true; }); })();
const closet = (kind, who) => { const all = CLOSET.filter(x => x.kind === kind); return [...all.filter(x => x.who === who), ...all.filter(x => x.who !== who)].map(x => [x.id, t(x.name), x.whole ? "whole" : undefined]); };
// WHAT A CHARACTER WEARS in a kind of weather: its own outfit, or the one made for it, kept as "look.<who>.<weather>": "kind:design|kind:design".
const SLOT = { coat: "outer", raincoat: "outer", jacket: "outer", sweater: "sweater", longtee: "top", tee: "top", jeans: "legs", shorts: "legs", socks: "socks", shoes: "feet", sandals: "feet", boots: "feet", scarf: "scarf", woolhat: "hat", sunhat: "hat", umbrella: "umbrella" }, FROM_TOP = "hat scarf outer sweater top legs socks feet umbrella".split(" ");
const lookKey = (who, weather) => `look.${who}.${weather}`, topDown = list => [...list].sort((a, b) => FROM_TOP.indexOf(SLOT[a.key]) - FROM_TOP.indexOf(SLOT[b.key]));
const thing = (key, art) => { const [name, whole] = NAMES[art] ? [NAMES[art]].flat() : [own(art)?.name ?? ""]; return { key, art, name, whole: !!whole }; };
const ownLook = (who, weather) => topDown(PEOPLE[who][weather].split("|").map(x => { const kind = x.replace("+", "").split(":")[0]; return thing(kind, who + weather + kind); }));
const madeLook = (who, weather) => { const saved = (S.mine[lookKey(who, weather)] || "").split("|").map(x => x.split(":")), all = saved.filter(([k, a]) => Object.hasOwn(SLOT, k) && (Object.hasOwn(NAMES, a ?? "") || canWear(a) && own(a).kind === k)).map(x => thing(...x)); if (all.length && all.length < saved.length) return topDown(decent(who, all)); /* one of the visitor's own was deleted */ return all.length ? topDown(all) : null; };
const covers = (list, slot) => list.some(x => SLOT[x.key] === slot || slot === "legs" && x.whole);
// Putting something on takes off what it replaces. Nobody stands there without a top or trousers: then the character's own ones come back.
function putOn(who, list, key, art) {
  const next = thing(key, art), slot = SLOT[key]; let all = list.filter(x => SLOT[x.key] !== slot && !(next.whole && ["legs", "sweater"].includes(SLOT[x.key])) && !(slot === "legs" && x.whole && SLOT[x.key] === "top")); all.push(next); return decent(who, all);
}
function decent(who, all) { for (const weather of ["mild", "cool", "hot"]) for (const x of ownLook(who, weather)) { const slot = SLOT[x.key]; if (slot === "legs" && !covers(all, "legs") || slot === "top" && !x.whole && !all.some(y => ["top", "sweater", "outer"].includes(SLOT[y.key]))) all.push(x); } return topDown(all); }
const takeOff = (who, list, slot) => decent(who, list.filter(x => SLOT[x.key] !== slot));
// What to take along when the character does not wear it.
const MORE = { umbrella: "Umbrella", coat: "Warm coat", raincoat: "Raincoat", jacket: "Jacket", sweater: "Sweater", longtee: "Long-sleeve top", tee: "T-shirt", jeans: "Trousers", shorts: "Shorts", boots: "Waterproof boots", shoes: "Shoes", sandals: "Sandals", scarf: "Scarf", woolhat: "Warm hat", sunhat: "Sun hat" };
// One thing does for another: any top for a top, long trousers for shorts, closed shoes for sandals, boots for shoes.
const DOES = { tee: ["tee", "longtee"], longtee: ["longtee", "tee"], shorts: ["shorts", "jeans"], shoes: ["shoes", "boots", "sandals"], sandals: ["sandals", "shoes", "boots"] };
// The outfit of a character for a view: which picture, what is worn and what else to take, each with its hours.
function outfitOf(who, items, hours) {
  const has = k => items.some(x => x.key === k), snow = hours.some(x => x.s);
  const weather = has("raincoat") || has("coat") && has("umbrella") && !snow ? "rain" : has("coat") ? "cold" : has("jacket") || has("sweater") ? "cool" : has("shorts") ? "hot" : "mild";
  const made = madeLook(who, weather), worn = made ?? ownLook(who, weather), whole = worn.some(x => x.whole), left = [];
  for (const x of items) { const piece = worn.find(p => !p.item && (DOES[x.key] ?? [x.key]).includes(p.key)); if (piece) piece.item = x; else if (!(whole && ["jeans", "shorts"].includes(x.key))) left.push(x); }
  const order = Object.keys(MORE), hour = x => x?.time && !(x.open && x.last && !x.off) ? x.time : "";
  return { weather, made: !!made, worn: worn.filter(p => p.item || p.key !== "umbrella" || made).map(p => ({ key: p.key, art: p.art, name: p.name, whole: p.whole, time: hour(p.item) })), more: left.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)).map(x => ({ key: x.key, name: MORE[x.key], time: hour(x) })) };
}
// Is it the outfit the character came with? Then its own picture is shown, with all its patterns.
const isOwnLook = (who, weather, list) => { const all = l => l.filter(x => x.key !== "umbrella").map(x => x.key + ":" + x.art).sort().join("|"); return all(list) === all(ownLook(who, weather)); };
const personPic = (who, weather, side = "") => `/people/${who}-${weather}${side}.webp?1`;
