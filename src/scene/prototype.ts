import {loadLeaf} from '../botany/foliage';
import {loadRose} from '../botany/scannedRose';
import {plant} from '../botany/plant';
import {studio} from './studio';
export async function prototype() {
  const [asset,leaflet]=await Promise.all([loadRose(),loadLeaf()]);
  const canvas=document.createElement('canvas'), scrub=document.createElement('input'), orbit=document.createElement('input');
  document.body.replaceChildren(canvas,scrub,orbit);
  document.body.style.cssText='margin:0;overflow:hidden;background:radial-gradient(ellipse at 60% 30%,#424b39,#151e17 64%,#0d1510)';
  scrub.type=orbit.type='range';scrub.min='0';scrub.max='1';scrub.step='.001';scrub.value='.79';
  orbit.min='-180';orbit.max='180';orbit.value='0';
  scrub.setAttribute('aria-label','Bloom');orbit.setAttribute('aria-label','Orbit');
  scrub.style.cssText='position:fixed;left:1em;bottom:1em';orbit.style.cssText='position:fixed;right:1em;bottom:1em';
  const {scene,renderer,camera}=studio(canvas);
  const rose=plant({species:'rose',seed:45,tip:[0,.48,0],tilt:[.64,2.38,.22],color:'#e4a4b4',chapter:0,size:1.04},true,asset,leaflet);
  scene.add(rose.root);
  const paint=()=>{
    const a=Number(orbit.value)*Math.PI/180;
    renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    camera.position.set(7.2*Math.sin(a),1.08,7.2*Math.cos(a));camera.lookAt(0,.52,0);
    rose.update(1,Number(scrub.value));renderer.render(scene,camera);
  };
  scrub.oninput=orbit.oninput=onresize=paint;paint();
}
