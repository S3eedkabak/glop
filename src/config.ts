import type {PlantSpec} from './botany/plant';

export interface Choice { label:string; color?:string; }
export interface Chapter {
  name:string; question:[string,string]; kind:'choice'|'color'|'text'; choices:Choice[];
  description:string; specimen:string; scientific:string; common:string;
}
const choices=(...labels:string[])=>labels.map(label=>({label}));

export const experience={
  title:'Floraison', subtitle:'An interactive botanical experience', recipient:'',
  opening:'Choose an answer and let your garden grow.',
  finale:['Something beautiful,','grown for you.'] as [string,string],
  finalMessage:'Some things are worth growing slowly.',
  seconds:{intro:2.7,chapter:2.85,replay:1.75,reduced:.14},
  background:'art/woodland.webp',
  effects:{foliageChapter:4,bindingChapter:5,initialBloom:.79},
  audio:{volume:.075,notes:[146.83,220,293.66,349.23,440]},
  palette:{blush:'#e8a4b3',ivory:'#f6e5cb',orchid:'#cebad9',peach:'#eeb197'},
  chapters:[
    {name:'Awakening',question:['What always makes','you smile?'],kind:'choice',choices:choices('The little things','Someone I love','A beautiful surprise'),
      description:'A solitary garden rose begins to open.',specimen:'01',scientific:'Rosa hybrida',common:'Garden rose'},
    {name:'Growth',question:['Where would you','wander?'],kind:'choice',choices:choices('A wildflower meadow','A quiet coastline','A forest at dawn'),
      description:'The garden rose unfurls its inner petals.',specimen:'01',scientific:'Rosa hybrida',common:'Garden rose · in bloom'},
    {name:'Color',question:['Which color feels','like you?'],kind:'color',choices:[{label:'Dusty blush',color:'#e4a6b0'},{label:'Soft lavender',color:'#c6b3d5'},{label:'Warm champagne',color:'#f3d9ae'}],
      description:'An pale peony and a cream tulip rise beside the rose.',specimen:'02',scientific:'Paeonia lactiflora',common:'Garden peony'},
    {name:'Connection',question:['Which moment would','you keep?'],kind:'choice',choices:choices('A slow morning','Laughter with friends','A quiet embrace'),
      description:'New roses and open-faced anemones take on your chosen palette.',specimen:'03',scientific:'Anemone coronaria',common:'Poppy anemone'},
    {name:'The gift',question:['May I give you','these flowers?'],kind:'choice',choices:choices('I’d love that','Let’s enjoy them here'),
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
