import {BufferAttribute, DoubleSide, Group, Quaternion, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clamp,ease} from './math';

export async function loadRose(species:'rose'|'peony'='rose'){
  const gltf=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+ (species==='rose'?'models/garden-rose.glb':'models/peony.glb'));
  const mesh=gltf.scene.getObjectByProperty('isMesh',true) as Mesh;
  const g=mesh.geometry, original=mesh.material as MeshBasicMaterial;
  if(species==='peony')g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(-.095,.798,-.595).normalize(),new Vector3(0,1,0)));
  g.computeBoundingBox();const bounds=g.boundingBox!,center=bounds.getCenter(new Vector3()),size=bounds.getSize(new Vector3());
  g.translate(-center.x,-bounds.min.y,-center.z);g.scale(2/size.z,2/size.z,2/size.z);
  g.computeVertexNormals();g.computeBoundingBox();
  const positions=g.attributes.position;
  const colors=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++){
    const y=positions.getY(i),neck=ease(y/.32), green=ease((y-.24)/.28);
    if(species==='rose')positions.setXYZ(i,(positions.getX(i)-.045)*(.32+.68*neck),y-.20*ease(y/.28),(positions.getZ(i)-.10)*(.32+.68*neck));
    if(species==='peony'){colors.set([1,1,1],i*3);continue;}
    colors.set([.13+.87*green,.59+.41*green,.18+.82*green],i*3);
  }
  g.setAttribute('color',new BufferAttribute(colors,3));g.computeBoundingBox();const top=g.boundingBox!.max.y;
  // Bend the surface toward the stem axis while preserving each point's arclength
  // from the receptacle. Radial and angular phase offsets open outer lobes first.
  function pose(bloom:number){
    const xyz=new Float32Array(positions.count*3);
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const r=Math.hypot(x,z),az=Math.atan2(z,x), h=clamp(y/top);
      const base=.21, height=Math.max(.001,y-base),length=Math.hypot(r,height);
      const layer=clamp(r/.94),phase=(1-layer)*.31+.035*Math.sin(az*5+h*4);
      const t=ease((bloom-phase)/(1-phase)), attachment=ease((y-.13)/.34);
      const closed=.15+.24*Math.sin(h*Math.PI)+.032*Math.sin(az*5+h*4);
      const angle=Math.atan2(r,height),bend=angle+(closed-angle)*(1-t)*attachment;
      const twist=az+.24*(1-t)*attachment*(1-layer*.48);
      const radius=length*Math.sin(bend);
      xyz[i*3]=radius*Math.cos(twist);
      xyz[i*3+1]=y+(base+length*Math.cos(bend)-y)*(1-t)*attachment-.16*h*(1-t);
      xyz[i*3+2]=radius*Math.sin(twist);
    }
    return new BufferAttribute(xyz,3);
  }
  const open=positions.clone(),closed=pose(0),part=pose(.52);
  const normal=(pos:BufferAttribute)=>{g.setAttribute('position',pos);g.computeVertexNormals();return g.attributes.normal.clone();};
  const openNorm=normal(open),partNorm=normal(part);
  normal(closed);g.morphAttributes.position=[part,open];g.morphAttributes.normal=[partNorm,openNorm];
  g.computeBoundingSphere();
  const material=new MeshStandardMaterial({map:original.map,vertexColors:true,roughness:.89,metalness:0,side:DoubleSide});
  // Retain a little of the photographed diffuse field in the shadowed petal folds.
  material.emissiveMap=original.map;material.emissive.set('#fff0ed');material.emissiveIntensity=.19;
  original.dispose();return {geometry:g,material};
}
export type RoseAsset=Awaited<ReturnType<typeof loadRose>>;
export function scannedCorolla(asset:RoseAsset){
  const mesh=new Mesh(asset.geometry,asset.material.clone()),group=new Group();
  group.add(mesh);
  return {group,material:mesh.material,setBloom(t:number){
    const a=clamp(t)*2;mesh.morphTargetInfluences![0]=a<=1?a:2-a;mesh.morphTargetInfluences![1]=Math.max(0,a-1);
  }};
}
