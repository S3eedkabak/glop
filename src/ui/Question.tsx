import {useState} from 'react';
import {experience, type Choice} from '../config';
import {Icon} from './Icons';
export function Question({index,locked,selected,answers,onAnswer,onReplay}:{index:number;locked:boolean;selected:string;answers:Choice[];onAnswer:(a:Choice)=>void;onReplay:()=>void;}){
  const [text,setText]=useState('');
  const done=index===experience.chapters.length, chapter=experience.chapters[index];
  const title=done?experience.finale:chapter.question;
  return <section className={'editorial'+(locked?' locked':'')} aria-labelledby="question-title">
    <div key={index} className="question-copy">
      <div className="eyebrow"><span className="chapter-rule"/>{done?'The final bloom':`Chapter 0${index+1}`}<span className="diamond"/>{done?'Your bouquet':chapter.name}</div>
      <h1 id="question-title" tabIndex={-1}>{title[0]}<br/><em>{title[1]}</em></h1>
      <p className="prompt">{done?(experience.recipient?`For ${experience.recipient}. `:'')+experience.finalMessage:experience.opening}</p>
      {done?<div className="final-content">
        {answers[0]&&<p className="dedication">For the one who chose “{answers[0].label}”.</p>}
        <button className="replay" onClick={onReplay} disabled={locked}><Icon name="replay" size={16}/> Grow again</button>
      </div>:chapter.kind==='text'?<form className="short-answer" onSubmit={e=>{e.preventDefault();if(text.trim())onAnswer({label:text.trim()});}}>
        <input aria-label="Your answer" value={text} onChange={e=>setText(e.target.value)} maxLength={100} disabled={locked} required/>
        <button className="replay" disabled={locked||!text.trim()}>Continue <Icon name="arrow"/></button>
      </form>:<div className="choices" aria-label="Answer choices">{chapter.choices.map((choice,i)=><button key={choice.label} className={'choice'+(selected===choice.label?' selected':'')} disabled={locked} onClick={()=>onAnswer(choice)}>
        {choice.color?<span className="swatch" style={{background:choice.color}}/>:<span className="letter">{String.fromCharCode(65+i)}</span>}
        <span>{choice.label}</span><Icon name={selected===choice.label?'check':'arrow'} size={17}/>
      </button>)}</div>}
    </div>
  </section>;
}
