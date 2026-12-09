import json,numpy as np,trimesh,struct
d=json.load(open('/tmp/posed.json'));K=22.0
meshes=[]
for p in d['parts']:
    v=np.array(p['pos']).reshape(-1,3)*K;f=np.array(p['idx']).reshape(-1,3)
    m=trimesh.Trimesh(v,f,process=True);m.merge_vertices(merge_tex=True,merge_norm=True)
    if p['skin']:
        m=m.subdivide_loop(1);trimesh.smoothing.filter_taubin(m,iterations=3)
    meshes.append(m)
M=trimesh.util.concatenate(meshes)
print('verts',len(M.vertices),'faces',len(M.faces))
# ambient occlusion: hemisphere rays per vertex
v=M.vertices;n=M.vertex_normals
rng=np.random.default_rng(1);R=24
dirs=rng.normal(size=(R,3));dirs/=np.linalg.norm(dirs,axis=1,keepdims=True)
occ=np.zeros(len(v))
try:
    from trimesh.ray.ray_pyembree import RayMeshIntersector as RI;print('embree')
except Exception:
    from trimesh.ray.ray_triangle import RayMeshIntersector as RI
ri=RI(M)
import time;t=time.time()
for dv in dirs:
    dd=np.where(((n@dv)<0)[:,None],-dv,dv)
    o=v+n*0.01
    hit=ri.intersects_any(o,dd)
    occ+=hit
print('ao s',time.time()-t)
ao=1-occ/R*0.9
lo=v.min(0);hi=v.max(0);sc=(hi-lo)/65535
q=np.round((v-lo)/sc).astype('<u2')
buf=struct.pack('<II',len(v),len(M.faces))+np.r_[lo,sc].astype('<f4').tobytes()+q.tobytes()+(np.clip(ao,0,1)*255).astype('u1').tobytes()
if len(buf)%2:buf+=b'\0'
assert len(v)<65536
buf+=M.faces.astype('<u2').tobytes()
open('/home/claude/plugin/frshlabs-lab/assets/img/glove.bin','wb').write(buf);print(len(buf))
tip=np.array(d['tip'])*K;print('TIP',tip.round(3).tolist(),'QS',d['QS'],'QF',d['QF'])
