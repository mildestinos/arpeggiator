/* Studio shell. The musical engine remains the supplied 4.0 engine. */
(() => {
'use strict';
const make=(parent,tag,text='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e};
const card=(parent,title,description='')=>{const e=make(parent,'article','','studio-card');make(e,'h2',title);if(description)make(e,'p',description);return e};
const action=(p,label,fn,cls='')=>{const e=make(p,'button',label,cls);e.type='button';e.addEventListener('click',fn);return e};
const field=(p,title,type='text')=>{const l=make(p,'label',title,'studio-field');const e=make(l,'input');e.type=type;return e};
const dropdown=(p,label,items)=>{const l=make(p,'label',label,'studio-field');const s=make(l,'select');for(const [name,value] of items)s.add(new Option(name,value));return s};
const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{say('Armazenamento local indisponível; faça backup em JSON.');return false}};
const appendTab=(name)=>{const i=tabs.length,p=make(main4,'section','','studio-tab');p.hidden=true;tabs.push(p);names.push(name);action(nav,name,()=>showTab(i)).setAttribute('aria-pressed','false');return p};
const formatDate=x=>{try{return new Date(x).toLocaleString('pt-BR')}catch{return ''}};
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
document.title='Venancio Arpeggiator Studio 5.0';
$('h1').textContent='Venancio Studio 5.0';
const toolbar=make(head,'div','','studio-toolbar');
const projectCaption=make(toolbar,'span','Projeto atual','studio-project-name');
const view=dropdown(toolbar,'Visualização',[['Automática','auto'],['Studio','studio'],['Compacta','compact']]);
view.value=load('venancio5-layout','auto');if(!['auto','studio','compact'].includes(view.value))view.value='auto';
const layout=()=>{document.documentElement.dataset.layout=view.value;save('venancio5-layout',view.value)};
view.onchange=layout;layout();
const install=action(toolbar,'Instalar',()=>{if(installPrompt)installPrompt.prompt();else say('Use o menu do navegador para instalar, quando disponível.');});
install.hidden=true;let installPrompt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;install.hidden=false});
addEventListener('appinstalled',()=>{install.hidden=true;installPrompt=null});
const status=make(toolbar,'span','Local','studio-status');
function online(){status.textContent=navigator.onLine?'Online · local':'Offline · local'}addEventListener('online',online);addEventListener('offline',online);online();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./service-worker.js').catch(()=>{status.textContent='Local · cache indisponível'});

