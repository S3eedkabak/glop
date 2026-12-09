import {Color,Group,Mesh,MeshStandardMaterial,DoubleSide} from 'three';
import {clamp,ease,geometry,gridIndices,random} from './math';
export type Species='rose'|'peony'|'anemone'|'tulip';

// Tepals are rounded in two axes. Both intermediate and open poses retain the
// same tessellation and UVs, so vein patterns follow the deforming surfaces.
export function makeCorolla(species:'anemone'|'tulip',seed:number,pigment:string){
  const tulip=species==='tulip',rings=tulip?[3,3]:[5,4],rng=random(seed);
  const group=new Group(),material=new MeshStandardMaterial({color:pigment,vertexColors:true,side:DoubleSide,roughness:.86});
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 vSurface;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvSurface=uv;');
    shader.fragmentShader='varying vec2 vSurface;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        float ridges=vSurface.x*27.+.34*sin(vSurface.y*7.+vSurface.x*5.);
        float vein=pow(.5+.5*cos(ridges*6.283),8.);
        diffuseColor.rgb *= 1.+.065*vein+.014*sin(vSurface.x*898.)*sin(vSurface.y*773.);
      `)
      .replace('#include <opaque_fragment>',`float thin=smoothstep(.35,1.,vSurface.y);
        float backlight=max(0.,dot(-normal,normalize(vec3(-.6,.6,-.4))));
        outgoingLight+=diffuseColor.rgb*(.06+.16*backlight)*thin;
        #include <opaque_fragment>`);
  };
  const meshes:Mesh[]=[];
  rings.forEach((count,layer)=>{
    const poses:number[][]=[[],[],[]],colors:number[]=[],uv:number[]=[],idx:number[]=[];
    const rows=24,cols=24;
    for(let n=0;n<count;n++){
      const a=layer*2.39+n*Math.PI*2/count+(rng()-.5)*.11,phase=rng()*6.28,stretch=.94+.13*rng();
      gridIndices(idx,uv.length/2,rows,cols);
      for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
        const s=j/rows,u=k/cols*2-1;
        const t=s*(.70+.30*Math.sqrt(1-.997*u*u));
        const tissue=new Color(tulip?'#fff5df':'#fffcf1');
        if(tulip){
          const blush=clamp(.19+.22*Math.cos(u*2+phase)+.12*Math.cos(u*12+t*3)+.20*t);
          tissue.lerp(new Color('#dd8e9d'),blush).lerp(new Color('#aeb78a'),(1-ease(t/.65))*.65);
        } else tissue.lerp(new Color('#927e94'),(1-ease(s/.46))*.72);
        tissue.multiplyScalar(.86+.12*s+.04*Math.sin(u*6+phase+s*2));
        colors.push(tissue.r,tissue.g,tissue.b);uv.push(k/cols,s);
        [0,.5,1].forEach((open,state)=>{
          let x,y,z;
          if(tulip){
            const r=.035+(.46+.075*(1-layer))*Math.sin(t*Math.PI*.85)+(.05+.39*open)*t**3;
            const angle=a+u*(1.15+.09*layer)*(.4+.6*Math.sin(t*1.57))+.14*t;
            const curl=.035*(Math.sin(u*5+phase)+.37*Math.sin(u*13+phase))*t**3*open;
            x=(r+curl)*Math.cos(angle);z=(r+curl)*Math.sin(angle);
            y=(1.34+.055*layer)*t*(1-.13*open)*stretch+.035*Math.sin(u*5+phase)*t**2;
          }else{
            const w=u*.46*Math.sin(Math.PI*s)**.57*(1-.10*layer);
            const reach=.035+.92*s*(1-layer*.14);
            const radius=(.05+.28*Math.sin(Math.PI*s)+.06*s)*(1-open)+reach*open;
            const side=w*(.58+.42*open),angle=a+.04*s;
            x=radius*Math.cos(angle)-side*Math.sin(angle);z=radius*Math.sin(angle)+side*Math.cos(angle);
            y=stretch*.96*s*(1-open)+open*(.13+.20*Math.sin(s*Math.PI*.9)+.07*layer+.045*Math.sin(u*4+phase)*s*s)+.07*u*u*Math.sin(s*Math.PI);
          }
          poses[state].push(x,y,z);
        });
      }
    }
    const geo=geometry(poses[0],uv,idx,colors),targets=poses.slice(1).map(p=>geometry(p,uv,idx));
    geo.morphAttributes.position=targets.map(g=>g.attributes.position);
    geo.morphAttributes.normal=targets.map(g=>g.attributes.normal);
    const mesh=new Mesh(geo,material);group.add(mesh);meshes.push(mesh);
  });
  return {group,material,setBloom(progress:number){
    meshes.forEach((m,i)=>{
      const t=clamp((progress-i*.13)/(1-i*.13))*2;
      m.morphTargetInfluences![0]=t<1?ease(t):1-ease(t-1);
      m.morphTargetInfluences![1]=ease(t-1);
    });
  }};
}
