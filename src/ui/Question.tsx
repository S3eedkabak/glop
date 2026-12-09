import {useState} from 'react';
import {experience, type Choice} from '../config';
export function Question({index,locked,selected,onAnswer,onReplay}:{index:number;locked:boolean;selected:string;answers:Choice[];onAnswer:(a:Choice)=>void;onReplay:()=>void;}){
  const [text,setText]=useState('');
  const done=index===experience.chapters.length, chapter=experience.chapters[index];
  const title=done?experience.finale:chapter.question;
  return <section className={'editorial'+(locked?' locked':'')} aria-labelledby="question-title" inert={locked}>
    <div key={index} className="question-copy">
      <h1 id="question-title" tabIndex={-1}>{title.join(' ')}</h1>
      {done?<div className="final-content">
        {experience.finalMessage&&<p className="dedication">{experience.finalMessage}</p>}
        <button className="replay" onClick={onReplay} disabled={locked}>Replay</button>
      </div>:chapter.kind==='text'?<form className="short-answer" onSubmit={e=>{e.preventDefault();if(text.trim())onAnswer({label:text.trim()});}}>
        <input aria-label="Your answer" value={text} onChange={e=>setText(e.target.value)} maxLength={100} disabled={locked} required/>
        <button className="replay" disabled={locked||!text.trim()}>Continue</button>
      </form>:<div className="choices" aria-label="Answer choices">{chapter.choices.map(choice=><button key={choice.label} className={'choice'+(selected===choice.label?' selected':'')} disabled={locked} onClick={()=>onAnswer(choice)}>
        {choice.color&&<span className="swatch" style={{background:choice.color}}/>}
        <span>{choice.label}</span>
      </button>)}</div>}
    </div>
  </section>;
}
