import {useEffect,useRef,useState} from 'react';
import {experience,type Choice} from '../config';
import type {GardenScene} from '../scene/experience';
import {Blossom,Icon} from './Icons';
import {Question} from './Question';
import {Ambience} from './audio';

const base=import.meta.env.BASE_URL;
type Phase='loading'|'intro'|'question'|'transition'|'finale'|'replay';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function App(){
  const [step,setStep]=useState(0),[phase,setPhase]=useState<Phase>('loading');
  const [answers,setAnswers]=useState<Choice[]>([]),[selected,setSelected]=useState('');
  const [fallback,setFallback]=useState(false),[plate,setPlate]=useState(0);
  const [sound,setSound]=useState(false),[fullscreen,setFullscreen]=useState(false);
  const [notice,setNotice]=useState('');
  const canvas=useRef<HTMLCanvasElement>(null),scene=useRef<GardenScene|null>(null),audio=useRef(new Ambience());
  const dialog=useRef<HTMLDialogElement>(null),lock=useRef(true),timer=useRef(0);
  const progress=useRef({target:0,finish:()=>{}});
  const total=experience.chapters.length,done=step===total,chapter=experience.chapters[Math.min(step,total-1)];

  function animate(target:number,seconds:number,finish:()=>void){
    const time=reduced()?experience.seconds.reduced:seconds;
    progress.current={target,finish};
    if(scene.current)scene.current.animate(target,time,finish);
    else {setPlate(Math.max(0,target));timer.current=window.setTimeout(finish,time*1000);}
  }
  useEffect(()=>{
    document.title=experience.title+' — A botanical experience';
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
    const full=()=>setFullscreen(!!document.fullscreenElement);
    const visibility=()=>{if(document.hidden && ambience.enabled)void ambience.toggle().then(()=>setSound(false));};
    document.addEventListener('fullscreenchange',full);document.addEventListener('visibilitychange',visibility);
    return ()=>{mounted=false;window.clearTimeout(timer.current);el.removeEventListener('webglcontextlost',lost);document.removeEventListener('fullscreenchange',full);document.removeEventListener('visibilitychange',visibility);scene.current?.dispose();ambience.dispose();};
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
  async function toggleScreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{setNotice('Full screen is unavailable in this window.');}}
  return <main className="experience" data-phase={phase} style={{backgroundImage:`url("${base}${experience.background}")`}}>
    <header className="masthead">
      <div className="brand"><Blossom/><div><div className="wordmark">{experience.title}</div><div className="brand-sub">Botanical studio</div></div></div>
      <div className="controls"><button className="sound" onClick={toggleSound} aria-pressed={sound}><Icon name={sound?'audio':'muted'} size={17}/>Sound {sound?'on':'off'}</button>
      {document.fullscreenEnabled&&<button className="full" onClick={toggleScreen} aria-label={fullscreen?'Exit full screen':'Enter full screen'}><Icon name={fullscreen?'exit':'full'} size={17}/></button>}</div>
    </header>
    <div className="exhibit">
      <div className="stage" role="img" aria-label={done?'A finished hand-gathered bouquet of nine flowers, leafy stems and baby’s breath.':chapter.description}>
        {(fallback||phase==='loading')&&<img className="fallback" src={base+'art/plate-'+plate+'.webp'} alt=""/>}
        <canvas ref={canvas} aria-hidden="true" style={{opacity:fallback||phase==='loading'?0:1}}/>
        <div className="pollen" aria-hidden="true">{Array.from({length:19},(_,i)=><i key={i} style={{left:(i*37.31%96)+'%',top:(i*17.67%97)+'%',animationDelay:(-i*.65)+'s',opacity:.14+(i%4)*.1}}/>)}</div>
      </div>
      <Question key={step} index={step} answers={answers} selected={selected} locked={phase!=='question'&&phase!=='finale'} onAnswer={answer} onReplay={replay}/>
      <div className="plate-label" key={done?'final':chapter.specimen}><span className="plate-kicker"><i/> Fig. {done?'05':chapter.specimen}</span><em>{done?'Bouquet composé':chapter.scientific}</em><span className="common">{done?'The final arrangement':chapter.common}</span></div>
    </div>
    <footer><div className="journey-title">Bloom progression</div>
      <ol className="chapters" aria-label="Chapter progress">{experience.chapters.map((c,i)=><li className={i===step?'active':i<step?'past':''} key={c.name} aria-current={i===step?'step':undefined}>
        <span className="node">{i<step?<Icon name="check" size={11}/>:<i/>}</span><span className="step-name">{c.name}</span></li>)}</ol>
      <button className="notes" onClick={()=>dialog.current?.showModal()}><Icon name="info" size={15}/><span>Field notes</span></button>
    </footer>
    <div className="sr" role="status">{notice|| (phase==='transition'?'Your bouquet is growing.':done?'Your bouquet is complete.':`Chapter ${step+1} of ${total}. ${chapter.description}`)}</div>
    <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
      <div className="notes-paper"><button className="close" aria-label="Close field notes" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
      <Blossom size={34}/><h2>Field notes</h2><p>{experience.subtitle}. Five answers grow a bouquet around a single garden rose. Your answers stay in this browser session.</p>
      <h3>The specimens</h3><p>Garden rose, garden peony, tulip and poppy anemone, gathered with baby’s breath and silver-green foliage.</p>
      <h3>Image &amp; model credits</h3><p>Rose scan by Bandit, peony scan by jeanniehuang and rose foliage by Akiko_NAKAMURA, adapted under CC BY 4.0. Woodland backdrop adapted from “Forest Slope” by Andreas Mischok, CC0.</p>
      <a href={base+'credits.html'} target="_blank" rel="noreferrer">Full credits and licenses ↗</a></div>
    </dialog>
  </main>;
}
