import sys;sys.path.insert(0,'/home/claude/g3d')
import numpy as np, hq, trimesh, fast_simplification
from skimage.measure import marching_cubes
s=.014
xs=np.arange(-2.45,2.05,s);ys=np.arange(-1.25,.85,s);zs=np.arange(-.85,.6,s)
G=np.stack(np.meshgrid(xs,ys,zs,indexing='ij'),-1).reshape(-1,3)
D=np.concatenate([hq.MAPW(G[i:i+400000]) for i in range(0,len(G),400000)]).reshape(len(xs),len(ys),len(zs))
v,f,n,_=marching_cubes(D,0,spacing=(s,s,s));v+=[xs[0],ys[0],zs[0]]
print('raw',len(v),len(f))
m=trimesh.Trimesh(v,f[:,::-1] if False else f,process=True)
vs,fs=fast_simplification.simplify(m.vertices,m.faces,target_reduction=0.82)
m=trimesh.Trimesh(vs,fs,process=True);trimesh.smoothing.filter_taubin(m,iterations=6)
print('simp',len(m.vertices),len(m.faces),m.is_watertight, m.volume)
m.export('/tmp/glove.ply')
