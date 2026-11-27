const OPERATORS = {
  selection: {label:'Selection', definition:'Unwichtige oder zu kleine Objekte werden entfernt.', evidence:'Im Gebäudebestand links oben bleiben nur die vier größeren Objekte erhalten.'},
  simplification: {label:'Simplification', definition:'Stützpunkte und geometrische Details werden reduziert.', evidence:'Die stark gegliederte Küstenlinie unten rechts besitzt deutlich weniger Details.'},
  smoothing: {label:'Smoothing', definition:'Unruhige Linienverläufe werden geglättet.', evidence:'Die eckige graue Route im unteren Kartenbereich verläuft als weiche Kurve.'},
  aggregation: {label:'Aggregation', definition:'Benachbarte gleichartige Objekte werden zusammengefasst.', evidence:'Die acht Gebäude unten rechts und die sechs Gebäude an der Straße wurden jeweils zu einem Block vereinigt.'},
  collapse: {label:'Collapse', definition:'Eine Fläche wird als Linie oder Punkt dargestellt.', evidence:'Der breite Fluss links wurde zu einer Mittellinie reduziert.'},
  exaggeration: {label:'Exaggeration', definition:'Wichtige, sonst zu kleine Objekte werden vergrößert.', evidence:'Das markante orangefarbene Gebäude oben wurde deutlich vergrößert.'},
  displacement: {label:'Displacement', definition:'Objekte werden zur Auflösung grafischer Konflikte verschoben.', evidence:'Die Gebäudegruppe in der Kartenmitte wurde von der Straße weg verschoben.'},
  classification: {label:'Classification', definition:'Klassen werden zu einer gröberen Ordnung zusammengefasst.', evidence:'Die grünen Einzelpunkte rechts wurden als zusammenhängendes Gebiet dargestellt.'}
};

const keys = Object.keys(OPERATORS);
const state = {mode:'quiz', answer:[], attempts:0, round:0, firstTry:0, previous:''};
const $ = id => document.getElementById(id);

function sampleOperators(){
  const count = 2 + Math.floor(Math.random()*3);
  let chosen;
  do chosen=[...keys].sort(()=>Math.random()-.5).slice(0,count).sort();
  while(chosen.join('|')===state.previous);
  state.previous=chosen.join('|');
  return chosen;
}

function path(points){return points.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ')}
function el(name,attrs={},text=''){
  const node=document.createElementNS('http://www.w3.org/2000/svg',name);
  Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));
  if(text)node.textContent=text;
  return node;
}
function add(svg,name,attrs,text){const n=el(name,attrs,text);svg.append(n);return n}

const orange='#ef7418',blue='#086bc1',gray='#717980',green='#9aaa00',paper='#e8e6dd';
const fixedBuildings=[[44,32,24,17],[105,31,22,58],[500,32,58,18],[588,58,20,19],[476,116,41,36],[172,354,48,18],[323,350,18,16],[365,377,18,17],[616,354,13,12]];
const selectionBuildings=[[46,82,24,18],[78,84,8,8],[47,108,20,22],[78,112,9,7],[47,141,30,14],[84,143,8,7],[100,98,22,16],[112,130,7,7]];
const displacedOriginal=[[204,172,16,16],[224,172,16,16],[244,172,16,16],[204,194,16,16],[224,194,16,16],[244,194,16,16]];
const displacedGeneral=[[204,157,16,16],[224,157,16,16],[244,157,16,16],[204,177,16,16],[224,177,16,16],[244,177,16,16]];
const greenLeft=[[12,188],[31,206],[16,230],[37,247],[20,268],[49,286],[14,309],[35,326],[59,312],[70,277],[64,237],[47,217]];
const greenRight=[[586,124],[611,114],[630,132],[586,151],[612,145],[632,163],[580,178],[606,175],[629,193],[586,207],[611,216],[631,230]];

function rects(svg,items,fill=orange){items.forEach(b=>add(svg,'rect',{x:b[0],y:b[1],width:b[2],height:b[3],fill}))}
function dots(svg,items){items.forEach(p=>add(svg,'circle',{cx:p[0],cy:p[1],r:4,fill:green}))}

