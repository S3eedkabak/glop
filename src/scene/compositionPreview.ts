import {createScene} from './experience';
export async function preview(){
  const c=document.createElement('canvas'),s=document.createElement('input');
  document.body.style.cssText='margin:0;background:#14201b url(art/woodland.webp) center/cover;overflow:hidden';
  c.style.cssText='width:100vw;height:100dvh;display:block';
  s.type='range';s.min='-1';s.max='5';s.step='.01';s.value='5';s.setAttribute('aria-label','Chapter pose');s.style.cssText='position:fixed;bottom:1rem;left:1rem';
  document.body.replaceChildren(c,s);const scene=await createScene(c,()=>true);scene.pose(5);
  s.oninput=()=>scene.pose(Number(s.value));
  Object.assign(window,{garden:scene});
}
