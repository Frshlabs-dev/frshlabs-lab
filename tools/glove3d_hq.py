import sys;sys.path.insert(0,'/home/claude/g3d')
import numpy as np, sdf2
from PIL import Image
BASE=sdf2.MAP
def MAPW(p):
    d=BASE(p)
    # latex wrinkles: fine folds, stronger across the knuckles and the cuff
    x,y,z=p[:,0],p[:,1],p[:,2]
    knk=np.exp(-((x-.12)/.18)**2)+.6*np.exp(-((x+.8)/.12)**2)
    cuf=np.clip((x-.8)/.5,0,1)
    w=np.sin(46*x+5*np.sin(5*y+2*z))*(.0012*knk)+np.sin(14*(x*.55+y*.85)+2.5*np.sin(7*z))*.0045*cuf
    return d+w
def softsh(q,L,M):
    # march toward the light in model space
    Lm=L@M  # world->model: M^T L
    res=np.ones(len(q));t=np.full(len(q),.03)
    for i in range(28):
        h=MAPW(q+Lm*t[:,None]);res=np.minimum(res,9*h/t);t+=np.clip(h,.02,.25)
    return np.clip(res,0,1)
def render(M,PR=0,N=400,dist=13.,foc=2.6,tex=True):
    Mt=M.T
    ys,xs=np.mgrid[0:N,0:N];uv=np.stack([(xs-N/2)/N,-(ys-N/2)/N],-1).reshape(-1,2)
    ro=np.array([0,0,dist]);rd=np.c_[uv,np.full(len(uv),-foc)];rd/=np.linalg.norm(rd,axis=1,keepdims=True)
    off=np.array([0,0,-PR*.35])
    d0=np.zeros(len(rd));hit=np.zeros(len(rd),bool);mind=np.full(len(rd),9.);act=np.ones(len(rd),bool)
    for i in range(140):
        idx=np.nonzero(act)[0]
        if not len(idx):break
        p=ro+rd[idx]*d0[idx,None];q=(p-off)@Mt.T;h=MAPW(q)*.85
        mind[idx]=np.minimum(mind[idx],h);hh=h<.0008;hit[idx[hh]]=True;act[idx[hh]]=False
        d0[idx]+=h;act[idx[d0[idx]>dist*2]]=False
    col=np.zeros((len(rd),3));al=np.zeros(len(rd))
    idx=np.nonzero(hit)[0]
    p=ro+rd[idx]*d0[idx,None];q=(p-off)@Mt.T;e=.0012
    nl=np.stack([MAPW(q+np.array(v)*e)-MAPW(q-np.array(v)*e) for v in ((1,0,0),(0,1,0),(0,0,1))],1);nl/=np.linalg.norm(nl,axis=1,keepdims=True)
    n=nl@M.T;V=-rd[idx]
    L=np.array([-.5,.65,.6]);L/=np.linalg.norm(L)
    ndl=n@L
    sh=softsh(q+nl*.004,L,M)
    o=np.zeros(len(idx));s=1
    for k in range(1,7):hk=.025*k;o+=(hk-MAPW(q+nl*hk))*s;s*=.72
    ao=np.clip(1-2.6*o,0,1)
    wrap=np.clip((ndl+.45)/1.45,0,1)
    diff=wrap*(.35+.65*sh)
    H=L[None,:]+V;H/=np.linalg.norm(H,axis=1,keepdims=True);nh=np.clip((n*H).sum(1),0,1)
    spec=(.10*nh**10+.22*nh**70)*sh
    fr=(1-np.clip((n*V).sum(1),0,1))
    sky=np.clip(n[:,1]*.5+.5,0,1)
    base=np.array([.955,.957,.962]);shade_col=np.array([.62,.64,.68])
    lit=(diff[:,None]*base+(1-diff[:,None])*shade_col*.85)
    lit=lit*(.78+.22*sky[:,None])*(.45+.55*ao[:,None])+spec[:,None]
    lit=lit*(1-.28*fr[:,None]**3)
    if tex:
        tx=sdf2.texs(q)
        w=np.clip(np.abs(nl[:,2])*2.2-.9,0,1)[:,None]*.55
        lum=tx.mean(1,keepdims=True)
        detail=np.clip(lum/ (np.median(lum)+1e-6),0.75,1.12)
        lit=lit*(1-w+w*detail)
    col[idx]=np.clip(lit,0,1);al[idx]=1
    miss=~hit;eg=np.clip((.012-mind[miss])/.012,0,1);col[miss]=.5;al[miss]=eg*.6
    img=np.dstack([col.reshape(N,N,3)*255,(al.reshape(N,N)*255)]).astype(np.uint8)
    return Image.fromarray(img,'RGBA')
if __name__=='__main__':
    import sdf
    from scipy.spatial.transform import Rotation as Rr, Slerp
    QS=[0,0,-0.358368,0.93358];QF=[-0.557208,0.557208,0.435338,0.435338]
    sl=Slerp([0,1],Rr.from_quat([QS,QF]))
    H=300;tiles=[]
    cur=Image.open('/home/claude/plugin/frshlabs-lab/assets/img/cursor-glove.png').convert('RGBA');tiles.append(cur.resize((round(cur.width*2.4),round(cur.height*2.4))))
    for t in (0,.5,1):
        im=render(sl([t]).as_matrix()[0],0,640);im=im.crop(im.getbbox());im.thumbnail((H,H));tiles.append(im)
    S=Image.new('RGBA',(sum(i.width+24 for i in tiles)+10,H+10),(10,12,0,255));x=12
    for im in tiles:S.alpha_composite(im,(x,(H-im.height)//2+5));x+=im.width+24
    S.save('/tmp/hq.png')