function drawBase(svg,active=[],generalized=false){
  svg.replaceChildren();
  const has=k=>generalized&&active.includes(k);
  add(svg,'rect',{x:0,y:0,width:640,height:430,fill:paper});

  // A continuous hydrographic framework holds the abstract map together.
  add(svg,'path',{d:'M245 300 C282 263 326 269 370 260 C445 245 505 215 535 174 C557 144 535 112 568 94 C589 83 613 79 640 78',fill:'none',stroke:blue,'stroke-width':7,'stroke-linecap':'round'});

  // Collapse: a wide left river becomes a centreline.
  if(has('collapse')) add(svg,'path',{d:'M200 -10 C199 62 159 99 146 159 C133 221 151 286 127 346 C112 383 78 403 45 430',fill:'none',stroke:blue,'stroke-width':8,'stroke-linecap':'round'});
  else add(svg,'path',{d:'M178 -10 C181 53 141 94 126 153 C108 220 132 280 104 337 C87 371 54 389 18 430 H71 C111 402 143 380 157 343 C179 283 157 224 175 164 C193 104 228 61 224 -10Z',fill:blue});

  // Simplification: detailed lower-right coast versus a reduced outline.
  const detailedCoast='M342 410 C365 394 385 418 408 402 C431 386 451 412 475 397 C500 381 518 405 542 391 C566 377 588 399 610 387 C621 381 631 379 640 380';
  const simpleCoast='M342 410 C405 397 468 401 530 392 C572 386 607 382 640 380';
  add(svg,'path',{d:has('simplification')?simpleCoast:detailedCoast,fill:'none',stroke:blue,'stroke-width':5,'stroke-linecap':'round'});

  // Grey road network connects the building groups.
  add(svg,'path',{d:'M260 38 V112 H348 L372 90 H405 L420 72 H452 L452 52 L468 30',fill:'none',stroke:gray,'stroke-width':3,'stroke-linejoin':'round'});
  add(svg,'path',{d:'M280 112 V214 H196 V324',fill:'none',stroke:gray,'stroke-width':3,'stroke-linejoin':'round'});
  add(svg,'path',{d:'M348 112 L375 137 H421 V151 H455 V174 H480',fill:'none',stroke:gray,'stroke-width':3,'stroke-linejoin':'round'});

  // Smoothing is demonstrated on a separate route, not on the river network.
  const angularRoute='M286 319 L315 298 L343 313 L371 289 L402 303';
  const smoothRoute='M286 319 C313 289 338 320 371 289 C382 279 392 292 402 303';
  add(svg,'path',{d:has('smoothing')?smoothRoute:angularRoute,fill:'none',stroke:gray,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});

  dots(svg,greenLeft);
  if(has('classification')) add(svg,'path',{d:'M575 110 C601 100 625 108 638 129 V238 C616 244 592 238 578 220 C569 188 568 141 575 110Z',fill:green,opacity:.92});
  else dots(svg,greenRight);

  rects(svg,fixedBuildings);
  if(!has('selection'))rects(svg,selectionBuildings);
  else rects(svg,[selectionBuildings[0],selectionBuildings[2],selectionBuildings[4],selectionBuildings[6]]);

  // Aggregation: a regular lower-right group becomes one block.
  if(has('aggregation')) add(svg,'rect',{x:520,y:267,width:83,height:45,fill:orange,rx:3});
  else rects(svg,Array.from({length:8},(_,i)=>[520+(i%4)*22,267+Math.floor(i/4)*23,17,17]));

  // Displacement moves the group; aggregation can subsequently merge it.
  if(has('aggregation')){
    const merged=has('displacement')?[204,157,56,36]:[204,172,56,38];
    add(svg,'rect',{x:merged[0],y:merged[1],width:merged[2],height:merged[3],fill:orange,rx:2});
  }else rects(svg,has('displacement')?displacedGeneral:displacedOriginal);

  const landmark=has('exaggeration')?[270,16,60,27]:[279,21,42,18];
  add(svg,'path',{d:`M${landmark[0]} ${landmark[1]+landmark[3]}V${landmark[1]}H${landmark[0]+landmark[2]-14}L${landmark[0]+landmark[2]} ${landmark[1]+12}V${landmark[1]+landmark[3]}Z`,fill:orange});
}

function buildOptions(){
  $('operator-grid').replaceChildren();
  $('reference-grid').replaceChildren();
  keys.forEach(key=>{
    const wrap=document.createElement('div');wrap.className='operator-option';wrap.dataset.key=key;
    const input=document.createElement('input');input.type='checkbox';input.id='op-'+key;input.value=key;input.name='operator';
    const label=document.createElement('label');label.htmlFor=input.id;label.textContent=OPERATORS[key].label;
    wrap.append(input,label);$('operator-grid').append(wrap);
    const ref=document.createElement('div');ref.innerHTML=`<b>${OPERATORS[key].label}</b><span>${OPERATORS[key].definition}</span>`;$('reference-grid').append(ref);
  });
}

function newRound(){
  state.answer=sampleOperators();state.attempts=0;state.round++;
  document.querySelectorAll('input[name=operator]').forEach(n=>{n.checked=false;n.disabled=false});
  document.querySelectorAll('.operator-option').forEach(n=>n.classList.remove('correct','wrong'));
  $('feedback').hidden=true;$('feedback').className='feedback';
  $('round-label').textContent=`Beispiel ${state.round}`;
  $('score-label').textContent=`${state.firstTry} beim ersten Versuch`;
  $('mix-badge').textContent=`${state.answer.length} Operatoren kombiniert`;
  drawBase($('before-map'));
  drawBase($('after-map'),state.answer,true);
}

