import {Color, EquirectangularReflectionMapping, Group, Material, Mesh, SRGBColorSpace, TextureLoader} from 'three';
import {arrangement,experience} from '../config';
import {clamp,ease} from '../botany/math';
import {loadRose} from '../botany/scannedRose';
import {plant} from '../botany/plant';
import {loadLeaf} from '../botany/foliage';
import {binding} from '../botany/binding';
import {fillers,silverBranch} from '../botany/fillers';
import {studio} from './studio';
import {CameraRig} from './camera';

export async function createScene(canvas:HTMLCanvasElement,reduced:()=>boolean){
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'}))throw new Error('WebGL 2 unavailable');
  const [rose,peony,leaflet]=await Promise.all([loadRose(),loadRose('peony'),loadLeaf()]);
  const {renderer,scene,camera,rim}=studio(canvas);
  const bouquet=new Group();scene.add(bouquet);
  const plants=arrangement.map((s,i)=>plant(s,i===0,s.species==='rose'?rose:s.species==='peony'?peony:undefined,leaflet));
  plants.forEach(p=>bouquet.add(p.root));
  const fillersPair=[fillers(-1,43),fillers(1,84),silverBranch(-1),silverBranch(1)];
  fillersPair.forEach(g=>bouquet.add(g));
  const lightMap=new TextureLoader().load(import.meta.env.BASE_URL+'art/woodland-light.jpg');
  lightMap.mapping=EquirectangularReflectionMapping;lightMap.colorSpace=SRGBColorSpace;scene.environment=lightMap;scene.environmentIntensity=.46;
  const ribbon=binding();bouquet.add(ribbon);
  const rig=new CameraRig(camera), accent=new Color();
  let palette:string|undefined,frame=0,last=0,elapsed=0,playhead=-1,from=-1,to=-1,duration=0,age=0;
  let finish:(()=>void)|undefined,w=1,h=1,pointerX=0,pointerY=0,smX=0,smY=0;
  let dpr=Math.min(devicePixelRatio,innerWidth<700?1.5:1.8),frameBudget=0,samples=0;
  let alive=true,hidden=document.hidden,dirty=true;
  function resize(){
    dirty=true;w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
  }
  const obs=new ResizeObserver(resize);obs.observe(canvas);resize();
  function draw(){
    const intro=ease(playhead+1),stage=Math.max(0,playhead);
    plants.forEach((p,i)=>{
      const spec=arrangement[i],local=spec.chapter===0?intro:clamp((stage-(spec.chapter-1)-i%3*.045)/(1-i%3*.045));
      const growth=i===0?.73+.27*intro:ease(local/.76);
      const partial=experience.effects.initialBloom;
      const bloom=i===0?.03+(partial-.03)*intro+(1-partial)*ease(stage):ease((local-.22)/.78);
      p.update(growth,clamp(bloom+(reduced()?0:.0023*Math.sin(elapsed*.49+spec.seed)*ease(bloom))));
      if(palette && spec.chapter===3) p.material.color.copy(p.originalColor).lerp(accent,ease(local)*.78);
      else p.material.color.copy(p.originalColor);
      if(!reduced() && p.root.visible) p.root.rotation.z=.006*Math.sin(elapsed*.52+spec.seed)+.0025*Math.sin(elapsed*.85+i);
    });
    fillersPair.forEach((g,i)=>{const a=ease((stage-experience.effects.foliageChapter+1-i*.08)/(.98-i*.08));g.visible=a>.001;g.scale.setScalar(Math.max(.001,a));});
    const tied=ease((stage-experience.effects.bindingChapter+.55)/.55);ribbon.visible=tied>.001;ribbon.scale.setScalar(tied);
    smX+=(pointerX-smX)*.048;smY+=(pointerY-smY)*.048;
    bouquet.rotation.y=reduced()?0:.012*Math.sin(elapsed*.21)+smX*.033;
    rig.render(w,h,stage,reduced()?0:smX,reduced()?0:smY);
    rim.intensity=2.05+.48*ease(stage)+.28*ease(stage-4);
    renderer.render(scene,camera);
  }
  function tick(now:number){
    if(!alive||hidden)return;
    const real=last?Math.max(0,(now-last)/1000):0;last=now;
    const dt=Math.min(real,.1);elapsed+=dt;
    const moving=duration>0;
    if(duration){age+=dt;playhead=from+(to-from)*ease(age/duration);if(age>=duration){playhead=to;duration=0;}}
    if(moving||dirty||!reduced()){draw();dirty=false;}
    if(!duration && finish){const cb=finish;finish=undefined;cb();}
    if(real>0 && real<.15){frameBudget+=real;samples++;}
    if(samples===100){if(frameBudget/samples>.029 && dpr>.85){dpr=Math.max(.85,dpr*.82);resize();}frameBudget=0;samples=0;}
    frame=requestAnimationFrame(tick);
  }
  const visibility=()=>{hidden=document.hidden;cancelAnimationFrame(frame);last=0;if(!hidden)frame=requestAnimationFrame(tick);};
  const move=(e:PointerEvent)=>{pointerX=e.clientX/innerWidth*2-1;pointerY=1-e.clientY/innerHeight*2;};
  document.addEventListener('visibilitychange',visibility);window.addEventListener('pointermove',move,{passive:true});
  draw();frame=requestAnimationFrame(tick);
  return {
    animate(target:number,seconds:number,done:()=>void){from=playhead;to=target;age=0;duration=Math.max(.001,seconds);finish=done;},
    palette(value?:string){palette=value;dirty=true;if(value)accent.set(value);},
    pose(value:number){playhead=to=from=value;duration=0;finish=undefined;draw();},
    snapshot(){draw();return canvas.toDataURL('image/webp',.94);},
    stats(){return {...renderer.info.render,...renderer.info.memory,dpr};},
    dispose(){
      alive=false;finish=undefined;cancelAnimationFrame(frame);obs.disconnect();
      document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pointermove',move);
      const geometries=new Set<Mesh['geometry']>(),materials=new Set<Material>();
      scene.traverse(o=>{if(o instanceof Mesh){geometries.add(o.geometry);for(const mat of [o.material].flat())materials.add(mat);if('dispose' in o && typeof o.dispose==='function')o.dispose();}});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());(leaflet.material as import('three').MeshStandardMaterial).map?.dispose();rose.material.map?.dispose();rose.material.dispose();peony.material.map?.dispose();peony.material.dispose();lightMap.dispose();renderer.dispose();
    }
  };
}
export type GardenScene=Awaited<ReturnType<typeof createScene>>;
