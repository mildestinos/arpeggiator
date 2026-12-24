
const $ = s => document.querySelector(s);
// campo harmônico: cada tom tem seus graus; os botões de notas usam só notas do próprio tom
const PENTA = {maior:[0,2,4,7,9], menor:[0,3,5,7,10], dim:[0,3,5,6,10]};
const SHARPS_FLATS = ['Dó','Dó♯','Ré','Mi♭','Mi','Fá','Fá♯','Sol','Lá♭','Lá','Si♭','Si'];
const MINOR_ROOTS = ['Dó','Dó♯','Ré','Mi♭','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Si♭','Si'];
const MAJOR_ROOTS = ['Dó','Ré♭','Ré','Mi♭','Mi','Fá','Fá♯','Sol','Lá♭','Lá','Si♭','Si'];
const LETTERS = ['Dó','Ré','Mi','Fá','Sol','Lá','Si'], NATURAL = [0,2,4,5,7,9,11], CIFRA = ['C','D','E','F','G','A','B'];
// offs: graus em semitons; quals: tipo de cada acorde; spell: soletrar pelas sete letras
const KEYS = {
  'maior':           {offs:[0,2,4,5,7,9,11], quals:['maior','menor','menor','maior','maior','menor','dim'], spell:true, roots:MAJOR_ROOTS, penta:true},
  'menor':           {offs:[0,2,3,5,7,8,10], quals:['menor','dim','maior','menor','menor','maior','maior'], spell:true, roots:MINOR_ROOTS, penta:true},
  'menor harmônico': {offs:[0,2,3,5,7,8,11], quals:['menor','dim','aum','menor','maior','maior','dim'], spell:true, roots:MINOR_ROOTS},
  'menor melódico':  {offs:[0,2,3,5,7,9,11], quals:['menor','menor','aum','maior','maior','dim','dim'], spell:true, roots:MINOR_ROOTS},
  'maior harmônico': {offs:[0,2,4,5,7,8,11], quals:['maior','dim','menor','menor','maior','aum','dim'], spell:true, roots:MAJOR_ROOTS},
  'diminuto':        {offs:[0,2,3,5,6,8,9,11], quals:Array(8).fill('dim'), roots:SHARPS_FLATS},
  'aumentado':       {offs:[0,3,4,7,8,11], quals:['maior','aum','maior','aum','maior','aum'], roots:SHARPS_FLATS}
};
const modes={'Dórica':[0,2,3,5,7,9,10],'Frígia':[0,1,3,5,7,8,10],'Lídia':[0,2,4,6,7,9,11],'Mixolídia':[0,2,4,5,7,9,10],'Lócria':[0,1,3,5,6,8,10],'Frígia dominante':[0,1,4,5,7,8,10],'Húngara menor':[0,2,3,6,7,8,11],'Dupla harmônica':[0,1,4,5,7,8,11],Hirajoshi:[0,2,3,7,8],'In Sen':[0,1,5,7,10],Blues:[0,3,5,6,7,10],'Tons inteiros':[0,2,4,6,8,10],Cromática:Array.from({length:12},(_,i)=>i)};
for(const [m,offs] of Object.entries(modes)) KEYS[m]={offs,roots:SHARPS_FLATS,quals:offs.map((x,i)=>{
 const d=n=>(offs[(i+n)%offs.length]-x+12)%12;
 return offs.length!==7?'livre':({'47':'maior','37':'menor','36':'dim','48':'aum'}[String(d(2))+d(4)]||'livre')
})};
const ROOTS = Object.fromEntries(Object.entries(KEYS).map(([m,k]) => [m, k.roots]));
const POS = [0,1,2,3,4,5,6,7];
const ACC = {'-2':'♭♭','-1':'♭','0':'','1':'♯','2':'𝄪'};
const rootLetter = (root, mode) => LETTERS.findIndex(l => ROOTS[mode][root].startsWith(l));
const accidental = (pc, letter) => ACC[((pc - NATURAL[letter] + 18) % 12) - 6];
// grau d do tom: altura, tipo e, nos tons de sete notas, a letra
function chordAt(d, root = state.root, mode = state.mode){
  const k = KEYS[mode], pc = (root + k.offs[d]) % 12;
  return {pc, qual:k.quals[d], letter: k.spell ? (rootLetter(root, mode) + d) % 7 : null};
}
function chordName(d){
  const c = chordAt(d), suffix = {maior:'',menor:'m',dim:'°',aum:'+'}[c.qual];
  if(c.qual==='livre')return SHARPS_FLATS[c.pc]; if (c.letter !== null) return CIFRA[c.letter] + accidental(c.pc, c.letter) + suffix;
  const n = SHARPS_FLATS[c.pc];
  return CIFRA[LETTERS.findIndex(l => n.startsWith(l))] + n.slice(-1).replace(/[^♯♭]/, '') + suffix;
}
function noteName(pc){
  const k = KEYS[state.mode];
  if (!k.spell) return SHARPS_FLATS[pc];
  const d = k.offs.findIndex(o => (state.root + o) % 12 === pc), letter = (rootLetter(state.root, state.mode) + d) % 7;
  return LETTERS[letter] + accidental(pc, letter);
}
// cinco notas do grau, em semitons acima da fundamental. A terça fica na 3ª posição
// (acordes maiores e aumentados) ou na 2ª (menores e diminutos), e a quinta sempre na 4ª
function stepsFor(d = state.degree, root = state.root, mode = state.mode){
  const k = KEYS[mode], qual = k.quals[d];
  if(modes[mode]){
 const n=k.offs.length,rel=i=>(k.offs[(d+i)%n]-k.offs[d]+12)%12;
 return (n===7?(rel(2)===3?[0,2,3,4,6]:[0,1,2,4,6]):n===12?[0,2,4,7,9]:[0,1,2,3,4]).map(rel)
 }
 if (k.penta) return PENTA[qual];
  const has = i => k.offs.some(o => (o - k.offs[d] + 12) % 12 === i);
  const third = qual === 'maior' || qual === 'aum' ? 4 : 3, fifth = qual === 'dim' ? 6 : qual === 'aum' ? 8 : 7;
  const passing = third === 4 ? [2,1,3] : [5,4,6];
  const mid = passing.find(i => i < fifth && has(i)), top = [9,10,11,8,9].find(i => i > fifth && has(i));
  return third === 4 ? [0, mid, third, fifth, top] : [0, third, mid, fifth, top];
}
const thirdPos = () => ['maior','aum'].includes(chordAt(state.degree).qual) ? 2 : 1;
const rootMidi = () => { const pc = chordAt(state.degree).pc; return (pc > 6 ? 48 : 60) + pc; };
const bassMidi = () => 36 + chordAt(state.degree).pc;
const midiOf = i => rootMidi() + stepsFor()[i%5] + 12*Math.floor(i/5);
const nameOf = i => noteName(midiOf(i) % 12) + (i >= 5 ? '²' : '');
const PRESETS = {
  'Vidro': {wave:'triangle', shift:12, detune:5,  attack:.004, len:2.2, cut:2.5, vol:.34},
  'Corda': {wave:'sawtooth', shift:0,  detune:7,  attack:.004, len:1.2, cut:1.6, vol:.2},
  'Baixo': {wave:'square',   shift:-12,detune:3,  attack:.006, len:.85, cut:.8,  vol:.2},
  'Névoa': {wave:'sawtooth', shift:0,  detune:14, attack:.07,  len:4,   cut:1,   vol:.12}
};
const ARP_LEVEL = .6;
// sets de psytrance: arpejo, baixo, bumbo e caixa mudam juntos. O set Original usa o motor acima.
// arpejo: o = [onda, desafinação em cents, razão de frequência, volume]; f0 e f1 = abertura do filtro (x a nota)
const SETS = {
  'Original': {arps: PRESETS},
  'Prog': {
    arps: {
      'Pluck': {o:[['sawtooth',-6,1,1],['square',6,1,.5]], attack:.003, len:1.6, f0:9, f1:1.4, fdec:.11, q:3, vol:.24},
      'Bolha': {o:[['triangle',0,1,1],['square',0,2,.18]], attack:.004, len:1.5, f0:1.2, f1:7, fdec:.07, q:12, vol:.25},
      'Macio': {o:[['sawtooth',-11,1,1],['sawtooth',11,1,1],['sine',0,.5,.8]], attack:.025, len:2.6, f0:4, f1:1.8, fdec:.3, q:1, vol:.16}},
    bass: {wave:'sawtooth', f0:620, f1:120, fdec:.09, q:5, len:.92, vol:.14, sub:.5},
    kick: {from:150, to:45, sweep:.09, dur:.3, vol:.9, click:0, drive:0},
    snare: {type:'bandpass', freq:1500, q:.8, dur:.14, vol:1.1, bursts:3, tone:0}},
  'Full-on': {
    arps: {
      'Supersaw': {o:[['sawtooth',-24,1,.7],['sawtooth',-11,1,.8],['sawtooth',0,1,1],['sawtooth',11,1,.8],['sawtooth',24,1,.7]], attack:.003, len:1.4, f0:14, f1:3, fdec:.13, q:1, vol:.14},
      'Stab': {o:[['sawtooth',-5,1,1],['sawtooth',5,2,.6],['square',0,.5,.5]], attack:.002, len:.9, f0:12, f1:1.2, fdec:.07, q:7, vol:.32},
      'Zap': {o:[['square',0,1,1]], attack:.001, len:1, f0:20, f1:1, fdec:.045, q:16, vol:.16, zap:2.5}},
    bass: {wave:'sawtooth', f0:2600, f1:130, fdec:.055, q:8, len:.8, vol:.15, sub:.3},
    kick: {from:240, to:50, sweep:.065, dur:.22, vol:.68, click:.2, drive:0},
    snare: {type:'highpass', freq:2200, q:.7, dur:.12, vol:.4, bursts:1, tone:200}},
  'Goa': {
    arps: {
      '303 serra': {o:[['sawtooth',0,1,1]], attack:.002, len:1.3, f0:2, f1:1, fdec:.12, q:18, vol:.15, drive:3, accent:5},
      '303 quad': {o:[['square',0,1,1]], attack:.002, len:1.3, f0:2.4, f1:1, fdec:.1, q:17, vol:.15, drive:3, accent:4},
      'Lead': {o:[['sawtooth',-9,1,1],['sawtooth',9,1,1],['square',0,2,.35]], attack:.006, len:2, f0:8, f1:2.5, fdec:.2, q:6, vol:.18}},
    bass: {wave:'sawtooth', f0:1700, f1:160, fdec:.07, q:9, len:.85, vol:.15, sub:0, drive:2.5},
    kick: {from:200, to:48, sweep:.08, dur:.26, vol:.85, click:.12, drive:1.5},
    snare: {type:'bandpass', freq:2600, q:.9, dur:.2, vol:.5, bursts:1, tone:180}},
  'Dark': {
    arps: {
      'Metal': {fm:3.5, index:5, idec:.09, attack:.002, len:1.3, vol:.32},
      'Sino': {fm:1.414, index:3, idec:.4, attack:.002, len:2.6, vol:.22},
      'Rosnado': {fm:.5, index:7, idec:.16, attack:.004, len:1.4, vol:.31, shift:-12}},
    bass: {wave:'square', f0:900, f1:90, fdec:.045, q:7, len:.7, vol:.11, sub:.4, drive:1.5},
    kick: {from:280, to:44, sweep:.07, dur:.24, vol:.72, click:.18, drive:4},
    snare: {type:'highpass', freq:3800, q:3, dur:.08, vol:.45, bursts:1, tone:320}}
};
const BASS_STYLES = {'Rolling':[1,2,3], 'Galope':[2,3], 'Quebrado':[1,3], 'Duplo':[1,2], 'Contratempo':[2]};
const curves = {};
function shaper(amount){
  const w = ctx.createWaveShaper();
  if (!curves[amount]){
    const c = new Float32Array(512);
    for (let i=0;i<512;i++){ const x = i/255.5 - 1; c[i] = Math.tanh(x*amount) / Math.tanh(amount); }
    curves[amount] = c;
  }
  w.curve = curves[amount]; return w;
}
function setVoice(p, midi, t){
  const dur = duration * p.len, end = t + p.attack + dur + .02;
  const freq = 440 * Math.pow(2, (midi + (p.shift||0) - 69)/12);
  const g = ctx.createGain(), peak = p.vol * ARP_LEVEL;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + p.attack);
  g.gain.exponentialRampToValueAtTime(.001, t + p.attack + dur);
  g.connect(target);
  const osc = (type, f, detune) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune || 0;
    glide(o,f,t);o.start(t); o.stop(end); return o;
  };
  if (p.fm){
    const car = osc('sine', freq), mod = osc('sine', freq * p.fm), depth = ctx.createGain();
    depth.gain.setValueAtTime(freq * p.index, t);
    depth.gain.exponentialRampToValueAtTime(freq * .05, t + p.idec);
    mod.connect(depth); depth.connect(car.frequency); car.connect(g);
    car.onended = () => g.disconnect(); return;
  }
  const f = ctx.createBiquadFilter(), boost = p.accent && Math.random() < .3 ? p.accent : 1;
  f.type = 'lowpass'; f.Q.value = p.q;
  f.frequency.setValueAtTime(Math.min(16000, freq * p.f0 * boost), t);
  f.frequency.exponentialRampToValueAtTime(Math.min(16000, Math.max(100, freq * p.f1)), t + p.fdec);
  let input = f;
  if (p.drive){ input = shaper(p.drive); input.connect(f); }
  f.connect(g);
  p.o.forEach(([type, detune, ratio, level], i) => {
    const o = osc(type, freq * ratio, detune), mix = ctx.createGain();
    if (p.zap){ o.frequency.setValueAtTime(freq * ratio * p.zap, t); o.frequency.exponentialRampToValueAtTime(freq * ratio, t + .03); }
    mix.gain.value = level; o.connect(mix); mix.connect(input);
    if (!i) o.onended = () => setTimeout(() => g.disconnect(), 50);
  });
}
function setBass(p, midi, t){
  const dur = stepDur() * p.len, freq = 440 * Math.pow(2, (midi - 69)/12);
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(p.vol, t + .002);
  g.gain.setValueAtTime(p.vol, t + dur * .75);
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(target);
  f.type = 'lowpass'; f.Q.value = p.q;
  f.frequency.setValueAtTime(p.f0, t); f.frequency.exponentialRampToValueAtTime(p.f1, t + p.fdec);
  if (p.drive){ const w = shaper(p.drive); f.connect(w); w.connect(g); } else f.connect(g);
  tone(p.wave, freq, freq, dur, t, dur, f).onended = () => g.disconnect();
  if (p.sub){ const sg = ctx.createGain(); sg.gain.value = p.sub; sg.connect(g); tone('sine', freq, freq, dur, t, dur, sg); }
}
function setKick(p, t){
  const g = env(t, p.vol, p.dur);
  let out = g;
  if (p.drive){ out = shaper(p.drive); out.connect(g); }
  tone('sine', p.from, p.to, p.sweep, t, p.dur, out).onended = () => g.disconnect();
  if (p.click) tone('square', 1400, 200, .012, t, .015, env(t, p.click, .015));
}
function setSnare(p, t){
  for (let i=0;i<p.bursts;i++){
    const at = t + i*.011, dur = i === p.bursts-1 ? p.dur : .012;
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = env(at, p.vol, dur);
    n.buffer = noise; f.type = p.type; f.frequency.value = p.freq; f.Q.value = p.q;
    n.connect(f); f.connect(g); n.start(at); n.stop(at + dur + .02); n.onended = () => g.disconnect();
  }
  if (p.tone) tone('triangle', p.tone * 1.3, p.tone, .05, t, .08, env(t, p.vol * .5, .08));
}
const PATTERNS = ['sobe','desce','vai e volta','sorte','Fora → centro','Centro → fora','Convergente','Pedal','Duplo','Salto','Fibonacci','Ordem tocada','Passeio','Personalizado'];

