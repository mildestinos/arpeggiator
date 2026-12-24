import { readFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const html=read('index.html');
const js=[...html.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)].map(m=>m[1]);
if(js.length!==5)throw Error('Esperados cinco scripts externos.');
for(const f of [...js,'service-worker.js']) {new Script(read(f),{filename:f});console.log('OK',f)}
for(const [,href] of html.matchAll(/(?:src|href)="([^"]+)"/g)){if(/^https?:|^#|^data:|^mailto:/.test(href))continue;if(!existsSync(fileURLToPath(new URL(href,root))))throw Error('Referência ausente: '+href)}
const manifest=JSON.parse(read('manifest.json'));
for(const icon of manifest.icons)if(!existsSync(fileURLToPath(new URL(icon.src,root))))throw Error('Ícone ausente: '+icon.src);
console.log('Referências e manifesto validados.');

const originalHash=createHash('sha256').update(readFileSync(new URL('original/index.html',root))).digest('hex');
if(originalHash!=='7fbeb22857749ec7e7a061d41dcc22e196e46a097d7ddf3d15bd2ee86524d98e')throw Error('O HTML original foi alterado.');
console.log('Versão 4.0 original: integridade confirmada.');

const simple=read('simples/index.html');
for(const [,body] of simple.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(body,{filename:'simples/index.html'});
for(const sample of ['violao.mp3','baixo.mp3'])if(readFileSync(new URL('simples/samples/'+sample,root)).length<1000)throw Error('Amostra ausente ou inválida: '+sample);
console.log('Versão Simples: scripts e amostras validados.');
const simpleManifest=JSON.parse(read('simples/manifest.json'));
for(const icon of simpleManifest.icons) if(!existsSync(fileURLToPath(new URL('simples/'+icon.src,root))))throw Error('Ícone Simples ausente');
new Script(read('simples/service-worker.js'),{filename:'simples/service-worker.js'});
console.log('PWA Simples: manifesto, ícones e worker validados.');
