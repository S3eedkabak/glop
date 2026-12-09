import {chromium} from 'playwright';
export async function launch(){
  if(process.env.CHROME_CHANNEL)return chromium.launch({channel:process.env.CHROME_CHANNEL});
  try {return await chromium.launch({channel:'chrome'});} catch {return chromium.launch();}
}
