const assert=require('node:assert/strict'),test=require('node:test');
const {parse,patch}=require('../src/midi-tools.js');
// Fixture protocolar mínima: um par note-on/note-off isolado, sem execução sonora.
function fixture(events){
 const head=Buffer.from([77,84,104,100,0,0,0,6,0,0,0,1,0,96]);
 const track=Buffer.alloc(8);track.write('MTrk');track.writeUInt32BE(events.length,4);
 return Buffer.concat([head,track,Buffer.from(events)]);
}
const event=[0,144,60,64,96,128,60,0,0,255,47,0];
test('lê cabeçalho e um evento emparelhado',()=>{const m=parse(fixture(event));assert.equal(m.division,96);assert.equal(m.notes.length,1);assert.equal(m.notes[0].pitch,60);assert.equal(m.notes[0].end,96)});
test('round trip preserva todos os bytes quando não há edição',()=>{const b=fixture(event),m=parse(b);assert.deepEqual(Buffer.from(patch(m,new Map())),b)});
test('edição altera somente os três bytes mapeados',()=>{const b=fixture(event),m=parse(b),r=patch(m,new Map([[0,{pitch:61,velocity:90}]]));assert.deepEqual([...r].map((x,i)=>x===b[i]?null:i).filter(x=>x!==null),[24,25,28]);const n=parse(r).notes[0];assert.equal(n.pitch,61);assert.equal(n.velocity,90);assert.equal(n.end,96)});
test('running status com note-off de intensidade zero',()=>{const m=parse(fixture([0,144,60,50,10,60,0,0,255,47,0]));assert.equal(m.notes.length,1);assert.equal(m.notes[0].end,10)});
test('rejeita arquivos truncados e limites inválidos',()=>{assert.throws(()=>parse(fixture(event).subarray(0,-2)));assert.throws(()=>patch(parse(fixture(event)),new Map([[0,{pitch:200}]])))});
