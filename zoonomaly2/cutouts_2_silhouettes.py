"""masks -> smooth silhouettes + colour cut-outs"""
import numpy as np, json, os
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__)); D=H+'/work/cut/'; O=H+'/photos/'
os.makedirs(O,exist_ok=True)
T=lambda w,h:min(356/w,310/h)
E={ # name: (cut, eyes on the contact sheet, eye radius in % of height, closing px)
'MONSTER VULTURE':('VULTURE',[(198,85),(217,83)],2.0,9),'MONSTER PIG':('PIGb',[(105,174),(155,174)],2.6,5),'SLIME':('SLIMEb',[(142,122),(205,122)],3.4,15),
'MONSTER WOLF':('WOLF',[(88,72),(133,72)],2.4,25),'MONSTER HORSE':('HORSE',[(237,85),(222,83)],1.9,15),'MONSTER HIPPO':('HIPPOb',[(162,120),(104,114)],2.8,15),
'FROG ZOOKEEPER':('FROG',[(163,42),(197,46)],2.0,15),'MONSTER LION':('LION',[(88,112),(60,109)],2.3,31),'MONSTER DEER':('DEER',[(206,122),(232,120)],2.2,21),
'MONSTER RHINO':('RHINO',[(108,190),(66,186)],2.6,15),'MONSTER GORILLA':('GORILLA',[(107,72),(137,72)],1.8,15),'BIG SMILE CAT':('CAT',[(74,92),(109,92)],2.0,9),
'GIANT FISH':('FISH',[(185,87),(272,87)],3.0,9),'GIGANTIC OCTOPUS':('OCTOb',[(0,0),(0,0)],1.6,9)}
meta={}
for n,(c,eyes,er,cl) in E.items():
    im=Image.open(D+c+'_rgb.png').convert('RGB'); w,h=im.size; t=T(w,h)
    if c=='OCTOb':
        l=Image.new('L',(w,h)); dd=ImageDraw.Draw(l); f=lambda p:(p[0]/2+330,p[1]/2+180)     # traced over the in-game scanner picture
        dd.polygon([f(p) for p in ((300,105),(330,110),(345,145),(395,180),(425,220),(437,300),(465,375),(505,395),(520,480),(505,600),(440,655),(300,655),(235,560),(230,400),(218,300),(230,235),(275,200))],fill=255)
        for a,b,pts in ((56,20,((260,480),(170,455),(95,450),(75,520),(100,600))),(48,12,((250,545),(180,520),(125,590),(165,695))),(50,12,((325,635),(305,715),(262,800),(190,772))),(50,12,((415,630),(438,740),(466,868))),
                        (44,18,((480,425),(540,398),(580,355))),(54,16,((495,450),(600,445),(628,520),(618,625))),(48,11,((470,635),(525,690),(600,668),(655,735),(715,812),(772,730)))):
            P=np.array(pts,float); u=np.linspace(0,1,len(P)); v=np.linspace(0,1,300)
            from scipy.interpolate import PchipInterpolator as I
            C=I(u,P)(v)
            for (x,y),q in zip(C,v):
                r=(a+(b-a)*q)/4; X,Y=f((x,y)); dd.ellipse([X-r,Y-r,X+r,Y+r],fill=255)
        m=np.asarray(l)>128
    else: m=np.asarray(Image.open(D+c+'_m.png').convert('L').resize((w,h)))>128
    if c=='OCTOb': eyes=[((298/2+330)*t,(395/2+180)*t),((372/2+330)*t,(395/2+180)*t)]
    dr=Image.fromarray((m*255).astype('uint8')); d=ImageDraw.Draw(dr); q=lambda *p:[(x/t,y/t) for x,y in p]
    if c=='SLIMEb': d.polygon(q((100,115),(72,165),(52,192),(36,218),(38,238),(66,248),(150,252),(150,190)),fill=255)
    if c=='FROG': d.ellipse([q((137,6))[0],q((205,66))[0]],fill=255); d.rectangle([0,0,w,q((0,2))[0][1]],fill=0)
    if c=='HIPPOb':
        d.rectangle([q((0,0))[0],q((400,38))[0]],fill=0); d.rectangle([q((0,232))[0],q((60,320))[0]],fill=0)
        for p in (((55,200),(62,222),(76,237),(108,247),(135,250),(149,243),(152,222),(140,190)),((212,150),(264,150),(262,212),(243,232),(245,262),(217,262),(213,205)),((260,150),(300,125),(299,195),(291,262),(265,262),(262,215))): d.polygon(q(*p),fill=255)
    if c=='LION': d.rectangle([(0,0),q((98,50))[0]],fill=0)
    if c=='DEER': d.line(q((214,100),(196,92),(164,88),(132,86)),fill=255,width=round(6/t)); 
    m=np.asarray(dr)>128
    m=nd.binary_closing(np.pad(m,60),nd.generate_binary_structure(2,1),iterations=cl//2)[60:-60,60:-60]
    m=nd.binary_fill_holes(m) if c not in('HORSE',) else m
    lb,k=nd.label(m); s=nd.sum(m,lb,range(1,k+1)); m=np.isin(lb,[i+1 for i,v in enumerate(s) if v>max(s)*.03])
    ys,xs=np.where(m); bx=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    k=1300/max(bx[3]-bx[1],(bx[2]-bx[0])*.75); pad=24
    a=Image.fromarray((m[bx[1]:bx[3],bx[0]:bx[2]]*255).astype('uint8')); sz=(round(a.width*k),round(a.height*k)); a=a.resize(sz,3)
    A=np.pad(np.asarray(a).astype(float),pad); A=nd.gaussian_filter(A,5 if c!='OCTOb' else 9); A=np.clip((A-127)*2.2+127,0,255).astype('uint8')
    si=Image.new('RGBA',(A.shape[1],A.shape[0]),(0,0,0,0)); si.putalpha(Image.fromarray(A)); si.save(O+n+'_sil.png')
    rgb=im.crop([int(v) for v in bx]).resize(sz,3).filter(ImageFilter.UnsharpMask(4,80,2)); cv=Image.new('RGB',(sz[0]+2*pad,sz[1]+2*pad)); cv.paste(rgb,(pad,pad))
    if c=='FROG':
        q0=np.asarray(cv).astype(int); dk=(q0.sum(2)<60)&(np.arange(q0.shape[0])[:,None]<q0.shape[0]*.12); q0[dk]=(176,112,52); cv=Image.fromarray(q0.astype('uint8'))
    cv.putalpha(Image.fromarray(A).filter(ImageFilter.MinFilter(5))); cv.save(O+n+'_cut.png')
    meta[n]=dict(eyes=[[(x/t-bx[0])*k+pad,(y/t-bx[1])*k+pad] for x,y in eyes],er=er/100*sz[1],pad=pad)
json.dump(meta,open(O+'meta.json','w'))
o=Image.new('RGB',(7*360,2*360),(170,170,172))
for i,n in enumerate(E):
    A=Image.open(O+n+'_sil.png').getchannel('A'); im=Image.new('RGB',A.size,(170,170,172)); im.paste((43,43,45),mask=A); d=ImageDraw.Draw(im); r=meta[n]['er']
    for x,y in meta[n]['eyes']: d.ellipse([x-r*1.7,y-r*1.7,x+r*1.7,y+r*1.7],fill=(170,20,20)); d.ellipse([x-r,y-r,x+r,y+r],fill=(255,60,50))
    im.thumbnail((350,340)); o.paste(im,(i%7*360+5,i//7*360+10)); ImageDraw.Draw(o).text((i%7*360+4,i//7*360),n,fill='black')
o.save(D+'../sil.png')

o=Image.new('RGB',(7*360,2*360),(20,20,22))
for i,n in enumerate(E):
    A=Image.open(O+n+'_cut.png'); A.thumbnail((350,340)); o.paste(A,(i%7*360+5,i//7*360+10),A)
o.save(D+'../cuts.png')
