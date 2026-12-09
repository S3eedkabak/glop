import {Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3} from 'three';
import {leaf, leafSpray, stem, stemMaterial} from './foliage';
import {makeCorolla,type Species} from './petals';
import {scannedCorolla,type RoseAsset} from './scannedRose';
import {ease} from './math';
export interface PlantSpec {species:Species; tip:[number,number,number]; size:number; tilt:[number,number,number]; color:string; chapter:number; seed:number;}
export function plant(spec:PlantSpec,hero=false, scan?:RoseAsset,leaflet?:Mesh){
  const root=new Group(),tip=new Vector3(...spec.tip);
  const base=new Vector3(-tip.x*.12,-2.14,-.12);
  const stalk=stem(base,new Vector3(tip.x*.15+.10,-.95,tip.z*.2),new Vector3(tip.x+.09,tip.y-.72,tip.z-.08),tip,hero?.025:.017);
  root.add(stalk.mesh);
  const head=new Group(), bloom=scan?scannedCorolla(scan):makeCorolla(spec.species==='tulip'?'tulip':'anemone',spec.seed,spec.color);head.add(bloom.group);
  head.rotation.set(...spec.tilt);
  const calyx=new Mesh(new SphereGeometry(1,18,14),stemMaterial);
  calyx.scale.set(.105,.11,.105);if(!scan)head.add(calyx);else calyx.geometry.dispose();
  const sepals:Mesh[]=[];
  for(let i=0;i<(scan||spec.species==='tulip'?0:5);i++){
    const blade=leaf(spec.seed+i,.56,.052), holder=new Group();holder.rotation.y=i*2.39996;holder.add(blade);head.add(holder);sepals.push(blade);
  }
  if(spec.species==='anemone'){
    const disc=new Mesh(new SphereGeometry(.205,24,16),new MeshStandardMaterial({color:'#332735',roughness:.92}));
    disc.position.y=.12;disc.scale.y=.8;head.add(disc);
    const seeds=new InstancedMesh(new SphereGeometry(1,7,5),new MeshStandardMaterial({color:'#6e5f69'}),118);
    const matrix=new Matrix4(),q=new Quaternion();
    for(let i=0;i<118;i++){
      const radius=.24*Math.sqrt((i+.5)/118),angle=i*2.39996;
      matrix.compose(new Vector3(radius*Math.cos(angle),.13+.14*Math.sqrt(1-(radius/.245)**2),radius*Math.sin(angle)),q,new Vector3(.012,.026,.014));
      seeds.setMatrixAt(i,matrix);
    }
    head.add(seeds);
  }
  root.add(head);
  const sprays=(hero?[.37,.60,.77]:[.48]).map((t,i)=>{
    const g=spec.species==='tulip'?new Group():leafSpray(i+spec.seed,hero?[.92,.80,.62][i]:.54,(i%2?3.4:-.32)+spec.seed*.004,false,spec.species==='rose'?leaflet:undefined);
    if(spec.species==='tulip'){const blade=leaf(spec.seed,1.28,.13,true);blade.rotation.set(-.6,.33,1.05);g.add(blade);}
    g.position.copy(stalk.curve.getPoint(t));g.rotation.z=(i%2?-.23:.14);
    root.add(g);return {g,t};
  });
  const point=new Vector3(),originalColor=new Color(scan && spec.species==='rose'? (hero?'#fff3ed':spec.color):spec.color);
  function update(growth:number,opening:number){
    root.visible=growth>.002;if(!root.visible)return;
    const length=ease(growth);
    // Reveal complete tube rings, tracking the bud on the same cubic centerline.
    const rings=Math.max(1,Math.ceil(length*24));
    stalk.mesh.geometry.setDrawRange(0,rings*8*6);
    stalk.curve.getPoint(length,point);head.position.copy(point);
    head.scale.setScalar(spec.size*(.10+.90*ease(growth/.9)));
    sepals.forEach((s,i)=>s.rotation.z=1.37-ease(opening)*1.71+Math.sin(i)*.08);
    sprays.forEach(({g,t})=>g.scale.setScalar(ease((growth-t)/.3)));
    bloom.setBloom(opening);
  }
  return {root,update,material:bloom.material,originalColor};
}
