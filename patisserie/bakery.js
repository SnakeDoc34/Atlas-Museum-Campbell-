const $=id=>document.getElementById(id), B=(label,action,c='')=>`<button class="${c}" onclick="${action}">${label}</button>`, pick=a=>a[Math.floor(Math.random()*a.length)],fmt=n=>n.toLocaleString('en-US')
const types={join:'Combining parts',remove:'Taking away',groups:'Equal groups',share:'Sharing equally',pack:'Counting groups',compare:'Finding the difference',part:'Missing part',steps:'Groups then subtract',chain:'Changing amounts',rest:'Two known parts',left:'Remainders',times:'Times as many',cost:'Cost of packs',round10:'Nearest ten',round100:'Nearest hundred',round1000:'Nearest thousand'}
const extra=['times','cost','left','chain','rest']
for(let i=0;i<20;i++){
 let a=3+i%7,b=2+i%4,c=2+i%5,d=4+i%6,t=325+i*41,u=118+i*9,v=153+i*7,w=4050+i*83,h=1265+i*17,j=824+i*13,r=1+i%(d-1),n=d*a+r
 let [unit,one,two]=[['rows','tulips','roses'],['bags','flour','sugar'],['trays','buns','muffins'],['boxes','pears','apples']][i%4],food=['tarts','rolls','cakes','cookies','pies'][i%5]
 function add(kind,q,first,last){bank.push({id:kind+i,kind,q,nums:[],parts:[first,last],answer:last[3],model:first[4],why:last[4]+' The answer is '+last[3]+' '+last[5]+'.'})}
 add('times',`We have ${a} ${unit} of ${one} and ${b} times as many ${unit} of ${two}. How many ${unit} are there altogether?`,[a,'×',b,a*b,`Make ${b} copies of the first amount. That gives only the ${two}.`,unit+' of '+two],[a*b,'+',a,a*b+a,`Keep the original ${a} ${unit} of ${one} too. Both kinds count.`,unit])
 add('cost',`A box of ${d} ${food} costs $${c}. We need ${d*a} ${food}. How much will we spend?`,[d*a,'÷',d,a,`Group the ${food} into boxes of ${d}. Count boxes before dollars.`,'boxes'],[a,'×',c,a*c,`Each of the ${a} boxes costs $${c}. Count the same price for every box.`,'dollars'])
 add('left',`Share ${n} ${food} equally among ${d} tables without cutting any. How many per table? How many are left over?`,[n,'÷',d,a,`Give one to every table each round. Stop before there are fewer than ${d} for another round.`,'per table'],[n,'−',a*d,r,`${a} at each of ${d} tables uses ${a*d}. Take those from the starting pile. The remainder must be smaller than ${d}.`,'left over'])
 add('chain',`On Friday we sold ${t} ${food}. On Saturday we sold ${u} more than Friday. On Sunday we sold ${v} more than Saturday. How many did we sell on Sunday?`,[t,'+',u,t+u,'Start with Friday and include the increase to find Saturday.','on Saturday'],[t+u,'+',v,t+u+v,'Sunday grows from Saturday. Use Saturday’s answer as the new start.','on Sunday'])
 add('rest',`Of ${fmt(w)} treats, ${fmt(h)} are buns and ${j} are pies. The rest are ${food=='pies'?'scones':food}. How many treats are neither buns nor pies?`,[h,'+',j,h+j,'Put the two known parts together first.','known treats'],[w,'−',h+j,w-h-j,'Remove both known parts from the whole. The gap is the rest.','other treats'])
}
for(let o of bank){
 if(o.kind=='round')o.kind+=''+o.nums[1]
 if(o.parts||o.kind.startsWith('round'))continue
 let [a,b,c]=o.nums,op=({join:'+',groups:'×',share:'÷',pack:'÷',steps:'×'})[o.kind]||'−'
 o.parts=[[a,op,b,c!=null?a*b:o.answer,o.model,c!=null?'before giving away':'']]
 if(c!=null)o.parts.push([a*b,'−',c,o.answer,'You found the starting total. Take away what left.','remaining'])
}
const ordersForTicket=3
const state=JSON.parse(localStorage.getItem('madeleine1')||'null')||{stars:0,tokens:0,ordersTowardTicket:0,book:[],stats:{},seen:[],due:[],mute:false}
const save=()=>localStorage.setItem('madeleine1',JSON.stringify(state))
if(state.ordersTowardTicket==null){
 // Each unused ticket from the old reward system represents one solved order.
 state.ordersTowardTicket=state.tokens%ordersForTicket
 state.tokens=Math.floor(state.tokens/ordersForTicket)
 save()
}
const ticketProgress=()=>state.ordersTowardTicket+' of '+ordersForTicket+' orders toward your next ticket.'
let sound=new Audio(),last='',ctx
function speak(id){sound.pause();last=id;if(!state.mute&&id){sound.src='audio/'+id+'.mp3';sound.play().catch(()=>{})}}
function chime(ok=true){try{ctx??=new AudioContext();ctx.resume();if(state.mute)return;(ok?[523,659,784]:[330,294]).forEach((f,i)=>{let a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;a.frequency.value=f;a.connect(g).connect(ctx.destination);g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);a.start(t);a.stop(t+.3)})}catch{}}
let deliveryEnd=0
function header(){ $('top').innerHTML=(deliveryEnd?B('🛎 Serve','serve()'):B(document.body.className?'📋 Progress':'⌂ Bakery',document.body.className?'progress()':'home()'))+`<div class="pocket">⭐ ${state.stars} · 🎟️ ${state.tokens}</div>`+B(state.mute?'🔇':'🔊','state.mute=!state.mute;save();header();speak(last)')}
function page(html,home=false){document.body.className=home?'home':'';header();$('app').innerHTML=html;$('dust').innerHTML='';window.scrollTo(0,0);speak('')}
function sparkle(){ $('dust').innerHTML=Array.from({length:38},()=>`<i style="left:${Math.random()*97}%;--y:${Math.random()*95}%;animation-delay:${Math.random()}s">${document.body.className?'✦':pick(['🌸','✨','⭐'])}</i>`).join('')}
const panel=(title,body)=>page(`<section class="panel"><h2>${title}</h2>${body}</section>`),note=t=>`<div class="note"><i class="avatar"></i><div>${t}</div></div>`
function playAgain(){
 state.seen=[]
 save()
 start(0)
}
function replayButton(){return B('↻ Play again','playAgain()','replay')}
function home(){page(`<div class="switcher"><a href="../">🏛️ Museum</a><span aria-current="page">🍰 Chef Campbell</span></div><div class="script">Chef Campbell’s</div><h1>Enchanted<span>Patisserie</span></h1>${B('▶ Start baking',"menu();speak('welcome_01')",'rose')}<nav>${B('<b>📖</b>Lessons',"lessons();speak('welcome_02')")}${B('<b>🎂</b>Kitchen','kitchen()')}${B('<b>💌</b>My cakes','album()')}</nav>${state.seen.length||state.stars?replayButton():''}`,true);sparkle()}
function menu(){panel('Today’s orders',note('Solve '+ordersForTicket+' orders on your own to earn a decorating ticket. '+ticketProgress())+`<div class="cards">${['🍪|Cookie school','🌷|Two-step stories','🚂|Rounding rail','📚|Word problems','💫|Try again','🫖|Mixed tea party'].map((s,i)=>B('<b>'+s.replace('|','</b>'),'start('+i+')')).join('')}</div>`+(state.tokens?B('Use a ticket →','kitchen()','rose'):''))}
function lessons(){panel('Learn with Madeleine',note('Pick a worked example. Watch how the pieces fit, then try a fresh order.')+B('🌱 The kitchen garden · Listen & grow','garden()','mint')+'<div class="cards">'+bank.slice(0,40).map((o,i)=>B((i==2||i==36?'🔊 ':'')+types[o.kind]+'<small>'+o.nums.join(' · ')+'</small>','begin('+i+')')).join('')+'</div>')}
function progress(){panel('Campbell’s progress',note('First try without help / orders tried on this device. Guided examples don’t count. Tap any skill to practice it.')+'<div class="cards">'+Object.keys(types).map(k=>{let s=state.stats[k]||[0,0];return B(types[k]+'<small>'+s.join(' / ')+(state.due.includes(k)?' · review':'')+'</small>',"practice('"+k+"')")}).join('')+'</div>')}
function start(i){if(i==1)return stories();if(i==0)return begin(2);if(i==2)return panel('Rounding rail',note('Choose a station. Find the middle, then decide which end is closest.')+'<div class="cards">'+[10,100,1000].map((n,i)=>B('<b>🚂</b>Nearest '+fmt(n)+'<small>Watch and try</small>','begin('+[32,35,36][i]+')')).join('')+'</div>'+B('🔊 Hear the thousands example','begin(36)','mint'));practice(i==3?pick(Object.keys(types).slice(0,8)):i==4?state.due[0]||'times':pick(Object.keys(types)));if(i==5&&!tip())speak('guest_02')}
function practice(k){let all=bank.filter(o=>o.kind==k&&o.mode!='demo'),fresh=all.filter(o=>!state.seen.includes(o.id));begin(bank.indexOf(pick(fresh.length?fresh:all.filter(o=>o!=q))))}
let q,demo,part,step,help,miss,input,since,blocked,round,lo,mid,x,y,p,show,ticketEarned
function begin(i){q=bank[i];demo=q.mode=='demo';part=0;round=!q.parts;[x,y]=q.nums;lo=Math.floor(x/y)*y;mid=lo+y/2;help=demo;miss=false;show=false;ticketEarned=false;nextStep(demo?'example':round?'middle':extra.includes(q.kind)?'goal':'op');voice(0)}
function voice(i){if(['demo_03','demo_37'].includes(q.id))speak(q.voice[i])}
function nextStep(s){if(step=='example'&&s=='done'&&q.kind=='steps'){part=1}step=s;input='';blocked=false;since=Date.now();p=q.parts?.[part];render();if(!show&&['middle','goal'].includes(step))speak(tip())}
function bars(values){return '<div class="bars">'+values.map(n=>'<b class="'+(n=='?'?'missing':'')+'">'+n+'</b>').join('')+'</div>'}
function model(){
 if(round)return `<div class="track"><span class="train" style="left:${100*(x-lo)/y}%">🚂</span>${[lo,mid,lo+y].map((n,i)=>`<span class="stop" style="left:${50*i}%">${i==1&&step=='middle'&&!show?'?':fmt(n)}</span>`).join('')}</div>`
 let [a,op,b]=p
 if(op=='×'&&(a>10||q.kind=='times'))return 'Total ?'+bars(Array(b).fill(a));if(op=='×')return 'Total ?'+bars(Array(Math.min(a,10)).fill(b))+(q.id=='demo_03'?'<div class="pile">'+('<div class="tray">'+[0,1,2,3].map(i=>'<span style="animation-delay:'+i*.16+'s">🍪</span>').join('')+'</div>').repeat(3)+'</div>':'')
 if(op=='÷')return 'Total '+a+(q.kind=='share'?bars(Array(b).fill('?')):q.kind=='left'?bars([b+' × ?', 'left ?']):bars([b,'…',b])+'How many groups of '+b+'?')
 return op=='+'?'Total ?'+bars([a,b]):'Total '+a+bars([b,'?'])
}
const goals={times:['Both kinds together','Only the second kind'],cost:['Total dollars','Number of boxes'],chain:['Sunday’s sales','Saturday’s sales'],rest:['Treats outside both groups','Buns and pies combined'],left:['Each share and the leftovers','Just one share']}
function render(){
 let done=step=='done',example=step=='example',guided=show||demo||done,read=['demo_03','demo_37'].includes(q.id),story=q.q.replace(/ Which (operation|bar model).*$/,'').replace(/[\d,]*\d/g,m=>'<strong>'+m+'</strong>')
 let right='',hint=round?q.model:p[4],title=round?fmt(x)+' → nearest '+fmt(y):part?'Step 2 · '+q.parts[0][3]+' '+q.parts[0][5]:'Order slip'
 if(done){
  const title=demo?'Now you know how!':help?'You worked it out!':ticketEarned?'🎟️ Ticket earned!':'Order solved!'
  const progress=demo||ticketEarned?'':'<p class="badge">'+ticketProgress()+'</p>'
  const next=B(demo||help?'Try one on my own':'Next order','practice(q.kind)',ticketEarned?'mint':'rose')
  const decorate=ticketEarned?B('Decorate now','kitchen()','rose'):''
  right='<h3>'+title+'</h3><div class="equation">'+fmt(q.answer)+'</div>'+q.why+progress+decorate+next+B('More orders','menu()')+(demo?'':replayButton())
 }
 else if(example)right=(q.id=='demo_03'&&!show?'<h3>What counts the cookies?</h3><div class="two">'+B('3 + 4',"show=true;render();speak('coach_02')")+B('3 × 4',"nextStep('done');voice(2)")+'</div>':note(hint)+B('Show me why →',"nextStep('done');voice(2)",'mint'))
 else if(blocked)right='<div class="coach" role="alert"><h3>Let’s look again</h3>'+blocked+B('I’m ready to retry','retry()','mint')+'</div>'
 else if(step=='goal')right='<h3>What must your final answer tell us?</h3><div class="two">'+(q.id.charCodeAt(q.id.length-1)%2?[0,1]:[1,0]).map(i=>B(goals[q.kind][i],'check('+i+')')).join('')+'</div>'
 else if(step=='op')right='<h3>'+(q.parts.length>1&&!part?'What do we find first?':'Which equation fits?')+'</h3><div class="two">'+['+','−','×','÷'].map(op=>B(p[0]+' '+op+' '+p[2],"check('"+op+"')")).join('')+'</div>'
 else if(step=='rail')right='<h3>Which station wins?</h3><div class="two">'+[lo,lo+y].map(n=>B(fmt(n),'check('+n+')')).join('')+'</div>'
 else right='<h3>'+(round?'What’s halfway?':p.slice(0,3).join(' ')+' = ?')+'</h3><small>'+(round?'Between '+fmt(lo)+' and '+fmt(lo+y):p[5]||'Find the answer')+'</small><div class="equation" id="digits" aria-live="polite">＿</div><div class="pad">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(n=>B(n,"keyPad('"+n+"')",n=='✓'?'mint':'')).join('')+'</div>'
 page(`<div class="study"><section class="ticket"><div class="eyebrow">${title}${read?B('🔊','voice(0)','tiny'):''}</div><div class="story">${story}</div>${guided||round||step=='num'?'<div class="paper">'+model()+'</div>':''}${guided&&!example&&!done&&!blocked?note(hint):''}${!guided?B('💡 Show a clue','clue()','tiny'):''}</section><section class="ticket work">${right}${tip()?B('🔊 '+(show||step=='middle'||step=='goal'?'Listen again':'Hear a clue'),show||step=='middle'||step=='goal'?'speak(tip())':'clue()','tiny'):''}${read?B('▶ Listen again',done?'voice(2)':example||show?'voice(1)':'voice(0)','tiny'):''}</section></div>`)
}
function keyPad(n){if(n=='✓'){if(input)check(+input);return}input=n=='⌫'?input.slice(0,-1):(input+n).slice(0,6);$('digits').textContent=input||'＿'}
function report(ok,h=false){window.recordFamilyAnswer?.(types[q.kind]+' · '+({goal:'goal',middle:'halfway',rail:'round',op:'setup',num:'solve'})[step],(part+1)+'. '+q.q,ok,h,show&&!h,Date.now()-since)}
function reviewLater(){if(!state.due.includes(q.kind))state.due.push(q.kind);save()}
function clue(){report(false,true);reviewLater();help=show=true;render();speak(tip())}
function retry(){if(Date.now()<since+1400)return;nextStep(step)}
function strategy(){
 let [a,op,b,n]=p
 if(op=='×')return 'Count '+Math.min(a,b)+' equal jumps of '+Math.max(a,b)+'. '+Array.from({length:Math.min(a,b)},(_,i)=>(i+1)*Math.max(a,b)).join(' → ')+'.'
 if(op=='÷')return 'Count groups of '+b+'. '+n+' × '+b+' makes '+n*b+(a===n*b?'.':', leaving '+(a-n*b)+'.')
 if(op=='−')return 'Check by adding back. '+n+' + '+b+' gets you back to '+a+'.'
 let ones=b%10
 return b>10&&ones?'Break up '+b+'. Add '+(b-ones)+' to get '+(n-ones)+', then add '+ones+'.':'Check by taking away one part. '+n+' − '+b+' leaves '+a+'.'
}
function check(value){
 let correct=step=='goal'?0:round?step=='middle'?mid:q.answer:step=='op'?p[1]:p[3],ok=value===correct
 report(ok);chime(ok)
 if(!ok){
 reviewLater();help=miss=show=true;since=Date.now()
 blocked=step=='goal'?'That’s only part of the story. Read the last question again. We need '+goals[q.kind][0].toLowerCase()+'.':round?(step=='middle'?'Move half a jump from '+fmt(lo)+'. Add '+fmt(y/2)+'.':q.why):step=='op'?p[4]+' '+({'×':'Repeat equal groups. Multiply.','+':'Join the parts. Add.','−':'Find the gap. Subtract.','÷':'Split the total into equal groups. Divide.'})[p[1]]:strategy()+' '+p.slice(0,3).join(' ')+' = '+p[3]+(q.kind=='left'&&!part?' with '+q.answer+' left over.':'.')
 render();speak(tip());let btn=document.querySelector('.coach button');if(btn){btn.disabled=true;setTimeout(()=>btn.disabled=false,1450)}return
 }
 show=false
 if(step=='goal')return nextStep('op')
 if(step=='op')return nextStep('num')
 if(step=='middle')return nextStep('rail')
 if(!round&&part+1<q.parts.length){part++;return nextStep('op')}
 let k=q.kind,s=state.stats[k]??=[0,0];s[1]++;state.seen.push(q.id);state.due=state.due.filter(v=>v!=k)
 if(help)state.due.push(k)
 else{
  s[0]++
  state.stars++
  state.ordersTowardTicket++
  if(state.ordersTowardTicket===ordersForTicket){
   state.tokens++
   state.ordersTowardTicket=0
   ticketEarned=true
  }
 }
 save();nextStep('done');if(miss)speak('reward_03');if(!help)sparkle()
}
home()
function tip(){
 if(demo||step=='done')return ''
 if(round)return step=='middle'?'middle':'rail'
 if(step=='goal')return blocked?'check':'goal'
 if(extra.includes(q.kind))return q.kind+'_'+(part+1)
 return ''
}
function garden(stage=0){
 const clip=['garden_ask','garden_model','garden_explain'][stage]
 const plot=(icon,i)=>'<div style="animation-delay:'+i*.55+'s">'+('<i>'+icon+'</i>').repeat(7)+'</div>'
 page(`<div class="study"><section class="ticket"><div class="eyebrow">The kitchen garden</div><div class="story">A garden has <strong>7</strong> rows of carrots. There are <strong>4 times</strong> as many rows of beans. How many rows are there <strong>altogether</strong>?</div><div class="plot"><small>Each picture stands for one row.</small>${plot('🥕',0)}${stage?[0,1,2,3].map(i=>plot('🫛',i)).join(''):''}</div></section><section class="ticket work"><h3>${['What do we need?','Count the bean rows','Count both crops'][stage]}</h3>${note(['We want all the rows. Let’s start with the carrots.','Make four copies of seven. Count the beans by sevens.','Twenty-eight counts only the beans. Include the seven carrot rows too.'][stage])}<div class="equation">${['7 carrot rows','7 × 4 = 28 bean rows','28 + 7 = 35 rows'][stage]}</div>${B(['Grow the beans →','Add the carrots →','My turn →'][stage],stage<2?'garden('+(stage+1)+')':"practice('times')",'mint')}${B('🔊 Listen again',"speak('"+clip+"')",'tiny')}</section></div>`)
 speak(clip)
}
function stories(){
 panel('Two-step stories',B('🌱 Learn with the garden story','garden()','mint')+'<div class="cards">'+extra.map((k,i)=>B('<b>'+['🌷','📦','🍽️','📆','🥧'][i]+'</b>'+types[k],"practice('"+k+"')")).join('')+'</div>')
}
