// Run against the development server after editing flower geometry or the layout.
import {mkdir,writeFile} from 'node:fs/promises';
import {launch} from './browser.mjs';
const browser=await launch();
try{
 const page=await browser.newPage({viewport:{width:840,height:840},reducedMotion:'reduce'});
 await page.goto((process.env.BASE_URL||'http://localhost:5173/')+'?composition');
 await page.waitForFunction(()=>window.garden);
 await page.evaluate(()=>document.fonts.ready);
 await mkdir('public/art',{recursive:true});
 const colors=await page.evaluate(async()=>{const {experience}=await import('/src/config.ts');return experience.chapters.flatMap(c=>c.choices.map(a=>a.color).filter(Boolean));});
 for(const stage of [-1,0,1,2,3,4,5]){
   for(const color of stage>=3?[undefined,...new Set(colors)]:[undefined]){
     const image=await page.evaluate(({stage,color})=>{window.garden.palette(color);window.garden.pose(stage);return window.garden.snapshot().split(',')[1];},{stage,color});
     const suffix=color?'-'+color.slice(1):'';
     await writeFile('public/art/plate-'+(stage===-1?'bud':stage)+suffix+'.webp',Buffer.from(image,'base64'));
   }
 }
}finally{await browser.close();}