// Project library: existing bundle format stays compatible with version 4.
const library=appendTab('Biblioteca'),projectsCard=card(library,'Biblioteca de projetos','Salve trabalhos independentes neste navegador. Samples permanecem na coleção local.');
const projectName=field(projectsCard,'Nome do projeto');projectName.maxLength=80;
let projects=load('venancio5-projects',[]);if(!Array.isArray(projects))projects=[];
let currentId=load('venancio5-current',null);
const projectList=make(projectsCard,'div','','studio-list');
function activeCaption(){const item=projects.find(x=>x.id===currentId);projectCaption.textContent=item?item.name:'Projeto atual';projectName.value=item?.name||''}
function persistProjects(){return save('venancio5-projects',projects)}
function assign(id){currentId=id;save('venancio5-current',id);activeCaption()}
function drawProjects(){projectList.replaceChildren();if(!projects.length)make(projectList,'p','Nenhum projeto salvo.','studio-muted');
for(const item of [...projects].sort((a,b)=>b.time-a.time)){
 const r=make(projectList,'div','','studio-list-row');const info=make(r,'div');make(info,'strong',item.name);make(info,'small',formatDate(item.time));if(item.id===currentId)r.classList.add('active');
 action(r,'Abrir',()=>{if(!confirm('Abrir este projeto e substituir a sessão atual?'))return;const backup=structuredClone(bundle());try{setPlaying(false);restore(structuredClone(item.data));persist();assign(item.id);drawProjects();drawTimeline();say('Projeto aberto')}catch{try{restore(backup)}catch{}say('Não foi possível abrir este projeto.')}});
 action(r,'JSON',()=>browserDownload(new Blob([JSON.stringify(item.data)],{type:'application/json'}),'Venancio-projeto.json'));
 action(r,'Excluir',()=>{if(!confirm('Excluir este projeto salvo? A sessão atual será mantida.'))return;const before=projects;projects=projects.filter(x=>x.id!==item.id);if(!persistProjects()){projects=before;return}if(currentId===item.id)assign(null);drawProjects()});
}}
const prActions=make(projectsCard,'div','','studio-actions');
action(prActions,'Salvar como novo',()=>{const name=projectName.value.trim();if(!name)return say('Informe o nome do projeto.');const id=crypto.randomUUID?.()||String(Date.now());const before=projects;projects=[...projects,{id,name,time:Date.now(),data:structuredClone(bundle())}];if(!persistProjects()){projects=before;return}assign(id);drawProjects();say('Projeto salvo')},'primary');
action(prActions,'Atualizar projeto',()=>{if(!projects.some(x=>x.id===currentId))return say('Abra ou salve um projeto primeiro.');const name=projectName.value.trim();if(!name)return say('Informe o nome do projeto.');const before=projects;projects=projects.map(x=>x.id===currentId?{...x,name,time:Date.now(),data:structuredClone(bundle())}:x);if(!persistProjects()){projects=before;return}drawProjects();activeCaption();say('Projeto atualizado')});
action(prActions,'Backup da sessão',()=>$('#json').click());
action(prActions,'Importar JSON',()=>$('#imp').click());
activeCaption();drawProjects();


// Favorites: store choices of existing timbres; restore parameters without starting audio.
const favoritesCard=card(library,'Timbres favoritos','Organize os timbres do motor existente por set.');
let favorites=load('venancio5-favorites',[]);if(!Array.isArray(favorites))favorites=[];
const favList=make(favoritesCard,'div','','studio-list');
function drawFavorites(){favList.replaceChildren();if(!favorites.length)make(favList,'p','Nenhum timbre favorito.');
for(const f of favorites.filter(f=>Object.hasOwn(SETS,f.set)&&Object.hasOwn(SETS[f.set].arps,f.preset))){
 const r=make(favList,'div','','studio-list-row');make(r,'span',f.set+' · '+f.preset);
 action(r,'Usar',()=>{remember();state.set=f.set;state.preset=f.preset;fillTimbres();[...$('#sets').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===f.set));sync();persist();showTab(0);say('Timbre selecionado')});
 action(r,'Remover',()=>{favorites=favorites.filter(x=>x.set!==f.set||x.preset!==f.preset);save('venancio5-favorites',favorites);drawFavorites()});
}}
action(favoritesCard,'★ Favoritar timbre atual',()=>{if(!favorites.some(f=>f.set===state.set&&f.preset===state.preset)){favorites.push({set:state.set,preset:state.preset});save('venancio5-favorites',favorites);drawFavorites()}else say('Este timbre já está nos favoritos')},'primary');
drawFavorites();

