import sys, os
from PIL import Image, ImageDraw, ImageOps
src=sys.argv[1]; out=sys.argv[2]
files=sorted(f for f in os.listdir(src) if f.lower().endswith(".jpg"))
T=220; cols=10
pages=[files[i:i+60] for i in range(0,len(files),60)]
for p,chunk in enumerate(pages):
    rows=(len(chunk)+cols-1)//cols
    sheet=Image.new("RGB",(cols*T,rows*(T+16)),"white")
    d=ImageDraw.Draw(sheet)
    for i,f in enumerate(chunk):
        try:
            im=ImageOps.exif_transpose(Image.open(os.path.join(src,f))); im.draft("RGB",(T*2,T*2)); im.thumbnail((T,T))
        except Exception as e: continue
        x=(i%cols)*T; y=(i//cols)*(T+16)
        sheet.paste(im,(x+(T-im.width)//2,y+(T-im.height)//2))
        d.text((x+3,y+T+2),f"{p*60+i}:{f[9:19]}",fill="black")
    sheet.save(f"{out}-{p}.jpg",quality=80)
print(len(files))
