import {useEffect,useRef,useState} from 'react';
import {experience,type Choice} from '../config';
import type {GardenScene} from '../scene/experience';
import {Icon} from './Icons';
import {Question} from './Question';
import {Ambience} from './audio';

const base=import.meta.env.BASE_URL;
type Phase='loading'|'intro'|'question'|'transition'|'finale'|'replay';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function App(){
  const [step,setStep]=useState(0),[phase,setPhase]=useState<Phase>('loading');
  const [answers,setAnswers]=useState<Choice[]>([]),[selected,setSelected]=useState('');
  const [fallback,setFallback]=useState(false),[plate,setPlate]=useState(0);
  const [sound,setSound]=useState(false);
  const [notice,setNotice]=useState('');
  const canvas=useRef<HTMLCanvasElement>(null),scene=useRef<GardenScene|null>(null),audio=useRef(new Ambience());
  const lock=useRef(true),timer=useRef(0);
  const progress=useRef({target:0,finish:()=>{}});
  const total=experience.chapters.length,done=step===total,chapter=experience.chapters[Math.min(step,total-1)];

  function animate(target:number,seconds:number,finish:()=>void){
    const time=reduced()?experience.seconds.reduced:seconds;
    progress.current={target,finish};
    if(scene.current)scene.current.animate(target,time,finish);
    else {setPlate(Math.max(0,target));timer.current=window.setTimeout(finish,time*1000);}
  }
  useEffect(()=>{
    document.title=experience.title;
    let mounted=true;
    const el=canvas.current!,ambience=audio.current;
    const ready=()=>{setPhase('intro');animate(0,experience.seconds.intro,()=>{lock.current=false;setPhase('question');});};
    function lost(event:Event){
      event.preventDefault();scene.current?.dispose();scene.current=null;setFallback(true);
      const {target,finish}=progress.current;setPlate(Math.max(0,target));window.clearTimeout(timer.current);timer.current=window.setTimeout(finish,90);
    }
    el.addEventListener('webglcontextlost',lost);
    import('../scene/experience').then(m=>m.createScene(el,reduced)).then(s=>{
      if(!mounted){s.dispose();return;}
      scene.current=s;if(import.meta.env.DEV)Object.assign(window,{garden:s});ready();
    }).catch(()=>{if(mounted){setFallback(true);ready();}});
    const visibility=()=>{if(document.hidden && ambience.enabled)void ambience.toggle().then(()=>setSound(false));};
    document.addEventListener('visibilitychange',visibility);
    return ()=>{mounted=false;window.clearTimeout(timer.current);el.removeEventListener('webglcontextlost',lost);document.removeEventListener('visibilitychange',visibility);scene.current?.dispose();ambience.dispose();};
  },[]);
  const focusQuestion=()=>requestAnimationFrame(()=>document.querySelector<HTMLElement>('#question-title')?.focus({preventScroll:true}));
  function answer(choice:Choice){
    if(lock.current||done)return;lock.current=true;setSelected(choice.label);setAnswers([...answers,choice]);setPhase('transition');
    if(choice.color)scene.current?.palette(choice.color);
    audio.current.chime(step+1);
    animate(step+1,experience.seconds.chapter,()=>{
      setStep(step+1);setPhase(step+1===total?'finale':'question');setSelected('');lock.current=false;focusQuestion();
    });
  }
  function replay(){
    if(lock.current)return;lock.current=true;setPhase('replay');
    animate(-1,experience.seconds.replay,()=>{
      scene.current?.palette();setAnswers([]);setStep(0);setPhase('intro');focusQuestion();
      animate(0,experience.seconds.intro,()=>{setPhase('question');lock.current=false;});
    });
  }
  async function toggleSound(){try{setSound(await audio.current.toggle());}catch{setNotice('Sound is unavailable in this browser.');}}
  return <main className="experience" data-phase={phase}>
    <button className="sound" onClick={toggleSound} aria-label={sound?'Mute sound':'Enable sound'} aria-pressed={sound}><Icon name={sound?'audio':'muted'} size={19}/></button>
    <div className="exhibit">
      <div className="stage" role="img" aria-label={done?'A finished hand-gathered bouquet of nine flowers, leafy stems and baby’s breath.':chapter.description}>
        {(fallback||phase==='loading')&&<img className="fallback" src={base+'art/plate-'+plate+'.webp'} alt=""/>}
        <canvas ref={canvas} aria-hidden="true" style={{opacity:fallback||phase==='loading'?0:1}}/>
      </div>
      <Question key={step} index={step} answers={answers} selected={selected} locked={phase!=='question'&&phase!=='finale'} onAnswer={answer} onReplay={replay}/>
    </div>

    <div className="sr" role="status">{notice|| (phase==='transition'?'Your bouquet is growing.':done?'Your bouquet is complete.':chapter.description)}</div>
    <a className="credits" href={base+'credits.html'} aria-label="Asset credits" title="Asset credits"><Icon name="info" size={14}/></a>
  </main>;
}