// Editable visual arrangement of the user's existing scene entries.
const timelineCard=card(music,'Timeline de cenas','Selecione um bloco para alterar sua duração ou posição. Nenhuma cena nova é criada automaticamente.');
songBox.after(timelineCard);timelineCard.classList.add("studio-wide");
const timelineSummary=make(timelineCard,'p',''),timeline=make(timelineCard,'div','','studio-timeline'),timelineControls=make(timelineCard,'div','','studio-actions');
let selectedScene=-1;
function drawTimeline(){
 timeline.replaceChildren();timelineControls.replaceChildren();const total=arr.reduce((s,x)=>s+Number(x[1]),0);
 timelineSummary.textContent=arr.length+' blocos · '+total+' compassos';
 if(!arr.length){make(timeline,'p','Adicione cenas salvas no painel Arranjo.');selectedScene=-1;return}
 if(selectedScene>=arr.length)selectedScene=arr.length-1;
 let from=1;arr.forEach(([index,length],i)=>{const s=slots[index],b=action(timeline,'',()=>{selectedScene=i;drawTimeline()},'studio-clip');b.style.flexGrow=length;b.style.minWidth=Math.max(94,Math.min(480,length*24))+'px';b.style.setProperty('--clip-hue',String((index*71+160)%360));b.setAttribute('aria-pressed',String(i===selectedScene));make(b,'small','Comp. '+from+'–'+(from+length-1));make(b,'strong',s?.name||'Cena '+(index+1));make(b,'small',length+' comp.');from+=length;});
 if(selectedScene<0)return;const chosen=arr[selectedScene];
 const dur=dropdown(timelineControls,'Duração',[1,2,4,8,16,32,64].map(n=>[n+' comp.',String(n)]));dur.value=String(chosen[1]);
 const commit=()=>{if(song){song=false;setPlaying(false)}scenes();persist();drawTimeline()};
 dur.onchange=()=>{chosen[1]=Number(dur.value);commit()};
 const move=(delta)=>{const to=selectedScene+delta;if(to<0||to>=arr.length)return;[arr[selectedScene],arr[to]]=[arr[to],arr[selectedScene]];selectedScene=to;commit()};
 action(timelineControls,'← Mover',()=>move(-1)).disabled=selectedScene===0;
 action(timelineControls,'Mover →',()=>move(1)).disabled=selectedScene===arr.length-1;
 action(timelineControls,'Duplicar bloco',()=>{arr.splice(selectedScene+1,0,[...chosen]);selectedScene++;commit()});
 action(timelineControls,'Remover bloco',()=>{arr.splice(selectedScene,1);selectedScene=Math.min(selectedScene,arr.length-1);commit()});
}
new MutationObserver(drawTimeline).observe(sequence,{childList:true});
sequence.addEventListener('change',drawTimeline);drawTimeline();
const highlight=()=>[...timeline.querySelectorAll('.studio-clip')].forEach((b,i)=>b.classList.toggle('playing',song&&sceneIndex===i));

// Visual inspection and editing of existing recorded pad movements.
const motionCard=card(play,'Automação XY','Visualize o movimento gravado, selecione um ponto e ajuste X/Y. Para gravar movimentos, use o controle original do pad.');
motionBox.after(motionCard);
const motionCanvas=make(motionCard,'canvas','','studio-canvas');motionCanvas.width=640;motionCanvas.height=170;motionCanvas.setAttribute('aria-label','Trajetória XY gravada');
const motionControls=make(motionCard,'div','','studio-actions');
const point=field(motionControls,'Ponto','number');point.min='1';point.step='1';point.value='1';
const axisX=field(motionControls,'X (%)','range'),axisY=field(motionControls,'Y (%)','range');for(const e of [axisX,axisY]){e.min=0;e.max=100;e.step=1}
const motionInfo=make(motionCard,'p','');let motionSignature='';
function drawMotion(force=false){
 const path=opt.path||[],index=clamp(Number(point.value||1)-1,0,Math.max(0,path.length-1));
 const sig=JSON.stringify([path,index]);if(!force&&sig===motionSignature)return;motionSignature=sig;
 point.max=String(Math.max(1,path.length));point.disabled=axisX.disabled=axisY.disabled=!path.length;
 point.value=String(index+1);const a=path[index];if(a){axisX.value=String(Math.round(a[0]*100));axisY.value=String(Math.round(a[1]*100));}
 motionInfo.textContent=path.length?path.length+' pontos · período '+opt.period+' comp.':'Nenhum movimento gravado.';
 const g=motionCanvas.getContext('2d'),w=motionCanvas.width,h=motionCanvas.height;g.clearRect(0,0,w,h);g.fillStyle='#101923';g.fillRect(0,0,w,h);g.strokeStyle='#283d50';
 for(let i=1;i<8;i++){g.beginPath();g.moveTo(i*w/8,0);g.lineTo(i*w/8,h);g.stroke()}for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}
 if(path.length){g.strokeStyle='#61eac2';g.lineWidth=3;g.beginPath();path.forEach(([x,y],i)=>i?g.lineTo(x*w,(1-y)*h):g.moveTo(x*w,(1-y)*h));g.stroke();g.fillStyle='#eec783';g.beginPath();g.arc(a[0]*w,(1-a[1])*h,6,0,Math.PI*2);g.fill()}
}
point.oninput=()=>drawMotion(true);
const editMotion=()=>{const i=Number(point.value)-1;if(!opt.path[i])return;opt.path[i]=[Number(axisX.value)/100,Number(axisY.value)/100];drawMotion(true);persist()};
axisX.oninput=axisY.oninput=editMotion;drawMotion(true);

