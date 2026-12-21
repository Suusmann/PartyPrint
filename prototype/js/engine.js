/* Independent, testable game rules. No DOM or storage dependency. */
(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.PP_ENGINE=e;})(typeof window==='object'?window:globalThis,function(){
'use strict';
function shuffled(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function mix(count, levels=[1,2,3,4,5]){
 if(!Number.isInteger(count)||count<1||count>25)throw Error('Bitte 1–25 Missionen pro Agent wählen.');
 const selected=[...new Set(levels)].sort((a,b)=>a-b);
 if(!selected.length||selected.some(d=>!Number.isInteger(d)||d<1||d>6))throw Error('Bitte mindestens eine Schwierigkeitsstufe wählen.');
 const base=Math.floor(count/selected.length),extra=count%selected.length;
 return [1,2,3,4,5,6].map(d=>{
   const i=selected.indexOf(d);
   return i<0?0:base+Number(i<extra);
 });
}
function missionFits(m,n){
 if(m.minPlayers)return n>=m.minPlayers;
 const t=m.t.toLowerCase();
 if(n<5&&(/vier andere|vier mitspieler|vier personen|vier freunde|drei andere.*vier|drei andere.*einen vier|drei.*ein weiterer|drei.*einen vierten/.test(t)))return false;
 if(n<4&&(/drei (andere|mitspieler|personen|freunde|leute|spieler)|zwei.*ein(en|em)? dritt/.test(t)))return false;
 if(n<3&&(/zwei (andere|mitspieler|personen|freunde|leute|spieler)|ein.*(ein|einen) zweiter|jemand.*ein anderer/.test(t)))return false;
 return true;
}
function allocateOne(player,pool,existing=[],rng=Math.random,{count=10,levels}={}){
 const name=String(player.name||'').trim();
 if(!name||name.length>32||existing.some(p=>p.name.toLocaleLowerCase('de')===name.toLocaleLowerCase('de')))throw Error('Bitte eindeutigen Namen mit 1–32 Zeichen eingeben.');
 const used=new Set(existing.flatMap(p=>p.items.map(m=>m.id)));
 const items=mix(count,levels).flatMap((needed,i)=>{
   if(!needed)return [];
   const d=i+1,unused=pool.filter(m=>m.d===d&&!used.has(m.id));
   if(unused.length<needed)throw Error('Nicht genug einzigartige Missionen für Schwierigkeit '+d);
   return shuffled(unused,rng).slice(0,needed);
 }).map(m=>({...m,points:missionPoints(m)}));
 return {...player,name,items:shuffled(items,rng)};
}
/* Nachschub: neue Missionen für eine Person, die alle ihre Missionen erledigt hat. Keine Mission doppelt am Abend. */
function refillItems(packs,pool,rng=Math.random,{count=10,levels}={}){
 const used=new Set(packs.flatMap(p=>p.items.map(m=>m.id)));
 return shuffled(mix(count,levels).flatMap((needed,i)=>{
  if(!needed)return [];
  const unused=pool.filter(m=>m.d===i+1&&!used.has(m.id));
  if(unused.length<needed)throw Error((i===5?'Hardcore':'Stufe '+(i+1))+' hat keine neuen Missionen mehr.');
  return shuffled(unused,rng).slice(0,needed);
 }).map(m=>({...m,points:missionPoints(m)})),rng);
}
function allocate(players,n,pool,rng=Math.random,levels){mix(n,levels);const out=[];for(const p of players)out.push(allocateOne(p,pool,out,rng,{count:n,levels}));return out;}
/* Stufe 1–5 zählt so viele Punkte wie die Stufe, Hardcore (6) zählt 10. */
function missionPoints(m){return m.d===6?10:m.d;}
function missionScore(items,done){return items.reduce((sum,m,i)=>sum+(done.includes(i)?missionPoints(m):0),0);}
/* caught[agentId][missionsIndex] = id der Person, die enttarnt hat. wrong[agentId] = falsche Verdächtigungen. */
function agentTotals(packs,results={},caught={},wrong={}){
 return packs.map(p=>{
   const own=missionScore(p.items,(results[p.id]||[]).filter(i=>!caught[p.id]?.[i]));
   const exposed=packs.reduce((sum,other)=>sum+(other.id===p.id?0:missionScore(other.items,other.items.map((_,i)=>i).filter(i=>caught[other.id]?.[i]===p.id))),0);
   const minus=wrong[p.id]||0;
   return {id:p.id,name:p.name,tone:p.tone,own,exposed,wrong:minus,points:Math.max(0,own+exposed-minus)};
 });
}
/* Der Maulwurf: ein Wortpaar, eine zufällige Person bekommt das andere Wort. */
function moleRound(players,pairs,used=[],rng=Math.random){
 if(players.length<3)throw Error('Der Maulwurf braucht mindestens 3 Spieler.');
 const all=pairs.map((_,i)=>i),fresh=all.filter(i=>!used.includes(i)),pool=fresh.length?fresh:all;
 const pair=pool[Math.floor(rng()*pool.length)],[word,moleWord]=shuffled(pairs[pair],rng);
 const start=Math.floor(rng()*players.length);
 return {pair,word,moleWord,moleId:players[Math.floor(rng()*players.length)].id,order:players.map((_,i)=>players[(start+i)%players.length].id)};
}
/* accused = Person mit den meisten Stimmen, null bei Gleichstand. */
function moleScores(players,moleId,accused){
 return Object.fromEntries(players.map(p=>[p.id,accused===moleId?(p.id===moleId?0:1):(p.id===moleId?2:0)]));
}
function awardRound(history,gameId,round,participants,roundScores){
 if(!gameId||!Number.isInteger(round)||round<1||!participants.length)throw Error('Ungültige Runde');
 const id=gameId+':'+round;
 if(history.some(r=>r.id===id))return history;
 const best=Math.max(0,...participants.map(p=>roundScores[p.id]||0));
 const winners=best>0?participants.filter(p=>(roundScores[p.id]||0)===best).map(p=>p.id):[];
 return [...history,{id,gameId,round,winners,award:3}];
}
function championshipRanking(participants,history){
 const points=new Map(participants.map(p=>[p.id,0]));
 for(const r of history)for(const id of r.winners)if(points.has(id))points.set(id,points.get(id)+r.award);
 return ranked(participants.map(p=>({id:p.id,name:p.name,tone:p.tone,points:points.get(p.id)})));
}
function ranked(list){const a=[...list].sort((a,b)=>b.points-a.points);return a.map((v,i)=>({...v,rank:i&&a[i-1].points===v.points?a.findIndex(x=>x.points===v.points)+1:i+1}));}
function cardDeck(data,id,rng=Math.random){const ids=id==='random'?data.games.filter(g=>g.id!=='random').map(g=>g.id):[id];return ids.flatMap(g=>shuffled((data.cards[g]||[]).map((c,i)=>({...c,gameId:g,id:g+'-'+i})),rng));}
/* Schon gespielte Karten nach vorn: gezogen wird vom Ende, also kommen neue zuerst. */
const cardKey=card=>card.gameId+':'+card.term;
function freshFirst(deck,seen){const known=new Set(seen);return [...deck.filter(c=>known.has(cardKey(c))),...deck.filter(c=>!known.has(cardKey(c)))];}
/* Merkt sich eine gespielte Karte. Ist ein Spiel komplett durch, beginnt es wieder von vorn. */
function markSeen(data,seen,card){
 const next=[...new Set([...seen,cardKey(card)])],own=next.filter(k=>k.startsWith(card.gameId+':'));
 const all=(data.cards[card.gameId]||[]).every(c=>own.includes(card.gameId+':'+c.term));
 return all?[...next.filter(k=>!k.startsWith(card.gameId+':')),cardKey(card)]:next;
}
/* Party-Bingo: 24 Ereignisse um das Freifeld in der Mitte (Feld 12). */
const BINGO_FREE=12;
/* taken: Felder, die schon auf anderen Karten stehen. Sie kommen nur dran, wenn die freien nicht reichen. */
function bingoCard(pool,rng=Math.random,taken=[]){const used=new Set(taken),mixed=shuffled(pool,rng),cells=[...mixed.filter(x=>!used.has(x)),...mixed.filter(x=>used.has(x))].slice(0,24);if(cells.length<24)throw Error('Zu wenige Bingo-Felder');cells.splice(BINGO_FREE,0,null);return cells;}
function bingoLine(marked){
 const on=new Set([...marked,BINGO_FREE]),n=[0,1,2,3,4];
 const lines=[...n.map(r=>n.map(c=>r*5+c)),...n.map(c=>n.map(r=>r*5+c)),n.map(i=>i*6),n.map(i=>4+i*4)];
 return lines.find(line=>line.every(i=>on.has(i)))||null;
}
const bingoPoints=place=>place?[5,3][place-1]||1:0;
/* Börse: Wer mehr wagt, gewinnt mehr. Schwere Missionen steigen überproportional, Bingo ist Glück und bringt wenig. */
/* Belohnungen in Euro, nach Schwierigkeit: Stufe 1–5 = 1, 2, 3, 5, 8 €, Hardcore 12 €. Bingo ist Glück: 4, 3, dann 2 €.
   Ein Abend bringt so in jedem Modus ähnlich viel: Vaganten ~6 Missionen ≈ 20 €, Classic 15–20 Punkte ≈ 15–20 €. */
const MISSION_PCT=[0,1,2,3,5,8,12];
const missionPct=m=>MISSION_PCT[m.d]||0;
const bingoPct=place=>place?[4,3][place-1]||2:0;
/* Börsenrisiko: Zwei normale Missionen pro Akte werden zur Wette. Wer sie einlöst, weiß vorher nicht, was passiert.
   Volltreffer (35 % Chance): eigene Aktie +2×, alle anderen wackeln (−1 € für den Markt).
   Börsencrash (25 %): alle Kurse fallen um 2–5 €.  Absturz (25 %): nur die eigene Aktie fällt um 3–6 €.
   Rallye (15 %): eigene Aktie +1×, alle Kurse +2 €. Im Vergleich zu den anderen lohnt sich das Risiko knapp. */
function markRisk(items,rng=Math.random,count=2){
 const open=shuffled(items.map((m,i)=>i).filter(i=>items[i].d<6),rng).slice(0,count);
 return items.map((m,i)=>open.includes(i)?{...m,risk:true}:m);
}
function riskOutcome(mission,rng=Math.random){
 const base=missionPct(mission),roll=rng(),span=(lo,hi)=>lo+Math.round(rng()*(hi-lo));
 if(roll<.35)return {kind:'win',own:base*2,all:-1,text:'Risiko geglückt: {n} räumt ab, der Rest der Börse wackelt.'};
 if(roll<.6)return {kind:'crash',own:0,all:-span(2,5),text:'Börsencrash! {n} hat zu hoch gepokert, alle Kurse fallen.'};
 if(roll<.85)return {kind:'fall',own:-span(3,6),all:0,text:'Risiko geplatzt: Die Aktie von {n} stürzt ab.'};
 return {kind:'rally',own:base,all:2,text:'{n} löst eine Rallye aus, alle Kurse steigen.'};
}
/* Silvester-Börse. Der Kurs ist eine reine Funktion der Zeit: Startwert 0 € + alle Ereignisse in Euro + kleine Schwankung.
   Feste Euro-Beträge statt Prozent: Dieselbe Leistung ist für alle gleich viel wert, egal wie hoch der Kurs schon ist.
   Das Feld pct eines Ereignisses ist deshalb ein Euro-Betrag (historischer Name). Kein Kurs fällt unter 0 €. Die Schwankung ist bei kleinen Kursen kleiner, damit 0 € auch 0 € bleibt. */
const MARKET={start:0,floor:0,classicPoint:1,cooldown:5*60000,firstNews:10*60000,newEvening:12*3600000};
/* Dieselbe Person ist in allen Spielmodi dieselbe Aktie: Es zählt der Name. */
const stockId=name=>String(name).trim().toLocaleLowerCase('de');
const CODE_CHARS='BCDFGHJKLMNPQRSTVWXZ23456789';
function missionCodes(items,existing=[],rng=Math.random){
 const used=new Set(existing.flatMap(p=>p.items.map(m=>m.code)));
 return items.map(m=>{let code;do{code=Array.from({length:4},()=>CODE_CHARS[Math.floor(rng()*CODE_CHARS.length)]).join('');}while(used.has(code));used.add(code);return {...m,code};});
}
/* Leichtes Wackeln der Kurve. Hängt am Zufall-Schalter: aus = die Börse bewegt sich nur durch echte Ereignisse. */
const NOISE={on:true};
function marketNoise(id,t){
 if(!NOISE.on)return 0;
 let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))%9973;
 return .4*Math.sin(t/41000+h)+.35*Math.sin(t/173000+h*1.7)+.35*Math.sin(t/611000+h*2.3);
}
/* joined: Meldungen von vor dem Eintragen zählen für eine neue Aktie nicht. */
function bookedPrice(id,events,t,joined){
 return events.reduce((v,e)=>e.at<=t&&e.at>=joined&&(e.agent===null||e.agent===id)?Math.max(MARKET.floor,v+e.pct):v,MARKET.start);
}
function marketPrice(id,events,t,joined=0){
 const base=bookedPrice(id,events,t,joined);
 return Math.max(MARKET.floor,base+marketNoise(id,t)*Math.min(1,Math.max(0,base-MARKET.floor)/5));
}
/* Prüft einen Missions- oder Bingocode. Ein Code gilt einmal, pro Person höchstens alle 5 Minuten. */
/* by = Name der Person, die enttarnt hat: Der Code der enttarnten Mission wird dann für sie gebucht (fester Betrag, ohne Risiko, ohne Sperre). */
function redeemCode(packs,events,input,now,rng=Math.random,by=null){
 const code=String(input||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const pack=packs.find(p=>p.items.some(m=>m.code&&m.code===code));
 if(!pack)return {error:'unknown'};
 if(events.some(e=>e.code===code))return {error:'used',pack};
 const mission=pack.items.find(m=>m.code===code);
 if(mission.locked)return {error:'locked',pack};
 if(by!=null){
  if(mission.type==='bingo')return {error:'notMission',pack};
  const who=String(by).trim();
  if(!who||stockId(who)===stockId(pack.name))return {error:'self',pack};
  return {pack,event:{at:now,type:'caught',agent:stockId(who),from:stockId(pack.name),code,pct:missionPct(mission),text:`${who} hat ${String(pack.name).trim()} enttarnt.`}};
 }
 const next=nextRedeem(stockId(pack.name),events);
 if(now<next)return {error:'wait',pack,next};
 if(mission.risk){
  const r=riskOutcome(mission,rng),agent=stockId(pack.name),text=r.text.replace('{n}',String(pack.name).trim());
  const pct=v=>(v>0?'+':v<0?'−':'±')+Math.abs(v)+' €';
  const detail=[r.own?`${String(pack.name).trim()} ${pct(r.own)}`:'',r.all?`alle ${pct(r.all)}`:''].filter(Boolean).join(', ');
  const extra=r.all?[{at:now,type:'risk',agent:null,risk:code,pct:r.all,text}]:[];
  return {pack,risk:r.kind,extra,event:{at:now,type:'risk',agent,code,pct:r.own,outcome:r.kind,text:`${text} (${detail})`}};
 }
 return {pack,event:{at:now,type:mission.type||'code',agent:stockId(pack.name),code,pct:mission.pct??missionPct(mission),...(mission.text&&{text:mission.text})}};
}
/* Der Aufholbonus hängt an einer Missionsbuchung und kann mit ihr zurückgenommen werden. */
function catchUpBonus(stocks,events,mission,rng=Math.random){
 if(!['code','risk'].includes(mission.type)||mission.pct<=0)return null;
 const leader=stocks.find(s=>s.id===mission.agent);
 if(!leader)return null;
 const missions=events.filter(e=>(e.type==='code'||e.type==='risk')&&e.code&&e.at<=mission.at);
 const count=s=>missions.filter(e=>e.agent===s.id&&e.at>=s.joined).length;
 const completed=count(leader);
 if(completed<6||events.some(e=>e.balanceFrom===leader.id&&e.at>=leader.joined))return null;
 const price=s=>bookedPrice(s.id,events,mission.at,s.joined);
 const lead=price(leader);
 const eligible=stocks.filter(s=>{
  if(s.id===leader.id||!s.modes.includes('vag')||Math.round((lead-price(s))*100)<1200)return false;
  const done=count(s);
  return done>0&&done<completed;
 });
 if(!eligible.length||rng()>=.3)return null;
 const target=eligible[Math.floor(rng()*eligible.length)];
 return {at:mission.at,type:'balance',agent:target.id,pct:2,balanceCode:mission.code,balanceFrom:leader.id,
  text:`${target.name} bekommt einen Aufholbonus nach einer Mission von ${leader.name}.`};
}
function nextRedeem(id,events){return Math.max(0,...events.filter(e=>e.code&&e.type!=='caught'&&e.agent===id).map(e=>e.at+MARKET.cooldown));}
/* Live-Aktionen auf dem Fernseher: Blitz-Duell und Auktion, alles in festen Euro-Beträgen. */
const LIVE={duelMs:3*60000,duelStake:3,duelPenalty:1,auctionMs:90000,sealedMs:3*60000,auctionClaim:5*60000,maxBid:20,every:[20*60000,35*60000],
 factors:[[0,.2],[1,.3],[2,.3],[3,.2]], cash:{min:2,max:14,maxBid:8}, shares:{min:20,max:70,minSupply:200,maxSupply:5000,lowCap:6,threshold:10,highCap:50}};
const euro=v=>(v<0?'−':'')+Math.abs(v).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const round2=v=>Math.round(v*100)/100;
function stockPrice(stocks,events,id,t){const s=stocks.find(x=>x.id===id);return marketPrice(id,events,t,s?s.joined:0);}
function pickDuel(stocks,events,rng=Math.random){
 if(stocks.length<2)return null;
 const duels=events.filter(e=>e.type==='duel'),count=id=>duels.filter(e=>e.agent===id).length;
 const last=duels.length?new Set(duels.filter(e=>e.grp===duels[duels.length-1].grp).map(e=>e.agent)):new Set();
 const order=shuffled(stocks,rng).sort((x,y)=>count(x.id)-count(y.id));
 const a=order[0],b=order.slice(1).find(s=>!(last.has(a.id)&&last.has(s.id)))||order[1];
 return [a.id,b.id];
}
function auctionFactor(rng=Math.random){let r=rng();for(const [f,p] of LIVE.factors){if(r<p)return f;r-=p;}return 1;}
function shareAvailability(events,issuer,totalShares){
 const sold=events.reduce((sum,e)=>sum+(e.holding?.issuer===issuer?e.holding.shares:0),0);
 return Math.max(0,totalShares-sold);
}
function shareOffers(stocks,events,now,rng){
 const terms=LIVE.shares;
 const prices=stocks.map(s=>({id:s.id,total:s.totalShares,price:round2(bookedPrice(s.id,events,now,s.joined??0))}));
 const budgets=prices.map(p=>p.price).filter(price=>price>0).sort((a,b)=>a-b);
 if(budgets.length<2)return [];
 const lowest=Math.min(...prices.map(p=>p.price));
 const cap=lowest>=terms.threshold?Math.min(terms.highCap,lowest):round2(Math.min(terms.lowCap,Math.max(.25,budgets[(budgets.length-1)>>1]*.75)));
 return prices.flatMap(({id,total,price})=>{
  if(price<=0)return [];
  const minimumValue=Math.min(.5,cap*.1,price*.15);
  const lo=total??Math.max(terms.minSupply,Math.ceil(terms.min*(price+cap)/cap));
  const hi=total??Math.min(terms.maxSupply,Math.floor(terms.max*price/minimumValue));
  if(hi<lo)return [];
  const totalShares=total??(lo+Math.floor(rng()*(hi-lo+1)));
  const min=Math.max(terms.min,Math.ceil(minimumValue*totalShares/price));
  const max=Math.min(terms.max,shareAvailability(events,id,totalShares),Math.floor(cap*totalShares/(price+cap)+1e-8));
  return max<min?[]:[{issuer:id,totalShares,cap,min,max}];
 });
}
function shareValue(stocks,events,offer,now){
 const stock=stocks.find(s=>s.id===offer.issuer);
 return round2(bookedPrice(offer.issuer,events,now,stock?.joined??0)*offer.shares/offer.totalShares);
}
function portfolio(stocks,events,owner,now){
 const lots=new Map();
 for(const event of events){
  if(event.at>now||event.agent!==owner||!event.holding)continue;
  const {issuer,shares,totalShares}=event.holding;
  const lot=lots.get(issuer)||{issuer,shares:0,totalShares};
  lot.shares+=shares;
  lots.set(issuer,lot);
 }
 return [...lots.values()].map(lot=>({...lot,value:shareValue(stocks,events,lot,now)}));
}
const portfolioTotal=(stocks,events,owner,now)=>round2(portfolio(stocks,events,owner,now).reduce((sum,lot)=>sum+lot.value,0));
const auctionLimit=live=>live.offer?live.offer.cap:live.prizeKind==='cash'?LIVE.cash.maxBid:LIVE.maxBid;
function startLive(kind,stocks,events,games,now,rng=Math.random,sealed=false,prizeMode='factor'){
 const id=kind+'-'+now;
 if(kind==='duel'){const pair=pickDuel(stocks,events,rng);if(!pair)return null;
  return {id,kind,start:now,end:now+LIVE.duelMs,a:pair[0],b:pair[1],game:games[Math.floor(rng()*games.length)]};}
 const pool=prizeMode==='shares'||prizeMode==='mixed'?shareOffers(stocks,events,now,rng):[];
 const modes=pool.length?['factor','cash','shares']:['factor','cash'];
 const mode=prizeMode==='mixed'?modes[Math.floor(rng()*modes.length)]:prizeMode;
 if(mode==='shares'&&!pool.length)return null;
 const selected=mode==='shares'?pool[Math.floor(rng()*pool.length)]:null;
 const offer=selected?{issuer:selected.issuer,totalShares:selected.totalShares,cap:selected.cap,shares:selected.min+Math.floor(rng()*(selected.max-selected.min+1))}:null;
 const prize=offer?{offer}:mode==='cash'
  ?{prizeKind:'cash',reward:LIVE.cash.min+Math.floor(rng()*(LIVE.cash.max-LIVE.cash.min+1))}
  :{factor:auctionFactor(rng)};
 return {id,kind,start:now,end:now+(sealed?LIVE.sealedMs:LIVE.auctionMs),...(sealed?{sealed:true,bids:{}}:{}),...prize};
}
/* Duell: Der Gewinner bekommt feste 3 € vom Verlierer (höchstens, was der Verlierer hat). */
function duelResult(live,winner,stocks,events,now){
 if(winner!==live.a&&winner!==live.b)return {error:'player'};
 const loser=winner===live.a?live.b:live.a,pl=stockPrice(stocks,events,loser,now);
 const stake=round2(Math.max(0,Math.min(LIVE.duelStake,pl-MARKET.floor))),name=id=>stocks.find(s=>s.id===id)?.name||id;
 const text=`${name(winner)} gewinnt das Duell gegen ${name(loser)}: ${euro(stake)} wandern rüber.`;
 return {stake,events:[{at:now,type:'duel',outcome:'win',lead:true,grp:live.id,agent:winner,pct:stake,euro:stake,text},
  {at:now,type:'duel',outcome:'loss',grp:live.id,agent:loser,pct:-stake,euro:-stake,text}]};
}
function duelTimeout(live,stocks,now,declined=false){
 const name=id=>stocks.find(s=>s.id===id)?.name||id;
 const reason=declined?'Duell abgelehnt':'Annahmefrist abgelaufen';
 const text=`${reason}: ${name(live.a)} und ${name(live.b)} verlieren je bis zu ${euro(LIVE.duelPenalty)}.`;
 return [live.a,live.b].map((agent,i)=>({at:now,type:'duel',outcome:declined?'declined':'timeout',...(i?{}:{lead:true}),grp:live.id,agent,pct:-LIVE.duelPenalty,text}));
}
/* Nur das Höchstgebot wird bezahlt. Beim Aktienpaket fließt es an den Verkäufer. */
const bidMax=(live,stocks,events,id,now)=>{
 if(!live.offer)return Math.max(0,Math.min(auctionLimit(live),Math.floor(stockPrice(stocks,events,id,now)-MARKET.floor)));
 const buyer=stocks.find(s=>s.id===id);
 const amount=Math.max(0,bookedPrice(id,events,now,buyer?.joined??0)-MARKET.floor);
 const {issuer,shares,totalShares,cap}=live.offer;
 const stock=stocks.find(s=>s.id===issuer);
 if(!stock)return 0;
 const quote=bookedPrice(issuer,events,now,stock.joined??0);
 const max=Math.min(cap,amount,cap*totalShares/shares-quote);
 return Math.max(0,Math.floor(max*100+1e-8)/100);
};
function auctionResult(live,winner,bid,stocks,events,now){
 const offer=live.offer,s=stocks.find(x=>x.id===winner);
 if(!s||winner===offer?.issuer)return {error:'player'};
 bid=round2(Number(String(bid).replace(',','.')));
 const max=bidMax(live,stocks,events,winner,now);
 if(!(bid>0))return {error:'bid'};
 if(bid>max)return {error:'max',max};
 const entry={at:now,type:'auction',grp:live.id};
 if(offer){
  const seller=stocks.find(x=>x.id===offer.issuer);
  if(!seller||shareAvailability(events,offer.issuer,offer.totalShares)<offer.shares)return {error:'offer'};
  const text=`${s.name} kauft ${offer.shares} Anteile von ${seller.name} für ${euro(bid)}. ${seller.name} erhält das Gebot.`;
  return {net:-bid,event:{...entry,outcome:'shares',lead:true,agent:winner,pct:-bid,euro:-bid,bid,holding:{...offer},text},
   extra:[{...entry,outcome:'sale',agent:seller.id,pct:bid,euro:bid,text}]};
 }
 const cash=live.prizeKind==='cash',reward=cash?live.reward:round2(bid*live.factor);
 const net=round2(reward-bid),prize=cash?`Prämie ${euro(reward)}`:`×${live.factor}`;
 const text=`${s.name} ersteigert den Umschlag für ${euro(bid)}. Drin: ${prize}, also ${net>0?'+':''}${euro(net)}.`;
 return {net,event:{...entry,outcome:cash?'cash':'x'+live.factor,lead:true,agent:winner,pct:net,euro:net,bid,
  ...(cash?{reward}:{factor:live.factor}),text}};
}
/* Verdeckte Auktion: Jede Person gibt am Laptop geheim ein Gebot ab (neu abgeben überschreibt).
   Am Ende gewinnt das höchste Gebot, bei Gleichstand das frühere. Gebote über dem, was jemand inzwischen hat,
   werden auf das Mögliche gekürzt. Alle Gebote werden in der Meldung aufgedeckt. */
function sealedBid(live,id,bid,stocks,events,now){
 if(now>=live.end)return {error:'closed'};
 if(id===live.offer?.issuer||!stocks.some(s=>s.id===id))return {error:'player'};
 bid=round2(Number(String(bid).replace(',','.')));
 if(!(bid>0))return {error:'bid'};
 const max=bidMax(live,stocks,events,id,now);if(bid>max)return {error:'max',max};
 return {live:{...live,bids:{...live.bids,[id]:{v:bid,at:now}}}};
}
function sealedResult(live,stocks,events,now){
 const name=id=>stocks.find(s=>s.id===id)?.name||id;
 const bids=Object.entries(live.bids||{}).filter(([id])=>id!==live.offer?.issuer&&stocks.some(s=>s.id===id))
  .map(([id,b])=>({id,v:Math.min(b.v,bidMax(live,stocks,events,id,now)),at:b.at})).filter(b=>b.v>0)
  .sort((x,y)=>y.v-x.v||x.at-y.at);
 if(!bids.length)return null;
 const w=bids[0],r=auctionResult(live,w.id,w.v,stocks,events,now);if(r.error)return null;
 r.event.text+=' Gebote: '+bids.map(b=>`${name(b.id)} ${euro(b.v)}`).join(', ')+'.';
 r.event.bids=bids.length;return r;
}
/* Händler: Unbekannte kaufen und verkaufen kleine Anteile, damit immer Bewegung ist.
   Regeln, damit es fair bleibt:
   - jeder Handel bewegt nur 0,20–1 €, und pro Person bleibt die Summe aller Händler (die „Stimmung“) innerhalb der eingestellten Spanne (Standard ±3 €)
   - ist jemand im Plus, wird eher verkauft, im Minus eher gekauft; der Spitzenreiter wird eher verkauft, der Letzte eher gekauft
   - nie zweimal hintereinander dieselbe Aktie, keine Händler-Kennung doppelt
   - Ruhe während Duell oder Auktion und 2 Minuten nach Crash, Duell, Auktion oder eingelöstem Code */
const TRADE={every:[60000,180000],min:.2,max:1,cap:3,caps:{soft:1.5,normal:3,strong:5},quiet:120000};
const TRADE_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ';
function marketTrade(stocks,events,now,rng=Math.random,live=null,cap=TRADE.cap){
 if(stocks.length<2||live)return null;
 if(events.some(e=>now-e.at<TRADE.quiet&&(e.code||e.grp||e.type==='risk')))return null;
 const trades=events.filter(e=>e.type==='trade'),last=trades[trades.length-1];
 const net=id=>trades.filter(e=>e.agent===id).reduce((v,e)=>v+e.pct,0);
 const ranks=ranked(stocks.map(s=>({id:s.id,points:Math.round(stockPrice(stocks,events,s.id,now)*100)})));
 const pool=stocks.filter(s=>!last||s.id!==last.agent);
 const s=pool[Math.floor(rng()*pool.length)],n=net(s.id),rank=ranks.find(r=>r.id===s.id).rank;
 let buy=.5-n/(cap*2)*.8;
 if(rank===1)buy-=.15;if(rank===stocks.length)buy+=.15;
 buy=Math.min(.9,Math.max(.1,buy));
 const dir=rng()<buy?1:-1;
 const joined=s.joined??0;
 const price=bookedPrice(s.id,events,now,joined);
 const earned=bookedPrice(s.id,events.filter(e=>e.type!=='trade'),now,joined);
 // Vergleiche gebuchte Kurse, da ein Verkauf an der Nullgrenze weniger als seinen Betrag bewegen kann.
 const effect=round2(price-earned);
 let pct=Math.round((TRADE.min+rng()*(TRADE.max-TRADE.min))*10)/10;
 pct=round2(Math.min(pct,cap-dir*n,cap-dir*effect,dir<0?price-MARKET.floor:pct));
 if(pct<.1)return null;
 const used=new Set(trades.map(e=>e.trader));let trader;
 do{trader=Array.from({length:3},()=>TRADE_CHARS[Math.floor(rng()*TRADE_CHARS.length)]).join('')+'-'+(100+Math.floor(rng()*900));}while(used.has(trader));
 const shares=Math.round(pct*(30+rng()*40));
 return {at:now,type:'trade',agent:s.id,trader,shares,pct:dir*pct,text:`${trader} ${dir>0?'kauft':'verkauft'} ${shares} Anteile von ${s.name}`};
}
/* Zahlen für das Neujahrsorakel. */
function eveningStats(stocks,events,id,now){
 const joined=stocks.find(s=>s.id===id)?.joined??0;
 const history=events.filter(e=>e.at>=joined&&e.at<=now&&(e.agent===null||e.agent===id));
 const own=history.filter(e=>e.agent===id),price=stockPrice(stocks,events,id,now);
 const times=new Set(history.map(e=>e.at));
 let best=Math.max(MARKET.start,price);
 for(const at of times)best=Math.max(best,bookedPrice(id,history,at,joined));
 const depot=portfolioTotal(stocks,events,id,now);
 const ranks=ranked(stocks.map(s=>({id:s.id,points:Math.round((stockPrice(stocks,events,s.id,now)+portfolioTotal(stocks,events,s.id,now))*100)})));
 const bingo=events.filter(e=>e.type==='bingo');
 return {price:round2(price),depot,change:round2(price-MARKET.start),rank:ranks.find(r=>r.id===id)?.rank||0,of:stocks.length,
  missions:own.filter(e=>e.type==='code'||e.type==='risk').length,risks:own.filter(e=>e.type==='risk').map(e=>e.outcome),
  bingo:bingo.findIndex(e=>e.agent===id)+1,classic:Math.round(own.filter(e=>e.type==='classic').reduce((v,e)=>v+e.pct,0)),
  duelsWon:own.filter(e=>e.type==='duel'&&e.outcome==='win').length,duelsLost:own.filter(e=>e.type==='duel'&&e.outcome==='loss').length,
  duelsSkipped:own.filter(e=>e.type==='duel'&&(e.outcome==='timeout'||e.outcome==='declined')).length,auctions:own.filter(e=>e.type==='auction'&&Number.isFinite(e.factor)).map(e=>e.factor),
  best:round2(best)};
}
/* Eilmeldung: jede dritte trifft alle. Sonst ist dran, wer am seltensten dran war, und Plus und Minus gleichen sich aus. */
/* Trägt Personen eines Spielmodus als Aktien ein. Nach 12 Stunden ohne Bewegung beginnt ein neuer Börsenabend. */
function joinMarket(market,names,mode,now){
 const latest=Math.max(0,...market.stocks.map(s=>s.joined),...market.events.map(e=>e.at));
 const stale=market.stocks.length&&now-latest>MARKET.newEvening;
 const next=stale||!market.stocks.length?{stocks:[],events:[],nextNews:now+MARKET.firstNews}:{...market,stocks:market.stocks.map(s=>({...s}))};
 for(const name of names){
  const id=stockId(name),known=next.stocks.find(s=>s.id===id);
  if(!known)next.stocks.push({id,name:String(name).trim(),joined:now,modes:[mode]});
  else if(!known.modes.includes(mode))known.modes=[...known.modes,mode];
 }
 return next;
}
/* Ein Spielmodus wurde zurückgesetzt: Wer nur dort mitspielte, verschwindet von der Börse. */
function leaveMarket(market,mode){
 const stocks=market.stocks.map(s=>({...s,modes:s.modes.filter(m=>m!==mode)})).filter(s=>s.modes.length);
 return stocks.length?{...market,stocks}:{stocks:[],events:[],nextNews:0};
}
function marketNews(packs,events,news,now,rng=Math.random){
 const past=events.filter(e=>e.type==='news'),pick=list=>list[Math.floor(rng()*list.length)];
 const fresh=(list,text)=>{const seen=past.map(e=>e.key),left=list.filter(x=>!seen.includes(text(x)));return pick(left.length?left:list);};
 if(past.length%3===2||packs.length<2){const [text,v]=fresh(news.market,x=>x[0]),pct=Array.isArray(v)?v[0]+Math.round(rng()*(v[1]-v[0])):v;return {at:now,type:'news',agent:null,key:text,text,pct};}
 const own=id=>past.filter(e=>e.agent===id),least=Math.min(...packs.map(p=>own(p.id).length));
 const pack=pick(packs.filter(p=>own(p.id).length===least)),last=own(pack.id);
 const open=last.length%2?last[last.length-1]:null;
 const up=open?open.pct<0:rng()<.5,key=fresh(up?news.up:news.down,x=>x);
 const size=open?Math.abs(open.pct):pick([2,3,5]);
 return {at:now,type:'news',agent:pack.id,key,text:key.replace('{n}',pack.name),pct:up?size:-size};
}
return {NOISE,MARKET,LIVE,TRADE,marketTrade,euro,stockPrice,pickDuel,auctionFactor,startLive,duelResult,duelTimeout,auctionLimit,auctionResult,shareValue,portfolio,portfolioTotal,sealedBid,sealedResult,eveningStats,stockId,joinMarket,leaveMarket,missionCodes,marketPrice,redeemCode,catchUpBonus,nextRedeem,marketNews,freshFirst,markSeen,bingoCard,bingoLine,bingoPoints,bingoPct,missionPct,markRisk,riskOutcome,agentTotals,missionPoints,moleRound,moleScores,shuffled,mix,allocate,allocateOne,refillItems,missionScore,ranked,cardDeck,missionFits,awardRound,championshipRanking};
});