function selected(){return [...document.querySelectorAll('input[name=operator]:checked')].map(n=>n.value).sort()}
function clearChecks(){
  document.querySelectorAll('input[name=operator]').forEach(n=>n.checked=false);
  document.querySelectorAll('.operator-option').forEach(n=>n.classList.remove('correct','wrong'));
  $('feedback').hidden=true;
}
function updateExplore(){
  const active=selected();
  drawBase($('after-map'),active,true);
  $('mix-badge').textContent=`${active.length} von ${keys.length} aktiv`;
  $('score-label').textContent=active.length?`${active.length} Operator${active.length===1?'':'en'} aktiv`:'Keine Operatoren aktiv';
}
function setMode(mode){
  state.mode=mode;
  document.querySelectorAll('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
  clearChecks();
  const explore=mode==='explore';
  $('check-answer').hidden=explore;
  $('new-example').hidden=explore;
  $('select-all').hidden=!explore;
  if(explore){
    $('page-title').textContent='Generalisierungsoperatoren frei erkunden';
    $('page-intro').textContent='Aktivieren Sie einzelne, mehrere oder alle Operatoren und beobachten Sie die Veränderungen direkt in der rechten Karte.';
    $('question').textContent='Welche Operatoren möchten Sie anwenden?';
    $('question').nextElementSibling.textContent='Die rechte Karte reagiert sofort auf jede Auswahl.';
    $('round-label').textContent='Freies Erkunden';
    drawBase($('before-map'));
    updateExplore();
  }else{
    $('page-title').textContent='Welche Operatoren wurden angewendet?';
    $('page-intro').textContent='Vergleichen Sie Ausgangskarte und generalisierte Karte. Pro Beispiel wurden zufällig zwei bis vier Operatoren kombiniert.';
    $('question').textContent='Wählen Sie alle angewendeten Operatoren.';
    $('question').nextElementSibling.textContent='Mehrfachauswahl · mindestens zwei Antworten';
    newRound();
  }
}
function feedback(){
  const picked=selected();
  if(!picked.length){show('try','Noch keine Auswahl','Wählen Sie mindestens einen Operator aus.');return}
  state.attempts++;
  const missing=state.answer.filter(k=>!picked.includes(k));
  const wrong=picked.filter(k=>!state.answer.includes(k));
  const correct=picked.filter(k=>state.answer.includes(k));
  document.querySelectorAll('.operator-option').forEach(n=>{n.classList.toggle('correct',correct.includes(n.dataset.key));n.classList.toggle('wrong',wrong.includes(n.dataset.key))});
  if(!missing.length&&!wrong.length){
    if(state.attempts===1)state.firstTry++;
    $('score-label').textContent=`${state.firstTry} beim ersten Versuch`;
    const items=state.answer.map(k=>`<li><b>${OPERATORS[k].label}:</b> ${OPERATORS[k].evidence}</li>`).join('');
    show('good','Richtig erkannt',`<p>Alle ${state.answer.length} Operatoren stimmen.</p><ul class="evidence">${items}</ul>`);
    return;
  }
  if(state.attempts===1){
    const parts=[];
    if(correct.length)parts.push(`${correct.length} Auswahl${correct.length===1?' ist':'en sind'} richtig.`);
    if(wrong.length)parts.push(`${wrong.length} Auswahl${wrong.length===1?' passt':'en passen'} nicht.`);
    if(missing.length)parts.push(`${missing.length} Operator${missing.length===1?' fehlt':'en fehlen'} noch.`);
    show('try','Noch nicht vollständig',parts.join(' ')+' Vergleichen Sie besonders Objektanzahl, Geometrieform, Dimension und Position.');
  }else{
    const answer=state.answer.map(k=>OPERATORS[k].label).join(' · ');
    const items=state.answer.map(k=>`<li><b>${OPERATORS[k].label}:</b> ${OPERATORS[k].evidence}</li>`).join('');
    show('try','Auflösung',`<p>Richtig ist: <b>${answer}</b></p><ul class="evidence">${items}</ul>`);
  }
}
function show(kind,title,body){const box=$('feedback');box.className='feedback '+kind;box.innerHTML=`<h3>${title}</h3><div>${body}</div>`;box.hidden=false}

buildOptions();
$('operator-form').addEventListener('submit',e=>{e.preventDefault();if(state.mode==='quiz')feedback()});
$('operator-grid').addEventListener('change',()=>{if(state.mode==='explore')updateExplore()});
$('select-all').addEventListener('click',()=>{document.querySelectorAll('input[name=operator]').forEach(n=>n.checked=true);updateExplore()});
$('new-example').addEventListener('click',newRound);
$('clear-selection').addEventListener('click',()=>{clearChecks();if(state.mode==='explore')updateExplore()});
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>setMode(button.dataset.mode)));
newRound();
