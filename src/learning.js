/* Tutorial-only module: navigation, instructions and local progress. */
(() => {
'use strict';
const lessons=[
 {title:'Conhecendo o instrumento',level:'Iniciante',minutes:5,tab:'Tocar',goal:'Entender a relação entre a interface e o arpejador.',steps:['Abra a aba Tocar.','Experimente a reprodução da configuração existente com o volume baixo.','Selecione e desmarque notas de sua preferência.','Experimente ligar e desligar Hold.','Pare a reprodução.'],result:'Compreender a seleção de notas e o transporte.'},
 {title:'Explorando timbres',level:'Iniciante',minutes:5,tab:'Tocar',goal:'Reconhecer características de diferentes timbres.',steps:['Mantenha a configuração existente.','Compare Vidro, Corda, Baixo e Névoa.','Explore os sets disponíveis.','Na Biblioteca, favorite o timbre que preferir.'],result:'Reconhecer diferenças de textura sonora.'},
 {title:'Dominando o Pad XY',level:'Iniciante',minutes:5,tab:'Tocar',goal:'Entender o controle de efeitos em tempo real.',steps:['Localize a área gráfica do Pad XY.','Explore o eixo horizontal e o efeito associado.','Explore o eixo vertical e o efeito associado.','Confira a atribuição dos eixos na seção de movimento.'],result:'Identificar a influência dos controles XY.'},
 {title:'Entendendo velocidade e ritmo',level:'Iniciante',minutes:5,tab:'Ritmo',goal:'Diferenciar andamento, pulsação e intensidade.',steps:['Localize o controle BPM no cabeçalho.','Compare 80, 100 e 140 BPM na configuração existente.','Observe o controle 2× da batida.','Explore os controles de ritmo e retorne ao andamento desejado.'],result:'Reconhecer mudanças no andamento da configuração.'},
 {title:'Explorando harmonia',level:'Intermediário',minutes:10,tab:'Arpejo',goal:'Conhecer as escalas e os graus harmônicos.',steps:['Abra a aba Arpejo.','Identifique o seletor de tonalidade.','Compare os modos maior e menor.','Explore individualmente os graus e observe a mudança das opções.'],result:'Entender a influência da tonalidade sobre as notas disponíveis.'},
 {title:'Operando o mixer',level:'Intermediário',minutes:10,tab:'Mixer',goal:'Distinguir canais e controles da mixagem.',steps:['Identifique os canais do Mixer.','Experimente Mute e Solo nos sinais existentes.','Ajuste os volumes em níveis moderados.','Observe os medidores e o espectro.'],result:'Distinguir os níveis e a função de cada canal.'},
 {title:'Editando automações XY',level:'Intermediário',minutes:10,tab:'Tocar',goal:'Conhecer o registro e a edição dos movimentos XY.',steps:['Abra as opções de movimento do Pad XY.','Registre seu próprio movimento manual no controle existente.','Abra o editor de automação.','Selecione um ponto registrado e ajuste sua posição.'],result:'Compreender a edição de movimentos gravados pelo usuário.'},
 {title:'Organizando cenas e arranjos',level:'Avançado',minutes:15,tab:'Música',goal:'Organizar material e configurações próprias.',steps:['Salve suas próprias cenas nas memórias.','Adicione as cenas salvas ao arranjo.','Selecione um bloco da timeline.','Experimente reorganizar e redimensionar os blocos existentes.','Salve o projeto na Biblioteca.'],result:'Organizar um projeto com as próprias cenas.'},
 {title:'Importando e editando MIDI',level:'Avançado',minutes:10,tab:'MIDI',goal:'Revisar eventos de um arquivo MIDI existente.',steps:['Importe um arquivo MIDI próprio ou autorizado.','Observe os eventos no Piano Roll.','Selecione uma nota existente e examine altura e intensidade.','Ajuste um evento conforme sua preferência e exporte o arquivo editado.'],result:'Compreender a edição de eventos existentes, sem criação ou reprodução de notas no importador.'},
 {title:'Salvando e exportando',level:'Avançado',minutes:5,tab:'Biblioteca',goal:'Proteger e transferir os próprios trabalhos.',steps:['Na Biblioteca, salve o projeto com um nome.','Exporte um backup JSON.','Na aba Música, consulte os formatos de exportação disponíveis.','Verifique a pasta de downloads do navegador.'],result:'Conseguir salvar, recuperar e exportar o próprio material.'}
];
const key='venancio-learning-progress-v1';
let completed=new Set();
try{const raw=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(raw))completed=new Set(raw.filter(i=>Number.isInteger(i)&&i>=0&&i<lessons.length));}catch{}
const node=(p,tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;p.append(e);return e};
const button=(p,label,fn,cls='')=>{const b=node(p,'button',label,cls);b.type='button';b.addEventListener('click',fn);return b};
const panel=node(main4,'section','','studio-tab learning-panel');panel.hidden=true;panel.id='aprender';
const index=tabs.length;tabs.push(panel);names.push('Aprender');
button(nav,'Aprender',()=>showTab(index)).setAttribute('aria-pressed','false');
const intro=node(panel,'article','','studio-card studio-wide learn-intro');
node(intro,'h2','Aprender · curso prático');
node(intro,'p','10 exercícios · 80 minutos · iniciante ao avançado. Aprenda usando os próprios controles e materiais. Nenhum exercício inicia o áudio automaticamente.');
const stats=node(intro,'div','','learn-stats');
const count=node(stats,'strong','');count.setAttribute('aria-live','polite');
const percentage=node(stats,'span','');
const progress=node(intro,'progress','','learn-progress');progress.max=lessons.length;progress.setAttribute('aria-label','Progresso dos exercícios');
const status=node(intro,'p','O progresso fica armazenado neste navegador.','learn-storage');status.setAttribute('aria-live','polite');
const actions=node(intro,'div','','studio-actions');
const reset=button(actions,'Reiniciar progresso',()=>{if(!completed.size||!confirm('Reiniciar apenas o progresso dos exercícios? Seus projetos serão mantidos.'))return;completed.clear();persist();refresh()});
const guide=node(actions,'a','Guia no GitHub','learn-doc-link');guide.href='https://github.com/mildestinos/arpeggiator/blob/main/docs/EXERCICIOS.md';guide.target='_blank';guide.rel='noopener noreferrer';
const cards=[];
const levelNames=['Iniciante','Intermediário','Avançado'];
for(const level of levelNames){
 const group=node(panel,'div','','learn-module studio-wide');node(group,'h2',level);
 const grid=node(group,'div','','learn-grid');
 for(const [i,lesson] of lessons.entries()){
  if(lesson.level!==level)continue;
  const article=node(grid,'article','','studio-card learn-lesson');
  const over=node(article,'div','','learn-meta');node(over,'span','Exercício '+(i+1));node(over,'span',lesson.minutes+' min');
  node(article,'h3',lesson.title);node(article,'p',lesson.goal);
  const list=node(article,'ol','','learn-steps');for(const s of lesson.steps)node(list,'li',s);
  const result=node(article,'div','','learn-result');node(result,'strong','Resultado esperado');node(result,'p',lesson.result);
  const row=node(article,'div','','studio-actions');
  const jump=button(row,'Abrir '+lesson.tab,()=>{const pos=names.indexOf(lesson.tab);if(pos>=0)showTab(pos)});
  const done=button(row,'Concluir exercício',()=>{if(completed.has(i))completed.delete(i);else completed.add(i);persist();refresh()},'primary');
  done.setAttribute('aria-label','Concluir exercício '+(i+1));
  cards.push({article,done,i});
 }
}
function persist(){try{localStorage.setItem(key,JSON.stringify([...completed]));status.textContent='O progresso fica armazenado neste navegador.'}catch{status.textContent='Não foi possível salvar o progresso. Ele será mantido apenas nesta sessão.'}}
function refresh(){count.textContent=completed.size+' de '+lessons.length+' exercícios concluídos';percentage.textContent=Math.round(100*completed.size/lessons.length)+'%';progress.value=completed.size;reset.disabled=!completed.size;for(const c of cards){const yes=completed.has(c.i);c.article.classList.toggle('learn-done',yes);c.done.textContent=yes?'✓ Concluído · desfazer':'Concluir exercício';c.done.setAttribute('aria-pressed',String(yes));c.done.setAttribute('aria-label',yes?'Desfazer conclusão do exercício '+(c.i+1):'Concluir exercício '+(c.i+1))}}
refresh();if(location.hash==='#aprender')showTab(index);
})();
