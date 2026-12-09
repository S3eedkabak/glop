import {PerspectiveCamera, Vector3} from 'three';
import {clamp,ease} from '../botany/math';
export class CameraRig {
  private endpoint=new Vector3();
  constructor(private camera:PerspectiveCamera){}
  render(width:number,height:number,chapter:number,x:number,y:number){
    const spread=ease((chapter-1)/4),ratio=width/height;
    // The first answer approaches the rose, then each new group widens the shot.
    const dolly=.19*Math.sin(Math.PI*clamp(chapter));
    const distance=(7.5+spread*2.9-dolly)*Math.max(1,(.87+spread*.18)/ratio);
    this.camera.aspect=ratio;this.camera.fov=30;
    this.camera.position.set(.13+x*.095+spread*.25,1.04+y*.045+spread*.40,distance);
    this.endpoint.set(-.025,.48-spread*.19,0);
    this.camera.lookAt(this.endpoint);this.camera.updateProjectionMatrix();
  }
}
