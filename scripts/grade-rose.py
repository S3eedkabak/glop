"""Regrade the embedded texture of the optimized Bandit rose. See docs/ASSETS.md."""
import io,json,struct,sys
peony=len(sys.argv)>2 and sys.argv[2]=='peony'
import numpy as np
from PIL import Image
s=open(sys.argv[1],'rb').read()
length=struct.unpack_from('<I',s,12)[0]
doc=json.loads(s[20:20+length]); data=s[28+length:]
view=doc['bufferViews'][doc['images'][0]['bufferView']]
a=view.get('byteOffset',0); b=a+view['byteLength']
im=Image.open(io.BytesIO(data[a:b])).convert('RGB');im.thumbnail((2048,2048),Image.Resampling.LANCZOS)
rgb=np.array(im)/255; r,g,bv=rgb.transpose(2,0,1)
bright=(.40*r+.33*g+.12*bv+.15*rgb.max(axis=2))**.81
warm=np.clip(g/(r+.01),0,1)
pink=np.stack([bright*1.13,bright*(.52+.37*warm),bright*(.62+.31*warm)],axis=2)
mix=np.clip((r-g+.04)*15,0,1)[:,:,None]
rgb=rgb*(1-mix)+pink*mix
if peony:
    original=np.array(im)/255
    neutral=np.clip((original@np.array([.49,.25,.26]))**.53,0,1)
    warm=np.clip((g-bv-.022)*12,0,1)[:,:,None]
    rgb=neutral[:,:,None]*np.array([1.03,.96,.93])*(1-warm)+original*warm
out=io.BytesIO();Image.fromarray(np.uint8(np.clip(rgb,0,1)*255)).save(out,'JPEG',quality=90,optimize=True)
jpg=out.getvalue();buf=bytearray()
for i,v in enumerate(doc['bufferViews']):
 start=v.get('byteOffset',0); blob=jpg if i==doc['images'][0]['bufferView'] else data[start:start+v['byteLength']]
 v['byteOffset']=len(buf);v['byteLength']=len(blob);buf.extend(blob);buf.extend(bytes((-len(buf))%4))
doc['asset']['extras']={'title':'Rose Scan','author':'Bandit','license':'CC BY 4.0','source':'https://sketchfab.com/3d-models/48bc8f9448184489807301064d5dd538','modifications':'Simplified, recolored and animated for Floraison.'}
if peony:doc['asset']['extras']={'title':'Peony Scan','author':'jeanniehuang','license':'CC BY 4.0','source':'https://sketchfab.com/3d-models/7141040d03dd47be862414f1e4e23709','modifications':'Simplified, recolored and animated for Floraison.'}
doc['buffers'][0]['byteLength']=len(buf)
meta=json.dumps(doc,separators=(',',':')).encode();meta+=b' '*((-len(meta))%4)
with open('public/models/'+('peony' if peony else 'garden-rose')+'.glb','wb') as f:
 f.write(struct.pack('<4sII',b'glTF',2,28+len(buf)+len(meta)))
 f.write(struct.pack('<I4s',len(meta),b'JSON')+meta+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
