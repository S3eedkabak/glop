import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Color, CubicBezierCurve3, DoubleSide, Group, Mesh, MeshStandardMaterial, TubeGeometry, Vector3} from 'three';
import {geometry,gridIndices,random} from './math';
export const stemMaterial=new MeshStandardMaterial({color:'#596140',roughness:.88});
const leafMaterial=new MeshStandardMaterial({vertexColors:true,roughness:.76,side:DoubleSide});
leafMaterial.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 leafUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nleafUV=uv;');
  s.fragmentShader='varying vec2 leafUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float across=abs(leafUV.x*2.-1.);
    float midrib=exp(-across*95.)*(1.-leafUV.y*.65);
    float branches=leafUV.y*9.-across*(1.15+.6*across);
    float vein=exp(-abs(fract(branches+.5)-.5)*39.)*(1.-across*.85);
    float fine=sin((branches*4.+across*2.)*6.283)*.018;
    diffuseColor.rgb *= 1.+midrib*1.3+vein*.48+fine;
  `);
};
export function leaf(seed:number,long:number,wide:number,round=false){
  const pos:number[]=[],uv:number[]=[],idx:number[]=[],rgb:number[]=[];
  const phase=random(seed)()*6.28,rows=48,cols=8;
  gridIndices(idx,0,rows,cols);
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const t=j/rows,u=k/cols*2-1;
    const tooth=round?1:(j%2?.978:1.027);
    const width=wide*Math.sin(t*Math.PI)**(round?.57:.95)*(1.12-.26*t)*tooth+.0003;
    pos.push(t*long, (.22*Math.sin(t*Math.PI)+.16*t+.055*Math.sin(t*5+phase)*t)*long-.21*Math.abs(u)*width,
      u*width+.10*Math.sin(t*Math.PI)*long+.035*Math.sin(t*5)*long);
    uv.push(k/cols,t);
    const c=new Color(round?'#74866b':'#4b653e').multiplyScalar(.77+.21*t+.10*Math.cos(phase+t*6+u*4));
    rgb.push(c.r,c.g,c.b);
  }
  const m=new Mesh(geometry(pos,uv,idx,rgb),leafMaterial);m.castShadow=true;m.receiveShadow=true;return m;
}
export function stem(a:Vector3,b:Vector3,c:Vector3,d:Vector3,width:number){
  const curve=new CubicBezierCurve3(a,b,c,d);
  const mesh=new Mesh(new TubeGeometry(curve,24,width,8,false),stemMaterial);
  mesh.castShadow=true;mesh.receiveShadow=true;return {mesh,curve};
}
export async function loadLeaf(){
  const gltf=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'models/rose-leaf.glb');
  const mesh=gltf.scene.getObjectByProperty('isMesh',true) as Mesh;
  mesh.geometry.computeVertexNormals();return mesh;
}
export function leafSpray(seed:number,length:number,angle:number,round=false,specimen?:Mesh){
  const g=new Group();g.rotation.y=angle;
  const axis=stem(new Vector3(),new Vector3(length*.34,.02,.02),new Vector3(length*.72,length*.22,.05),new Vector3(length,length*.36,.08),.009);
  g.add(axis.mesh);
  for(let i=0;i<3;i++){
    const t=[.33,.49,.79][i];
    const l=specimen?specimen.clone():leaf(seed+i,length*(i===2?.63:.54),length*(round?.18:.125),round);
    if(specimen)l.scale.setScalar(length*(i===2?.81:.70));
    l.position.copy(axis.curve.getPoint(t));
    l.rotation.y=[.83,-.83,.08][i];l.rotation.x=-.9+(i%2)*.42;l.rotation.z=[-.22,.34,.03][i];
    g.add(l);
  }
  return g;
}
