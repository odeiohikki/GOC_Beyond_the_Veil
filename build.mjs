import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {relative,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const args=process.argv.slice(2);
if (args.length && (args.length!==2 || args[0]!=='--private-art')) {
  throw Error('Use npm run build ou node build.mjs --private-art DIRETÓRIO.');
}
const privateArt=args[1] && resolve(args[1]);
const dist=new URL(privateArt?'./dist-private/':'./dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for (const name of ['index.html','assets','src']) await cp(new URL(name,import.meta.url),new URL(name,dist),{recursive:true});
if (privateArt) {
  for (const id of ['hikki','mity','nick','akemi','helena','dante']) {
    for (const variant of ['', '-scene']) {
      const name='reference-'+id+variant+'.webp';
      await cp(join(privateArt,name),new URL('./assets/'+name,dist));
    }
  }
  const index=new URL('./index.html',dist);
  const html=await readFile(index,'utf8');
  await writeFile(index,html.replace('<body>','<body data-art="approved">'));
}
const files=(await readdir(dist,{recursive:true,withFileTypes:true})).filter(entry=>entry.isFile())
  .map(entry=>relative(fileURLToPath(dist),join(entry.parentPath??entry.path,entry.name)))
  .map(path=>'./'+path.split(sep).join('/')).sort();
const hash=createHash('sha256');
const template=await readFile(new URL('./sw.template.js',import.meta.url),'utf8');
hash.update(template);
for (const file of files) hash.update(file).update(await readFile(new URL(file,dist)));
await writeFile(new URL('./sw.js',dist),template.replace('__REVISION__',hash.digest('hex').slice(0,16)).replace('__SHELL_LIST__',JSON.stringify(files)));
console.log('Build gerado em '+(privateArt?'dist-private/.':'dist/.'));
