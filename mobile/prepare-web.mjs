import {cpSync, rmSync, existsSync} from 'node:fs';
const src=new URL('../simples/', import.meta.url);
const dest=new URL('./www/', import.meta.url);
if(!existsSync(new URL('index.html',src)))throw Error('Versão Simples ausente');
rmSync(dest,{recursive:true,force:true});
cpSync(src,dest,{recursive:true});
console.log('Aplicativo e amostras locais copiados.');
