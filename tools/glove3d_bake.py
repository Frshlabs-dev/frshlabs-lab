import sys;sys.path.insert(0,'/home/claude/g3d')
import numpy as np, hq, trimesh, fast_simplification, base64, struct
m=trimesh.load('/tmp/glove.ply')
vs,fs=fast_simplification.simplify(m.vertices,m.faces,target_reduction=0.42)
m=trimesh.Trimesh(vs,fs,process=True);trimesh.smoothing.filter_taubin(m,iterations=4)
v=m.vertices;n=m.vertex_normals
# baked ambient occlusion from the distance field (cavities between fingers, under the thumb)
o=np.zeros(len(v));s=1.
for k in range(1,9):
    h=.03*k;o+=(h-hq.MAPW(v+n*h))*s;s*=.75
ao=np.clip(1-2.2*o,0,1)**1.2
print(len(v),len(m.faces),ao.min(),ao.mean())
lo=v.min(0);hi=v.max(0);sc=(hi-lo)/65535
q=np.round((v-lo)/sc).astype('<u2')
buf=struct.pack('<II',len(v),len(m.faces))+np.r_[lo,sc].astype('<f4').tobytes()+q.tobytes()+(ao*255).astype('u1').tobytes()
if len(buf)%2:buf+=b'\0'
buf+=m.faces.astype('<u2').tobytes()
open('/home/claude/plugin/frshlabs-lab/assets/img/glove.bin','wb').write(buf);print(len(buf))
