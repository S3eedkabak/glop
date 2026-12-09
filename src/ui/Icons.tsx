export function Blossom({size=38}:{size?:number}){
  return <svg width={size} height={size} viewBox="0 0 44 44" fill="none" stroke="currentColor" aria-hidden="true">
    {Array.from({length:8},(_,i)=><path key={i} d="M22 22 C17 17 16.8 7.8 22 3.4 C27.4 8.3 26.6 16.4 22 22Z" transform={`rotate(${i*45} 22 22)`} strokeWidth=".94"/>)}
    <circle cx="22" cy="22" r="2" fill="currentColor"/></svg>;
}
export function Icon({name,size=18}:{name:'audio'|'muted'|'full'|'exit'|'arrow'|'replay'|'info'|'close'|'check'|'sprig';size?:number}){
  const paths={audio:'M3 10v4m4-8v12m4-16v20m4-17v14m4-10v6',muted:'M3 10v4m4-7v10m4-12v14m4-11v8m4-6v4',full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',exit:'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5',arrow:'M4 12h15m-5-5 5 5-5 5',replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6',info:'M12 11v6m0-10v.1',close:'m6 6 12 12M6 18 18 6',check:'m4 12 5 5 11-11',sprig:'M4 21c7-8 9-12 15-17M8 16C2 15 3 10 3 10c6 0 7 3 5 6Zm4-5c0-6 4-9 4-9 2 5 0 8-4 9Zm0 1c6-4 10-2 10-2-2 5-6 6-10 2Z'};
  return <svg width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='info'&&<circle cx="12" cy="12" r="9"/>}<path d={paths[name]}/></svg>;
}