// MIDI file inspector/editor: modifying only existing paired note events in supplied files.
const midiTab=appendTab('MIDI'),midiCard=card(midiTab,'Piano Roll · MIDI importado','Importe um MIDI próprio/autorizado. O editor não adiciona notas, não reproduz áudio e não altera os tempos do arquivo.');
midiCard.classList.add('studio-wide');
const input=field(midiCard,'Arquivo MIDI','file');input.accept='.mid,.midi,audio/midi';
const midiSummary=make(midiCard,'p','Nenhum arquivo carregado.');const midiTools=make(midiCard,'div','','studio-actions');
const trackSelect=dropdown(midiTools,'Trilha',[['Todas','all']]);const windowSelect=field(midiTools,'Página de notas','number');windowSelect.min='1';windowSelect.value='1';
const roll=make(midiCard,'div','','studio-roll'),noteSelect=dropdown(midiCard,'Nota a editar',[]);
const noteFields=make(midiCard,'div','','studio-actions'),pitch=field(noteFields,'Altura (MIDI 0–127)','number'),velocity=field(noteFields,'Intensidade (1–127)','number');pitch.min='0';pitch.max='127';velocity.min='1';velocity.max='127';
const midiActions=make(midiCard,'div','','studio-actions');let fileData=null,originalName='',edits=new Map();
const noteView=(id)=>({...fileData.notes[id],...edits.get(id)});
const currentIds=()=>fileData?fileData.notes.map((n,i)=>i).filter(i=>trackSelect.value==='all'||String(fileData.notes[i].track)===trackSelect.value):[];
const pageItems=()=>{const all=currentIds(),max=Math.max(1,Math.ceil(all.length/160)),p=clamp(Math.floor(Number(windowSelect.value)||1),1,max);windowSelect.max=String(max);windowSelect.value=String(p);return all.slice((p-1)*160,p*160)};
function loadNote(){if(!fileData||noteSelect.value===''){pitch.disabled=velocity.disabled=true;return}const n=noteView(+noteSelect.value);pitch.disabled=velocity.disabled=false;pitch.value=n.pitch;velocity.value=n.velocity}
function drawRoll(){
 roll.replaceChildren();const old=noteSelect.value;noteSelect.replaceChildren();
 const ids=pageItems();if(!fileData||!ids.length){make(roll,'p','Nenhuma nota completa nesta seleção.');loadNote();return}
 const ns=ids.map(noteView),from=Math.min(...ns.map(n=>n.start)),to=Math.max(from+1,...ns.map(n=>n.end)),min=Math.max(0,Math.min(...ns.map(n=>n.pitch))-1),max=Math.min(127,Math.max(...ns.map(n=>n.pitch))+1);
 const stage=make(roll,'div','','studio-roll-stage');stage.style.height=Math.max(180,(max-min+1)*20)+'px';
 for(let p=max;p>=min;p--){const line=make(stage,'div','','studio-roll-line');line.style.top=((max-p)/(max-min+1)*100)+'%';line.style.height=(100/(max-min+1))+'%';make(line,'span',String(p))}
 for(const id of ids){const n=noteView(id);const b=action(stage,'',()=>{noteSelect.value=String(id);loadNote();drawRoll()},'studio-note');b.style.left=(8+90*(n.start-from)/(to-from))+'%';b.style.width=Math.max(1,90*(n.end-n.start)/(to-from))+'%';b.style.top=((max-n.pitch)/(max-min+1)*100)+'%';b.style.height=(100/(max-min+1))+'%';b.title='Trilha '+(n.track+1)+' · altura '+n.pitch+' · tick '+n.start;b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(id===Number(old)&&old!==''));noteSelect.add(new Option('#'+(id+1)+' · T'+(n.track+1)+' · '+n.pitch+' · '+n.start+' ticks',id))}
 noteSelect.value=ids.includes(Number(old))&&old!==''?old:String(ids[0]);loadNote();
}
input.onchange=async()=>{const f=input.files[0];if(!f)return;try{if(f.size>VenancioMidi.MAX_BYTES)throw Error('Limite de 16 MB.');fileData=VenancioMidi.parse(await f.arrayBuffer());originalName=f.name;edits.clear();trackSelect.replaceChildren(new Option('Todas','all'));for(const t of fileData.tracks)trackSelect.add(new Option(t.name,t.track));windowSelect.value='1';midiSummary.textContent=f.name+' · '+fileData.tracks.length+' trilhas · '+fileData.notes.length+' notas completas · PPQ '+fileData.division;drawRoll();exportMidi.disabled=false;resetMidi.disabled=false;applyMidi.disabled=false}catch(e){fileData=null;edits.clear();midiSummary.textContent=e.message;drawRoll();exportMidi.disabled=resetMidi.disabled=applyMidi.disabled=true}input.value=''};
trackSelect.onchange=()=>{windowSelect.value='1';drawRoll()};windowSelect.onchange=drawRoll;noteSelect.onchange=loadNote;
const applyMidi=action(midiActions,'Aplicar edição',()=>{if(!fileData||noteSelect.value==='')return;const id=+noteSelect.value,p=+pitch.value,v=+velocity.value;if(!Number.isInteger(p)||p<0||p>127||!Number.isInteger(v)||v<1||v>127)return say('Verifique os limites.');edits.set(id,{pitch:p,velocity:v});drawRoll();say('Nota existente editada')},'primary');
const resetMidi=action(midiActions,'Restaurar original',()=>{edits.clear();drawRoll()});
const exportMidi=action(midiActions,'↓ MIDI editado',()=>{if(!fileData)return;try{const data=VenancioMidi.patch(fileData,edits);browserDownload(new Blob([data],{type:'audio/midi'}),originalName.replace(/\.midi?$/i,'')+'-editado.mid')}catch(e){say(e.message)}});
exportMidi.disabled=resetMidi.disabled=applyMidi.disabled=true;drawRoll();

