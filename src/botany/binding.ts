import {CatmullRomCurve3,DoubleSide,Group,Mesh,MeshStandardMaterial,Vector3} from 'three';
import {geometry,gridIndices} from './math';
export function binding(){
  const group=new Group(),material=new MeshStandardMaterial({color:'#ba9190',roughness:.72,side:DoubleSide});
  // A continuous narrow ribbon wraps the stems twice before the two tails fall.
  const positions:number[]=[],uv:number[]=[],idx:number[]=[];
  gridIndices(idx,0,50,3);
  for(let i=0;i<=50;i++)for(let j=0;j<=3;j++){
    const t=i/50,v=j/3,theta=t*Math.PI*4.85;
    positions.push(.102*Math.cos(theta),t*.12+v*.08,.077*Math.sin(theta));uv.push(t,v);
  }
  group.add(new Mesh(geometry(positions,uv,idx),material));
  for(const sign of [-1,1]){
    const path=new CatmullRomCurve3([[0,.12,.08],[.14*sign,.14,.12],[.28*sign,.03,.13],[.23*sign,-.19,.11],[.37*sign,-.41,.15],[.40*sign,-.60+(sign+1)*.07,.08]].map(v=>new Vector3(...v)));
    const p:number[]=[],u:number[]=[],ix:number[]=[];gridIndices(ix,0,26,4);
    for(let i=0;i<=26;i++)for(let j=0;j<=4;j++){
      const t=i/26,v=j/4-.5,c=path.getPoint(t),roll=t*3.65+sign*.2,w=.086*(.7+.3*Math.sin(Math.PI*t));
      p.push(c.x+v*w*Math.cos(roll),c.y+v*.031,c.z+v*w*Math.sin(roll)+.011*Math.cos(v*3));u.push(t,v+.5);
    }
    group.add(new Mesh(geometry(p,u,ix),material));
  }
  group.position.set(.03,-1.62,-.09);return group;
}
