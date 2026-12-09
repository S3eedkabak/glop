"""Extract a textured leaflet from Akiko_NAKAMURA's Tchaikovsky Rose 20220510.
Input is the GLB named in docs/ASSETS.md. Requires Pillow and NumPy.
"""
import io,json,struct,sys
import numpy as np
from PIL import Image
raw=open(sys.argv[1],'rb').read();length=struct.unpack_from('<I',raw,12)[0]
model=json.loads(raw[20:20+length]);data=raw[28+length:]
def read(i):
 a=model['accessors'][i];v=model['bufferViews'][a['bufferView']]
 n={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']];dtype={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]
 return np.ndarray((a['count'],n),dtype,buffer=data,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',n*np.dtype(dtype).itemsize),np.dtype(dtype).itemsize))
p=read(0);uv=read(2);faces=read(3).reshape(-1,3)
xy=(p-p.min(0))/p.ptp(0) if hasattr(p,'ptp') else (p-p.min(0))/np.ptp(p,axis=0)
x=xy[:,0]*300+5;y=xy[:,1]*380+25
inside=(x<104)&(y>178)&(y<244)&(y>-.42*x+199)
faces=faces[inside[faces].all(axis=1)]
ids,reindexed=np.unique(faces,return_inverse=True)
vertices=p[ids].copy();tex=uv[ids].astype('<f4')
_,_,axes=np.linalg.svd(vertices-vertices.mean(0),full_matrices=False)
local=(vertices-vertices.mean(0))@axes.T
if np.corrcoef(local[:,0],vertices[:,0])[0,1]>0:local[:,0]*=-1
local[:,0]-=local[:,0].min();scale=local[:,0].max();local/=scale
base=local[local[:,0]<.05].mean(0);local[:,1:]-=base[1:]
# x is blade length, y is the raised midrib, z is transverse width.
local=local[:,[0,2,1]].astype('<f4')
v=model['bufferViews'][model['images'][0]['bufferView']]
im=Image.open(io.BytesIO(data[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB')
box=(*np.maximum(0,(tex.min(0)*im.size).astype(int)-3),*np.minimum(im.size,(tex.max(0)*im.size).astype(int)+4))
crop=im.crop(box);tex=(tex*im.size-box[:2])/(np.array(box[2:])-box[:2]);tex=tex.astype('<f4')
crop.thumbnail((768,768),Image.Resampling.LANCZOS)
# Neutral overscan at the edge of a scanned leaflet picks up the white flower.
# Preserve local detail while restoring chlorophyll to these pale texels.
v=np.asarray(crop,dtype=float)/255
lum=v@np.array([.3,.58,.12]);neutral=np.clip((v[:,:,0]/(v[:,:,1]+.01)-.82)*4+.18,0,1)*np.clip((lum-.34)*4,0,1)
green=np.minimum(lum,.69)[:,:,None]*np.array([.67,.88,.47])
crop=Image.fromarray(np.uint8(255*np.clip(v*(1-neutral[:,:,None])+green*neutral[:,:,None],0,1)))
out=io.BytesIO();crop.save(out,'JPEG',quality=92)
parts=[local.tobytes(),tex.tobytes(),reindexed.astype('<u2').tobytes(),out.getvalue()];buf=bytearray();views=[]
for part in parts:
 views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(part)});buf.extend(part);buf.extend(bytes((-len(buf))%4))
doc={'asset':{'version':'2.0','extras':{'author':'Akiko_NAKAMURA','license':'CC BY 4.0','source':'https://sketchfab.com/3d-models/48ed9064870c4f339b7d708d72641b04','modifications':'Leaflet isolated, normalized and texture cropped.'}},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'TEXCOORD_0':1},'indices':2,'material':0}]}],'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.8,'baseColorTexture':{'index':0}}}],'textures':[{'source':0}],'images':[{'bufferView':3,'mimeType':'image/jpeg'}],'buffers':[{'byteLength':len(buf)}],'bufferViews':views,'accessors':[{'bufferView':0,'componentType':5126,'count':len(local),'type':'VEC3','min':local.min(0).tolist(),'max':local.max(0).tolist()},{'bufferView':1,'componentType':5126,'count':len(tex),'type':'VEC2'},{'bufferView':2,'componentType':5123,'count':reindexed.size,'type':'SCALAR'}]}
meta=json.dumps(doc,separators=(',',':')).encode();meta+=b' '*((-len(meta))%4)
open('public/models/rose-leaf.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(meta)+len(buf))+struct.pack('<I4s',len(meta),b'JSON')+meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