// MIDI Learn for existing UI controls via CC messages; preserves original note routing.
const learnCard=card(midiTab,'MIDI Learn','Conecte um controlador MIDI e associe um CC a um controle existente. O mapeamento não envia notas.');
const learnTarget=dropdown(learnCard,'Parâmetro',[['Tempo','bpm'],['Gate','gate'],['Swing','swing'],['Master','master'],['Reverb','verb'],['Feedback','feedback']]);
const learnInfo=make(learnCard,'p','Nenhum controlador conectado.');
let mapping=load('venancio5-midi-learn',{}),learning=false,midiAccess=null,ports=[];
const mappingList=make(learnCard,'div','','studio-list');
const mapControls={bpm:()=>$('#bpm'),gate:()=>document.querySelector('input[aria-label="Gate"]'),swing:()=>document.querySelector('input[aria-label="Swing"]'),master:()=>document.querySelector('input[aria-label="Master"]'),verb:()=>document.querySelector('input[aria-label="Reverb"]'),feedback:()=>document.querySelector('input[aria-label="Feedback"]')};
function drawMap(){mappingList.replaceChildren();for(const [k,v] of Object.entries(mapping)){const row=make(mappingList,'div','','studio-list-row');make(row,'span','Canal '+(Number(k.split(':')[0])+1)+' · CC '+k.split(':')[1]+' → '+v);action(row,'Remover',()=>{delete mapping[k];save('venancio5-midi-learn',mapping);drawMap()})}}
function onCC(e){const [status,cc,v]=e.data;if((status&240)!==176)return;const key=(status&15)+':'+cc;if(learning){mapping[key]=learnTarget.value;learning=false;save('venancio5-midi-learn',mapping);drawMap();learnInfo.textContent='Mapeamento salvo.'}
 const el=mapControls[mapping[key]]?.();if(!el)return;const min=Number(el.min),max=Number(el.max);el.value=String(Math.round(min+v*(max-min)/127));el.dispatchEvent(new Event('input',{bubbles:true}));persist();}
