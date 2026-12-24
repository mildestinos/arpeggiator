import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
if (blocks.length !== 2) throw new Error('Esperados dois scripts incorporados no HTML original.');
for (const [i, match] of blocks.entries()) {
  new Script(match[1], { filename: 'index.html:script-' + (i + 1) });
  console.log('Script ' + (i + 1) + ': sintaxe válida');
}
console.log('Verificação estática concluída; nenhum áudio foi executado.');
