import {Color, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Mesh} from 'three';
import {leaf,stem,stemMaterial} from './foliage';
import {random} from './math';

export function fillers(side:number,seed:number){
  const g=new Group(),rng=random(seed),branches=[],leaves=[], points:Vector3[]=[];
  const base=new Vector3(0,-1.80,-.28);
  const end=new Vector3(side*1.6,1.82,-.77);
  const trunk=stem(base,new Vector3(side*.4,-.54,-.48),new Vector3(side*1.42,1.24,-.64),end,.012);
  branches.push(trunk.mesh.geometry);
  for(let n=0;n<9;n++){
    const t=.38+.067*n,origin=trunk.curve.getPoint(t), sign=n%2?1:-1;
    const dest=origin.clone().add(new Vector3(side*(.15+sign*.25),.34+rng()*.28,.14+rng()*.11));
    const arm=stem(origin,origin.clone().lerp(dest,.4),dest.clone().add(new Vector3(-side*.03,-.08,0)),dest,.006);
    branches.push(arm.mesh.geometry);
    const blade=leaf(seed+n,.28+rng()*.12,.10,true);
    blade.position.copy(origin);blade.rotation.set(-.76,side<0?2.85:-.21,sign*.55);blade.updateMatrix();
    leaves.push(blade.geometry.applyMatrix4(blade.matrix));
    for(let k=0;k<5;k++){
      const origin2=arm.curve.getPoint(.43+.12*k);
      const tip=origin2.clone().add(new Vector3((rng()-.5)*.24,.08+rng()*.11,(rng()-.5)*.17));
      branches.push(stem(origin2,origin2.clone().lerp(tip,.3),origin2.clone().lerp(tip,.7),tip,.003).mesh.geometry);
      points.push(tip);
    }
  }
  g.add(new Mesh(mergeGeometries(branches),stemMaterial));
  const leafMat=new MeshStandardMaterial({vertexColors:true,side:2,roughness:.83});
  g.add(new Mesh(mergeGeometries(leaves),leafMat));
  for(const geo of [...branches,...leaves])geo.dispose();
  const florets=new InstancedMesh(new SphereGeometry(1,8,6),new MeshStandardMaterial({color:'#fff4d8',roughness:.92}),points.length*5);
  const q=new Quaternion(),m=new Matrix4();
  points.forEach((v,i)=>{for(let k=0;k<5;k++){
    const a=k*2.39996; const s=.014+rng()*.014;
    m.compose(v.clone().add(new Vector3(Math.cos(a)*s,Math.sin(a)*s,.007)),q,new Vector3(s,s*.82,s*.55));
    florets.setMatrixAt(i*5+k,m);florets.setColorAt(i*5+k,new Color().setScalar(.77+rng()*.22));
  }});
  g.add(florets);
  // Growth originates at the shared binding point.
  const pivot=new Group();g.position.y=1.8;pivot.position.y=-1.8;pivot.add(g);
  return pivot;
}

export function silverBranch(side:number){
  const g=new Group(),geos=[],blades=[];
  const root=new Vector3(0,-1.64,-.25),tip=new Vector3(side*(side>0?2.16:2.33),side>0?1.50:1.75,-.66);
  const b=stem(root,new Vector3(side*.4,-.14,-.37),new Vector3(side*1.73,.63,-.72),tip,.014);
  geos.push(b.mesh.geometry);
  for(let i=0;i<14;i++){
    const t=.27+i*.052,l=.59-.19*t,origin=b.curve.getPoint(t),direction=i%2?1:-1;
    const blade=leaf(83+i,l,l*.43,true);blade.position.copy(origin);
    blade.rotation.set(-1.04+.26*Math.sin(i),side<0?2.99:-.15,direction*.60+(side<0?-.3:.3));
    blade.updateMatrix();blades.push(blade.geometry.applyMatrix4(blade.matrix));
  }
  g.add(new Mesh(mergeGeometries(geos),stemMaterial),new Mesh(mergeGeometries(blades),new MeshStandardMaterial({color:'#a9bdaa',vertexColors:true,side:2,roughness:.95})));
  for(const geo of [...geos,...blades])geo.dispose();
  const pivot=new Group();g.position.y=1.64;pivot.position.y=-1.64;pivot.add(g);return pivot;
}
