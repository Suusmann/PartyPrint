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
   Volltreffer (35 % Chance): eigene Aktie +3× und 2 € extra, alle anderen wackeln (−1 € für den Markt).
   Börsencrash (25 %): alle Kurse fallen um 2–5 €.  Absturz (25 %): nur die eigene Aktie fällt um 3–6 €.
   Rallye (15 %): eigene Aktie +1×, alle Kurse +2 €. Im Vergleich zu den anderen lohnt sich das Risiko knapp. */
function markRisk(items,rng=Math.random,count=2){
 const open=shuffled(items.map((m,i)=>i).filter(i=>items[i].d<6),rng).slice(0,count);
 return items.map((m,i)=>open.includes(i)?{...m,risk:true}:m);
}
/* Strafen, einzeln abschaltbar (Einstellungen → Spielmodi). Aus heißt: Niemand verliert dadurch Geld. */
const RULES={riskLoss:true,duelLoss:true,auctionBlank:true,autoLoss:true};
function riskOutcome(mission,rng=Math.random){
 const base=missionPct(mission),roll=rng(),span=(lo,hi)=>lo+Math.round(rng()*(hi-lo));
 if(!RULES.riskLoss){
  if(roll<.35)return {kind:'win',own:base*3+2,all:0,text:'Risiko geglückt: {n} räumt ab.'};
  if(roll<.85)return {kind:'safe',own:base,all:0,text:'Kein Volltreffer, aber auch kein Verlust: {n} bekommt den normalen Gewinn.'};
 }
 if(roll<.35)return {kind:'win',own:base*3+2,all:-1,text:'Risiko geglückt: {n} räumt ab, der Rest der Börse wackelt.'};
 if(roll<.6)return {kind:'crash',own:0,all:-span(2,5),text:'Börsencrash! {n} hat zu hoch gepokert, alle Kurse fallen.'};
 if(roll<.85)return {kind:'fall',own:-span(3,6),all:0,text:'Risiko geplatzt: Die Aktie von {n} stürzt ab.'};
 return {kind:'rally',own:base,all:2,text:'{n} löst eine Rallye aus, alle Kurse steigen.'};
}
/* Silvester-Börse. Der Kurs ist eine reine Funktion der Zeit: Startwert 0 € + alle Ereignisse in Euro + kleine Schwankung.
   Feste Euro-Beträge statt Prozent: Dieselbe Leistung ist für alle gleich viel wert, egal wie hoch der Kurs schon ist.
   Das Feld pct eines Ereignisses ist deshalb ein Euro-Betrag (historischer Name). Kein Kurs fällt unter 0 €. Die Schwankung ist bei kleinen Kursen kleiner, damit 0 € auch 0 € bleibt. */