const state = {on:new Set([0,2,3]), playing:false, hold:true, bpm:100, pattern:'sobe', octs:2, set:'Original', preset:'Vidro', x:.62, y:.35, beat:'não', double:false, tape:false, bass:false, bassStyle:'Rolling', root:0, mode:'maior', degree:0};
let ctx, filter, send, delay, analyser, timer, nextTime = 0, step = 0, tick = 0, comp, noise, lastRandom = null, queue = [];

function setupAudio(){
  if (!ctx){
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch(e){}
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC){ $('#hint').textContent = 'este navegador não toca áudio'; return false; }
    ctx = rendering || new AC();
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = 5;
    delay = ctx.createDelay(2);
    const fb = ctx.createGain(), damp = ctx.createBiquadFilter();
    comp = ctx.createDynamicsCompressor();
    noise = ctx.createBuffer(1, ctx.sampleRate/4, ctx.sampleRate);
    const nd = noise.getChannelData(0); for (let i=0;i<nd.length;i++) nd[i] = Math.random()*2-1;
    send = ctx.createGain(); fb.gain.value = .45; damp.frequency.value = 2800;
    analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
    filter.connect(comp); filter.connect(send); send.connect(delay);
    delay.connect(damp); damp.connect(fb); fb.connect(delay); damp.connect(comp);
    const output = buildFx(comp);
    installMix(output,fb); master.connect(analyser); analyser.connect(ctx.destination);
    // captura o som final para a gravação (saída muda, só escuta)
    if(!rendering){connectRecorder(ctx,master);}
    applyPad(); applyTempo(); applyFx();
  }
  if (!rendering && ctx.state !== 'running') ctx.resume().catch(()=>{});
  return true;
}
// no iPhone o áudio só é liberado ao soltar o dedo
['pointerup','touchend','click','keydown'].forEach(ev => addEventListener(ev, () => {
  if (ctx && state.playing && ctx.state !== 'running') ctx.resume().catch(()=>{});
}, true));

// tape saturation (saturação, agudos macios, graves reforçados, leve oscilação), gerado aqui
const TAPE = {drive:1.6, top:13000, bass:2, wow:.00035, flutter:.00004, gain:1.12};
let fx;
function buildFx(input){
  const node = () => ctx.createGain(), out = node(), dry = node(), wet = node(), pre = node(), makeup = node();
  const shape = ctx.createWaveShaper(), low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter(), dc = ctx.createBiquadFilter();
  const wobble = ctx.createDelay(.05); wobble.delayTime.value = .006;
  shape.oversample = '2x';
  low.type = 'lowshelf'; low.frequency.value = 110; high.type = 'lowpass'; high.Q.value = -3; dc.type = 'highpass'; dc.frequency.value = 20;
  input.connect(dry); dry.connect(out);
  input.connect(pre); pre.connect(shape); shape.connect(dc); dc.connect(low); low.connect(high); high.connect(wobble); wobble.connect(makeup); makeup.connect(wet); wet.connect(out);
  const lfo = rate => { const o = ctx.createOscillator(), depth = node(); o.frequency.value = rate; depth.gain.value = 0; o.connect(depth); depth.connect(wobble.delayTime); o.start(); return depth; };
  fx = {dry, wet, pre, shape, low, high, makeup, wow:lfo(.6), flutter:lfo(7.3)};
  return out;
}
function applyFx(){
  if (!fx) return;
  const t = stamp(), to = (param, v) => param.setTargetAtTime(v, t, .03), on = state.tape;
  to(fx.dry.gain, on ? 0 : 1); to(fx.wet.gain, on ? 1 : 0);
  if (on){
    const curve = new Float32Array(1024);
    for (let i=0;i<1024;i++){ const x = i/511.5 - 1; curve[i] = (Math.tanh(TAPE.drive*(x+.04)) - Math.tanh(TAPE.drive*.04)) / TAPE.drive; }
    fx.shape.curve = curve;
    to(fx.low.gain, TAPE.bass); to(fx.high.frequency, TAPE.top); to(fx.makeup.gain, TAPE.gain);
  }
  to(fx.wow.gain, on ? TAPE.wow : 0); to(fx.flutter.gain, on ? TAPE.flutter : 0);
}
const cutoff = () => 220 * Math.pow(2, state.x * 5.2);
function applyPad(){
  $('#dot').style.left = (6 + state.x * 88) + '%';
  $('#dot').style.top = (92 - state.y * 84) + '%';
  if (!ctx) return;
  mixNow();
}
const stepDur = () => 60 / state.bpm / 4;
function applyTempo(){ if (ctx) delay.delayTime.setTargetAtTime(Math.min(1.9, stepDur()*3), stamp(), .05); }

function nextNote(){
  const base = [...state.on].sort((a,b)=>a-b);
  if (!base.length) return null;
  let list = [];
  for (let o=0;o<state.octs;o++) base.forEach(i => list.push({midi:midiOf(i) + 12*o, key:i}));
  list.sort((a,b)=>a.midi-b.midi);
  const n = list.length;
    const out=Array.from({length:n},(_,i)=>i%2?n-1-(i>>1):i>>1), by=a=>list[a[step%a.length]%n];
  switch(state.pattern){
   case 'Fora → centro':return by(out);
   case 'Centro → fora':return by(out.reverse());
   case 'Convergente':return by([...out,...out.slice(1,-1).reverse()]);
   case 'Pedal':return list[step%2&&n>1?1+(step>>1)%(n-1):0];
   case 'Duplo':return list[(step>>1)%n];
   case 'Salto':return by([...list.keys()].sort((a,b)=>a%2-b%2));
   case 'Fibonacci':return by([1,1,2,3,5,8,13,21,34,55,89,144].map(v=>(v-1)%n));
   case 'Ordem tocada':{let i=[...state.on][step%base.length];return {key:i,midi:midiOf(i)+12*(Math.floor(step/base.length)%state.octs)}}
   case 'Passeio':walk=(walk+(rnd()<.5?1:n-1))%n;return list[walk];
   case 'Personalizado':return by((opt.custom.match(/[1-9]\d*/g)||['1']).map(x=>Number(x.slice(0,3))-1));
  }

 if (state.pattern === 'desce') return list[n-1 - step % n];
  if (state.pattern === 'vai e volta' && n > 2){ const i = step % (2*n-2); return list[i < n ? i : 2*n-2-i]; }
  if (state.pattern === 'sorte'){
    let c; do { c = list[Math.floor(rnd()*n)]; } while (n > 1 && c.midi === lastRandom);
    lastRandom = c.midi; return c;
  }
  return list[step % n];
}