function bindPorts(){ports.forEach(p=>p.removeEventListener('midimessage',onCC));ports=[...midiAccess.inputs.values()];ports.forEach(p=>p.addEventListener('midimessage',onCC));learnInfo.textContent=ports.length+' entradas disponíveis.'}
action(learnCard,'Conectar controlador',async()=>{if(!navigator.requestMIDIAccess)return say('Web MIDI não está disponível.');try{midiAccess=await navigator.requestMIDIAccess();midiAccess.onstatechange=bindPorts;bindPorts()}catch{say('Permissão MIDI não concedida.')}});
action(learnCard,'Aprender próximo CC',()=>{if(!ports.length)return say('Conecte um controlador primeiro.');learning=true;learnInfo.textContent='Mova um controle físico.'},'primary');
action(learnCard,'Cancelar aprendizagem',()=>{learning=false;learnInfo.textContent='Aprendizagem cancelada.'});drawMap();

// Read-only audio analysis: monitor existing signal without producing or modifying audio.
const visualCard=card(mix,'Monitor de espectro','Monitoramento do sinal existente, sem alteração na mixagem.');
const spectrum=make(visualCard,'canvas','','studio-canvas');spectrum.width=640;spectrum.height=180;spectrum.setAttribute('aria-label','Espectro de frequência do sinal existente');
const metersRow=make(visualCard,'div','','studio-meters');const trackMeters=tracks4.map(name=>{const d=make(metersRow,'div');make(d,'span',name);const meter=make(d,'meter');meter.min=0;meter.max=1;meter.value=0;meter.setAttribute('aria-label',name);return meter});
let tapped=null,taps=[];
function drawSpectrum(){if(mix.hidden)return;const g=spectrum.getContext('2d'),w=spectrum.width,h=spectrum.height;g.clearRect(0,0,w,h);g.fillStyle='#101923';g.fillRect(0,0,w,h);if(!analyser||!ctx||rendering||!state.playing){trackMeters.forEach(m=>m.value=0);return}
 try{if(tapped!==buses){taps.forEach(a=>{try{a.input.disconnect(a.analyser)}catch{}});tapped=buses;taps=buses.map(b=>{const a=ctx.createAnalyser();a.fftSize=256;b.input.connect(a);return {input:b.input,analyser:a,data:new Uint8Array(a.fftSize)}})}
 const f=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(f);for(let i=0;i<64;i++){const start=Math.floor(i*f.length/64),end=Math.max(start+1,Math.floor((i+1)*f.length/64));let peak=0;for(let j=start;j<end;j++)peak=Math.max(peak,f[j]);g.fillStyle=i>48?'#eec783':'#61eac2';const bar=peak/255*h;g.fillRect(i*w/64+1,h-bar,w/64-2,bar)}
 taps.forEach((a,i)=>{a.analyser.getByteTimeDomainData(a.data);let peak=0;for(const x of a.data)peak=Math.max(peak,Math.abs(x-128)/128);trackMeters[i].value=peak});
 }catch{trackMeters.forEach(m=>m.value=0)}}
setInterval(()=>{highlight();if(!play.hidden)drawMotion();drawSpectrum()},180);
})();
