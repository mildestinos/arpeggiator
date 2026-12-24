/* Read/edit only existing note events of a user-supplied Standard MIDI File. */
(function (root) {
  'use strict';
  const MAX_BYTES = 16 * 1024 * 1024, MAX_EVENTS = 200000;
  function parse(input) {
    const bytes = input instanceof Uint8Array ? Uint8Array.from(input) : new Uint8Array(input.slice(0));
    if (bytes.length < 14 || bytes.length > MAX_BYTES) throw Error('Arquivo MIDI inválido ou maior que 16 MB.');
    const dv = new DataView(bytes.buffer), tag = p => String.fromCharCode(...bytes.subarray(p,p+4));
    if (tag(0)!=='MThd') throw Error('Cabeçalho MIDI ausente.');
    const headerSize=dv.getUint32(4),format=dv.getUint16(8),count=dv.getUint16(10),division=dv.getUint16(12);
    if(headerSize<6||8+headerSize>bytes.length||format>1||!count||count>256||!division||(division&0x8000)) throw Error('Use MIDI SMF 0 ou 1, com divisão PPQ.');
    let p=8+headerSize,eventCount=0; const notes=[], tracks=[];
    for(let track=0;track<count;track++){
      if(p+8>bytes.length||tag(p)!=='MTrk') throw Error('Trilha MIDI inválida.');
      const end=p+8+dv.getUint32(p+4);p+=8;
      if(end>bytes.length)throw Error('Trilha MIDI truncada.');
      let tick=0,running=0;const active=new Map(),summary={track,events:0,name:'Trilha '+(track+1)};
      const read=()=>{if(p>=end)throw Error('Evento truncado.');return bytes[p++]};
      const vlq=()=>{let n=0;for(let i=0;i<4;i++){let b=read();n=n*128+(b&127);if(!(b&128))return n}throw Error('Duração MIDI inválida.')};
      const data=()=>{let offset=p,value=read();if(value>127)throw Error('Dado MIDI inválido.');return {offset,value}};
      const skip=n=>{if(n>end-p)throw Error('Evento MIDI truncado.');p+=n};
      while(p<end){
        if(++eventCount>MAX_EVENTS)throw Error('Arquivo excede 200 mil eventos.');
        summary.events++;tick+=vlq();let status=bytes[p];
        if(status>=128){read();if(status<240)running=status;else running=0}
        else {if(!running)throw Error('Status MIDI ausente.');status=running}
        if(status===255){let kind=read(),len=vlq();if(kind===3&&len<=256&&len<=end-p)summary.name=new TextDecoder().decode(bytes.subarray(p,p+len));skip(len);continue}
        if(status===240||status===247){skip(vlq());continue}
        if(status<128||status>=240)throw Error('Tipo de evento MIDI não suportado.');
        const op=status&240,ch=status&15,a=data(),b=(op===192||op===208)?null:data();
        if(op!==128&&op!==144)continue;
        const key=ch+':'+a.value, queue=active.get(key)||[];
        if(op===144&&b.value>0){
          queue.push({track,channel:ch,pitch:a.value,velocity:b.value,start:tick,on:a.offset,vel:b.offset});
          active.set(key,queue);
        }else if(queue.length){
          const note=queue.shift();if(!queue.length)active.delete(key);
          note.end=tick;note.off=a.offset;notes.push(note);
        }
      }
      tracks.push(summary);
    }
    notes.sort((a,b)=>a.start-b.start||a.track-b.track);
    return {bytes,format,division,tracks,notes};
  }
  function patch(project,edits){
    const out=project.bytes.slice();
    for(const [id,change] of edits){
      const note=project.notes[id];if(!note)throw Error('Nota não encontrada.');
      const pitch=change.pitch??note.pitch,velocity=change.velocity??note.velocity;
      if(!Number.isInteger(pitch)||pitch<0||pitch>127||!Number.isInteger(velocity)||velocity<1||velocity>127)throw Error('Parâmetro MIDI fora dos limites.');
      out[note.on]=pitch;out[note.off]=pitch;out[note.vel]=velocity;
    }
    return out;
  }
  const api={parse,patch,MAX_BYTES};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.VenancioMidi=api;
})(typeof globalThis!=='undefined'?globalThis:this);