const MARKET={start:0,floor:0,classicPoint:1,cooldown:5*60000,firstNews:10*60000,newEvening:12*3600000,freeEnd:30*60000};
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
function redeemCode(packs,events,input,now,rng=Math.random,by=null,end=Infinity){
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
 const next=nextRedeem(stockId(pack.name),events,end);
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
/* end = Börsenschluss. In der letzten halben Stunde gibt es keine Sperre mehr, damit alle ihre Codes loswerden. */
function nextRedeem(id,events,end=Infinity){
 const next=Math.max(0,...events.filter(e=>e.code&&e.type!=='caught'&&e.agent===id).map(e=>e.at+MARKET.cooldown));
 return Number.isFinite(end)?Math.max(0,Math.min(next,end-MARKET.freeEnd)):next;
}
/* Live-Aktionen auf dem Fernseher: Blitz-Duell und Auktion, alles in festen Euro-Beträgen. */
const LIVE={duelMs:3*60000,duelStake:3,auctionMs:90000,sealedMs:3*60000,auctionClaim:5*60000,maxBid:10,every:[20*60000,35*60000]};
const euro=v=>(v<0?'−':'')+Math.abs(v).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const round2=v=>Math.round(v*100)/100;
function stockPrice(stocks,events,id,t){const s=stocks.find(x=>x.id===id);return marketPrice(id,events,t,s?s.joined:0);}
/* Fest gebuchtes Geld ohne das Kurszittern. Nur damit wird bezahlt, sonst entstünde Geld aus dem Nichts. */
function money(stocks,events,id,t){const s=stocks.find(x=>x.id===id);return bookedPrice(id,events,t,s?s.joined:0);}
const parseBid=bid=>round2(Number(String(bid).replace(/[€\s]/g,'').replace(',','.')));
function pickDuel(stocks,events,rng=Math.random){
 if(stocks.length<2)return null;
 const duels=events.filter(e=>e.type==='duel'),count=id=>duels.filter(e=>e.agent===id).length;
 const last=duels.length?new Set(duels.filter(e=>e.grp===duels[duels.length-1].grp).map(e=>e.agent)):new Set();
 const order=shuffled(stocks,rng).sort((x,y)=>count(x.id)-count(y.id));
 const a=order[0],b=order.slice(1).find(s=>!(last.has(a.id)&&last.has(s.id)))||order[1];
 return [a.id,b.id];
}
/* Umschlag-Generator: Der Inhalt ist ein fester Geldbetrag, der vor dem ersten Gebot feststeht und nie vom Gebot abhängt.
   - Fünf Arten von Umschlägen (kinds), der genaue Betrag wird in 50-Cent-Schritten ausgelost.
   - Eine geheime Laune (moods) legt die Chancen fest. Sie hält 1 bis 3 Auktionen, danach kommt immer eine andere.
   - Bei jedem Wechsel werden die Chancen neu verschoben (tilt). Auch dieselbe Laune ist beim nächsten Mal anders.
   - Gedächtnis: Die letzten zwei Arten werden unwahrscheinlicher, aber nie unmöglich. Die letzten drei Beträge kommen nicht sofort wieder.
   - Der Generator kennt weder Bieter noch Kurse. */
const ENVELOPE={kinds:[[0,0],[1,4],[4.5,8],[8.5,13],[14,20]],
 moods:{geizig:[30,40,20,8,2],launisch:[20,20,20,20,20],normal:[12,25,35,20,8],grosszuegig:[5,15,30,35,15],allesOderNichts:[45,8,7,10,30]}};
/* Echter Zufall vom Betriebssystem, nicht vorhersagbar. */
function trueRandom(){const c=globalThis.crypto;if(!c?.getRandomValues)return Math.random();return c.getRandomValues(new Uint32Array(1))[0]/4294967296;}
function weighted(weights,rng){let r=rng()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){r-=weights[i];if(r<0)return i;}return weights.length-1;}
function nextEnvelope(state,rng=trueRandom){
 const g=ENVELOPE.moods[state?.mood]?{...state}:{mood:null,left:0,tilt:[],kinds:[],values:[]};
 if(g.left<=0){
  const others=Object.keys(ENVELOPE.moods).filter(m=>m!==g.mood);
  g.mood=others[Math.floor(rng()*others.length)];g.left=1+Math.floor(rng()*3);g.tilt=ENVELOPE.kinds.map(()=>.5+rng());
 }
 const weights=ENVELOPE.moods[g.mood].map((w,k)=>w*g.tilt[k]*(k===g.kinds[0]?.45:1)*(k===g.kinds[1]?.75:1));
 const kind=weighted(weights,rng),[lo,hi]=ENVELOPE.kinds[kind],all=[];
 for(let v=lo;v<=hi;v+=.5)all.push(v);
 const fresh=all.filter(v=>!g.values.includes(v)),list=fresh.length?fresh:all,value=list[Math.floor(rng()*list.length)];
 return {value,state:{...g,left:g.left-1,kinds:[kind,...g.kinds].slice(0,2),values:[value,...g.values].slice(0,3)}};
}
const auctionLimit=()=>LIVE.maxBid;
/* Auktion: genau ein Umschlag mit geheimem Inhalt (value). */
function startLive(kind,stocks,events,games,now,rng=Math.random,sealed=false,value=0){
 const id=kind+'-'+now;
 if(kind==='duel'){const pair=pickDuel(stocks,events,rng);if(!pair)return null;
  return {id,kind,start:now,end:now+LIVE.duelMs,a:pair[0],b:pair[1],game:games[Math.floor(rng()*games.length)]};}
 return {id,kind,start:now,end:now+(sealed?LIVE.sealedMs:LIVE.auctionMs),...(sealed?{sealed:true,bids:{}}:{}),value};
}
/* Duell: Der Gewinner bekommt immer feste 3 €. Der Verlierer zahlt davon höchstens, was er hat, den Rest legt die Bank drauf.
   Ohne Strafe (RULES.duelLoss aus) zahlt die Bank alles, und der Verlierer behält sein Geld. */