function voice(midi, t){
  if (state.set !== 'Original'){ setVoice(SETS[state.set].arps[state.preset], midi, t); return; }
  const p = PRESETS[state.preset], dur = duration * p.len;
  const freq = 440 * Math.pow(2, (midi + p.shift - 69)/12);
  const g = ctx.createGain(), f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(Math.min(16000, freq * (2 + p.cut * 5)), t);
  f.frequency.exponentialRampToValueAtTime(Math.max(120, freq * (1 + p.cut)), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(p.vol * ARP_LEVEL, t + p.attack);
  g.gain.exponentialRampToValueAtTime(.001, t + p.attack + dur);
  f.connect(g); g.connect(target);
  [-p.detune, p.detune].forEach((d,i) => {
    const o = ctx.createOscillator();
    o.type = p.wave; o.frequency.value = freq; o.detune.value = d;
    glide(o,freq,t);o.connect(f); o.start(t); o.stop(t + p.attack + dur + .02);
    if (i) o.onended = () => g.disconnect();
  });
}

// bateria e baixo vão direto ao compressor, sem eco nem filtro do pad
function env(t, peak, dur){
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + .002);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  g.connect(target); return g;
}
function tone(type, from, to, sweep, t, dur, out){
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + sweep);
  o.connect(out); o.start(t); o.stop(t + dur + .02);
  return o;
}
function kick(t){ if (state.set !== 'Original'){ setKick(SETS[state.set].kick, t); return; } const g = env(t, .85, .26); tone('sine', 190, 46, .11, t, .26, g).onended = () => g.disconnect(); }
function snare(t){
  if (state.set !== 'Original'){ setSnare(SETS[state.set].snare, t); return; }
  const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = env(t, .32, .17);
  n.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 1400;
  n.connect(hp); hp.connect(g); n.start(t); n.stop(t + .2); n.onended = () => g.disconnect();
  tone('triangle', 220, 160, .08, t, .1, env(t, .22, .1));
}
function bass(midi, t){
  if (state.set !== 'Original'){ setBass(SETS[state.set].bass, midi, t); return; }
  const dur = stepDur() * .9, freq = 440 * Math.pow(2, (midi - 69)/12);
  const f = ctx.createBiquadFilter(), g = env(t, .48, dur);
  f.type = 'lowpass'; f.Q.value = 6;
  f.frequency.setValueAtTime(1300, t); f.frequency.exponentialRampToValueAtTime(160, t + dur);
  f.connect(g);
  tone('sawtooth', freq, freq, dur, t, dur, f).onended = () => g.disconnect();
}
// compasso de 16 passos: bumbo em cada tempo, caixa no 2 e no 4, baixo entre os bumbos
// 2×: a batida escolhida inteira toca no dobro da velocidade
const drumStep = i => state.double ? (i*2) % 16 : i;
const kickAt = i => state.beat !== 'não' && drumStep(i) % 4 === 0;
const snareAt = i => state.beat === 'bumbo + caixa' && drumStep(i) % 8 === 4;
const tracks4=['Arpejo','Baixo','Bumbo','Caixa','Chimbal','Sample'],rates={'1/4':24,'1/8':12,'1/8T':8,'1/16':6,'1/16T':4,'1/32':3};
const cell=()=>({on:true,v:96,p:100,r:1,g:100,a:false,s:false});
const defaults=()=>({gate:100,swing:0,human:0,rate:'1/16',custom:'1 3 2 4',side:0,verb:0,q:5,feedback:45,drive:0,cut:0,chorus:0,flanger:0,phaser:0,crush:0,ping:0,low:0,mid:0,high:0,threshold:-24,master:85,ax:'Brilho',ay:'Eco',motion:'Manual',period:1,path:[],prog:false,chords:[[0,1]],lead:false,mix:tracks4.map(()=>({vol:90,pan:0,mute:false,solo:false})),lanes:tracks4.slice(0,5).map((_,i)=>({use:i===0,len:16,cells:Array.from({length:16},(_,j)=>({...cell(),on:[true,j%4!==0,j%4===0,j%8===4,j%4===2][i]}))}))});
let seed4=0;
function rnd(){if(!plan&&!rendering)return Math.random();seed4=(Math.imul(1664525,seed4)+1013904223)>>>0;return seed4/4294967296}
let opt=defaults(),buses,master,target,duration,previous,sliding,rendering=null,when=null,walk=0,rack,midiOut,live=[],tempi=[],clock4=0,flashes=[],pending=-1,song=false,arr=[],sceneStart=0,sceneIndex=0,motionLeft=0,autoPos=0,activeScene=-1,arpCount=0,plan=null,stem=-1;
const stamp=()=>when??ctx.currentTime;
function installMix(out,fb){
 buses=tracks4.map((_,i)=>{
 const input=ctx.createGain(),pan=ctx.createStereoPanner(),duck=ctx.createGain();
 input.connect(pan).connect(duck).connect(i?comp:filter);
 return {input,pan,duck}
 });
 master=ctx.createGain();
 const eq=['highpass','lowshelf','peaking','highshelf'].map((type,i)=>{let f=ctx.createBiquadFilter();f.type=type;f.frequency.value=[20,140,1200,6400][i];return f});
 const drive=ctx.createGain(),shape=shaper(2),crush=ctx.createWaveShaper(),wet=ctx.createGain(),bits=ctx.createGain();
 crush.curve=Float32Array.from({length:1024},(_,i)=>Math.round((i/511.5-1)*16)/16);
 out.connect(eq[0]).connect(eq[1]).connect(eq[2]).connect(eq[3]).connect(master);
 eq[3].connect(drive).connect(shape).connect(wet).connect(master);eq[3].connect(crush).connect(bits).connect(master);
 const con=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*1.6,ctx.sampleRate),verb=ctx.createGain();
 for(let c=0;c<2;c++){const a=ir.getChannelData(c);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3}
 con.buffer=ir;filter.connect(con).connect(verb).connect(master);
 const mod=[.018,.004,800].map((v,i)=>{
 let n=i===2?ctx.createBiquadFilter():ctx.createDelay(),o=ctx.createOscillator(),depth=ctx.createGain(),g=ctx.createGain();
 if(i===2)n.type='allpass';let p=i===2?n.frequency:n.delayTime;p.value=v;depth.gain.value=v*.7;o.frequency.value=[.61,.23,.36][i];o.connect(depth).connect(p);o.start();filter.connect(n).connect(g).connect(master);return g});
 const ping=ctx.createGain(),l=ctx.createDelay(2),r=ctx.createDelay(2),back=ctx.createGain(),a=ctx.createStereoPanner(),b=ctx.createStereoPanner();
 a.pan.value=-1;b.pan.value=1;back.gain.value=.32;filter.connect(ping).connect(l).connect(r).connect(back).connect(l);l.connect(a).connect(master);r.connect(b).connect(master);
 rack={drive,wet,bits,eq,verb,mod,fb,ping,l,r};
}
function axis(name,base){return opt.ax===name?state.x:opt.ay===name?state.y:base}
function mixNow(){
 if(!ctx||!rack)return;
 const set=(p,v)=>rendering&&stamp()===0?p.setValueAtTime(v,0):p.setTargetAtTime(v,stamp(),.008),solo=opt.mix.some(m=>m.solo);
 buses.forEach(({input,pan},i)=>{let m=opt.mix[i];set(input.gain,m.mute||solo&&!m.solo||stem>=0&&stem!==i?0:m.vol/100*(i<2?axis(i?'Baixo':'Arpejo',1):1));set(pan.pan,m.pan/100)});
 set(master.gain,opt.master/100);set(comp.threshold,opt.threshold);set(filter.frequency,220*2**(5.2*axis('Brilho',.62)));set(filter.Q,axis('Ressonância',opt.q/18)*18);set(send.gain,axis('Eco',0)*.8);
 set(rack.fb.gain,axis('Feedback',opt.feedback/100)*.94);set(rack.verb.gain,axis('Reverb',opt.verb/100));set(rack.drive.gain,6);set(rack.wet.gain,axis('Distorção',opt.drive/100));set(rack.bits.gain,axis('Bitcrusher',opt.crush/100));
 set(rack.eq[0].frequency,20*2**(opt.cut/14));['low','mid','high'].forEach((k,i)=>set(rack.eq[i+1].gain,opt[k]));
 ['chorus','flanger','phaser'].forEach((k,i)=>set(rack.mod[i].gain,opt[k]/100));set(rack.ping.gain,opt.ping/100);[rack.l,rack.r].forEach(d=>set(d.delayTime,stepDur()*3));
}
function glide(o,f,t){if(sliding&&previous){o.frequency.setValueAtTime(f*previous,t);o.frequency.exponentialRampToValueAtTime(f,t+Math.min(.08,duration*.6))}}
function hat(t){const n=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=7200;n.buffer=noise;n.connect(f).connect(env(t,.19,.065));n.start(t);n.stop(t+.08)}
function panic(){if(midiOut)for(let ch of [0,1,9])midiOut.send([176+ch,123,0])}
let lastPitch=null;
function emit(e){
 const {i,t,n,len,vel,slide}=e;
 if(plan){plan.push(e);if(i===0)lastPitch=n;return}
 if(!rendering){
 live.push(e);if(live.length>80000)live.splice(0,1000);
 if(midiOut&&!opt.mix[i].mute&&(!opt.mix.some(m=>m.solo)||opt.mix[i].solo)){
 let at=performance.now()+1000*(t-ctx.currentTime),ch=i>1?9:i;
 midiOut.send([144+ch,n,vel],at);midiOut.send([128+ch,n,0],at+len*60000/(state.bpm*480))}
 }
 target=ctx.createGain();target.gain.value=vel/96;target.connect(buses[i].input);
 duration=len*60/(state.bpm*480);sliding=slide;
 if(i===0){previous=lastPitch===null?null:2**((lastPitch-n)/12);lastPitch=n;voice(e.raw,t);if(!rendering)queue.push({t,midi:e.raw,key:e.key})}
 else if(i===1)bass(n,t);
 else if(i===2){kick(t);if(opt.side&&!opt.mix[2].mute)for(const b of buses.slice(0,2)){b.duck.gain.setValueAtTime(1-opt.side/100,t);b.duck.gain.setTargetAtTime(1,t+.012,stepDur()*.65)}}
 else if(i===3)snare(t);else hat(t)
}
function restart(){
 tick=step=walk=arpCount=sceneStart=sceneIndex=autoPos=clock4=0;lastPitch=lastRandom=null;pending=-1;live=[];tempi=[];flashes=[];queue=[];
}
function motion(){
 if(motionLeft&&!rendering&&!plan){opt.path.push([state.x,state.y]);if(!--motionLeft){opt.motion='Gravado';autoPos=0;sync();say('Movimento gravado')}return}
 let p=(autoPos++%(16*opt.period))/(16*opt.period),a=2*Math.PI*p,c=Math.cos(a),s=Math.sin(a);
 let pair=({'Circular':[c,s],'Elipse':[c,.5*s],'Seno':[2*p-1,s],'Triângulo':[2*Math.abs(2*p-1)-1,s],'Oito':[s,Math.sin(2*a)],'Espiral':[p*Math.cos(3*a),p*Math.sin(3*a)]})[opt.motion];
 if(pair)[state.x,state.y]=pair.map(v=>.5+.46*v);
 else if(opt.motion==='Gravado'&&opt.path.length)[state.x,state.y]=opt.path[Math.floor(p*opt.path.length)];
 else if(opt.motion==='Passeio'){state.x=clamp(state.x+(rnd()-.5)*.24);state.y=clamp(state.y+(rnd()-.5)*.24)}
 else return;
 if(!plan)applyPad()
}
function unit(t){
 when=t;
 const real=!plan&&!rendering;
 if(real&&pending>=0&&tick%(+$('#quant').value||1)===0){changeScene(pending);tick=sceneStart=0}
 if(real&&song&&tick%96===0&&(!tick||tick-sceneStart>=arr[sceneIndex][1]*96)){
 if(tick)sceneIndex=(sceneIndex+1)%arr.length;sceneStart=tick;changeScene(arr[sceneIndex][0]);refreshSong()}
 if(real&&$('#evo').checked&&tick&&tick%(96*+$('#every').value)===0)mutate(true);
 const local=tick-sceneStart,j=local/6;
 if(opt.prog&&opt.chords.length&&local%96===0){
 let bar=local/96%opt.chords.reduce((a,b)=>a+b[1],0);
 for(let [d,b] of opt.chords){if(bar<b){d%=KEYS[state.mode].offs.length;if(d!==state.degree)setHarmony(state.root,state.mode,d);break}bar-=b}}
 if(tempi.at(-1)?.[1]!==state.bpm)tempi.push([clock4,state.bpm]);
 if(Number.isInteger(j)){
 if(real){flashes.push([t,j%16,Math.floor(tick/96)+1,local]);if(pendingSample&&j%16===0)launchSample(t)}
 motion()}
 const rate=rates[opt.rate],dt=stepDur()/6;
 for(let i=0;i<5;i++){
 const stride=i?6:rate;if(local%stride)continue;
 const l=opt.lanes[i],idx=(local/stride)%l.len,k=j%16;
 let z=l.use?l.cells[idx]:null;
 if(z?!z.on||rnd()*100>=z.p:![true,state.bass&&BASS_STYLES[state.bassStyle].includes(k%4),kickAt(k),snareAt(k),false][i])continue;
 if(!z)z=cell();
 const note=i?null:nextNote();if(!i&&!note)continue;
 let raw=note?.midi,shift=SETS[state.set].arps[state.preset].shift||0;
 if(!i){if(opt.lead&&lastPitch!==null){const center=raw+shift;raw+=12*Math.max(-1,Math.min(1,Math.round((lastPitch-center)/12)))}step++}
 let n=[raw+shift,bassMidi(),36,38,42][i];n=Math.min(127,Math.max(0,n));
 const swing=Math.floor(local/6)%2?axis('Swing',opt.swing/100)*2.7:0;
 for(let r=0;r<z.r;r++){
 let offset=swing+stride*r/z.r+rnd()*opt.human*.009;
 let len=Math.max(4,Math.round(20*stride/z.r*z.g/100*(i?.85:axis('Gate',opt.gate/150)*1.5)));
 let vel=Math.round(Math.min(127,Math.max(1,z.v+(z.a?24:0)+(rnd()-.5)*.48*opt.human)));
 emit({i,n,raw,key:note?.key,t:t+offset*dt,at:clock4+Math.round(offset*20),len,vel,slide:z.s})
 }
 }
 tick++;clock4+=20;when=null;return dt
}
function schedule(){
 if(nextTime<ctx.currentTime)nextTime=ctx.currentTime+.02;
 while(nextTime<ctx.currentTime+.09)nextTime+=unit(nextTime);
}
function setPlaying(v){
  if (v && !setupAudio()) return;
  if (v === state.playing) return;
  state.playing = v;
  if (!v){stopSample();flashes=[];if(song){song=false;refreshSong()}}
  clearInterval(timer);
  if (v){ restart(); nextTime = ctx.currentTime + .03; schedule(); timer = setInterval(schedule, 25); }
  else {queue = [];pending=-1; motionLeft=0; if(midiOut)midiOut.clear?.(); panic()}
  $('#icon').setAttribute('d', v ? 'M3 3h12v12H3z' : 'M4 2l12 7-12 7z');
  $('#play').setAttribute('aria-label', v ? 'Parar' : 'Tocar');
  hint();
}
function hint(){
  $('#hint').textContent = !state.playing ? 'toque numa nota para começar' : state.on.size ? '' : (state.hold ? 'toque numa nota' : 'segure uma nota');
}

