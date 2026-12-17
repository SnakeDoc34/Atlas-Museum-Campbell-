'use strict';

const screen=document.querySelector('#screen');
const saveNote=document.querySelector('#save-note');
const saveKey='atlas-detective-v1';
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const humanitiesFocus=new URLSearchParams(location.search).get('subject')==='humanities';
const activeCases=humanitiesFocus?allCases.filter(item=>item.id==='humanities'):allCases;
const getCase=id=>activeCases.find(item=>item.id===id);
function loadSave() {
  try {
    const data=JSON.parse(localStorage.getItem(saveKey));
    return data && typeof data==='object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}
const progress=loadSave();
if (humanitiesFocus) document.querySelector('#vaultOpen').hidden=true;
function save() {
  try { localStorage.setItem(saveKey,JSON.stringify(progress)); }
  catch { saveNote.textContent='Progress is available while this tab stays open.'; }
}
function record(item) {
  const stored=progress[item.id];
  if (!stored || !Array.isArray(stored.clues)) progress[item.id]={clues:[],solved:false};
  return progress[item.id];
}
let view={which:'home'};
let sound=null;
const button=(label,act,value='',kind='quiet')=>`<button type="button" class="${kind}" data-act="${act}" data-value="${escape(value)}">${escape(label)}</button>`;
function setPage(next,focus=true) {
  sound?.pause();
  view=next;view.begin=performance.now();
  render();
  if (focus) {
    window.scrollTo(0,0);
    screen.querySelector('h1')?.focus({preventScroll:true});
  }
}
function header(title,sub,back, extra='') {
  return `<div class="work-head">${button(back==='home'?'Museum lobby':back==='field'?'Study notebook':'Case board',back,view.id||'')}${extra}</div>
    <p class="eyebrow"><span></span>${escape(sub)}</p><h1 class="screen-title" tabindex="-1">${escape(title)}</h1>`;
}
function caseStyle(item) { return `background-image:url(art/${item.art}.webp)`; }
function replayButton(){
  return button('↻ Play again','restart','',activeCases.every(c=>record(c).solved)?'primary':'quiet');
}
function collection(){
  const found=activeCases.filter(c=>record(c).collected||record(c).solved);
  return found.length?`<aside class="keepsakes" aria-label="Museum rewards"><b>My collection</b>${found.map(c=>`<span>${c.mark} ${c.artifact}</span>`).join('')}</aside>`:'';
}
function restartMuseum(){
  const prompt=humanitiesFocus?'Restart the ledger case?':'Start all three cases over?';
  if(!activeCases.every(c=>record(c).solved)&&!window.confirm(prompt))return;
  for(const c of activeCases){
    const entry=record(c);
    entry.collected=!!(entry.collected||entry.solved);
    entry.solved=false;
    entry.clues=[];
  }
  save();
  insideCase(activeCases[0].id,'case');
}
function humanitiesHome() {
  return `<section class="hero humanities-hero">
    <div class="hero-copy"><p class="eyebrow"><span></span>PRIMARY C · FINAL REVIEW</p>
      <h1 tabindex="-1">Humanities<span>.</span></h1>
      <p class="lead">Read the clues, check your answers, and see what to practice next.</p>
      <div class="controls">${button('Start a mixed round','review','humanities','primary')}${button('Investigate the missing ledger','case','humanities')}</div>
    </div>
  </section>
  <section class="wings" aria-labelledby="exam-practice"><div class="section-title"><h2 id="exam-practice">Choose what to practice</h2></div>
  <div class="review-grid">
    <section class="panel review-box"><h2>Literature, history &amp; Bible</h2>
      ${button('Explain it aloud','review','explain')}${button('Recitation and memory work','memory')}</section>
    <section class="panel review-box"><h2>Map and capitals</h2>
      ${button('Locate the 26 states','map-practice')}${button('State to capital','capitals')}${button('Capital to state','capitals-reverse')}</section>
    <section class="panel review-box"><h2>Dictation</h2>
      ${button('Listen and write','dictation')}<p>Play a phrase, write it on paper, then check your spelling and punctuation.</p></section>
  </div></section>`;
}
function home() {
  if(humanitiesFocus) return humanitiesHome();
  return `<div class="switcher"><span aria-current="page">🏛️ Museum</span><a href="./patisserie/">🍰 Chef Campbell</a><a href="?subject=humanities">Humanities exam review</a></div><section class="hero">
      <div class="hero-copy"><p class="eyebrow"><span></span>RIVENDELL PRIMARY C</p>
      <h1 tabindex="-1">Atlas<br>After Hours<span>.</span></h1>
      <p class="lead">Three museum mysteries. Follow the clues, rule out suspects, and find what’s missing.</p>
      <div class="controls">${activeCases.every(c=>record(c).solved)?'':button('Investigate the Moon Rock','case','science','primary')}${activeCases.some(c=>record(c).clues.length||record(c).solved)?replayButton():''}</div></div>
    </section>
    ${collection()}<section class="wings" aria-labelledby="cases-title"><div class="section-title">
    <h2 id="cases-title">Open a case</h2><p>${activeCases.filter(item=>record(item).solved).length} of 3 solved this round</p></div>
    <div class="case-grid">${activeCases.map(item=>{
      const r=record(item);
      return `<button type="button" class="case-tile ${item.id}" data-act="case" data-value="${item.id}">
        <span class="tile-art" style="${caseStyle(item)}"></span><span class="tile-copy">
        <span class="tile-sub">${item.subject}${r.solved?' · Solved':r.clues.length?' · In progress':''}</span>
        <strong>${item.title}</strong><span>${item.wing}</span></span></button>`;
    }).join('')}</div></section>`;
}
function board(item) {
  const r=record(item);
  const complete=r.clues.length===item.clues.length;
  return `${header(item.title,item.subject+' · '+item.wing,'home',button('Study notebook','field'))}
    <div class="board-grid"><section class="case-scene" style="${caseStyle(item)}">
      <div><span aria-hidden="true">${item.mark}</span><p>${item.brief}</p></div></section>
      <section class="panel case-file" aria-labelledby="case-clues"><h2 id="case-clues">Evidence file</h2>
      <ol class="clue-list">${item.clues.map((clue,index)=>{
        const found=r.clues.includes(clue.id);
        return `<li><button type="button" data-act="clue" data-value="${index}" class="clue-button">
          <span class="clue-index" aria-hidden="true">${found?'✓':index+1}</span><span><strong>${clue.title}</strong>
          <small>${found?clue.note:'Investigate this clue'}</small></span></button></li>`;
      }).join('')}</ol>
      ${complete?button(r.solved?'Review your solution':'Choose where to search',r.solved?'ending':'search',item.id,'primary'):''}
      <p class="case-small">${complete?'Match all three clues to a record.':'Find all three clues, in any order.'}</p></section></div>`;
}
function shuffleOptions(clue) {
  if (clue.moon) return [4,1,7,2,6,0,3,5];
  return [1,2,0];
}
function renderMoon(index) {
  return `<canvas class="moon" aria-hidden="true" data-phase="${index}" width="42" height="42"></canvas>`;
}
function renderPath(index) {
  return `<canvas class="trajectory" aria-hidden="true" width="232" height="114" data-path="${index}"></canvas>`;
}
function mapMarkup() {
  return `<div class="map-frame"><canvas id="state-map" width="${stateMap.width}" height="${stateMap.height}" aria-label="Interactive map of the contiguous United States. State buttons provide a keyboard alternative when present."></canvas></div>`;
}
function puzzle(clue) {
  if (clue.type==='order') {
    const selected=view.selection||[];
    const options=shuffleOptions(clue).filter(index=>!selected.includes(index));
    return `<div class="tile-stack" aria-label="Your order">${selected.length ? selected.map((index,position)=>
      `<button class="tile-option picked" type="button" data-act="undo-order" data-value="${position}">${clue.moon?renderMoon(index):''}<span>${position+1}. ${clue.options[index]}</span></button>`).join(''):
      '<span class="tray-placeholder">Tap the first clue piece to start.</span>'}</div>
      <div class="choice-grid ${clue.moon?'moon-grid':''}" aria-label="Clue pieces">${options.map(index=>
       `<button class="tile-option" type="button" data-act="order" data-value="${index}">${clue.moon?renderMoon(index):''}${clue.options[index]}</button>`).join('')}</div>`;
  }
  if (clue.type==='tag') return `<div class="sentence" aria-label="Words to label">${clue.sentence.map((word,index)=>
    word==='.'?'<span>.</span>':`<button class="option word" type="button" data-act="pick" data-value="${index}" aria-pressed="${view.selection===index}">${word}</button>`).join('')}</div>`;
  return `${clue.type==='map'?mapMarkup():''}<div class="choice-grid ${clue.type==='path'?'path-grid':''}">${clue.options.map((option,index)=>
    `<button class="tile-option ${clue.type==='path'?'path-option':''}" type="button" data-act="${clue.type==='map'?'state':'pick'}"
    data-value="${escape(clue.type==='map'?option:index)}" aria-pressed="${view.selection===(clue.type==='map'?option:index)}">${clue.type==='path'?renderPath(index):''}${option}</button>`).join('')}</div>`;
}
function cluePage(item) {
  const clue=item.clues[view.index];
  const found=record(item).clues.includes(clue.id);
  const selected=view.selection;
  const matchingPhoto=clue.moon && view.moonMatch;
  const canCheck=matchingPhoto?view.photo!==undefined:clue.type==='order' ? selected?.length===clue.options.length : selected!==undefined;
  const photoPuzzle=`<div class="photo-clue">${renderMoon(1)}<span>Photo from the missing crate</span></div>
    <div class="choice-grid">${[7,1,2].map(index=>button(moonPhases[index],'moon-photo',index,
    `tile-option ${view.photo===index?'picked':''}`)).join('')}</div>`;
  return `${header(clue.title,item.subject+' evidence','case')}
    <section class="panel clue-panel"><p class="question">${matchingPhoto?"Which phase is shown in the crate’s photo?":clue.prompt}</p>
    ${found?`<div class="feedback success"><strong>Evidence recovered</strong><p>${clue.note}</p><p>${clue.explain}</p></div>`:matchingPhoto?photoPuzzle:puzzle(clue)}
    ${!found&&view.hint?`<div class="feedback"><strong>Hint</strong><p>${clue.hint}</p></div>`:''}
    ${!found&&view.error?`<p class="feedback retry" role="status">${view.error}</p>`:''}
    <div class="controls">${found?button(record(item).clues.length===3?'Compare the records':'Return to evidence file',record(item).clues.length===3?'search':'case',item.id,'primary'):
       `<button type="button" class="primary" data-act="check-clue" ${canCheck?'':'disabled'}>Check clue</button>${button('Get a hint','hint','','text-button')}`}</div></section>`;
}
function searchPage(item) {
  return `${header('Where should you search?',item.subject+' · Compare the records','case')}
    <section class="panel"><h2>Your evidence</h2><div class="evidence-list">${item.clues.map((clue,index)=>`<div><span>${item.clueTypes[index]}</span><strong>${clue.value}</strong></div>`).join('')}</div>
    <p>Choose the location whose record matches all three clues.</p>
    <div class="suspect-grid">${item.suspects.map(([room,...tags],index)=>`<button type="button" class="suspect" data-act="accuse" data-value="${index}" aria-pressed="${view.selection===index}">
       <strong>${room}</strong><span>${tags.join(' · ')}</span></button>`).join('')}</div>
    ${view.error?`<p class="feedback retry" role="status">${view.error}</p>`:''}
    <div class="controls"><button type="button" class="primary" data-act="open-case" ${view.selection===undefined?'disabled':''}>Search this location</button></div></section>`;
}
function ending(item) {
  return `${header('Case solved',item.subject+' · '+item.wing,'case')}
    <section class="ending panel"><div class="discovery-icon" aria-hidden="true">${item.mark}</div><h2>You found the ${item.artifact}!</h2>
    <p>${item.ending}</p>${collection()}<div class="controls">${activeCases.every(c=>record(c).solved)?button('Museum lobby','home'):button('Choose another case','home','','primary')}${replayButton()}${button('Practice '+item.subject,'review',item.id,'text-button')}</div></section>`;
}
function field() {
  if(humanitiesFocus) return humanitiesHome();
  return `${header('Study notebook','Primary C review','home')}
  <div class="review-grid">${activeCases.map(item=>`<section class="panel review-box"><span class="tile-sub">${item.wing}</span><h2>${item.subject}</h2>
    ${button('Practice questions','review',item.id,'primary')}
    ${item.id==='science'?button('Draw and recite','recall'):''}
    ${item.id==='humanities'?button('Find the 26 states','map-practice')+button('Practice 22 capitals','capitals')+button('Listen and write','dictation')+button('Memory work','memory'):''}
    ${item.id==='grammar'?button('Say it and write it','oral'):''}
    </section>`).join('')}</div>`;
}
function readReviewHistory(key) {
  try {return JSON.parse(localStorage.getItem(key)||'{}')||{};}
  catch {return {};}
}

function startPractice(selection) {
  const id=selection==='explain'?'humanities':selection;
  if(!getCase(id)) return;
  const past=readReviewHistory('atlas-recall');
  const sortByMisses=(a,b)=>(past[id+'-'+b]||0)-(past[id+'-'+a]||0);
  let deck=fieldNotes[id].map((_,index)=>index);
  if (humanitiesFocus) {
    const exposure=readReviewHistory('atlas-humanities-exposure');
    deck.sort((a,b)=>sortByMisses(a,b)||(exposure[a]||0)-(exposure[b]||0));
    const cards=fieldNotes[id];
    const spoken=deck.filter(index=>!cards[index][1]&&cards[index][4]?.type!=='typed');
    if (selection==='explain') {
      deck=spoken;
    } else {
      const objective=deck.filter(index=>cards[index][1]||cards[index][4]?.type==='typed');
      const topics=new Set();
      const sampler=objective.filter(index=>{
        const topic=cards[index][4]?.topic;
        if(!topic||topics.has(topic)) return false;
        topics.add(topic);
        return true;
      });
      deck=[...new Set([...sampler,...objective])].slice(0,10);
    }
    for (const index of deck) exposure[index]=(exposure[index]||0)+1;
    try {localStorage.setItem('atlas-humanities-exposure',JSON.stringify(exposure));} catch {}
  } else {
    deck.sort(sortByMisses);
  }
  setPage({which:'review',id,index:deck[0],deck,pos:0});
}
function typedAnswerControl(mode,numeric=false) {
  return `<form class="typed-answer controls" data-answer="${mode}">
    <label for="typed-answer">Your answer</label>
    <input id="typed-answer" name="answer" type="text" ${numeric?'inputmode="numeric"':''}
      autocomplete="off" spellcheck="false" maxlength="55" required>
    <button type="submit" class="primary">Check answer</button>
  </form>`;
}

function reviewChoices(options,config) {
  if (config?.type==='typed') return typedAnswerControl('review',config.numeric);
  if (config?.type==='order'||config?.type==='select') {
    const selected=view.selection||[];
    const input=config.type==='order'?puzzle({type:'order',options}):
      `<div class="choice-grid">${options.map((label,index)=>
        `<button type="button" class="tile-option" data-act="review-select" data-value="${index}" aria-pressed="${selected.includes(index)}">${escape(label)}</button>`).join('')}</div>`;
    const count=config.count||options.length;
    return `${config.count?`<p>Select ${count} answers, then check.</p>`:''}${input}
      <div class="controls"><button type="button" class="primary" data-act="review-check" ${selected.length!==count?'disabled':''}>Check answer</button></div>`;
  }
  return `<div class="choice-grid">${options.map((label,index)=>button(label,'review-answer',index,'tile-option')).join('')}</div>`;
}

function review() {
  const subject=getCase(view.id).subject;
  const [prompt,options,answer,explain,config]=fieldNotes[view.id][view.index];
  const spoken=!options&&config?.type!=='typed';
  const checked=view.reviewCorrect!==undefined;
  const model=spoken&&(view.reveal||checked)?
    `<div class="feedback"><strong>Compare with this answer</strong><p>${explain}</p></div>`:'';
  const input=spoken ? (view.reveal ?
    `<div class="controls">${button('I explained it','spoken-score',1,'plain')}${button('Practice this again','spoken-score',0,'plain')}</div>`:
    `<p>Say your answer in your own words before you check.</p>${button('Show a model answer','spoken-reveal','','plain')}`):
    reviewChoices(options,config);
  return `${header(subject+' practice','Study notebook','field')}
    <section class="panel"><div class="question-count">${view.pos+1} of ${view.deck.length}${config?.topic?' · '+config.topic:''}</div>
    ${view.id==='grammar'&&view.index>0&&view.index<5?'<p>“Wow! The careful guard quietly walked through the hall, but she stopped.”</p>':''}<p class="question">${prompt}</p>
    ${model}${checked?'':input}
    ${checked?`<div class="feedback ${view.reviewCorrect?'success':'retry'}" role="status" tabindex="-1"><strong>${view.reviewCorrect?(spoken?'Self-check saved':'Correct'):'Keep practicing'}</strong>${spoken?'':`<p>${explain}</p>`}</div>
      <div class="controls">${button(view.pos+1===view.deck.length?'Back to notebook':'Next item','review-next','','primary')}</div>`:''}</section>`;
}
function studyMap() {
  const answer=studyStates[view.index];
  const state=view.selection;
  return `${header('Find a state','Map practice','field')}<section class="panel">
    <p class="question">Tap <strong>${answer}</strong> on the map.</p><div class="question-count">${view.index+1} of ${studyStates.length}</div>${mapMarkup()}
    ${state?`<p class="feedback ${state===answer?'success':'retry'}" role="status">${state===answer?`${view.mapRevealed?'Answer':'Found it!'} · ${answer}.`:`You selected ${escape(state)}. Try again.`}</p>`:''}
    <div class="controls">${button(view.index+1===studyStates.length?'Back to notebook':'Next state','map-next','','primary')}</div>
    <details class="guide"><summary>Keyboard study option</summary><p>Say where ${answer} is, then check the highlighted map.</p>${button('Show the state','map-answer')}</details></section>`;
}
const capStates=Object.keys(capitalPairs).sort();
function capitalCard() {
  const state=capStates[view.index];
  return {
    prompt:view.reverse?`Which state has ${capitalPairs[state]} as its capital?`:`What is the capital of ${state}?`,
    answer:view.reverse?state:capitalPairs[state]
  };
}
function capitals() {
  const {prompt,answer}=capitalCard();
  const finished=view.reveal||view.capCorrect;
  return `${header('State capitals','Geography review','field')}<section class="panel">
    <div class="question-count">${view.index+1} of ${capStates.length}</div><p class="question">${prompt}</p>
    ${finished?`<p class="feedback success" role="status" tabindex="-1"><strong>${view.capCorrect?'Correct · ':''}${answer}</strong></p>`:typedAnswerControl('capital')}
    ${view.capCorrect===false&&!finished?'<p class="feedback retry" role="status" tabindex="-1">Give it another try, or check the answer.</p>':''}
    <div class="controls">
      ${finished||view.capCorrect===false?button(view.index+1===capStates.length?'Back to notebook':'Next state','cap-next','','primary'):''}
      ${finished?'':button('Show answer','cap-reveal','','plain')}
    </div></section>`;
}
function dictationPage() {
  const lines=dictation[view.mode];
  return `${header('Listen and write','Humanities dictation','field')}<section class="panel">
    <div class="controls mode-switch">${button('Class passage','dictation-mode','assigned',view.mode==='assigned'?'primary':'plain')}${button('Fresh challenge','dictation-mode','fresh',view.mode==='fresh'?'primary':'plain')}</div>
    <p>Get paper and a pencil. Listen to one phrase at a time and write what you hear.</p>
    <p class="question-count">Phrase ${view.index+1} of ${lines.length}</p>
    <div class="controls"><audio id="dictation-audio" controls preload="none" src="audio/${view.mode}-${view.index}.mp3" aria-label="Play dictation phrase ${view.index+1}"></audio>
    ${view.index+1<lines.length?button('Next phrase','audio-next','','plain'):''}</div>
    ${view.index>0?button('Previous phrase','audio-prev','','text-button'):''}
    <details class="guide"><summary>Reveal the passage to check your work</summary><p>${lines.join(' ')}</p><p>Check spelling, capitals, commas, and periods.</p></details></section>`;
}
function recallPage(which) {
  let title,content;
  if (which==='recall') {
    title='Draw and recite';
    content=`<section class="panel"><h2>Draw from memory</h2><p>Draw and label the eight Moon phases. On a second sheet, sketch a ball rolling off a table and label the forward motion and downward gravity.</p>
      <details class="guide"><summary>Check your drawings</summary><p>${moonPhases.join(' → ')}</p>${moonPhases.map((_,i)=>renderMoon(i)).join('')}${renderPath(2)}<p>Draw the path curving down. Label motion pointing forward and gravity pointing down.</p></details></section>
      <section class="panel"><h2>Science catechism</h2><p>Say each answer in a complete sentence before checking.</p>
      ${scienceRecall.map(([prompt,answer])=>`<details class="guide"><summary>${prompt}</summary><p>${answer}</p></details>`).join('')}</section>`;
  } else if (which==='oral') {
    title='Say it and write it';
    content=`<section class="panel"><h2>Read and label aloud</h2><p class="question">Oops! The watchful guard quietly stepped behind the curtain, but we waited.</p><p>Say each word’s part of speech. Skip the articles.</p>
    <details class="guide"><summary>Check the word labels</summary><p>Oops: interjection · watchful: adjective · guard: noun · quietly: adverb · stepped: verb · behind: preposition · curtain: noun · but: conjunction · we: pronoun · waited: verb</p></details></section>
    <section class="panel"><h2>Write a vivid scene</h2><p>On paper, describe opening a mysterious door in three or four connected sentences. Include three things you could see, hear, smell, feel, or taste.</p><details class="guide"><summary>Check your paragraph</summary><p>Circle three sensory details. Underline a strong verb and check your capitals and end punctuation.</p></details></section>`;
  } else {
    title='Memory work';
    content=`<section class="panel"><h2>Remember the signs</h2><p>Recite the assigned passage from The Silver Chair. Then use your class guide to check your wording, or ask someone at home to follow along.</p>
    <h2>Romans 12:1–10</h2><p>Recite the passage. Give an example of humility or sincere love at school.</p></section>
    <section class="panel"><h2>Use a detail from the story</h2><p>Choose one book from the guide. Say what a character did, what happened next, and what you learned.</p></section>`;
  }
  return header(title,'Study notebook','field')+`<div class="stack">${content}</div>`;
}
function drawMoon(canvas,index) {
  const ctx=canvas.getContext('2d'),r=17,c=21;
  ctx.fillStyle='#283547';ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fill();
  if (index===4) {
    ctx.fillStyle='#fff1b9';ctx.fill();
  } else if (index!==0) {
    const waxing=index<4;
    const fraction=[0,.32,.5,.68,1,.68,.5,.32][index];
    const term=Math.abs(fraction-.5)*2*r;
    ctx.fillStyle='#fff1b9';ctx.beginPath();ctx.arc(c,c,r,-Math.PI/2,Math.PI/2,!waxing);ctx.fill();
    if (term>.1) {
      ctx.fillStyle=fraction>.5?'#fff1b9':'#283547';ctx.beginPath();
      const overlayRight=(fraction<.5)===waxing;
      ctx.ellipse(c,c,term,r,0,-Math.PI/2,Math.PI/2,!overlayRight);ctx.fill();
    }
  }
  ctx.beginPath();ctx.arc(c,c,r+.5,0,Math.PI*2);ctx.strokeStyle='#ccb781';ctx.lineWidth=1;ctx.stroke();
}
function drawPath(canvas,type) {
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#eff0e8';ctx.fillRect(0,0,232,114);
  ctx.strokeStyle='#5f716d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(18,40);ctx.lineTo(78,40);ctx.lineTo(78,101);ctx.stroke();
  ctx.fillStyle='#554733';ctx.beginPath();ctx.arc(78,32,6,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#23647c';ctx.setLineDash([5,4]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(83,34);
  if (type===0) ctx.lineTo(214,34);
  else if (type===1) ctx.lineTo(83,102);
  else ctx.quadraticCurveTo(155,30,203,101);
  ctx.stroke();
}
function drawMap(canvas) {
  const ctx=canvas.getContext('2d');
  const puzzleMode=view.which==='clue';
  const allowed=puzzleMode?getCase(view.id).clues[view.index].options:studyStates;
  const shapes=stateMap.states.map(([name,polygons])=>{
    const path=new Path2D();
    for (const rings of polygons) for (const ring of rings) {
      ring.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
    }
    return [name,path];
  });
  ctx.fillStyle='#e8f0eb';ctx.fillRect(0,0,canvas.width,canvas.height);
  for (const [name,path] of shapes) {
    ctx.fillStyle=view.selection===name?'#d58c36':allowed.includes(name)?'#86aeaa':'#c8d4cb';
    ctx.fill(path,'evenodd');ctx.lineWidth=1;ctx.strokeStyle='#5c7774';ctx.stroke(path);
  }
  canvas.addEventListener('click',event=>{
    const bounds=canvas.getBoundingClientRect();
    const point=[(event.clientX-bounds.left)*canvas.width/bounds.width,(event.clientY-bounds.top)*canvas.height/bounds.height];
    const shape=shapes.find(([name,path])=>allowed.includes(name)&&ctx.isPointInPath(path,...point,'evenodd'));
    if (shape) select(shape[0]);
  });
}
function render() {
  const item=getCase(view.id);
  const pages={home,case:()=>board(item),clue:()=>cluePage(item),search:()=>searchPage(item),
    ending:()=>ending(item),field,review,map:studyMap,capitals,dictation:dictationPage,
    recall:()=>recallPage(view.which),memory:()=>recallPage(view.which),oral:()=>recallPage(view.which)};
  screen.innerHTML=pages[view.which]();
  screen.querySelectorAll('[data-phase]').forEach(el=>drawMoon(el,Number(el.dataset.phase)));
  screen.querySelectorAll('[data-path]').forEach(el=>drawPath(el,Number(el.dataset.path)));
  const map=document.querySelector('#state-map');
  if (map) drawMap(map);
  sound=document.querySelector('#dictation-audio');
}
function logAnswer(subject,label,right,help=false){
 window.recordFamilyAnswer?.(subject,label,right,help,!!view.tried,performance.now()-view.begin)
 view.tried=true
}
function select(value) {
  if(view.which==='map') {
    if(view.mapResolved) return;
    view.mapResolved=value===studyStates[view.index];
    logAnswer('Geography','Locate '+studyStates[view.index],view.mapResolved);
  }
  view.selection=value;view.error='';render();
}
function renderNear(action,value) {
  render();
  const buttons=[...screen.querySelectorAll('button[data-act]')];
  (buttons.find(el=>el.dataset.act===action&&el.dataset.value===String(value)) ||
    buttons.find(el=>['check-clue','order'].includes(el.dataset.act)&&!el.disabled))?.focus({preventScroll:true});
}
function clueCorrect(clue) {
  if (clue.type==='order') return view.selection?.length===clue.options.length&&view.selection.every((index,position)=>index===position);
  return view.selection===(clue.type==='map'?clue.target:clue.answer);
}
function insideCase(id,which) {
  const item=getCase(id);
  if (!item) return;
  const r=record(item);
  if (which==='search'&&r.clues.length!==item.clues.length) return;
  if (which==='ending'&&!r.solved) return;
  setPage({which,id});
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button[data-act]');
  if (!target || target.disabled) return;
  const {act,value}=target.dataset;
  if(act==='restart')return restartMuseum();
  const item=getCase(view.id);
  const n=Number(value);
  const clue=view.which==='clue'?item.clues[view.index]:null;
  if (['home','field','recall','memory','oral'].includes(act)) return setPage({which:act});
  if (['case','search','ending'].includes(act)) return insideCase(value||view.id,act);
  if (act==='clue') return setPage({which:'clue',id:item.id,index:n});
  if (act==='hint') {view.hint=true;return renderNear(act,value);}
  if (act==='pick'||act==='accuse'||act==='state') {
    view.selection=act==='state'?value:n;view.error='';return renderNear(act,value);
  }
  if (act==='order'||act==='undo-order') {
    view.selection??=[];
    if (act==='order') view.selection.push(n);
    else view.selection.splice(n,1);
    view.error='';return renderNear(act,value);
  }
  if (act==='moon-photo') {view.photo=n;view.error='';return renderNear(act,value);}
  if (act==='check-clue') {
    const r=record(item);
    const correct=view.moonMatch ? view.photo===1 : clueCorrect(clue);
    logAnswer(item.subject,view.moonMatch?'Identify the waxing crescent':clue.prompt||clue.title,correct,view.hint)
    if (clue.moon&&correct&&!view.moonMatch) {
      view.tried=false;view.begin=performance.now();view.moonMatch=true;view.error='';view.hint=false;
      return renderNear('moon-photo',7);
    }
    if (correct&&!r.clues.includes(clue.id)) {
      r.clues.push(clue.id);save();
      render();
      screen.querySelector('.feedback').setAttribute('tabindex','-1');
      return screen.querySelector('.feedback').focus({preventScroll:true});
    }
    view.error='That clue still needs a look. Try again, or open the hint.';
    return renderNear(act,value);
  }
  if (act==='open-case') {
    logAnswer(item.subject,item.title+' · match clues',view.selection===item.solution);if (view.selection===item.solution) {
      record(item).solved=true;save();return insideCase(item.id,'ending');
    }
    const mismatch=item.suspects[view.selection].slice(1).findIndex((tag,index)=>tag!==item.clues[index].value);
    view.error=`Check the ${item.clueTypes[mismatch].toLowerCase()} on that record. Which room matches all three?`;
    return renderNear(act,value);
  }
  if (act==='review') return startPractice(value);
  if (act==='spoken-reveal') {view.reveal=true;render();return screen.querySelector('[data-act="spoken-score"]')?.focus();}
  if (act==='review-select') {
    view.selection??=[];
    const index=view.selection.indexOf(n);
    const limit=fieldNotes[view.id][view.index][4].count;
    if(index>=0) view.selection.splice(index,1);
    else if(view.selection.length<limit) view.selection.push(n);
    return renderNear(act,value);
  }
  if (act==='review-answer') return scoreReview(n);
  if (act==='spoken-score') return scoreReview(n,true);
  if (act==='review-check') return scoreReview(view.selection);
  if (act==='review-next') return view.pos+1>=view.deck.length?
    setPage({which:'field'}):setPage({which:'review',id:view.id,index:view.deck[view.pos+1],deck:view.deck,pos:view.pos+1});
  if (['map-practice','capitals','capitals-reverse'].includes(act)) return setPage({which:act==='map-practice'?'map':'capitals',index:0,reverse:act==='capitals-reverse'});
  if (act==='map-answer') {
    if(view.mapResolved) return;
    if(!view.tried) logAnswer('Geography','Locate '+studyStates[view.index],false,true);
    view.selection=studyStates[view.index];
    view.mapResolved=true;
    view.mapRevealed=true;
    return render();
  }
  if (act==='map-next'||act==='cap-next') {
    const next=view.index+1;
    const limit=act==='map-next'?studyStates.length:capStates.length;
    return setPage(next===limit?{which:'field'}:{which:view.which,index:next,reverse:view.reverse});
  }
  if (act==='cap-reveal') {
    if (!view.tried) logAnswer('Humanities · Geography',capitalCard().prompt,false,true);
    view.reveal=true;return showAnswerFeedback();
  }
  if (act==='dictation'||act==='dictation-mode') return setPage({which:'dictation',mode:value||'assigned',index:0});
  if (act==='audio-next'||act==='audio-prev') return setPage({...view,index:view.index+(act==='audio-next'?1:-1)});
});

function normalizeAnswer(value) {
  return String(value).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}

function scoreReview(value,selfCheck=false) {
  if(view.reviewCorrect!==undefined) return;
  const [prompt,,answer,,config]=fieldNotes[view.id][view.index];
  const type=config?.type;
  let correct;
  if(selfCheck) {
    correct=value===1;
  } else if(type==='typed') {
    correct=answer.some(candidate=>normalizeAnswer(candidate)===normalizeAnswer(value));
  } else if(type==='order'||type==='select') {
    if(!Array.isArray(value)||value.length!==answer.length) return;
    correct=type==='order'?answer.every((index,position)=>value[position]===index):answer.every(index=>value.includes(index));
  } else {
    correct=value===answer;
  }

  view.tried=view.deck.slice(0,view.pos).includes(view.index);
  const key=view.id+'-'+view.index;
  const past=readReviewHistory('atlas-recall');
  if(!view.tried||correct) {
    past[key]=correct?Math.max(0,(past[key]||0)-1):Math.min(4,(past[key]||0)+2);
    try{localStorage.setItem('atlas-recall',JSON.stringify(past));}catch{}
  }
  if(!correct&&!view.tried) view.deck.splice(Math.min(view.deck.length,view.pos+4),0,view.index);
  if(!selfCheck) logAnswer(config?.topic?'Humanities · '+config.topic:view.id,prompt,correct);
  view.reviewCorrect=correct;
  showAnswerFeedback();
}

function showAnswerFeedback() {
  render();
  screen.querySelector('[role="status"]')?.focus({preventScroll:true});
}

screen.addEventListener('submit',event=>{
  const form=event.target;
  const mode=form.dataset.answer;
  if(!mode) return;
  event.preventDefault();
  const value=normalizeAnswer(new FormData(form).get('answer'));
  if(!value) return;
  if(mode==='review') return scoreReview(value);
  const card=capitalCard();
  view.capCorrect=value===normalizeAnswer(card.answer);
  logAnswer('Humanities · Geography',card.prompt,view.capCorrect);
  showAnswerFeedback();
});
render();