function duelResult(live,winner,stocks,events,now){
 if(winner!==live.a&&winner!==live.b)return {error:'player'};
 const loser=winner===live.a?live.b:live.a,stake=LIVE.duelStake,name=id=>stocks.find(s=>s.id===id)?.name||id;
 const pay=RULES.duelLoss?round2(Math.max(0,Math.min(stake,money(stocks,events,loser,now)-MARKET.floor))):0;
 const text=`${name(winner)} gewinnt das Duell gegen ${name(loser)}: ${pay===stake?`${euro(stake)} wandern rüber`:pay?`+${euro(stake)}, davon ${euro(pay)} von ${name(loser)}, den Rest zahlt die Bank`:`+${euro(stake)}, niemand verliert etwas`}.`;
 return {stake,events:[{at:now,type:'duel',outcome:'win',lead:true,grp:live.id,agent:winner,pct:stake,euro:stake,text},
  {at:now,type:'duel',outcome:'loss',grp:live.id,agent:loser,pct:pay?-pay:0,euro:pay?-pay:0,text}]};
}
/* Kein Duell, keine Strafe: Der Eintrag bucht 0 € und merkt sich nur das Paar, damit nicht sofort dieselben zwei gefragt werden. */
const duelSkipped=e=>e.type==='duel'&&(e.outcome==='timeout'||e.outcome==='declined')&&!e.pct;
function duelTimeout(live,stocks,now,declined=false){
 const name=id=>stocks.find(s=>s.id===id)?.name||id;
 const reason=declined?'Duell abgelehnt':'Annahmefrist abgelaufen';
 const text=`${reason}: ${name(live.a)} gegen ${name(live.b)} fällt aus. Niemand verliert etwas.`;
 return [live.a,live.b].map((agent,i)=>({at:now,type:'duel',outcome:declined?'declined':'timeout',...(i?{}:{lead:true}),grp:live.id,agent,pct:0,text}));
}
/* Nur das Höchstgebot wird bezahlt: höchstens 10 € und höchstens das eigene, fest gebuchte Geld. */
const bidMax=(live,stocks,events,id,now)=>Math.max(0,Math.min(LIVE.maxBid,Math.floor(money(stocks,events,id,now)-MARKET.floor)));
function auctionResult(live,winner,bid,stocks,events,now){
 const s=stocks.find(x=>x.id===winner);
 if(!s)return {error:'player'};
 bid=parseBid(bid);
 if(!(bid>0))return {error:'bid'};
 const max=bidMax(live,stocks,events,winner,now);
 if(bid>max)return {error:'max',max};
 /* Ohne die Strafe (RULES.auctionBlank aus) gibt es mindestens das Gebot zurück. */
 const value=live.value||0,reward=RULES.auctionBlank?value:Math.max(value,bid),net=round2(reward-bid);
 const text=`${s.name} ersteigert den Umschlag für ${euro(bid)}. Drin: ${value?euro(value):'nichts'}, also ${net>0?'+':''}${euro(net)}.`;
 return {net,event:{at:now,type:'auction',grp:live.id,outcome:net>0?'plus':net<0?'minus':'null',lead:true,agent:winner,pct:net,euro:net,bid,value,factor:round2(reward/bid),text}};
}
/* Verdeckte Auktion: Jede Person gibt am Laptop geheim ein Gebot ab (neu abgeben überschreibt).
   Am Ende gewinnt das höchste Gebot, bei Gleichstand das frühere. Gebote über dem, was jemand inzwischen hat,
   werden auf das Mögliche gekürzt. Alle Gebote werden in der Meldung aufgedeckt. */