// notas
const keys = {};
function paintNotes(){ POS.forEach(m => keys[m].setAttribute('aria-pressed', state.on.has(m))); hint(); }
function press(m){
  if (!state.hold) state.on.add(m);
  else if (!state.playing) state.on.add(m);
  else state.on.has(m) ? state.on.delete(m) : state.on.add(m);
  setPlaying(true); paintNotes();
}
function release(m){ if (!state.hold){ state.on.delete(m); paintNotes(); } }
POS.forEach(m => {
  const b = document.createElement('button');
  keys[m] = b;
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch(_){} press(m); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev => b.addEventListener(ev, () => release(m)));
  b.addEventListener('click', e => { if (e.detail === 0){ press(m); if (!state.hold) setTimeout(()=>release(m), 600); } });
  b.addEventListener('contextmenu', e => e.preventDefault());
  $('#notes').append(b);
});

// controles
function segmented(el, values, key){
  values.forEach(v => {
    const b = document.createElement('button');
    b.textContent = v; b.setAttribute('aria-pressed', state[key] === v);
    b.onclick = () => { state[key] = v; [...el.children].forEach(c => c.setAttribute('aria-pressed', c === b)); };
    el.append(b);
  });
}
segmented($('#pattern'), PATTERNS.slice(0,4), 'pattern');
segmented($('#octs'), [1,2,3], 'octs');
function fillTimbres(){
  $('#presets').textContent = '';
  segmented($('#presets'), Object.keys(SETS[state.set].arps), 'preset');
}
segmented($('#sets'), Object.keys(SETS), 'set');
fillTimbres();
$('#sets').addEventListener('click', e => {
  if (!e.target.closest('button') || SETS[state.set].arps[state.preset]) { if (e.target.closest('button')) fillTimbres(); return; }
  state.preset = Object.keys(SETS[state.set].arps)[0]; fillTimbres();
});
$('#play').onclick = () => {
  if (!state.playing && !state.on.size && state.hold) [0,2,3].forEach(m => state.on.add(m));
  setPlaying(!state.playing); paintNotes();
};
$('#hold').onclick = e => {
  state.hold = !state.hold; e.currentTarget.setAttribute('aria-pressed', state.hold);
  if (!state.hold) state.on.clear();
  paintNotes();
};
$('#bpm').oninput = e => { state.bpm = +e.target.value; $('#bpmv').textContent = state.bpm + ' bpm'; applyTempo(); };

segmented($('#beat'), ['não','bumbo','bumbo + caixa'], 'beat');
$('#beat').addEventListener('click', e => { if(e.target.closest('button')){opt.lanes[2].use=opt.lanes[3].use=false;paintSeq()} if (e.target.closest('button') && state.beat !== 'não') setPlaying(true); });
function paintDouble(){ $('#double').setAttribute('aria-pressed', state.double); }
$('#double').onclick = () => {
  opt.lanes[2].use=opt.lanes[3].use=false;paintSeq();state.double = !state.double;
  if (state.double){
    if (state.beat === 'não'){
      state.beat = 'bumbo + caixa';
      [...$('#beat').children].forEach(c => c.setAttribute('aria-pressed', c.textContent === state.beat));
    }
    setPlaying(true);
  }
  paintDouble();
};
function paintTape(){
  $('#tape').textContent = state.tape ? 'ligado' : 'desligado';
  $('#tape').setAttribute('aria-pressed', state.tape);
}
$('#tape').onclick = () => { state.tape = !state.tape; applyFx(); paintTape(); };
paintTape();
// um toque escolhe o ritmo e liga o baixo; tocar no ritmo marcado desliga
function paintBass(){
  [...$('#bass').children].forEach(c => c.setAttribute('aria-pressed', state.bass && c.textContent === state.bassStyle));
}
Object.keys(BASS_STYLES).forEach(name => {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => {
    opt.lanes[1].use=false;paintSeq();state.bass = !(state.bass && state.bassStyle === name); state.bassStyle = name;
    paintBass(); if (state.bass) setPlaying(true);
  };
  $('#bass').append(b);
});
paintBass();
// tom: a escolha fica em espera até o OK
let nextRoot = state.root, nextMode = state.mode;
function paintKey(){
 
 
  POS.forEach(i => keys[i].textContent = nameOf(i));
  const box = $('#degrees'), count = KEYS[state.mode].offs.length;
  while (box.children.length > count) box.lastChild.remove();
  while (box.children.length < count){
    const b = document.createElement('button'), d = box.children.length;
    b.onclick = () => setHarmony(state.root, state.mode, d);
    box.append(b);
  }
  [...box.children].forEach((b,d) => { b.textContent = chordName(d); b.setAttribute('aria-pressed', d === state.degree); });
}
// troca tom ou grau mantendo o acorde: a terça muda de posição junto
function setHarmony(root, mode, degree){
  const before = thirdPos();
  state.root = root; state.mode = mode; state.degree = degree < KEYS[mode].offs.length ? degree : 0;
  if (thirdPos() !== before) state.on = new Set([...state.on].map(i => i%5 === 1 ? i+1 : i%5 === 2 ? i-1 : i));
  paintKey(); paintNotes();
}
function paintPending(){
  [...$('#bassnote').options].forEach((o,i) => o.text = ROOTS[nextMode][i]);
  $('#mode').value = nextMode;
  $('#ok').disabled = nextRoot === state.root && nextMode === state.mode;
}
ROOTS.maior.forEach((n,i) => $('#bassnote').add(new Option(n, i)));
$('#bassnote').onchange = e => { nextRoot = +e.target.value; paintPending(); };
Object.keys(KEYS).forEach(m => $('#mode').add(new Option(m, m)));
$('#mode').onchange = e => { nextMode = e.target.value; paintPending(); };
$('#ok').onclick = () => { setHarmony(nextRoot, nextMode, state.degree); paintPending(); };
paintKey(); paintPending();

// presets salvos: 16 memórias com tudo o que está na tela
const STORE = 'venancio4-slots', FIELDS = ['hold','bpm','pattern','octs','set','preset','x','y','beat','double','tape','bass','bassStyle','root','mode','degree'];
let slots = Array(16).fill(null), arming = false, msgTimer;
try { const v = JSON.parse(localStorage.getItem(STORE)||localStorage.getItem('venancio-presets')); if (Array.isArray(v)) slots = slots.map((_,i) => v[i] || null); } catch(e){}

function say(text){ clearTimeout(msgTimer); const toast=$('#toast'); if(toast){toast.textContent=text;toast.hidden=false;msgTimer=setTimeout(()=>{toast.hidden=true;hint()},2300);return} $('#hint').textContent = text; msgTimer = setTimeout(hint, 2200); }
function arm(v){ arming = v; $('#save').setAttribute('aria-pressed', v); $('#mem').classList.toggle('arming', v); }
function paintSlots(active){
  document.querySelectorAll('.slot').forEach((b,i) => {
    b.classList.toggle('full', !!slots[i]);
    b.setAttribute('aria-pressed', i === active);
    b.setAttribute('aria-label', 'Preset ' + (i+1) + (slots[i] ? '' : ', vazio'));
  });
}
function saveSlot(i){
  if(slots[i]&&!confirm('Substituir a cena '+(i+1)+'?'))return;
  const data = snapshot();data.name=$('#sceneName').value.trim()||'Cena '+(i+1);
  slots[i] = data; scenes();persist(); arm(false); paintSlots(i);
  try { localStorage.setItem(STORE, JSON.stringify(slots)); say('salvo no ' + (i+1)); }
  catch(e){ say('salvo só até fechar a página'); }
}
function loadSlot(i){
  if (!slots[i]){ say('preset ' + (i+1) + ' vazio'); return; }
  song=false;refreshSong();
 if(state.playing&&+$('#quant').value){pending=i;say('Cena '+(i+1)+' na próxima divisão');return}
 changeScene(i);tick=0;setPlaying(true);
}
function apply(data,play=true){
  opt=Object.assign(defaults(),structuredClone(data.opt||{}));
  state.set = 'Original';  // presets salvos antes dos sets
  state.bassStyle = 'Rolling'; state.degree = 0; state.double = false; state.tape = false;
  FIELDS.forEach(k => { if (k in data) state[k] = data[k]; });
  if (!SETS[state.set]) state.set = 'Original';
  if (!SETS[state.set].arps[state.preset]) state.preset = Object.keys(SETS[state.set].arps)[0];
  state.double = !!state.double && state.double !== 'não';
  state.tape = !!state.tape && state.tape !== 'não';
  fillTimbres();
  if (!KEYS[state.mode]) state.mode = 'maior';
  if (!(state.degree < KEYS[state.mode].offs.length)) state.degree = 0;
  state.on = new Set(data.on); step = 0;
  [['#pattern','pattern'],['#octs','octs'],['#sets','set'],['#presets','preset'],['#beat','beat']].forEach(([el,k]) =>
    [...$(el).children].forEach(c => c.setAttribute('aria-pressed', c.textContent === String(state[k]))));
  $('#hold').setAttribute('aria-pressed', state.hold);
  paintBass(); paintDouble(); paintTape(); applyFx();
  $('#bpm').value = state.bpm; $('#bpmv').textContent = state.bpm + ' bpm';
  nextRoot = state.root; nextMode = state.mode; $('#bassnote').value = state.root;
  if(play)setPlaying(true); applyPad(); applyTempo();sync();
  paintKey(); paintNotes(); paintPending();
}
// sorteia um preset inteiro; os limites evitam extremos que soem mal
let tempoLocked = false;  // trava só o sorteio; o controle e os presets continuam mudando a velocidade
$('#lock').onclick = () => {
  tempoLocked = !tempoLocked;
  $('#lock').setAttribute('aria-pressed', tempoLocked);
  $('#shackle').setAttribute('d', tempoLocked ? 'M3.5 6V3.5a2.5 2.5 0 0 1 5 0V6' : 'M3.5 6V3.5a2.5 2.5 0 0 1 5 0');
  say(tempoLocked ? 'velocidade travada' : 'velocidade livre');
};
const pick = list => list[Math.floor(Math.random()*list.length)];
const between = (a,b) => a + Math.random()*(b-a);
function randomPreset(){
  const on = new Set([0]), total = pick([3,3,4,4,5]);
  while (on.size < total) on.add(pick(POS));
  const set = pick(Object.keys(SETS));
  const mode = pick(['maior','maior','menor','menor', ...Object.keys(KEYS)]);
  return {set, on:[...on], hold:true, bpm:tempoLocked ? state.bpm : Math.round(between(85,150)), pattern:pick(PATTERNS), octs:pick([1,2,2,3]),
    preset:pick(Object.keys(SETS[set].arps)), x:between(.3,.85), y:between(.05,.7),
    beat:pick(['não','bumbo','bumbo + caixa']), double:Math.random() < .2, tape:Math.random() < .3, bass:Math.random() < .5, bassStyle:pick(Object.keys(BASS_STYLES)), root:pick([...Array(12).keys()]), mode, degree:0};
}
for (let i=0;i<16;i++){
  const b = document.createElement('button');
  b.className = 'slot'; b.textContent = i+1;
  b.onclick = () => arming ? saveSlot(i) : loadSlot(i);
  $('#mem').append(b);
}
$('#save').onclick = () => { arm(!arming); if (arming){ clearTimeout(msgTimer); $('#hint').textContent = 'toque de 1 a 16 para salvar'; } else hint(); };
paintSlots();

