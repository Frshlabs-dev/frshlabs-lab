import numpy as np
from PIL import Image
import sdf
cap,smin=sdf.cap,sdf.smin
def V(u,v,d=0):return ((u-230)/100,-(v-60)/100,d/100)
def ell(p,c,r):
    c=np.array(c);r=np.array(r);q=(p-c)/r;k0=np.linalg.norm(q,axis=1);k1=np.linalg.norm(q/r,axis=1);return k0*(k0-1)/np.maximum(k1,1e-6)
def chain(p,pts,rs,k=.02):
    d=None
    for i in range(len(pts)-1):
        c=cap(p,V(*pts[i]),V(*pts[i+1]),rs[i]/100,rs[i+1]/100); d=c if d is None else smin(d,c,k)
    return d
def MAP(p):
    ix=chain(p,[(250,30,-6),(185,22,-4),(120,20,-2),(60,19,0),(14,20,0)],[17,14.5,13,12,11],.04)
    th=chain(p,[(265,60,6),(200,54,18),(140,47,22),(122,46,20)],[24,22,19,16],.04)
    mid=chain(p,[(255,92,-4),(148,90,0),(136,90,14),(150,88,24)],[25,24,22,19],.05)
    rin=chain(p,[(255,122,-6),(158,121,-2),(148,121,12),(160,119,20)],[22,22,20,17],.05)
    pin=chain(p,[(255,146,-8),(190,146,-6),(180,146,6),(190,144,12)],[18,18,16,14],.05)
    palm=ell(p,V(275,85,-8),(.6,.7,.36))
    d=smin(smin(smin(smin(ix,th,.06),mid,.05),rin,.06),pin,.06)
    d=smin(d,palm,.1)
    cuff=cap(p,V(320,92,-8),V(410,104,-8),.6,.6)
    d=smin(d,cuff,.12)
    n=np.array([.996,-.09,0.]);o=np.array(V(412,98,-8))
    return np.maximum(d,(p-o)@n)
def render(M,PR=0,N=260):
    old=sdf.MAP; sdf.MAP=MAP
    try: return sdf.render(0,PR,N,M=M)
    finally: sdf.MAP=old
def fitimg():
    im=render(np.eye(3),0,600); a=np.asarray(im)[...,3]>100; bb=im.getbbox(); im=im.crop(bb)
    ref=Image.open('/tmp/pt_flat_full.png'); ref=ref.resize((round(ref.width*im.height/ref.height),im.height))
    ra=np.asarray(ref)[...,3]>100
    out=Image.new('RGBA',(max(im.width,ref.width),im.height),(10,12,0,255)); out.alpha_composite(im)
    o=np.asarray(out).copy(); w=min(ra.shape[1],o.shape[1])
    import scipy.ndimage as nd
    edge=ra^nd.binary_erosion(ra,iterations=2)
    o[:,:w][edge[:,:w]]=[255,0,0,255]
    Image.fromarray(o).save('/tmp/fit2.png')
if __name__=='__main__':
    fitimg()

    pass
if False:
    im=render(np.eye(3),0,420); bb=im.getbbox(); im=im.crop(bb)
    ref=Image.open('/tmp/pt_flat_full.png'); ref.thumbnail((10000,im.height))
    S=Image.new('RGBA',(max(im.width,ref.width),im.height*2+10),(10,12,0,255))
    S.alpha_composite(ref,(0,0)); S.alpha_composite(im,(0,im.height+10)); S.save('/tmp/fit.png'); print(im.size,ref.size)

TEX=np.asarray(Image.open('/home/claude/g3d/tex.png')).astype(float)/255
def texs(q):
    u=(q[:,0]*100+230)/423*(TEX.shape[1]-1); v=(-q[:,1]*100+60)/166*(TEX.shape[0]-1)
    u=np.clip(u,0,TEX.shape[1]-1);v=np.clip(v,0,TEX.shape[0]-1)
    x0=np.floor(u).astype(int);y0=np.floor(v).astype(int);x1=np.minimum(x0+1,TEX.shape[1]-1);y1=np.minimum(y0+1,TEX.shape[0]-1);fx=(u-x0)[:,None];fy=(v-y0)[:,None]
    return TEX[y0,x0]*(1-fx)*(1-fy)+TEX[y0,x1]*fx*(1-fy)+TEX[y1,x0]*(1-fx)*fy+TEX[y1,x1]*fx*fy
def rtex(M,PR=0,N=260,dist=9.,foc=2.6):
    Mt=M.T
    ys,xs=np.mgrid[0:N,0:N];uv=np.stack([(xs-N/2)/N,-(ys-N/2)/N],-1).reshape(-1,2)
    ro=np.array([0,0,dist]);rd=np.c_[uv,np.full(len(uv),-foc)];rd/=np.linalg.norm(rd,axis=1,keepdims=True)
    off=np.array([0,0,-PR*.35])
    d0=np.zeros(len(rd));hit=np.zeros(len(rd),bool);mind=np.full(len(rd),9.);act=np.ones(len(rd),bool)
    for i in range(120):
        idx=np.nonzero(act)[0]
        if not len(idx):break
        p=ro+rd[idx]*d0[idx,None];q=(p-off)@Mt.T;h=MAP(q)*.9
        mind[idx]=np.minimum(mind[idx],h);hh=h<.001;hit[idx[hh]]=True;act[idx[hh]]=False
        d0[idx]+=h;act[idx[d0[idx]>dist*2]]=False
    col=np.zeros((len(rd),3));al=np.zeros(len(rd))
    idx=np.nonzero(hit)[0]
    if len(idx):
        p=ro+rd[idx]*d0[idx,None];q=(p-off)@Mt.T;e=.0015
        nl=np.stack([MAP(q+np.array(v)*e)-MAP(q-np.array(v)*e) for v in ((1,0,0),(0,1,0),(0,0,1))],1);nl/=np.linalg.norm(nl,axis=1,keepdims=True)
        n=nl@M.T;L=np.array([-.45,.6,.65]);L/=np.linalg.norm(L)
        # procedural latex shade (world light) and the same in the reference pose (local normal) -> relight ratio
        def sh(nn):return .42+.58*np.clip(nn@L*.6+.4,0,1)
        tex=texs(q)
        w=np.clip(np.abs(nl[:,2])*1.6-.25,0,1)[:,None]   # how well the side photo covers this surface
        proc=np.array([.93,.935,.94])*sh(n)[:,None]
        relit=np.clip(tex*(sh(n)/sh(nl))[:,None],0,1)
        c=relit*w+proc*(1-w)
        V=-rd[idx];fr=(1-np.clip((n*V).sum(1),0,1))**3
        c=c*(1-.25*fr[:,None])
        col[idx]=np.clip(c,0,1);al[idx]=1
    miss=~hit;e=np.clip((.015-mind[miss])/.015,0,1);col[miss]=.45;al[miss]=e*.7
    img=np.dstack([col.reshape(N,N,3)*255,(al.reshape(N,N)*255)]).astype(np.uint8)
    return Image.fromarray(img,'RGBA')
