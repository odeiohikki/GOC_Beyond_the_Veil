import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const dist=new URL('./dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for (const name of ['index.html','assets','src']) await cp(new URL(name,import.meta.url),new URL(name,dist),{recursive:true});
const files=(await readdir(dist,{recursive:true,withFileTypes:true})).filter(entry=>entry.isFile())
  .map(entry=> (entry.parentPath??entry.path).slice(decodeURI(dist.pathname).replace(/\/$/, '').length)+'/'+entry.name)
  .map(path=>'.'+path).sort();
const hash=createHash('sha256');
const template=await readFile(new URL('./sw.template.js',import.meta.url),'utf8');
hash.update(template);
for (const file of files) hash.update(file).update(await readFile(new URL(file,dist)));
await writeFile(new URL('./sw.js',dist),template.replace('__REVISION__',hash.digest('hex').slice(0,16)).replace('__SHELL_LIST__',JSON.stringify(files)));
console.log('Build gerado em dist/.');