// gravação: guarda o áudio e converte em MP3 no próprio aparelho
const MAX_SECONDS = 180;
const rec = {on:false, busy:false, chunks:[], samples:0, mp3:null};
let downloads = null;
const clock = sec => Math.floor(sec/60) + ':' + String(Math.floor(sec%60)).padStart(2,'0');
async function connectRecorder(ac,source){
 if(ac.audioWorklet&&window.AudioWorkletNode){
 const url=URL.createObjectURL(new Blob([`class Capture extends AudioWorkletProcessor{
 constructor(){super();this.b=new Float32Array(2048);this.i=0}
 process(inputs){let a=inputs[0][0];if(a){this.b.set(a,this.i);this.i+=a.length;if(this.i===2048){this.port.postMessage(this.b);this.i=0}}return true}}
 registerProcessor('venancio-capture',Capture)`],{type:'application/javascript'}));
 try{
 await ac.audioWorklet.addModule(url);
 const tap=new AudioWorkletNode(ac,'venancio-capture',{channelCount:1,channelCountMode:'explicit'});
 tap.port.onmessage=e=>{if(rec.on)capture(e.data)};
 source.connect(tap);tap.connect(ac.destination);return
 }catch{}finally{URL.revokeObjectURL(url)}
 }
 const tap=ac.createScriptProcessor(4096,1,1);
 tap.onaudioprocess=e=>{if(rec.on)capture(e.inputBuffer.getChannelData(0))};
 source.connect(tap);tap.connect(ac.destination)
}
function capture(data){
  const pcm = new Int16Array(data.length);
  for (let i=0;i<data.length;i++) pcm[i] = Math.max(-1, Math.min(1, data[i])) * 32767;
  rec.chunks.push(pcm); rec.samples += pcm.length;
  const sec = rec.samples / ctx.sampleRate;
  $('#rec').textContent = '■ ' + clock(sec);
  if (sec >= MAX_SECONDS) stopRec();
}
function startRec(){
  if (!setupAudio()) return;
  Object.assign(rec, {on:true, chunks:[], samples:0, mp3:null});
  $('#dl').hidden = true;
  $('#rec').setAttribute('aria-pressed', true); $('#rec').textContent = '■ 0:00';
  setPlaying(true); paintNotes();
}
async function stopRec(){
  if (!rec.on) return;
  rec.on = false; rec.busy = true;
  const button = $('#rec');
  button.setAttribute('aria-pressed', false); button.textContent = 'preparando…'; button.disabled = true;
  try {
    const enc = new lamejs.Mp3Encoder(1, ctx.sampleRate, 128), out = [];
    for (let i=0;i<rec.chunks.length;i++){
      const part = enc.encodeBuffer(rec.chunks[i]);
      if (part.length) out.push(new Uint8Array(part));
      if (i % 40 === 39) await new Promise(r => setTimeout(r));
    }
    out.push(new Uint8Array(enc.flush()));
    rec.mp3 = new Blob(out, {type:'audio/mpeg'});
    $('#dl').hidden = false;
  } catch(e){ say('não foi possível criar o MP3'); }
  rec.chunks = []; rec.busy = false;
  button.disabled = false; button.textContent = '● Gravar';
}
$('#rec').onclick = () => rec.on ? stopRec() : startRec();
// dentro do Claude o download passa pela capacidade da página; em arquivo aberto direto, pelo navegador
function browserDownload(blob = rec.mp3, name = 'venancio-arpeggiator.mp3'){
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// MIDI: 8 compassos do que está na tela, uma pista por instrumento
const BARS = 8, TICK = 120; // 480 por tempo, 120 por semicolcheia
function buildMidi(recorded=false){
 let {events,tempos,length}=recorded?{events:live,tempos:tempi,length:clock4}:simulate(null);
 let parts=tracks4.slice(0,5).map((name,i)=>[name,i>1?9:i,events.filter(e=>e.i===i).map(e=>[e.at,e.len,e.n,e.vel])]).filter(x=>x[2].length);
 if(!parts.length)return null;
  const be = (v, n) => Array.from({length:n}, (_,i) => (v >>> 8*(n-1-i)) & 255);
  const vlq = v => { const out = [v & 127]; while (v >>= 7) out.unshift((v & 127) | 128); return out; };
  const text = t => [...new TextEncoder().encode(t)];
  const meta = (type, data) => [0, 0xff, type, ...vlq(data.length), ...data];
  const chunk = (id, data) => [...text(id), ...be(data.length, 4), ...data];
  const track = (events, end) => chunk('MTrk', [...events, ...vlq(end), 0xff, 0x2f, 0]);
  const total = Math.max(length,...[0,...events.slice(-80).map(e=>e.at+e.len)]);

  const tempo = [...meta(0x03,text('Venancio')), ...meta(0x58,[4,2,24,8])];
 let prev=0;
 for(const [at,bpm] of tempos){tempo.push(...vlq(at-prev),255,81,3,...be(Math.round(60e6/bpm),3));prev=at}
 const tracks=[track(tempo,Math.max(0,total-prev))];
  parts.forEach(([name, ch, notes]) => {
    const ev = [];
    notes.forEach(([at, len, note, vel]) => ev.push([at, 1, 0x90|ch, note, vel], [at+len, 0, 0x80|ch, note, 0]));
    ev.sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    const bytes = meta(0x03, text(name)); let last = 0;
    ev.forEach(([at, , status, note, vel]) => { bytes.push(...vlq(at-last), status, note, vel); last = at; });
    tracks.push(track(bytes, Math.max(0,total - last)));
  });
  return new Uint8Array([...chunk('MThd', [...be(1,2), ...be(tracks.length,2), ...be(480,2)]), ...tracks.flat()]);
}
// dentro do Claude o formato .mid não é aceito para download: vai dentro de um .zip sem compressão
function zipOne(name, data){
  let crc = -1;
  for (const byte of data){ crc ^= byte; for (let i=0;i<8;i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1)); }
  crc = (crc ^ -1) >>> 0;
  const le = (v, n) => Array.from({length:n}, (_,i) => (v >>> 8*i) & 255);
  const file = [...new TextEncoder().encode(name)];
  const info = [...le(20,2), ...le(0,2), ...le(0,2), ...le(0,2), ...le(33,2), ...le(crc,4), ...le(data.length,4), ...le(data.length,4), ...le(file.length,2), ...le(0,2)];
  const local = [...le(0x04034b50,4), ...info, ...file];
  const central = [...le(0x02014b50,4), ...le(20,2), ...info, ...le(0,2), ...le(0,2), ...le(0,2), ...le(0,4), ...le(0,4), ...file];
  const end = [...le(0x06054b50,4), ...le(0,4), ...le(1,2), ...le(1,2), ...le(central.length,4), ...le(local.length + data.length,4), ...le(0,2)];
  return new Blob([new Uint8Array(local), data, new Uint8Array(central), new Uint8Array(end)], {type:'application/zip'});
}
$('#midi').onclick = async () => {
  const data = buildMidi(), name = 'venancio-arpeggiator.mid';
  if (!data){ say('ligue algum instrumento'); return; }
  if (!downloads){
    browserDownload(new Blob([data], {type:'audio/midi'}), name);
    say(window.self === window.top ? 'baixando MIDI' : 'não baixou? abra no navegador');
    return;
  }
  try { await downloads.save({filename:'venancio-arpeggiator-midi.zip', data:zipOne(name, data)}); say('MIDI salvo (.zip)'); }
  catch(e){ say(e && e.code === 'declined' ? 'download cancelado' : 'não foi possível baixar aqui'); }
};

$('#dl').onclick = async () => {
  if (!downloads){
    browserDownload();
    // numa pré-visualização embutida o navegador pode bloquear sem avisar
    say(window.self === window.top ? 'baixando MP3' : 'não baixou? abra no navegador');
    return;
  }
  try { await downloads.save({filename:'venancio-arpeggiator.mp3', data:rec.mp3}); say('MP3 salvo'); }
  catch(e){ say(e && e.code === 'declined' ? 'download cancelado' : 'não foi possível baixar aqui'); }
};
// o botão aparece sempre; só o caminho do download muda conforme onde a página está aberta
$('#recbar').hidden = false;
if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { downloads = d; });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopRec(); });

