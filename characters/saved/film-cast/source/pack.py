from PIL import Image; import glob,os,json,re
B={}
for w in("dad","woman","dude","rain","boy","girl"):
    a=Image.open(f"out/{w}.png").convert("RGB"); a.save(f"page/{w}.webp",quality=86,method=6); n=Image.open(f"out/{w}_near.png").convert("RGB"); n.save(f"page/{w}_near.webp",quality=86,method=6)
    s=n.crop((130,60,790,720)).resize((160,160),Image.LANCZOS); s.save(f"page/{w}_face.webp",quality=84)
    p=[a.getpixel((x,y)) for x in(110,790) for y in range(300,1400,60)]; B[w]="#%02x%02x%02x"%tuple(sum(c[i] for c in p)//len(p) for i in range(3))
    for i in range(1,12): Image.open(f"spin/{w}_{i:02d}.png").convert("RGB").save(f"page/{w}_{i:02d}.webp",quality=82,method=6)
h=open("page/index.html").read(); h=re.sub(r"BG=/\*BG\*/\{.*?\}",lambda m:"BG=/*BG*/"+json.dumps(B),h); open("page/index.html","w").write(h); print(B)
W=720; H=1184; S=Image.new("RGB",(W*3,H*2)); 
for i,w in enumerate(("dad","woman","dude","rain","boy","girl")): S.paste(Image.open(f"out/{w}.png").convert("RGB").resize((W,H),Image.LANCZOS),((i%3)*W,(i//3)*H))
S.save("characters.jpg",quality=91); W=720; H=880; S=Image.new("RGB",(W*3,H*2))
for i,w in enumerate(("dad","woman","dude","rain","boy","girl")): S.paste(Image.open(f"out/{w}_near.png").convert("RGB").resize((W,H),Image.LANCZOS),((i%3)*W,(i//3)*H))
S.save("faces.jpg",quality=91)
