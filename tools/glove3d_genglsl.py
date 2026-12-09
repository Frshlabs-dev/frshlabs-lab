import re
src=open('sdf2.py').read()
body=src[src.index('def MAP'):src.index('def render')]
def V(u,v,d=0):return ((u-230)/100,-(v-60)/100,d/100)
f=lambda x:('%.4f'%x).rstrip('0').rstrip('.') if '.' in '%.4f'%x else '%g'%x
def vec(t):return 'vec3(%s)'%','.join(f(float(c)) for c in t)
def chain(name,pts,rs,k):
    out=[]
    for i in range(len(pts)-1):
        c='cap(p,%s,%s,%s,%s)'%(vec(V(*pts[i])),vec(V(*pts[i+1])),f(rs[i]/100),f(rs[i+1]/100))
        out.append(('float %s=%s;'%(name,c)) if i==0 else '%s=smin(%s,%s,%s);'%(name,name,c,f(k)))
    return ''.join(out)
g=''
for nm,var in (('ix','ix'),('th','th'),('mid','mi'),('rin','ri'),('pin','pi')):
    m=re.search(r'%s=chain\(p,(\[.*?\]),(\[.*?\]),([\d.]+)\)'%nm,body);g+=chain(var,eval(m[1]),eval(m[2]),float(m[3]))
m=re.search(r'palm=ell\(p,V\(([^)]*)\),\(([^)]*)\)\)',body);g+='float pa=ell(p,%s,%s);'%(vec(V(*eval(m[1]))),vec(eval(m[2])))
m=re.search(r'd=smin\(smin\(smin\(smin\(ix,th,([\d.]+)\),mid,([\d.]+)\),rin,([\d.]+)\),pin,([\d.]+)\)',body)
g+='float d=smin(smin(smin(smin(ix,th,%s),mi,%s),ri,%s),pi,%s);'%m.groups()
g+='d=smin(d,pa,%s);'%re.search(r'smin\(d,palm,([\d.]+)\)',body)[1]
kb=re.search(r'for \(u,v,dd,r\) in (\(\(.*?\)\)):\s*\n\s*d=smin\(.*?-r,([\d.]+)\)',body)
for (u,v,dd,r) in eval(kb[1]):g+='d=smin(d,length(p-%s)-%s,%s);'%(vec(V(u,v,dd)),f(r),kb[2])
kf=re.search(r'for \(u,v,r\) in (\(\(.*?\)\)):\s*\n\s*d=smin\(.*?-r,([\d.]+)\)',body)
for (u,v,r) in eval(kf[1]):g+='d=smin(d,length(p-%s)-%s,%s);'%(vec(V(u,v,4)),f(r),kf[2])
g+='d=smin(d,cap(p,%s,%s,.62,.62),.14);'%(vec(V(320,92,-10)),vec(V(410,104,-10)))
g+='return max(d,dot(p-%s,vec3(.996,-.09,0.)));'%vec(V(412,98,-10))
open('map.glsl','w').write('float map0(vec3 p){'+g+'}')
print(len(g))