// samples locais: os arquivos originais ficam no navegador (IndexedDB) e o botão sorteia um
const SDB = 'venancio-samples', MAX_SAMPLES = 60;
let samples = [], lastSample = -1, ready = null, sampleSrc = null, pendingSample = null, cacheOk = true, clearTimer;
const sdb = () => new Promise((res, rej) => {
  try {
    const r = indexedDB.open(SDB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files', {keyPath:'id', autoIncrement:true});
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
  } catch(e){ rej(e); }
});
async function stx(mode, fn){
  const db = await sdb();
  return new Promise((res, rej) => {
    const t = db.transaction('files', mode), req = fn(t.objectStore('files'));
    t.oncomplete = () => { db.close(); res(req && req.result); };
    t.onerror = t.onabort = () => { db.close(); rej(t.error); };
  });
}
const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const readable = data => new OAC(1, 1, 44100).decodeAudioData(data.slice(0));
const sampleName = i => samples[i].name.replace(/\.[^.]+$/, '');
function paintSample(){
  const n = samples.length;
  $('#sload').textContent = n ? 'carregar (' + n + ')' : 'carregar';
  $('#splay').disabled = !n; $('#sclear').disabled = !n;
  $('#sstop').disabled = !(sampleSrc || pendingSample);
  $('#splay').setAttribute('aria-pressed', !!(sampleSrc || pendingSample));
  if (!$('#sclear').dataset.sure) $('#sclear').textContent = 'limpar';
}
async function loadSaved(){
  try { samples = (await stx('readonly', s => s.getAll())) || []; } catch(e){ cacheOk = false; }
  paintSample();
}
$('#sload').onclick = () => $('#sfile').click();
$('#sfile').onchange = async e => {
  const files = [...e.target.files]; e.target.value = '';
  let ok = 0, bad = 0;
  for (const f of files){
    if (samples.length >= MAX_SAMPLES){ bad++; continue; }
    say('lendo ' + (ok + bad + 1) + ' de ' + files.length + '…');
    try {
      const data = await f.arrayBuffer(); await readable(data);
      const item = {name:f.name, data};
      if (cacheOk){ try { await stx('readwrite', s => s.add(item)); } catch(_){ cacheOk = false; } }
      samples.push(item); ok++;
    } catch(_){ bad++; }
  }
  paintSample();
  say(ok + ' carregado' + (ok === 1 ? '' : 's') + (bad ? ', ' + bad + ' não lido' + (bad === 1 ? '' : 's') : '') + (cacheOk ? '' : ' (sem cache aqui)'));
  if (ok) chooseNext();
};
// o próximo sorteado já é decodificado antes do toque; o anterior nunca repete
function decodeSample(i){
  if (!setupAudio()) return Promise.reject(new Error('sem áudio'));
  return ctx.decodeAudioData(samples[i].data.slice(0)).then(buf => {
    let pk = 0;
    for (let c=0;c<buf.numberOfChannels;c++){ const d = buf.getChannelData(c); for (let k=0;k<d.length;k+=16) pk = Math.max(pk, Math.abs(d[k])); }
    return {i, buf, gain:Math.min(3, .8/Math.max(pk, .05))};
  });
}
function chooseNext(){
  if (!samples.length) return;
  let i; do { i = Math.floor(Math.random()*samples.length); } while (samples.length > 1 && i === lastSample);
  ready = decodeSample(i); ready.catch(() => {});
}
function stopSample(_, at){
  pendingSample = null;
  const cur = sampleSrc; sampleSrc = null;
  if (cur && ctx){
    const t = Math.max(at == null ? ctx.currentTime : at, ctx.currentTime);
    cur.g.gain.setTargetAtTime(0, t, .012); try { cur.src.stop(t + .08); } catch(_){}
  }
  paintSample();
}
function launchSample(t, s = pendingSample){
  pendingSample = null; if (!s) return;
  stopSample(null, t);
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = s.buf; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(s.gain, t + .006);
  src.connect(g); g.connect(buses[5].input); src.start(t);
  sampleSrc = {src, g};
  src.onended = () => { if (sampleSrc && sampleSrc.src === src){ sampleSrc = null; paintSample(); } g.disconnect(); };
  paintSample(); say(sampleName(s.i));
}
async function playRandomSample(){
  if (!samples.length){ say('carregue samples primeiro'); return; }
  if (!setupAudio()) return;
  if (!ready) chooseNext();
  const job = ready; ready = null;
  try {
    say('preparando…');
    const s = await job; lastSample = s.i;
    if (state.playing){ pendingSample = s; paintSample(); say('entra no próximo compasso: ' + sampleName(s.i)); }
    else launchSample(ctx.currentTime + .03, s);
  } catch(e){ say('não foi possível tocar esse arquivo'); }
  chooseNext();
}
$('#splay').onclick = playRandomSample;
$('#sstop').onclick = () => stopSample();
// limpar pede um segundo toque, porque a página não pode abrir caixas de confirmação
$('#sclear').onclick = async e => {
  const b = e.currentTarget;
  if (!b.dataset.sure){
    b.dataset.sure = '1'; b.textContent = 'certeza?';
    clearTimeout(clearTimer); clearTimer = setTimeout(() => { delete b.dataset.sure; paintSample(); }, 3000); return;
  }
  clearTimeout(clearTimer); delete b.dataset.sure;
  stopSample(); samples = []; ready = null; lastSample = -1;
  try { await stx('readwrite', s => s.clear()); } catch(_){}
  paintSample(); say('samples apagados');
};
loadSaved();

// pad XY
const pad = $('#pad'), clamp = v => Math.max(0, Math.min(1, v));
function move(e){
  const r = pad.getBoundingClientRect();
  state.x = clamp(((e.clientX - r.left)/r.width - .06)/.88);
  state.y = clamp((.92 - (e.clientY - r.top)/r.height)/.84);
  applyPad();
}
pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); move(e); });
pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) move(e); });
pad.addEventListener('keydown', e => {
  const d = {ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];
  if (d){ e.preventDefault(); state.x = clamp(state.x+d[0]); state.y = clamp(state.y+d[1]); applyPad(); }
});

// teclado do computador
const MAP = ['a','s','d','f','g','h','j','k'];
addEventListener('keydown', e => {
  if (['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const i = MAP.indexOf(e.key.toLowerCase());
  if (i >= 0) press(i);
  else if (e.code === 'Space' && e.target.tagName !== 'BUTTON'){ e.preventDefault(); $('#play').click(); }
});
addEventListener('keyup', e => { const i = MAP.indexOf(e.key.toLowerCase()); if (i >= 0) release(i); });
addEventListener('blur', () => { if (!state.hold){ state.on.clear(); paintNotes(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false); });

// visual: um anel por nota, mais a onda ao fundo
const cv = $('#viz'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)');
let rings = [], wave = new Uint8Array(1024), lit = null;
function draw(){
  const w = cv.clientWidth, h = cv.clientHeight, dpr = devicePixelRatio || 1;
  if (cv.width !== Math.round(w*dpr) || cv.height !== Math.round(h*dpr)){ cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); }
  g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,w,h);
  const css = getComputedStyle(document.documentElement);
  const acc = css.getPropertyValue('--acc'), mute = css.getPropertyValue('--mute');
  const now = ctx ? ctx.currentTime : 0, ms = performance.now();
  while (queue.length && queue[0].t <= now){
    const n = queue.shift();
    rings.push({x:(n.midi - rootMidi())/40, born:ms});
    if (lit) lit.classList.remove('hit');
    lit = keys[n.key]; lit.classList.add('hit');
    const el = lit; setTimeout(() => el.classList.remove('hit'), Math.min(140, stepDur()*850));
  }
  if (analyser) analyser.getByteTimeDomainData(wave); else wave.fill(128);
  meters(now);g.strokeStyle = mute; g.globalAlpha = .45; g.lineWidth = 1.5; g.beginPath();
  for (let i=0;i<256;i++){ const y = h/2 + (wave[i*4]-128)/128 * h*.7; i ? g.lineTo(i/255*w, y) : g.moveTo(0, y); }
  g.stroke();
  rings = rings.filter(r => ms - r.born < 900);
  rings.forEach(r => {
    const a = (ms - r.born)/900, x = 24 + r.x*(w-48), y = h*.78 - r.x*h*.5;
    g.globalAlpha = 1 - a; g.fillStyle = g.strokeStyle = acc; g.lineWidth = 2;
    g.beginPath(); g.arc(x,y,7,0,7); g.fill();
    if (!calm.matches){ g.beginPath(); g.arc(x,y,7 + a*32,0,7); g.stroke(); }
  });
  g.globalAlpha = 1;
  requestAnimationFrame(draw);
}
const main4=$('main'), names=['Tocar','Arpejo','Ritmo','Mixer','Música'];
function el(parent,tag,html='',id='',cls=''){const node=document.createElement(tag);if(id)node.id=id;node.className=cls;node.innerHTML=html;parent.append(node);return node}
const group=p=>el(p,'div','','','group'),section=(p,title,desc='')=>el(p,'article','<h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':''));
function btn(p,label,fn,id=''){let b=el(p,'button',label,id);b.onclick=fn;return b}
function options(s,items){s.replaceChildren();items.forEach((x,i)=>s.add(new Option(...(Array.isArray(x)?x:[x,x]))))}
function select(p,items,id,fn){let s=el(p,'select','',id);options(s,items);s.onchange=()=>fn?.(s.value);return s}
const checked=(p,title,id,fn)=>{let l=el(p,'label','<input type="checkbox" id="'+id+'">'+title);l.firstChild.onchange=e=>fn?.(e.target.checked);return l.firstChild};
const controls=p=>el(p,'div','','','controls'),bound=[];
function range(p,label,k,min,max,obj=()=>opt,unit='%'){
 let l=el(p,'label',label+'<output></output><input type="range" min="'+min+'" max="'+max+'" aria-label="'+label+'">'),a=l.lastChild;
 const refresh=()=>{a.value=obj()[k];l.firstElementChild.value=a.value+unit};
 a.oninput=()=>{obj()[k]=+a.value;refresh();mixNow()};bound.push(refresh);refresh();return a
}
function choice(p,title,k,items,fn){
 const l=el(p,'label',title),s=select(l,items,'o'+k,v=>{opt[k]=typeof opt[k]==='number'?+v:v;fn?.();applyPad()});bound.push(()=>s.value=opt[k]);return s
}
const head=el(main4,'header');head.append($('#top'),$('#play').parentElement);
$('h1').textContent='Venancio Studio 5.0';
el(head,'div','<span id="position">001 · 01</span><span id="chord"></span><span id="status4">Pronto</span>','readout');
el(head,'div','<i></i>'.repeat(16),'lights');
const nav=el(head,'nav'),tabs=names.map(n=>el(main4,'section'));
function showTab(i){tabs.forEach((p,j)=>{p.hidden=i!==j;nav.children[j].setAttribute('aria-pressed',i===j)});scrollTo(0,0)}
names.forEach((n,i)=>btn(nav,n,()=>showTab(i)));showTab(0);
const [play,arp,beat,mix,music]=tabs;
play.append(pad,$('#notes'),$('#pattern').parentElement,$('#sets').parentElement,$('#presets').parentElement);
let row=group(play);btn(row,'↶ Desfazer',()=>undo4(false));btn(row,'Refazer ↷',()=>undo4(true));btn(row,'Mutar',()=>mutate(false),'mut').className='primary';
let prefs={amount:25},locks=new Set(),past=[],future=[],history4=[];
const locks4={bpm:'BPM',root:'Tom',mode:'Escala',degree:'Grau',on:'Notas',pattern:'Padrão',octs:'Oitavas',preset:'Timbre e set',beat:'Batida',bass:'Baixo',x:'Efeitos'};
range(play,'Intensidade da mutação','amount',0,100,()=>prefs);
let dice=el(play,'details','<summary>Randomizer · travas e histórico</summary><p>Marque o que deseja manter. Mutar altera uma parte dos parâmetros livres. Randomizer sorteia todos os livres.</p>');
row=group(dice);
for(let [k,name] of Object.entries(locks4))checked(row,name,'lock'+k,v=>{if(k==='bpm')$('#lock').click();else v?locks.add(k):locks.delete(k)});
$('#lock').addEventListener('click',()=>{$('#lockbpm').checked=tempoLocked;tempoLocked?locks.add('bpm'):locks.delete('bpm')});
row=group(dice);checked(row,'Evolução','evo');select(row,[1,2,4,8,16].map(n=>['A cada '+n+' comp.',n]),'every').value=4;
const hist=select(dice,['Histórico vazio'],'hist');btn(dice,'Recuperar versão',()=>{if(history4[hist.value]){remember();apply(history4[hist.value])}});
const motionBox=el(play,'details','<summary>Pad XY · movimento e automação</summary>'),axes=['Brilho','Eco','Ressonância','Reverb','Feedback','Distorção','Bitcrusher','Swing','Gate','Arpejo','Baixo'];
row=controls(motionBox);choice(row,'Eixo X','ax',axes,()=>{if(opt.ax===opt.ay)opt.ay=axes.find(x=>x!==opt.ax);sync()});choice(row,'Eixo Y','ay',axes,()=>{if(opt.ax===opt.ay)opt.ax=axes.find(x=>x!==opt.ay);sync()});
choice(row,'Trajetória','motion',['Manual','Circular','Elipse','Seno','Triângulo','Oito','Espiral','Passeio','Gravado'],()=>{autoPos=motionLeft=0;if(opt.motion==='Gravado'&&!opt.path.length){opt.motion='Manual';sync();say('Grave um movimento primeiro')}});choice(row,'Compassos','period',[1,2,4,8]);
btn(motionBox,'● Gravar movimento',()=>{opt.path=[];motionLeft=16*opt.period;opt.motion='Manual';setPlaying(true);sync();say('Mova o ponto no pad')},'motionRec');
play.append($('#samp'));
const pArp=section(arp,'Melodia');
pArp.append($('#octs').parentElement,$('#mode').parentElement,$('#degrees').parentElement);
row=controls(pArp);
const pat=select(el(row,'label','Padrão'),PATTERNS,'pat',v=>{state.pattern=v;step=0;sync()});
choice(row,'Divisão','rate',Object.keys(rates));
el(pArp,'label','Ordem personalizada · posições a partir de 1<input id="custom" style="width:100%">');$('#custom').oninput=e=>opt.custom=e.target.value;
$('#pattern').addEventListener('click',()=>{step=0;sync()});
row=controls(pArp);range(row,'Gate','gate',10,150);range(row,'Swing','swing',0,100);range(row,'Humanização','human',0,100);
const harmony=section(arp,'Progressão harmônica','Cada par define o grau e sua duração em compassos. A sequência recomeça ao final.');
row=group(harmony);checked(row,'Ativar','prog',v=>opt.prog=v);checked(row,'Condução de vozes','lead',v=>opt.lead=v);
const presets4={'Melancólica':[5,3,0,4],'Épica':[0,4,5,3],'Sombria':[5,1,3,2],'Hipnótica':[0,0,3,1],'Psicodélica':[0,6,2,1],'Emocional':[3,0,4,5],'Misteriosa':[1,5,2,6],'Tensa':[6,2,5,4],'Aleatória':[]};
row=group(harmony);let mood=select(row,Object.keys(presets4),'mood');
btn(row,'Gerar',()=>{remember();let a=presets4[mood.value],n=KEYS[state.mode].offs.length;opt.chords=(a.length?a:Array.from({length:4},()=>Math.floor(rnd()*n))).map(x=>[x%n,1]);opt.prog=true;sync()});
let chords=el(harmony,'div');btn(harmony,'+ Grau',()=>{opt.chords.push([state.degree,1]);paintChords()});
function paintChords(){
 chords.replaceChildren();let ds=KEYS[state.mode].offs.map((_,i)=>[chordName(i),i]);
 opt.chords.forEach((c,i)=>{let r=group(chords);c[0]%=ds.length;select(r,ds,'',v=>c[0]=+v).value=c[0];select(r,[1,2,3,4,6,8,12,16].map(x=>[x+' comp.',x]),'',v=>c[1]=+v).value=c[1];btn(r,'×',()=>{if(opt.chords.length>1){opt.chords.splice(i,1);paintChords()}})})}
