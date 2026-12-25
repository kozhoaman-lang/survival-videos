"""step 1: cut the monsters out of public game frames with SAM (pip install "rembg[cpu]") -> work/cut"""
import numpy as np, sys, os, urllib.request
from PIL import Image, ImageDraw
from rembg import new_session, remove
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'work/')
B={ # file, box in 1000-space
'VULTURE':('ref/aGbXmTbTGME_maxresdefault',(230,392,372,558)),
'PIG':('ref/xCMW1NEQU6w_maxresdefault',(160,10,440,285)),
'PIGb':('ref/WywiL4XiZ30_maxresdefault',(340,105,510,325)),
'SLIME':('ref/_DjowgOGWrg_maxresdefault',(5,8,335,273)),
'SLIMEb':('ref/7GZKbEUlv-c_maxres1',(634,226,762,334)),
'WOLF':('ref/q_lDJhn_qIQ_maxresdefault',(252,10,350,170)),
'WOLFb':('ref/Oa9LfpTt4RI_maxres2',(340,35,565,560)),
'HORSE':('ref/q_lDJhn_qIQ_maxres2',(208,175,512,470)),
'HIPPO':('ref/DHY9p_JGhUs_maxres1',(285,35,640,545)),
'HIPPOb':('ref/dOR8d1i9Voo_maxresdefault',(528,192,728,358)),
'FROG':('ref/dOR8d1i9Voo_maxres1',(245,52,580,508)),
'LION':('ref/dOR8d1i9Voo_maxresdefault',(768,192,932,352)),
'DEER':('ref/dOR8d1i9Voo_maxresdefault',(265,188,458,374)),
'RHINO':('ref/dOR8d1i9Voo_maxresdefault',(12,378,228,538)),
'RHINOb':('ref/NPgjz5xnGkg_maxres1',(350,45,780,350)),
'GORILLA':('ref/SSfabqEZrmg_maxresdefault',(255,80,525,450)),
'CAT':('ref/7GZKbEUlv-c_maxres2',(505,133,665,535)),
'FISH':('ref/7GZKbEUlv-c_maxres1',(765,415,895,524)),
'FISHb':('ref/7GZKbEUlv-c_maxres3',(505,218,680,440)),
'OCTO':('ref/q_lDJhn_qIQ_maxresdefault',(808,190,1000,376)),
'OCTOb':('ref/aGbXmTbTGME_maxres3',(300,130,700,440)),
}
EXTRA={'LION':[(475,797),(570,800),(712,734),(807,766),(500,900)],'WOLF':[(273,778),(521,746),(455,640),(290,860),(560,850)]}
os.makedirs(R+'cut',exist_ok=True); os.makedirs(R+'ref',exist_ok=True)
sam=new_session('sam',sam_model='sam_vit_b_01ec64',sam_quant=True)
names=sys.argv[1:] or list(B)
for n in names:
    f,b=B[n]
    if not os.path.exists(R+f+'.jpg'):
        v,k=os.path.basename(f).rsplit('_',1); urllib.request.urlretrieve(f'https://i.ytimg.com/vi/{v}/{k}.jpg',R+f+'.jpg')
    im=Image.open(R+f+'.jpg').convert('RGB'); k=im.width/1000
    b=[q*k for q in b]; m=.18*max(b[2]-b[0],b[3]-b[1])
    c=[max(0,b[0]-m),max(0,b[1]-m),min(im.width,b[2]+m),min(im.height,b[3]+m)]
    s=min(6,1000/max(c[2]-c[0],c[3]-c[1]))
    cr=im.crop([round(q) for q in c]); cr=cr.resize((round(cr.width*s),round(cr.height*s)),3)
    bb=[(b[0]-c[0])*s,(b[1]-c[1])*s,(b[2]-c[0])*s,(b[3]-c[1])*s]
    mk=remove(cr,session=sam,only_mask=True,sam_prompt=[{'type':'rectangle','data':bb,'label':2}]+[{'type':'point','data':list(p),'label':1} for p in EXTRA.get(n,[])])
    cr.save(R+f'cut/{n}_rgb.png'); mk.convert('L').save(R+f'cut/{n}_m.png'); print(n,cr.size,np.mean(np.array(mk)>128).round(2),flush=True)
