const desserts=['🍰 Layer cake','🍩 Doughnut','🍪 Cookie'],flavors=['#ffd28a','#995136','#ff94aa','#91d1ac'],colors=['#fff9de','#ff588e','#643121','#96f5e7','#b695ff']
let pastry,base,ink,paths,canvas,pen,drag
function kitchen(){panel('The decorating kitchen',state.tokens?note('Pick a treat, choose a flavor and pipe your own design. One ticket starts a 30-second delivery. We’ll serve your treat when the bell rings.')+'<div class="cards">'+desserts.map((s,i)=>B('<b>'+s.slice(0,2)+'</b>'+s.slice(3),'bake('+i+')')).join('')+'</div>':note('Solve '+ordersForTicket+' orders on your own to open the kitchen. '+ticketProgress())+B('Get an order','menu()','rose'))}
let deliveryTimer
function tickDelivery(){
 clearTimeout(deliveryTimer)
 if(!deliveryEnd)return
 const ms=deliveryEnd-Date.now()
 if(ms<=0)return serve()
 const left=Math.ceil(ms/1000)
 $('countdown').textContent='🛎 Serving in '+left+'s'
 $('deliveryBar').value=left
 $('dispatch').dataset.soon=String(left<=5)
 deliveryTimer=setTimeout(tickDelivery,ms%1000||1000)
}
document.addEventListener('visibilitychange',tickDelivery)
window.addEventListener('pageshow',tickDelivery)
window.addEventListener('pagehide',()=>{if(deliveryEnd)serve()})
function bake(i){
 if(deliveryEnd||!state.tokens)return
 state.tokens--;save()
 deliveryEnd=Date.now()+30000
 pastry=i;base=0;ink=0;paths=[];drag=null;panel(desserts[i],'<div class="dispatch" id="dispatch"><strong id="countdown" role="timer"></strong><progress id="deliveryBar" max="30" aria-label="Time left"></progress></div><div class="tools">'+['Vanilla','Cocoa','Berry','Mint'].map((s,j)=>B(s,'base='+j+';paint()')).join('')+'</div><canvas width="960" height="600" id="cake"></canvas><small>Drag to pipe icing. Tap to place decorations.</small><div class="tools" id="inks">'+colors.map((c,j)=>B('<span style="color:'+c+';text-shadow:0 0 4px #563144">⬤</span>','tool('+j+')')).join('')+['🍓','🌸','🍒','⭐','🫐','🦋','🌈'].map((s,j)=>B(s,'tool('+(5+j)+')')).join('')+'</div><div class="row">'+B('↶ Undo','paths.pop();paint()')+B('Serve! 🎟️','serve()','rose')+'</div>')
 canvas=$('cake');pen=canvas.getContext('2d');tool(0);paint();tickDelivery();if(!i)speak('reward_10')
 canvas.onpointerdown=e=>{if(!deliveryEnd||Date.now()>=deliveryEnd)return serve();canvas.setPointerCapture(e.pointerId);drag={ink,pts:[]};paths.push(drag);move(e);chime()}
 canvas.onpointermove=e=>{if(drag&&drag.ink<5)move(e)}
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null
}
function move(e){if(!deliveryEnd||Date.now()>=deliveryEnd)return serve();let r=canvas.getBoundingClientRect();drag.pts.push([(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*600/r.height]);paint()}
function tool(n){ink=n;Array.from($('inks').children).forEach((el,i)=>el.className=n==i?'on':'')}
function paint(){
 if(!deliveryEnd||Date.now()>=deliveryEnd)return serve()
 let g=pen,f=flavors[base],oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 g.fillStyle='#bce3db';g.fillRect(0,0,960,600)
 for(let i=0;i<960;i+=80){g.fillStyle='#ffffff40';g.fillRect(i,0,40,600);g.fillRect(0,i,960,40)}
 oval(480,334,399,253,'#629e99');oval(480,320,399,253,'#fffaf0');oval(480,320,374,233,'#efc170');oval(480,320,367,227,'#ffe7e3')
 if(!pastry){for(let i=0;i<3;i++){let y=385-90*i;oval(480,y,300,126,'#9f5238');g.fillStyle=f;g.fillRect(180,y-75,600,75);oval(480,y-8,300,126,f);oval(480,y-74,300,126,'#fff6df');for(let j=-12;j<=12;j++)oval(480+j*23,y-80+128*Math.sqrt(1-(j/13)**2),24,24+12*Math.cos(j*4),'#fff6df')}}
 else{oval(480,327,316,226,'#ac5936');oval(480,305,316,226,f);if(pastry==1){oval(480,284,298,208,'#ffffff56');oval(480,296,97,68,'#ac5936');oval(480,309,88,55,'#ffe7e3')}else for(let j=1;j<42;j++)oval(480+43*Math.sqrt(j)*Math.cos(j*2.4),300+30*Math.sqrt(j)*Math.sin(j*2.4),13,10,'#633327')}
 for(let {ink:k,pts} of paths){let [x,y]=pts[0];if(k>=5){g.font='66px sans-serif';g.textAlign='center';g.fillText(['🍓','🌸','🍒','⭐','🫐','🦋','🌈'][k-5],x,y+22);continue}
 g.lineJoin=g.lineCap='round';for(let [dy,c,w] of [[6,'#64312155',25],[0,colors[k],24],[-6,'#ffffff70',6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-.1,y+dy);for(let [a,b] of pts)g.lineTo(a,b+dy);g.stroke()}}
}
function serve(){
 if(!deliveryEnd)return
 deliveryEnd=0
 clearTimeout(deliveryTimer)
 drag=null
 state.book.unshift(canvas.toDataURL('image/jpeg',.72))
 state.book.length=Math.min(12,state.book.length)
 save();album(true);sparkle();chime()
}
function album(delivered=false){panel(delivered?'🛎 Delivered!':'My pastry book',note(delivered?'Your customer has their treat. Ready for the next order?':state.book.length?'Your latest dozen treats. Every one earned with math!':'Your creations will appear here after you serve them.')+'<div class="row">'+B('Next order','menu()','rose')+replayButton()+'</div>'+'<div class="cards gallery">'+state.book.map((s,i)=>'<article><img alt="My dessert" src="'+s+'">⭐ No. '+(state.stars-state.tokens-i)+'</article>').join('')+'</div>')}