$('#ok').addEventListener('click',paintChords);
beat.append($('#beat').parentElement,$('#bass').parentElement);
let seq=section(beat,'Sequenciador','Ative a grade para substituir o padrão automático do canal. Toque para ligar ou desligar um passo. Use Editar para alterar seus detalhes.');
let lane=0,idx4=0,editing=false;
row=group(seq);select(row,tracks4.slice(0,5).map((n,i)=>[n,i]),'lane',v=>{lane=+v;idx4=0;paintSeq()});
const lane4=()=>opt.lanes[lane],cell4=()=>lane4().cells[idx4];
checked(row,'Usar grade','use',v=>{lane4().use=v;paintSeq()});btn(row,'Editar',()=>{editing=!editing;paintSeq()},'edit');
const grid=el(seq,'div','','','grid16');
for(let j=0;j<16;j++)btn(grid,j+1,()=>{idx4=j;if(!editing){cell4().on=!cell4().on;lane4().use=true}paintSeq()});
row=group(seq);select(row,Array.from({length:16},(_,i)=>[(i+1)+' passos',i+1]),'length',v=>{lane4().len=+v;idx4=0;paintSeq()});
select(row,Array.from({length:17},(_,i)=>[i+' ataques',i]),'pulses').value=5;
btn(row,'Euclidiano',()=>{let l=lane4(),n=Math.min(l.len,+$('#pulses').value);l.cells.forEach((c,i)=>c.on=i*n%l.len<n);l.use=true;paintSeq()});
const editor=el(seq,'article','<h2 id="stepName"></h2>');row=controls(editor);range(row,'Intensidade','v',1,127,cell4,'');range(row,'Probabilidade','p',0,100,cell4);range(row,'Repetições','r',1,4,cell4,'×');range(row,'Gate MIDI / arpejo','g',10,150,cell4);
row=group(editor);checked(row,'Acento','accent',v=>cell4().a=v);checked(row,'Slide do arpejo','slide',v=>cell4().s=v);
function paintSeq(){const l=lane4();$('#use').checked=l.use;$('#length').value=l.len;$('#edit').setAttribute('aria-pressed',editing);editor.hidden=!editing;$('#stepName').textContent='Passo '+(idx4+1);$('#accent').checked=cell4().a;$('#slide').checked=cell4().s;$('#slide').parentNode.hidden=lane!==0;
 [...grid.children].forEach((b,j)=>{b.setAttribute('aria-pressed',l.cells[j].on);b.disabled=j>=l.len;b.classList.toggle('selected',editing&&idx4===j)});bound.forEach(f=>f())}
const panel=section(mix,'Mixer','Volume e panorama por canal. M silencia o canal e S ativa o solo.');
tracks4.forEach((name,i)=>{let r=el(panel,'div','<span>'+name+'</span>','','mix');for(let k of ['vol','pan']){let a=el(r,'input');a.type='range';a.min=k==='pan'?-100:0;a.max=k==='pan'?100:130;a.setAttribute('aria-label',name+' '+k);a.oninput=()=>{opt.mix[i][k]=+a.value;mixNow()};bound.push(()=>a.value=opt.mix[i][k])}
for(let k of ['mute','solo']){let b=btn(r,k[0].toUpperCase(),()=>{let m=opt.mix[i];m[k]=!m[k];b.setAttribute('aria-pressed',m[k]);mixNow()});bound.push(()=>b.setAttribute('aria-pressed',opt.mix[i][k]))}});
range(panel,'Master','master',0,110);el(panel,'div','<div></div>','levels');
const fxBox=section(mix,'Efeitos e dinâmica');fxBox.append($('#tape').parentElement);row=controls(fxBox);
for(let [k,label] of Object.entries({side:'Sidechain',verb:'Reverb',feedback:'Feedback',ping:'Ping-pong',chorus:'Chorus',phaser:'Phaser',flanger:'Flanger',crush:'Bitcrusher',drive:'Distorção',cut:'Passa-altas'}))range(row,label,k,0,100);
range(row,'Ressonância','q',0,18,()=>opt,'');range(row,'Compressor','threshold',-50,0,()=>opt,' dB');for(let [k,l] of Object.entries({low:'Graves',mid:'Médios',high:'Agudos'}))range(row,l,k,-12,12,()=>opt,' dB');
const bank=section(music,'Cenas','Nomeie a cena, toque em Salvar e escolha uma memória. Para duplicar, carregue uma cena e salve em outra posição.');
el(bank,'input','', 'sceneName').placeholder='Nome da cena';bank.append($('#mem'));
row=group(bank);el(row,'small','Trocar cena');select(row,[['Imediatamente',0],['No próximo tempo',24],['No compasso',96],['A cada 4 comp.',384],['A cada 8 comp.',768]],'quant').value=96;
const songBox=section(music,'Arranjo','Encadeie cenas e escolha a duração de cada uma. A reprodução volta ao início depois da última cena.');
let sequence=el(songBox,'div');row=group(songBox);
btn(row,'+ Cena',()=>{let i=slots.findIndex(Boolean);if(i<0)return say('Salve uma cena primeiro');song=false;arr.push([i,4]);scenes()});
btn(row,'Gerar arranjo',()=>{if(!slots.some(Boolean))return say('Salve uma cena primeiro');if(arr.length&&!confirm('Substituir o arranjo atual?'))return;song=false;arr=slots.flatMap((s,i)=>s?[[i,pick([2,4,8])]]:[]);scenes()});
btn(row,'▶ Arranjo',()=>{if(!arr.length)return say('Adicione uma cena');if(song){song=false;setPlaying(false)}else{setPlaying(false);song=true;setPlaying(true)}refreshSong()},'song');
function refreshSong(){$('#song').textContent=song?'■ Arranjo':'▶ Arranjo';[...sequence.children].forEach((r,j)=>r.style.borderLeft=song&&j===sceneIndex?'3px solid var(--acc)':'none')}
function changeScene(i){pending=-1;activeScene=i;motionLeft=autoPos=0;apply(slots[i],false);paintSlots(i);$('#sceneName').value=slots[i].name||'Cena '+(i+1)}
const dna=section(music,'DNA musical','Combine a harmonia de A com o timbre e o baixo de B. Morph interpola os controles e troca notas e timbres na metade do percurso.');
row=group(dna);const A=select(row,[],'sourceA'),B=select(row,[],'sourceB');
btn(dna,'Combinar A + B',()=>{if(!A.value||!B.value||A.value===B.value)return say('Salve duas cenas');remember();let a=structuredClone(slots[A.value]),b=slots[B.value];for(let k of ['set','preset','bass','bassStyle'])a[k]=b[k];a.x=(a.x+b.x)/2;a.y=(a.y+b.y)/2;if(b.opt&&a.opt)a.opt.lanes[1]=b.opt.lanes[1];apply(a)});
let morph=el(dna,'input','','morph');morph.type='range';morph.value=0;morph.setAttribute('aria-label','Morph');
morph.oninput=()=>{if(!A.value||!B.value||A.value===B.value)return;let a=slots[A.value],b=slots[B.value],p=morph.value/100,d=structuredClone(p<.5?a:b),interp=(x,y)=>x*(1-p)+y*p;
 for(let k of ['x','y','bpm'])d[k]=interp(a[k],b[k]);d.bpm=Math.round(d.bpm);if(a.opt&&b.opt){for(let k of Object.keys(d.opt))if(typeof d.opt[k]==='number'&&k!=='period')d.opt[k]=interp(a.opt[k],b.opt[k]);d.opt.mix.forEach((m,i)=>{for(let k of ['vol','pan'])m[k]=interp(a.opt.mix[i][k],b.opt.mix[i][k])})}
 let keep=step;apply(d);step=keep};
function scenes(){
 let items=slots.flatMap((s,i)=>s?[[String(i+1)+' · '+(s.name||s.preset),i]]:[]);
 for(let s of [A,B]){let v=s.value;options(s,items);if(v&&slots[v])s.value=v;else if(s===B&&items.length>1)s.selectedIndex=1}
 sequence.replaceChildren();arr.forEach((c,j)=>{let r=group(sequence);select(r,items,'',v=>c[0]=+v).value=c[0];select(r,[1,2,4,8,16,32,64].map(x=>[x+' comp.',x]),'',v=>c[1]=+v).value=c[1];btn(r,'×',()=>{song=false;arr.splice(j,1);scenes()})});refreshSong()
}
function snapshot(){return structuredClone({on:[...state.on],...Object.fromEntries(FIELDS.map(k=>[k,state[k]])),opt})}
function remember(){past.push(snapshot());if(past.length>40)past.shift();future=[]}
function undo4(redo){let a=redo?future:past;if(!a.length)return say('Histórico vazio');(redo?past:future).push(snapshot());apply(a.pop(),state.playing);paintSlots()}
function mutate(partial){
 const changed=new Set();
 let d=snapshot(),b=randomPreset();remember();
 const keys=Object.keys(locks4).filter(k=>!locks.has(k));
 if(partial&&(!prefs.amount||!keys.length))return;
 let count=partial?Math.ceil(keys.length*prefs.amount/100):keys.length;
 while(count--){let k=keys.splice(Math.floor(Math.random()*keys.length),1)[0];changed.add(k);
 for(let x of ({preset:['preset','set'],x:['x','y','tape'],beat:['beat','double'],bass:['bass','bassStyle']}[k]||[k]))d[x]=b[x]}
 if(partial&&prefs.amount<40&&d.on.join()!=stateOn()){d.on=[...state.on];let x=pick(POS);if(!d.on.includes(x))d.on.push(x);else if(d.on.length>1)d.on.splice(d.on.indexOf(x),1)}
 if(changed.has('degree'))d.degree=Math.floor(Math.random()*KEYS[d.mode].offs.length);
 if(d.degree>=KEYS[d.mode].offs.length)d.mode=state.mode;
 if(changed.has('beat'))d.opt.lanes[4].use=Math.random()<.35;
 if(changed.has('pattern')&&!partial)d.opt.rate=pick(['1/8','1/16','1/16','1/16T']);
 if(changed.has('x')&&partial){d.x=state.x+(d.x-state.x)*prefs.amount/100;d.y=state.y+(d.y-state.y)*prefs.amount/100}
 if(changed.has('beat')){d.opt.lanes[2].use=false;d.opt.lanes[3].use=false}
 if(changed.has('bass'))d.opt.lanes[1].use=false;
 d.hold=true;apply(d);paintSlots();history4.unshift(snapshot());history4.length=Math.min(history4.length,20);paintHistory()
}
function stateOn(){return [...state.on].join()}
function paintHistory(){options(hist,history4.length?history4.map((d,i)=>[(i+1)+' · '+ROOTS[d.mode][d.root]+' '+d.mode+' / '+d.preset+' / '+d.bpm+' bpm',i]):['Histórico vazio'])}
$('#random').onclick=()=>{arm(false);mutate(false)};
function sync(){recent=-1;
 pat.value=state.pattern;$('#custom').value=opt.custom;$('#custom').parentElement.hidden=state.pattern!=='Personalizado';
 [...$('#pattern').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===state.pattern));
 $('#prog').checked=opt.prog;$('#lead').checked=opt.lead;
 pad.children[0].textContent=opt.ax+' →';pad.children[1].textContent='↑ '+opt.ay;
 paintSeq();paintChords();mixNow()
}
let recent=-1;
 document.addEventListener('pointerdown',e=>{
 if(e.target.closest('#notes,#pad,#hold,#pattern,#sets,#presets,#bpm,#beat,#bass,#double,#tape,#degrees,#ok,#octs,#pat,#custom,#morph,.controls,.mix,.grid16,#use,#edit,#length,#prog,#lead'))remember()
 },true);
 
