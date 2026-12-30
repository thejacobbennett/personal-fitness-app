import numpy as np
v=[];faces={};g=''
for l in open('/tmp/base.obj'):
 if l.startswith('v '):v.append(list(map(float,l.split()[1:])))
 if l.startswith('g '):g=l.split()[1]
 if l.startswith('f '):
  faces.setdefault(g,[]).append([int(i.split('/')[0])-1 for i in l.split()[1:]])
def model(s):
 a=np.array(v)
 for m in ['african','asian','caucasian','universal']:
  t=np.loadtxt('/tmp/'+m+'-'+s+'-young'+('-maxmuscle-averageweight' if m=='universal' else '')+'.target')
  a[t[:,0].astype(int)]+=t[:,1:]*(.95 if m=='universal' else 1/3)
 return a
# CC0 MakeHuman assets from makehumancommunity/makehuman, makehuman/data/3dobjs/base.obj
# and targets/macrodetails/*.target. Put inputs in /tmp and run from repo root.
from scipy.spatial.transform import Rotation
for s in ['male','female']:
 a=model(s)
 f=s=='female'
 shoulder=np.array([1.54,4.45,.2] if f else [1.87,5.6,.18])
 elbow=np.array([3.1,2.72,.24] if f else [3.52,3.71,.16])
 hand=np.array([4.2,1.59,1.64] if f else [4.86,2.42,2.08])
 p=a.copy();p[:,0]=abs(p[:,0])
 x,y,z=p.T
 def smooth(x):
  x=x.clip(0,1);return (3-2*x)*x*x
 weight=smooth((x-shoulder[0]+.5)/1.15)
 weight[y<shoulder[1]-1.45]=(x[y<shoulder[1]-1.45]>2.25)
 weight[y<-.1]=0
 def rot(d,t):
  return Rotation.align_vectors(np.array(t)/np.linalg.norm(t),d/np.linalg.norm(d))[0]
 r=rot(elbow-shoulder,[.21,-1,.02])
 e=shoulder+r.apply(elbow-shoulder)
 q=shoulder+r.apply(p-shoulder)
 r2=rot(hand-elbow,[.1,-1,.12])
 b=e+r2.apply(p-elbow)
 w=smooth(((p-elbow)@((hand-shoulder)/np.linalg.norm(hand-shoulder))+.55)/1.1)
 q=q+(b-q)*w[:,None]
 out=p+(q-p)*weight[:,None];out[:,0]*=np.sign(a[:,0])
 # soften clothing contours
 for k in range(3):
  fs=np.array(faces['body']);ids=fs.flatten();other=np.roll(fs,1,1).flatten()
  mean=np.zeros_like(out);np.add.at(mean,ids,out[other]);mean/=np.maximum(1,np.bincount(ids,minlength=len(a)))[:,None]
  mask=(weight==0)&(y<(.45 if f else 1.45))&(y>(-1.85 if f else -.95))
  if f:mask|=(weight==0)&(y>2.9)&(y<4.4)
  out[mask]=mean[mask]
 inds=[]
 for g in ['body','helper-l-eye','helper-r-eye']:
  for face in faces[g]:
   for i in range(2,len(face)):inds.extend([face[0],face[i-1],face[i]])
 idx,inv=np.unique(inds,return_inverse=True)
 buf=np.column_stack((out,weight))[idx].astype('<f')
 with open(s+'.bin','wb') as file:
  file.write(np.array([len(idx)],dtype='<u4').tobytes());file.write(buf.tobytes());file.write(inv.astype('<u2').tobytes())
 print(s,e,out[idx].min(0),out[idx].max(0))