function sealedBid(live,id,bid,stocks,events,now){
 if(now>=live.end)return {error:'closed'};
 if(!stocks.some(s=>s.id===id))return {error:'player'};
 bid=parseBid(bid);
 if(!(bid>0))return {error:'bid'};
 const max=bidMax(live,stocks,events,id,now);if(bid>max)return {error:'max',max};
 return {live:{...live,bids:{...live.bids,[id]:{v:bid,at:now}}}};
}
function sealedResult(live,stocks,events,now){
 const name=id=>stocks.find(s=>s.id===id)?.name||id;
 const bids=Object.entries(live.bids||{}).filter(([id])=>stocks.some(s=>s.id===id))
  .map(([id,b])=>({id,v:Math.min(b.v,bidMax(live,stocks,events,id,now)),at:b.at})).filter(b=>b.v>0)
  .sort((x,y)=>y.v-x.v||x.at-y.at);
 if(!bids.length)return null;
 const w=bids[0],r=auctionResult(live,w.id,w.v,stocks,events,now);if(r.error)return null;
 r.event.text+=' Gebote: '+bids.map(b=>`${name(b.id)} ${euro(b.v)}`).join(', ')+'.';
 r.event.bids=bids.length;return r;
}
/* Tombola: Ein Los kostet 1 €, höchstens 3 pro Person. Ein Los wird gezogen, im Umschlag steckt ein Geldpreis oder eine Niete.
   Bezahlt wird erst bei der Ziehung. Wer keinen ganzen Euro hat, spielt mit einem Freilos mit. Der Preis steht vor dem ersten Los fest. */
const RAFFLE={saleMs:10*60000,spinMs:4000,every:[40*60000,50*60000],price:1,max:3,min:2,prizes:[[0,30],[3,20],[5,25],[10,15],[15,7],[20,3]]};
function startRaffle(now,rng=trueRandom){
 return {id:'raffle-'+now,kind:'raffle',start:now,end:now+RAFFLE.saleMs,tickets:{},value:RAFFLE.prizes[weighted(RAFFLE.prizes.map(p=>p[1]),rng)][0]};
}
/* Wie viele Lose jemand nehmen kann: 1 bis 3, je nach Geld. free = Freilos. */
function raffleMax(stocks,events,id,now){
 const n=Math.floor((money(stocks,events,id,now)-MARKET.floor)/RAFFLE.price);
 return n<1?{max:1,free:true}:{max:Math.min(RAFFLE.max,n),free:false};
}
/* Die Teilnehmer mit Losen, Kosten und Chance in Prozent. */
function raffleEntries(live,stocks,events,now){
 const list=stocks.filter(s=>live.tickets?.[s.id]>0).map(s=>{const m=raffleMax(stocks,events,s.id,now),n=Math.min(live.tickets[s.id],m.max);return {id:s.id,name:s.name,n,cost:m.free?0:n*RAFFLE.price};});
 const total=list.reduce((v,x)=>v+x.n,0);
 return list.map(x=>({...x,chance:Math.round(x.n/total*100)}));
}
/* Tipp auf den Namen: ein Los mehr, nach dem letzten möglichen wieder null. */
function raffleTicket(live,id,stocks,events,now){
 if(live.spin||now>=live.end)return {error:'closed'};
 if(!stocks.some(s=>s.id===id))return {error:'player'};
 const {max,free}=raffleMax(stocks,events,id,now),n=((live.tickets[id]||0)+1)%(max+1),tickets={...live.tickets};
 if(n)tickets[id]=n;else delete tickets[id];
 return {n,free,live:{...live,tickets}};
}
/* Ziehung: Jedes Los hat dieselbe Chance. Unter zwei Teilnehmern fällt sie aus, und niemand zahlt. */
function raffleResult(live,stocks,events,now,rng=trueRandom){
 const list=raffleEntries(live,stocks,events,now);if(list.length<RAFFLE.min)return null;
 const w=list[weighted(list.map(x=>x.n),rng)],value=live.value||0;
 const text=`Tombola: ${w.name} wird gezogen. Im Umschlag: ${value?euro(value):'eine Niete'}.`;
 return {winner:w.id,value,events:[w,...list.filter(x=>x!==w)].map(x=>{const pct=(x===w?value:0)-x.cost;
  return {at:now,type:'raffle',grp:live.id,...(x===w?{lead:true,value}:{}),agent:x.id,tickets:x.n,cost:x.cost,pct,euro:pct,text};})};
}
/* Händler: Unbekannte kaufen und verkaufen kleine Anteile, damit immer Bewegung ist.
   Regeln, damit es fair bleibt:
   - jeder Handel bewegt nur 0,20–1 €, und pro Person bleibt die Summe aller Händler (die „Stimmung“) innerhalb der eingestellten Spanne (Standard ±3 €)
   - ist jemand im Plus, wird eher verkauft, im Minus eher gekauft; der Spitzenreiter wird eher verkauft, der Letzte eher gekauft
   - nie zweimal hintereinander dieselbe Aktie, keine Händler-Kennung doppelt
   - Ruhe während Duell oder Auktion und 2 Minuten nach Crash, Duell, Auktion oder eingelöstem Code */