function meters(now){
 if(!state.playing&&recent===0&&$('#chord').textContent===chordName(state.degree)+' · '+state.pattern&&!sampleSrc)return;
 recent=state.playing?1:0;
 
 $('#chord').textContent=chordName(state.degree)+' · '+state.pattern;
 $('#status4').textContent=motionLeft?'REC '+motionLeft:pending>=0?'→ '+(pending+1):state.playing?(song?'Cena '+(activeScene+1):'Tocando'):'Pronto';
 while(flashes.length&&flashes[0][0]<=now){
 let [,j,b,loc]=flashes.shift();$('#position').textContent=String(b).padStart(3,'0')+' · '+String(j+1).padStart(2,'0');
 [...$('#lights').children].forEach((e,k)=>e.classList.toggle('now',k===j));
 [...grid.children].forEach((e,k)=>e.classList.toggle('now',k===Math.floor(loc/(lane?6:rates[opt.rate]))%lane4().len))
 }
 if(!mix.hidden){let peak=0;for(let x of wave)peak=Math.max(peak,Math.abs(x-128)/128);let e=$('#levels div');e.style.width=peak*100+'%';e.style.background=peak>.98?'#ff715a':'var(--acc)'}
}
function simulate(context,channel=-1){
 const saved={...state,on:new Set(state.on)},backup=[ctx,filter,send,delay,analyser,comp,noise,fx,buses,master,rack,tick,step,walk,sceneStart,sceneIndex,clock4,autoPos,lastPitch,lastRandom,live,tempi,queue,flashes,pending,when,opt];
 let time=0;seed4=11713;
 try{
 opt=structuredClone(opt);restart();stem=channel;
 if(context){rendering=context;ctx=null;setupAudio()}else plan=[];
 for(let j=0;j<+$('#bars').value*96;j++)time+=unit(time);
 return {events:plan,tempos:tempi,length:clock4}
 }finally{
 [ctx,filter,send,delay,analyser,comp,noise,fx,buses,master,rack,tick,step,walk,sceneStart,sceneIndex,clock4,autoPos,lastPitch,lastRandom,live,tempi,queue,flashes,pending,when,opt]=backup;
 plan=rendering=null;stem=-1;Object.assign(state,saved);paintKey();paintNotes();applyPad()
 }
}
function wav4(buf,bits){
 const bytes=bits/8,size=buf.length*2*bytes,view=new DataView(new ArrayBuffer(size+44)),put=(p,s)=>[...s].forEach((c,i)=>view.setUint8(p+i,c.charCodeAt(0)));
 put(0,'RIFF');put(8,'WAVEfmt ');put(36,'data');
 for(let [p,v] of [[4,size+36],[16,16],[24,buf.sampleRate],[28,buf.sampleRate*2*bytes],[40,size]])view.setUint32(p,v,true);
 for(let [p,v] of [[20,1],[22,2],[32,bytes*2],[34,bits]])view.setUint16(p,v,true);
 const data=[buf.getChannelData(0),buf.getChannelData(1)];let p=44;
 for(let i=0;i<buf.length;i++)for(let d of data){let a=Math.round(Math.max(-1,Math.min(1,d[i]))*(2**(bits-1)-1));for(let j=0;j<bytes;j++)view.setUint8(p++,a>>(j*8))}
 return new Blob([view.buffer],{type:'audio/wav'})
}
const exp=section(music,'Exportar','WAV estéreo e MIDI de padrão usam a cena atual, com a progressão. Para um improviso ou arranjo, use Gravar para MP3 ou baixe o MIDI da última execução. Samples entram no MP3. A gravação de MP3 dura até 3 minutos. Para exportar faixas separadas, escolha um instrumento por vez no menu do mix.');
row=group(exp);select(row,[1,2,4,8,16].map(x=>[x+' comp.',x]),'bars').value=8;select(row,[16,24].map(x=>[x+' bits',x]),'bits');select(row,[['Mix completo',-1],...tracks4.slice(0,5).map((s,i)=>[s,i])],'stem');
row=group(exp);
btn(row,'↓ WAV',async e=>{let b=e.currentTarget;b.disabled=true;b.textContent='Renderizando…';
 try{let c=new OfflineAudioContext(2,Math.round(44100*240/state.bpm*+$('#bars').value),44100),i=+$('#stem').value,bits=+$('#bits').value;
 simulate(c,i);let data=await c.startRendering();browserDownload(wav4(data,bits),'Venancio-'+(tracks4[i]||'Mix')+'-'+bits+'.wav')}
 catch(err){console.error(err);say('Falha ao gerar WAV. Reduza os compassos.')}finally{b.textContent='↓ WAV';b.disabled=false}},'wav');
btn(row,'↓ MIDI padrão',()=>$('#midi').click());
btn(row,'↓ MIDI tocado',()=>{let data=buildMidi(true);if(data)browserDownload(new Blob([data],{type:'audio/midi'}),'Venancio-live.mid');else say('Toque uma sequência antes de baixar')},'played');
let ext=section(music,'MIDI externo','Conecte um dispositivo compatível. A entrada usa os números MIDI 60 a 67 para os oito botões. A saída envia arpejo, baixo e bateria nos canais 1, 2 e 10.');
row=group(ext);let mIn=select(row,[['Entrada',-1]],'minput'),mOut=select(row,[['Saída',-1]],'moutput');
btn(ext,'Conectar MIDI',async()=>{try{let access=await navigator.requestMIDIAccess(),ins=[...access.inputs.values()],outs=[...access.outputs.values()];
 options(mIn,[['Sem entrada',-1],...ins.map((d,i)=>[d.name,i])]);options(mOut,[['Sem saída',-1],...outs.map((d,i)=>[d.name,i])]);mOut.onchange=()=>{panic();midiOut=outs[mOut.value]};
 mIn.onchange=()=>{ins.forEach(x=>x.onmidimessage=null);if(ins[mIn.value])ins[mIn.value].onmidimessage=({data:[a,n,v]})=>{if(n<60||n>67)return;if((a&240)===144&&v)press(n-60);else if([128,144].includes(a&240))release(n-60)}};
 say(ins.length+' entradas · '+outs.length+' saídas')}catch{say('MIDI indisponível ou acesso negado')}});
const project=section(music,'Projeto','O salvamento automático fica neste navegador. Baixe um JSON para transferir as cenas e o arranjo. Os arquivos de sample ficam separados.');
const key4='venancio4-project';
function bundle(){return {version:4,current:snapshot(),slots,arr,history4,locks:[...locks],prefs}}
function restore(d){
 if(!d||!d.current||!Array.isArray(d.slots))throw Error();
 if(!Array.isArray(d.history4)||d.history4.length>20||!Array.isArray(d.locks)||!Number.isFinite(d.prefs?.amount))throw Error();
 
 if(d.version!==4||d.slots?.length!==16||!Array.isArray(d.arr)||d.arr.some(([i,n])=>!d.slots[i]||!(n>0)))throw Error();
 for(let x of [d.current,...d.slots.filter(Boolean),...d.history4]){
 if(!Object.hasOwn(KEYS,x.mode)||!Object.hasOwn(SETS,x.set)||!Object.hasOwn(SETS[x.set].arps,x.preset)||!(x.bpm>=60&&x.bpm<=170)||![1,2,3].includes(x.octs)||!x.on.every(i=>POS.includes(i)))throw Error();
 if(!Number.isInteger(x.root)||x.root<0||x.root>11||!Number.isInteger(x.degree)||x.degree<0||x.degree>=KEYS[x.mode].offs.length||!PATTERNS.includes(x.pattern)||!Object.hasOwn(BASS_STYLES,x.bassStyle))throw Error();
 if(x.opt){
 const check=(o,d)=>{for(let k of Object.keys(d)){if(typeof o[k]!==typeof d[k]||typeof d[k]==='number'&&(!Number.isFinite(o[k])||Math.abs(o[k])>1000))throw Error()}};
 let o=x.opt;check(o,defaults());if(![1,2,4,8].includes(o.period)||!o.chords.every(([a,b])=>Number.isInteger(a)&&a>=0&&Number.isInteger(b)&&b>0)||!o.path.every(([a,b])=>[a,b].every(n=>Number.isFinite(n)&&n>=0&&n<=1)))throw Error();
 for(let m of o.mix){check(m,defaults().mix[0]);if(m.vol<0||m.vol>130||Math.abs(m.pan)>100)throw Error()}
 for(let l of o.lanes){if(!Number.isInteger(l.len)||l.len<1||l.len>16)throw Error();for(let c of l.cells)check(c,cell())}
 if(o.feedback<0||o.feedback>100||o.master<0||o.master>110||o.threshold>0||o.threshold< -50||o.gate<10||o.gate>150||o.side<0||o.side>100)throw Error();
 }
 if(x.opt&&(!Object.hasOwn(rates,x.opt.rate)||x.opt.lanes.length!==5||x.opt.mix.length!==6||x.opt.lanes.some(l=>l.cells.length!==16||l.cells.some(c=>!(c.r>=1&&c.r<=4)))))throw Error()
 }
 song=false;slots=d.slots;arr=d.arr;history4=d.history4;locks=new Set(d.locks);prefs.amount=d.prefs.amount;
 for(let k in locks4)$('#lock'+k).checked=locks.has(k);if(tempoLocked!==locks.has('bpm'))$('#lock').click();
 apply(d.current,false);scenes();paintSlots();paintHistory()
}
row=group(project);btn(row,'↓ Projeto JSON',()=>browserDownload(new Blob([JSON.stringify(bundle())],{type:'application/json'}),'Venancio-projeto.json'),'json');
const imp=el(project,'input','','imp');imp.type='file';imp.accept='.json';imp.hidden=true;
btn(row,'Importar projeto',()=>imp.click());imp.onchange=async()=>{let before=bundle();try{let d=JSON.parse(await imp.files[0].text());if(!confirm('Substituir as cenas e o arranjo atuais?'))return;setPlaying(false);restore(d);past=[];future=[];say('Projeto carregado')}catch{restore(before);say('Projeto inválido')}finally{imp.value=''}};
let lastSave='';
function persist(){try{let d=JSON.stringify(bundle());if(d!==lastSave){localStorage.setItem(key4,d);lastSave=d}}catch{$('#storage').textContent='Salvamento local indisponível. Baixe o JSON.'}}
el(project,'p','','storage');
el(main4,'div','','toast').hidden=true;
try{let data=localStorage.getItem(key4);if(data)restore(JSON.parse(data))}catch{say('Não foi possível restaurar o projeto')}
scenes();sync();setInterval(persist,3500);addEventListener('pagehide',persist);
document.addEventListener('change',persist);

applyPad(); paintNotes(); draw();
