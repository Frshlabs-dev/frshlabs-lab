import numpy as np
from PIL import Image
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def cap(p,a,b,ra,rb):
    a=np.array(a);b=np.array(b);pa=p-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1);return np.linalg.norm(pa-h[:,None]*ba,axis=1)-(ra+(rb-ra)*h)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def rbox(p,b,r):q=np.abs(p)-b;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def fing(p,x,k):
    a,b,c,d=(x,0,.34),(x,-.02,.66),(x,-.30,.74),(x,-.44,.52);r=.105*k
    f=cap(p,a,b,r,r*.97);f=smin(f,cap(p,b,c,r*.97,r*.93),.03);return smin(f,cap(p,c,d,r*.93,r*.9),.03)
def MAP(p):
    p=p*np.array([-1,1,1])
    palm=rbox(p-np.array([-.02,-.13,.06]),np.array([.29,.09,.2]),.2)
    ix=cap(p,(-.30,0,.32),(-.31,.03,.78),.105,.1);ix=smin(ix,cap(p,(-.31,.03,.78),(-.31,.02,1.08),.1,.093),.02);ix=smin(ix,cap(p,(-.31,.02,1.08),(-.31,0,1.28),.093,.085),.02)
    d=smin(palm,ix,.09)
    for x,k in ((-.08,1.),(.13,.98),(.31,.9)): d=smin(d,fing(p,x,k),.05)
    th=cap(p,(-.38,-.2,-.05),(-.47,-.3,.3),.14,.115);th=smin(th,cap(p,(-.47,-.3,.3),(-.24,-.4,.55),.115,.1),.03)
    d=smin(d,th,.07)
    wr=cap(p,(0,-.12,-.1),(.03,-.12,-.95),.27,.31);d=smin(d,wr,.12)
    rim=cap(p,(.03,-.12,-.9),(.03,-.12,-.95),.33,.335)
    d=smin(d,rim,.04)
    return np.maximum(d,-(p[:,2]+.95))
def render(T,PR=0,N=260,out=None,M=None):
    a=T*T*(3-2*T)
    if M is None:
        yaw=-1.57+1.57*a;tilt=.78*(1-a);roll=1.4+(.15-1.4)*a;pit=-.15+(-.1)*a
        M=rz(tilt)@ry(yaw)@rx(pit)@rz(roll)
    Mt=M.T
    ys,xs=np.mgrid[0:N,0:N];uv=np.stack([(xs-N/2)/N,-(ys-N/2)/N],-1).reshape(-1,2)
    ro=np.array([0,0,9.0]);rd=np.c_[uv,np.full(len(uv),-2.6)];rd/=np.linalg.norm(rd,axis=1,keepdims=True)
    off=np.array([0,0,-PR*.35]);sh=np.array([0,.0,0])
    d0=np.zeros(len(rd));hit=np.zeros(len(rd),bool);mind=np.full(len(rd),9.)
    act=np.ones(len(rd),bool)
    for i in range(110):
        idx=np.nonzero(act)[0]
        if not len(idx):break
        p=ro+rd[idx]*d0[idx,None];q=(p-off)@Mt.T+sh;h=MAP(q)*.9
        mind[idx]=np.minimum(mind[idx],h);hh=h<.001;hit[idx[hh]]=True;act[idx[hh]]=False
        d0[idx]+=h;act[idx[d0[idx]>9]]=False
    col=np.zeros((len(rd),3));al=np.zeros(len(rd))
    idx=np.nonzero(hit)[0]
    if len(idx):
        p=ro+rd[idx]*d0[idx,None];q=(p-off)@Mt.T+sh;e=.0015
        nl=np.stack([MAP(q+np.array(v)*e)-MAP(q-np.array(v)*e) for v in ((1,0,0),(0,1,0),(0,0,1))],1);nl/=np.linalg.norm(nl,axis=1,keepdims=True)
        n=nl@M.T;L=np.array([-.5,.6,.65]);L/=np.linalg.norm(L);V=-rd[idx];H=L+V;H/=np.linalg.norm(H,axis=1,keepdims=True)
        dif=np.clip(n@L*.6+.4,0,1);sp=np.clip((n*H).sum(1),0,1)**36;fr=(1-np.clip((n*V).sum(1),0,1))**2.5
        o=np.zeros(len(idx));s=1
        for k in range(1,6):hk=.03*k;o+=(hk-MAP(q+nl*hk))*s;s*=.7
        o=np.clip(1-2.2*o,0,1)
        c=np.array([.95,.955,.96])*(.36+.66*dif)[:,None]*(.55+.45*o)[:,None]+.28*sp[:,None]-.16*fr[:,None]
        col[idx]=np.clip(c,0,1);al[idx]=1
    miss=~hit;e=np.clip((.02-mind[miss])/.02,0,1);col[miss]=.42;al[miss]=e*.6
    img=np.dstack([col.reshape(N,N,3)*255,(al.reshape(N,N)*255)]).astype(np.uint8)
    im=Image.fromarray(img,'RGBA')
    if out: im.save(out)
    return im
if __name__=='__main__':
    S=Image.new('RGBA',(1040,260),(10,12,0,255))
    for i,(t,pp) in enumerate(((0,0),(.5,0),(1,0),(1,1))):
        S.alpha_composite(render(t,pp),(i*260,0))
    S.save('/tmp/g3d.png')
