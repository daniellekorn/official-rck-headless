# Draws the campaign's falling leaves (design log #105).
# Mac only (SignPainter and Corsiva fonts); needs numpy and Pillow.
# Run in an empty folder with a g/ subfolder: it writes g/*.webp and sheet.png.
# For the site, the wordless ones were resized to 200x88 and all saved as
# WebP quality 74 into public/campaign/leaves/.
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont
W,H=1440,800
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def noise(rng,cells,oct=4):
    out=np.zeros((H,W),np.float32);a=1;t=0
    for o in range(oct):
        n=cells*2**o; g=rng.random((max(4,int(n*H/W)+3),n+3)).astype(np.float32)
        im=Image.fromarray(g).resize((W,H),Image.BICUBIC); out+=a*np.asarray(im);t+=a;a*=.5
    return out/t*2-1
def cells(rng,s):
    gx=(xx/s).astype(int);gy=(yy/s).astype(int)
    P=rng.random((H//s+4,W//s+4,2)).astype(np.float32)
    d1=np.full((H,W),9,np.float32);d2=d1.copy()
    for j in(-1,0,1):
        for i in(-1,0,1):
            q=P[gy+j+1,gx+i+1]; d=np.hypot(gx+i+q[...,0]-xx/s,gy+j+q[...,1]-yy/s)
            d2=np.where(d<d1,d1,np.minimum(d2,d)); d1=np.minimum(d1,d)
    return d2-d1
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blur(a,r):
    lo,hi=a.min(),a.max(); 
    im=Image.fromarray(((a-lo)/(hi-lo+1e-9)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)); return np.asarray(im).astype(np.float32)/255*(hi-lo)+lo
SP="/System/Library/Fonts/Supplemental/SignPainter.ttc"
import glob
CO=[f for d in("/System/Library/Fonts/","/System/Library/Fonts/Supplemental/") for f in glob.glob(d+"Corsiva.ttc")][0]
def flat(word):
    he=any('\u0590'<=c<='\u05ea' for c in word)
    f=ImageFont.truetype(CO,300,index=0) if he else ImageFont.truetype(SP,300,index=0)
    im=Image.new('L',(3200,700)); d=ImageDraw.Draw(im); d.text((200,150),word[::-1] if he else word,font=f,fill=255,stroke_width=(5 if he else 4),stroke_fill=255)
    return np.asarray(im.crop(im.getbbox())).astype(np.float32)/255
def write(word,u,y,L,w,width,flip,rng):
    T=flat(word); th,tw=T.shape; asp=tw/th
    he=word[0]>'~'; hh=2*width*L*(.47 if he else .60); ww=hh*asp; mx=L*.79
    if ww>mx: ww=mx; hh=ww/asp*1.34
    env=.42+.58*np.clip(w/width,0,1)              # letters grow and shrink with the leaf
    c=.475
    X=((u-c)*L/ww+.5); 
    if flip: X=1-X
    Y=(y*L/(hh*env)+.5)+noise(rng,4,2)*.03
    gx=X*(tw-1); gy=Y*(th-1); ok=(gx>=0)&(gx<tw-1)&(gy>=0)&(gy<th-1)
    x0=np.clip(gx,0,tw-2).astype(int); y0=np.clip(gy,0,th-2).astype(int); fx=gx-x0; fy=gy-y0
    v=T[y0,x0]*(1-fx)*(1-fy)+T[y0,x0+1]*fx*(1-fy)+T[y0+1,x0]*(1-fx)*fy+T[y0+1,x0+1]*fx*fy
    return np.where(ok,v,0).astype(np.float32)
def leaf(name,seed,width,a,b,bend,N,inner,outer,vein,edge,spots=.5,curl=1.,word='',flip=False):
    rng=np.random.default_rng(seed)
    X0,X1=190,1385; L=X1-X0
    u=(xx-X0)/L; uc=np.clip(u,0,1)
    warp=noise(rng,5,3)
    midy=H/2+2.1*bend*np.sin(np.pi*np.clip(u,-.2,1.1)*.95)+warp*5
    y=(yy-midy)/L; ay=np.abs(y); side=np.sign(y)
    peak=a/(a+b); prof=uc**a*(1-uc)**b/(peak**a*(1-peak)**b)
    asym=1+.05*side
    # veins sweep toward the tip and curve up at the margin
    w1=noise(rng,7,3)*.009
    phase=(u-ay*.62-ay**2*1.5+w1+(side>0)*.035)*N
    fr=phase-np.floor(phase)
    saw=(fr**1.6)
    fine=(phase*3)-np.floor(phase*3)
    edgeN=noise(rng,9,3)
    w=width*prof*asym*(1+.05*edgeN)+ (saw*.011+fine*.004-.006)*np.clip(prof*1.5,0,1)
    d=(w-ay)*L   # px inside the margin
    alpha=np.clip(d/1.6+.5,0,1)*((u>0)&(u<1))
    rel=np.clip(ay/(w+1e-6),0,1.2)
    vd=np.minimum(fr,1-fr)/N*L*.86           # px from nearest side vein
    vw=(3.6*(1-rel*.72))*(1-uc*.45)
    sv=np.exp(-(vd/vw)**2)
    mw=7.5*(1-uc*.82)
    mv=np.exp(-((ay*L)/mw)**2)
    ter=(ay*L/21+noise(rng,14,2)*1.1+phase*.5); tf=ter-np.floor(ter); tv=np.exp(-((np.minimum(tf,1-tf))/.07)**2)
    c1=cells(rng,17); ret=np.exp(-(c1/.09)**2)
    # relief
    puff=np.sin(np.pi*np.clip(fr,0,1))**.7*np.clip(rel*2.2,0,1)
    n1=noise(rng,4,3)
    hgt=puff*9 - sv*3.5 - mv*7 - tv*1.1 - ret*.7 + noise(rng,40,3)*1.6
    hgt+=curl*(ay*L*.34 + 26*np.sin(u*9+side*1.3+n1*2)*rel**2 + n1*30)
    ink=write(word,u,y,L,w,width,flip,rng) if word else np.zeros((H,W),np.float32)
    green=not name.split('/')[-1].startswith(('yellow','lime'))
    hgt=hgt-blur(ink,2.2)*4.5 if word else hgt     # pressed slightly into the leaf
    gy,gx=np.gradient(blur(hgt,1.4) if False else hgt)
    nz=1/np.sqrt(1+gx**2+gy**2); lx,ly,lz=-.42,-.62,.66
    dif=np.clip((-gx*lx*-1*-1-gy*ly*-1*-1+lz)*nz,0,1.3)
    hx,hy,hz=-.23,-.34,.91; spec=np.clip((-gx*hx-gy*hy+hz)*nz,0,1)**26
    # colour: older colour at the margin and in patches, fresher along the veins
    pn=noise(rng,5,5)
    m=sm(.15,1.0,rel*.75+pn*.75+.12)
    m=np.clip(m-sv*.22-mv*.3,0,1)[...,None]
    c=lambda h:(np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255)**2.2
    col=c(inner)*(1-m)+c(outer)*m
    col*=(1+noise(rng,26,4)*.22)[...,None]
    vv=np.clip(sv*.62+mv*.95+tv*.13+ret*.1,0,1)[...,None]
    col=col*(1-vv)+c(vein)*vv
    # browned margin and freckles
    br=np.clip(np.exp(-np.clip(d,0,None)/(9+10*np.clip(edgeN+.4,0,1.4)))*.85,0,1)[...,None]
    fk=noise(rng,60,2); big=noise(rng,18,3)
    fr2=(sm(.52,.7,fk)*.55*spots+sm(.5,.62,big)*.5*spots)[...,None]
    e=c(edge); col=col*(1-br)+e*br; col=col*(1-fr2)+e*fr2
    if word:
        wet=np.clip(blur(ink,7)-ink*.0,0,1)
        k=(ink*(.96+.04*noise(rng,30,3))*(1-.08*sv-.10*mv-.05*tv))[...,None]
        tint=c('fff6cf') if green else c('1f0c02')
        halo=(np.clip(blur(ink,6)-ink,0,1)*(.55 if green else .10))[...,None]
        col=col*(1-halo)+col*.25*halo if green else col*(1-halo)+c('7a4210')*halo
        col=col*(1-k)+tint*k
    light=.30+.95*dif
    out=col*light[...,None]+spec[...,None]*np.array([1,.97,.86])*.10
    # stem
    sx=np.clip((xx-28)/(X0+30-28),0,1); sy=H/2+bend*np.sin(np.pi*.0)+34*(1-sx)**1.7+bend*.12*sx
    sy=np.where(xx<X0,sy,midy); th=5.2+4.5*(1-sx)**3
    ds=(yy-sy)
    sa=np.clip(th-np.abs(ds)+.5,0,1)*((xx>28)&(xx<X0+30))
    sc=c(vein)*.75*(.55+.6*np.clip(.6-ds/th*.6,0,1.2))[...,None]
    A=np.maximum(alpha,sa); out=out*alpha[...,None]+sc*(1-alpha)[...,None]
    rgb=np.clip(out,0,1)**(1/2.2)
    im=np.dstack([rgb*A[...,None],A]); im=Image.fromarray((im*255).astype(np.uint8),'RGBA')
    im=im.resize((W//3,H//3),Image.BOX); q=np.asarray(im).astype(np.float32); al=q[...,3:]/255
    q[...,:3]=np.where(al>0,q[...,:3]/np.maximum(al,1e-3),0); im=Image.fromarray(np.clip(q,0,255).astype(np.uint8),'RGBA')
    im=im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
    im=im.crop((0,28,480,240)); im.save(name+'.webp',quality=82,method=6,alpha_quality=90); return im
S=[('forest',3,.205,.62,.80,26,10,'3f7a34','275a2c','b9cf86','55501e',.3),
('green',5,.2,.6,.8,-24,10,'62962f','44781f','cfd884','665c20',.35),
('lime',11,.18,.55,.78,-22,11,'a3bf3a','7fa52c','e9efac','78702a',.4),
('olive',58,.175,.6,.76,24,11,'7f8d35','5f6d28','d6d497','5f4d1c',.5),
('sage',47,.195,.58,.80,20,10,'5d8f5c','3f7350','c6dcb0','56592c',.35),
('yellow',21,.195,.60,.82,24,10,'f4d24a','e6bd30','fbeeb0','9a7424',.4)]
base={x[0]:x for x in S}
def mk(out,b,word='',flip=False,seed=0,wide=1.):
    x=base[b]; return leaf('g/'+out,x[1]+seed,x[2]*wide,*x[3:7],*x[7:11],spots=x[11]*(.6 if word else 1),word=word,flip=flip)
ims=[mk(*a) for a in [
 ('yellow-rck-campaign','yellow','RCK Campaign',False,0,1.04),
 ('lime-donate-now','lime','Donate now',True,0,1.12),
 ('forest-together','forest','Together',True,0,1.),
 ('olive-torah','olive','Torah',False,0,1.12),
 ('sage-yachdav','sage','יחדיו',True,0,1.02),
 ('green-community','green','Community',False,0,1.),
 ('forest-donate-now','forest','Donate now',False,6,1.),
 ('yellow-torah-he','yellow','תורה',False,13,1.),
 ('green-growing','green','Growing',True,9,1.),
 ('olive-rck-campaign','olive','RCK Campaign',True,4,1.15),
 ('yellow-learning','yellow','Learning',False,30,1.),
 ('forest','forest'),('lime','lime'),('sage','sage'),('yellow','yellow')]]
sh=Image.new('RGB',(480*3,212*5),(52,62,84))
for i,im in enumerate(ims): sh.paste(im,(480*(i%3),212*(i//3)),im)
sh.save('sheet.png')
