import type {PlantSpec} from './botany/plant';

export interface Choice { label:string; color?:string; }
export interface Chapter {
  name:string; question:[string,string]; kind:'choice'|'color'|'text'; choices:Choice[];
  description:string; specimen:string; scientific:string; common:string;
}
const choices=(...labels:string[])=>labels.map(label=>({label}));

export const experience={
  title:'For you', subtitle:'', recipient:'Sophia',
  opening:'Pick an answer',
  finale:['a lil sumn beautiful,','for you.'] as [string,string],
  finalMessage:'<3.',
  seconds:{intro:2.7,chapter:2.85,replay:1.75,reduced:.14},
  background:'art/woodland.webp',
  effects:{foliageChapter:4,bindingChapter:5,initialBloom:.79},
  audio:{volume:.075,notes:[146.83,220,293.66,349.23,440]},
  palette:{blush:'#e8a4b3',ivory:'#f6e5cb',orchid:'#cebad9',peach:'#eeb197'},
  chapters:[
    {name:'Q1',question:['Whats my favorite','food?'],kind:'choice',choices:choices('Shawerma','Cigarettes','Im a man i have to eat raw meat'),
      description:'',specimen:'01',scientific:'Rosa hybrida',common:'Garden rose'},
    {name:'Growth',question:['Whats my favorite','activity?'],kind:'choice',choices:choices('Go downstairs with the egyptians','Spending time w you','Sleep'),
      description:'The garden rose unfurls its inner petals.',specimen:'01',scientific:'Rosa hybrida',common:'Garden rose · in bloom'},
    {name:'Color',question:['What color is my favorite','besides the color of your eyes when the lights hits them ofc'],kind:'color',choices:[{label:'Midnight Purple',color:'#6f28c7'},{label:'Baby Blue',color:'#06cae4'},{label:'Neon Green',color:'#59ff00'}],
      description:'An pale peony and a cream tulip rise beside the rose.',specimen:'02',scientific:'Paeonia lactiflora',common:'Garden peony'},
    {name:'Connection',question:['Do you think','im?'],kind:'choice',choices:choices('Annoying','Cool','A Nigger'),
      description:'New roses and open-faced anemones take on your chosen palette.',specimen:'03',scientific:'Anemone coronaria',common:'Poppy anemone'},
    {name:'The gift',question:['would you accept these digital flowers?','(this shit lowkey highkey took longer than i expceted so pleaseeeee)'],kind:'choice',choices:choices('I’d love that','Fuck no you musty'),
      description:'Silver-green foliage and tiny ivory flowers fill the spaces between stems.',specimen:'04',scientific:'Gypsophila paniculata',common:'Baby’s breath'},
  ] as Chapter[],
};
// World-space endpoints and rotations are authored from the binding point upwards.
// Chapter numbers are the answers that introduce the plant.
const p=experience.palette;
export const arrangement:PlantSpec[]=[
  {species:'rose',seed:45,tip:[-.03,.38,.19],size:1.04,tilt:[.64,2.38,.22],color:p.blush,chapter:0},
  {species:'peony',seed:22,tip:[-1.11,1.12,-.22],size:.66,tilt:[.72,.05,.52],color:p.ivory,chapter:2},
  {species:'tulip',seed:103,tip:[.93,1.52,-.58],size:.63,tilt:[.32,.1,-.29],color:p.ivory,chapter:2},
  {species:'anemone',seed:28,tip:[1.33,.32,.32],size:.69,tilt:[.90,.12,-.35],color:p.orchid,chapter:3},
  {species:'rose',seed:87,tip:[-.93,.03,.62],size:.60,tilt:[.55,-.58,.40],color:p.peach,chapter:3},
  {species:'peony',seed:51,tip:[-.10,1.69,-.88],size:.52,tilt:[.47,-.21,.09],color:p.blush,chapter:3},
  {species:'anemone',seed:72,tip:[-1.63,.45,-.18],size:.53,tilt:[1.05,.08,.56],color:p.ivory,chapter:4},
  {species:'rose',seed:64,tip:[.41,-.04,.83],size:.54,tilt:[.75,.34,-.27],color:p.ivory,chapter:5},
  {species:'peony',seed:93,tip:[1.62,1.04,-.43],size:.47,tilt:[.69,.06,-.55],color:p.peach,chapter:5},
];
