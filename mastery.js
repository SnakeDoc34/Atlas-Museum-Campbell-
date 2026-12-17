(()=>{
const questions=[["A thermoscope moves when a room warms up. What can it tell you?","The room got warmer.","The room is exactly 72 degrees.","The room warmed up in ten minutes.","It shows a change in warmth without giving an exact temperature."],["Galileo saw mountains and craters on the Moon. Which idea did that challenge?","The Moon is perfectly smooth.","The Moon travels around Earth.","The Moon reflects sunlight.","Mountains rise and craters dip, so the surface is uneven."],["Through a telescope, which note records only an observation?","I see three dark circles.","Rocks made the circles.","The circles must be very old.","An observation tells what you notice. A cause or age is a guess here."],["Which model shows both orbits correctly?","Earth circles the Sun and the Moon circles Earth.","Earth circles the Moon and the Sun circles Earth.","The Sun and Moon both circle Earth.","Trace the smaller orbit around Earth, then the larger one around the Sun."],["A museum globe turns until Georgia faces away from a lamp. What has the model shown?","Night beginning in Georgia","A year ending on Earth","A new Moon forming","Earth spins. The side facing away from the Sun has night."],["A ball rolls across a table and slows down. What pushes against its motion where it touches the table?","Friction","Gravity alone","Sunlight","Friction between surfaces resists motion."],["A heavy ball and a light ball drop together from the same height with almost no air resistance. Which lands first?","They land together.","The heavy one.","The light one.","Gravity speeds both up at the same rate."],["Where should the Sun go in a model of the planets proposed by Copernicus?","At the center of the planetary orbits","Going around Earth","Going around the Moon","Copernicus placed the Sun at the center of his model."],["A star is six light-years away. What does six light-years measure?","Distance","The age of the star","The speed of light","A light-year is the distance light travels in one year."],["Why can we see the bright part of the Moon at night?","It reflects sunlight.","It makes sunlight.","It shines with heat from Earth.","Like a mirror, the Moon sends some light back toward us."],["The lit part is growing. Which phase comes after first quarter and before full Moon?","Waxing gibbous","Waning gibbous","Waxing crescent","Waxing means growing. Gibbous means more than half looks lit."],["A notebook says the shadow was shorter at noon than at nine. Which entry gives an explanation instead of another observation?","The Sun was higher, so the shadow shortened.","The noon shadow measured two feet.","The morning shadow reached the door.","An explanation gives a reason for what you see."],["Felix handed Mia the key. Which word is the indirect object?","Mia","Felix","key","Who received the key? Mia did."],["The guide gave Campbell a map. What is the direct object?","map","Campbell","guide","Ask what the guide gave. The map is the thing given."],["Ruth showed the visitors a fossil. Find the indirect object.","visitors","fossil","Ruth","Ask whom Ruth showed the fossil to."],["The careful guard walked quietly. Which word is an adjective?","careful","quietly","walked","Careful describes the guard, a noun."],["The guard quietly closed the gate. What job does quietly do?","Adverb","Adjective","Noun","It tells how the guard closed the gate."],["The glass glimmered like ice. What two things does this simile compare?","Glass and ice","Glass and light","Ice and water","Look on both sides of like to find the two things."],["Please bring the ledger here. What kind of sentence is this?","Imperative","Interrogative","Declarative","Even a polite request tells someone to do something."],["Which sentence is edited correctly?","Did Mia visit the museum on Friday?","Did Mia visit the museum on friday?","Did Mia visit the museum on Friday.","Capitalize the day and end a direct question with a question mark."]];
const read=()=>{const s=atlasMasteryProgress.read();return Array.isArray(s.a)?s:null};
const open=document.querySelector('#vaultOpen'), box=document.querySelector('#vault');
const subject=i=>i<12?'Science':'Grammar';
const score=a=>a.filter(x=>x===0).length;
const award=atlasMasteryProgress.reward;
function label(){
 const s=read();
 open.textContent='✦  '+(s?.a.length===20?'Review • '+s.xp+' Mastery XP':s?'Resume mastery • '+s.a.length+'/20':'Mastery Vault • Science + Grammar • Win 500 XP')
}
function show(){
 const s=read(),i=s?.a.length||0;
 box.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><strong>✦ MASTERY VAULT</strong><button class="quiet" id="vaultExit">Close</button></div>';
 box.querySelector('#vaultExit').onclick=()=>box.close();
 function add(tag,t,cls=''){const el=document.createElement(tag);el.textContent=t;el.className=cls;box.append(el);return el}
 async function save(d,expected){
 const saved=await atlasMasteryProgress.update(current=>{
  if(expected===undefined?Array.isArray(current.a):current.a?.length!==expected)return false;
  Object.assign(current,d);
 });
 label();show();return saved;
 }
 if(!s){
 add('h2','The final exhibit');
 add('p','12 science and 8 grammar questions. One try on this browser. Each locked answer stays saved, even if you close the museum.');
 add('p','20 correct earns 500 XP. 17–19 earns 100 XP. Below 17 earns 0 XP. Review your answers at the end.');
 add('button','Start my attempt','primary').onclick=()=>save(read()||{a:[],order:questions.map(()=>{let a=[0,1,2];for(let j=2;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a})})
 }else if(i===20){
 add('h2',score(s.a)+'/20 • '+score(s.a)*5+'%');
 add('p','Science '+score(s.a.slice(0,12))+'/12   •   Grammar '+score(s.a.slice(12))+'/8');
 add('strong',s.xp+' Mastery XP earned');
 add('p',atlasMasteryProgress.total()+' total Atlas Mastery XP');
 add('p',s.xp===500?'Perfect! Every exhibit unlocked.':'Your score is saved. Explore the clues you missed.');
 s.a.forEach((v,j)=>{if(v){const q=questions[j];add('hr','');add('h3',q[0]);add('p','You chose “'+q[v+1]+'”');add('strong',q[1]);add('p',q[4])}})
 }else{
 const q=questions[i],start=performance.now();let pick=null;
 add('p',subject(i)+'   •   '+(i+1)+' of 20');
 const bar=add('progress','');bar.max=20;bar.value=i;bar.style.width='100%';
 add('h3',q[0]);
 const buttons=s.order[i].map(v=>{const b=add('button',q[v+1],'clue-button');b.onclick=()=>{pick=v;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));lock.disabled=false};return b});
 const lock=add('button',i===19?'Lock and score':'Lock answer','primary');lock.disabled=true;
 lock.onclick=async()=>{
 if(pick===null||read()?.a.length!==i)return show();
 lock.disabled=true;const ms=performance.now()-start;
 s.a.push(pick);if(i===19)s.xp=award(score(s.a));
 if(await save(s,i))window.recordFamilyAnswer?.(subject(i),'Mastery · '+q[0],pick===0,false,false,ms);
 }
 }
 box.scrollTop=0;box.focus()
}
open.onclick=()=>{box.showModal();show()};label()
})();
