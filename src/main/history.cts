import {mkdir,readFile,readdir,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
import type {Meeting} from './assistant.cjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validId(id:unknown):id is string {return typeof id==='string' && uuid.test(id)}
export async function saveMeeting(dir:string,m:Meeting) {
 if(!validId(m.id))throw Error('ID inválido');
 await mkdir(dir,{recursive:true});
 const file=path.join(dir,m.id+'.json'),temp=file+'.tmp';
 await writeFile(temp,JSON.stringify(m,null,2),'utf8');await rename(temp,file);
}
export async function readMeeting(dir:string,id:unknown):Promise<Meeting> {
 if(!validId(id))throw Error('ID inválido');
 return JSON.parse(await readFile(path.join(dir,id+'.json'),'utf8')) as Meeting;
}
export async function listMeetings(dir:string):Promise<Meeting[]> {
 let files:string[];try{files=await readdir(dir)}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e}
 const items=await Promise.all(files.filter(f=>f.endsWith('.json')&&validId(f.slice(0,-5))).map(f=>readMeeting(dir,f.slice(0,-5)).catch(()=>null)));
 return items.filter((m):m is Meeting=>m!==null).sort((a,b)=>b.date.localeCompare(a.date));
}