const TRADE={every:[60000,180000],min:.2,max:1,cap:3,quiet:120000};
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
 const dir=rng()<buy||!RULES.autoLoss?1:-1;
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
 const ranks=ranked(stocks.map(s=>({id:s.id,points:Math.round(stockPrice(stocks,events,s.id,now)*100)})));
 const bingo=events.filter(e=>e.type==='bingo');
 return {price:round2(price),change:round2(price-MARKET.start),rank:ranks.find(r=>r.id===id)?.rank||0,of:stocks.length,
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
/* Vertippter Name: legt die Aktie from in die Aktie to. Alle Buchungen und Codes wandern mit. */
function mergeStock(market,from,to){
 const a=market.stocks.find(s=>s.id===from),b=market.stocks.find(s=>s.id===to);
 if(!a||!b||a===b)return market;
 return {...market,stocks:market.stocks.filter(s=>s!==a).map(s=>s===b?{...b,modes:[...new Set([...b.modes,...a.modes])]}:s),
  events:market.events.map(e=>e.agent===from||e.from===from?{...e,...(e.agent===from?{agent:to,at:Math.max(e.at,b.joined)}:{}),...(e.from===from?{from:to}:{})}:e)};
}
/* Ein Spielmodus wurde zurückgesetzt: Wer nur dort mitspielte, verschwindet von der Börse. */
function leaveMarket(market,mode){
 const stocks=market.stocks.map(s=>({...s,modes:s.modes.filter(m=>m!==mode)})).filter(s=>s.modes.length);
 return stocks.length?{...market,stocks}:{stocks:[],events:[],nextNews:0};
}
function marketNews(packs,events,news,now,rng=Math.random){
 const past=events.filter(e=>e.type==='news'),pick=list=>list[Math.floor(rng()*list.length)];
 const fresh=(list,text)=>{const seen=past.map(e=>e.key),left=list.filter(x=>!seen.includes(text(x)));return pick(left.length?left:list);};
 if(past.length%3===2||packs.length<2){const [text,v]=fresh(RULES.autoLoss?news.market:news.market.filter(x=>[].concat(x[1]).every(n=>n>0)),x=>x[0]),pct=Array.isArray(v)?v[0]+Math.round(rng()*(v[1]-v[0])):v;return {at:now,type:'news',agent:null,key:text,text,pct};}
 const own=id=>past.filter(e=>e.agent===id),least=Math.min(...packs.map(p=>own(p.id).length));
 const pack=pick(packs.filter(p=>own(p.id).length===least)),last=own(pack.id);
 const open=last.length%2?last[last.length-1]:null;
 const up=!RULES.autoLoss||(open?open.pct<0:rng()<.5),key=fresh(up?news.up:news.down,x=>x);
 const size=open?Math.abs(open.pct):pick([2,3,5]);
 return {at:now,type:'news',agent:pack.id,key,text:key.replace('{n}',pack.name),pct:up?size:-size};
}
return {NOISE,RULES,MARKET,LIVE,TRADE,marketTrade,euro,stockPrice,pickDuel,ENVELOPE,trueRandom,nextEnvelope,mergeStock,startLive,duelResult,duelTimeout,duelSkipped,auctionLimit,auctionResult,sealedBid,sealedResult,RAFFLE,startRaffle,raffleEntries,raffleTicket,raffleResult,eveningStats,stockId,joinMarket,leaveMarket,missionCodes,marketPrice,redeemCode,nextRedeem,marketNews,freshFirst,markSeen,bingoCard,bingoLine,bingoPoints,bingoPct,missionPct,markRisk,riskOutcome,agentTotals,missionPoints,moleRound,moleScores,shuffled,mix,allocate,allocateOne,refillItems,missionScore,ranked,cardDeck,missionFits,awardRound,championshipRanking};
});
