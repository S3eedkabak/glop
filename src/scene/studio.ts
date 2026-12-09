import {ACESFilmicToneMapping, AmbientLight, DirectionalLight, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer} from 'three';
export function studio(canvas:HTMLCanvasElement) {
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
  renderer.shadowMap.enabled=false;renderer.shadowMap.type=PCFShadowMap;
  const scene=new Scene(),camera=new PerspectiveCamera(30,1,.1,35);
  scene.add(new HemisphereLight('#fff0df','#415243',1.0),new AmbientLight('#ebc4bd',.14));
  const key=new DirectionalLight('#ffe3d4',2.55);key.position.set(-3.4,5.7,3.8);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-3.3,right:3.3,top:3.3,bottom:-3.3,near:.1,far:16});key.shadow.normalBias=.006;key.shadow.bias=-.0002;
  scene.add(key);
  const rim=new DirectionalLight('#fff1cd',2.5);rim.position.set(3.2,3.5,-2.8);scene.add(rim);
  const fill=new DirectionalLight('#c3cdd5',.44);fill.position.set(2,-.2,3);scene.add(fill);
  return {renderer,scene,camera,key,rim};
}
