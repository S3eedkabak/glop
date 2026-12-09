import {BufferGeometry, Float32BufferAttribute} from 'three';
export const clamp = (x:number) => Math.min(1, Math.max(0,x));
export function ease(x:number) { const t=clamp(x); return t*t*(3-2*t); }
export function random(seed:number) {
  return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
export function geometry(pos:number[], uv:number[], index:number[], colors?:number[]) {
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  if(colors) geo.setAttribute('color',new Float32BufferAttribute(colors,3));
  geo.setIndex(index); geo.computeVertexNormals(); return geo;
}
export function gridIndices(indices:number[], start:number, rows:number, cols:number) {
  for(let i=0;i<rows;i++) for(let j=0;j<cols;j++){
    const a=start+i*(cols+1)+j, b=a+cols+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
}
