import {experience} from '../config';
export class Ambience {
  private ctx?:AudioContext;
  private master?:GainNode;
  private tones:OscillatorNode[]=[];
  enabled=false;
  async toggle(){
    if(!this.ctx){
      this.ctx=new AudioContext();this.master=this.ctx.createGain();this.master.gain.value=0;this.master.connect(this.ctx.destination);
      for(const [i,pitch] of experience.audio.notes.slice(0,3).entries()){
        const tone=this.ctx.createOscillator(),level=this.ctx.createGain();
        tone.type='sine';tone.frequency.value=pitch/2;tone.detune.value=[-2,1.3,2][i];
        level.gain.value=.18/(i+1);tone.connect(level).connect(this.master);tone.start();this.tones.push(tone);
      }
    }
    await this.ctx.resume();this.enabled=!this.enabled;
    this.master!.gain.setTargetAtTime(this.enabled?experience.audio.volume:0,this.ctx.currentTime,.12);
    if(this.enabled)this.chime(0);
    return this.enabled;
  }
  chime(step:number){
    if(!this.enabled||!this.ctx||!this.master)return;
    const c=this.ctx,osc=c.createOscillator(),gain=c.createGain(),now=c.currentTime;
    osc.frequency.value=experience.audio.notes[step%experience.audio.notes.length]*2;
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.48,now+.07);
    gain.gain.exponentialRampToValueAtTime(.0001,now+2.9);osc.connect(gain).connect(this.master);
    osc.start();osc.stop(now+3);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  dispose(){this.tones.forEach(t=>t.stop());void this.ctx?.close();}
}
