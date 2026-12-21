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
const MISSION_PCT=[0,3,5,8,12,16,25];
const missionPct=m=>MISSION_PCT[m.d]||0;
const bingoPct=place=>place?[7,5][place-1]||3:0;
/* Börsenrisiko: Zwei normale Missionen pro Akte werden zur Wette. Wer sie einlöst, weiß vorher nicht, was passiert.
   Volltreffer 35 %: eigene Aktie +2×, alle anderen wackeln (−3 % für den Markt).
   Börsencrash 25 %: alle Kurse fallen um 8–15 %.  Absturz 25 %: nur die eigene Aktie fällt um 12–20 %.
   Rallye 15 %: eigene Aktie +1×, alle Kurse +5 %. Im Vergleich zu den anderen lohnt sich das Risiko knapp. */
function markRisk(items,rng=Math.random,count=2){
 const open=shuffled(items.map((m,i)=>i).filter(i=>items[i].d<6),rng).slice(0,count);
 return items.map((m,i)=>open.includes(i)?{...m,risk:true}:m);
}
function riskOutcome(mission,rng=Math.random){
 const base=missionPct(mission),roll=rng(),span=(lo,hi)=>lo+Math.round(rng()*(hi-lo));
 if(roll<.35)return {kind:'win',own:base*2,all:-3,text:'Risiko geglückt: {n} räumt ab, der Rest der Börse wackelt.'};
 if(roll<.6)return {kind:'crash',own:0,all:-span(8,15),text:'Börsencrash! {n} hat zu hoch gepokert, alle Kurse fallen.'};
 if(roll<.85)return {kind:'fall',own:-span(12,20),all:0,text:'Risiko geplatzt: Die Aktie von {n} stürzt ab.'};
 return {kind:'rally',own:base,all:5,text:'{n} löst eine Rallye aus, alle Kurse steigen.'};
}
/* Silvester-Börse. Der Kurs ist eine reine Funktion der Zeit: Startwert 100 × alle Ereignisse × kleine Schwankung. */
const MARKET={start:100,classicPoint:1,cooldown:5*60000,firstNews:10*60000,newEvening:12*3600000};
/* Dieselbe Person ist in allen Spielmodi dieselbe Aktie: Es zählt der Name. */
const stockId=name=>String(name).trim().toLocaleLowerCase('de');
const CODE_CHARS='BCDFGHJKLMNPQRSTVWXZ23456789';
function missionCodes(items,existing=[],rng=Math.random){
 const used=new Set(existing.flatMap(p=>p.items.map(m=>m.code)));
 return items.map(m=>{let code;do{code=Array.from({length:4},()=>CODE_CHARS[Math.floor(rng()*CODE_CHARS.length)]).join('');}while(used.has(code));used.add(code);return {...m,code};});
}
function marketNoise(id,t){
 let h=7;for(const c of String(id))h=(h*31+c.charCodeAt(0))%9973;
 return .011*Math.sin(t/41000+h)+.009*Math.sin(t/173000+h*1.7)+.01*Math.sin(t/611000+h*2.3);
}
/* joined: Meldungen von vor dem Eintragen zählen für eine neue Aktie nicht. */
function marketPrice(id,events,t,joined=0){
 const base=events.reduce((v,e)=>e.at<=t&&e.at>=joined&&(e.agent===null||e.agent===id)?v*(1+e.pct/100):v,MARKET.start);
 return Math.max(1,base*(1+marketNoise(id,t)));
}
/* Prüft einen Missions- oder Bingocode. Ein Code gilt einmal, pro Person höchstens alle 5 Minuten. */
function redeemCode(packs,events,input,now,rng=Math.random){
 const code=String(input||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const pack=packs.find(p=>p.items.some(m=>m.code&&m.code===code));
 if(!pack)return {error:'unknown'};
 if(events.some(e=>e.code===code))return {error:'used',pack};
 const mission=pack.items.find(m=>m.code===code);
 if(mission.locked)return {error:'locked',pack};
 const next=nextRedeem(stockId(pack.name),events);
 if(now<next)return {error:'wait',pack,next};
 if(mission.risk){
  const r=riskOutcome(mission,rng),agent=stockId(pack.name),text=r.text.replace('{n}',String(pack.name).trim());
  const pct=v=>(v>0?'+':v<0?'−':'±')+Math.abs(v)+' %';
  const detail=[r.own?`${String(pack.name).trim()} ${pct(r.own)}`:'',r.all?`alle ${pct(r.all)}`:''].filter(Boolean).join(', ');
  const extra=r.all?[{at:now,type:'risk',agent:null,risk:code,pct:r.all,text}]:[];
  return {pack,risk:r.kind,extra,event:{at:now,type:'risk',agent,code,pct:r.own,outcome:r.kind,text:`${text} (${detail})`}};
 }
 return {pack,event:{at:now,type:mission.type||'code',agent:stockId(pack.name),code,pct:mission.pct??missionPct(mission),...(mission.text&&{text:mission.text})}};
}
function nextRedeem(id,events){return Math.max(0,...events.filter(e=>e.code&&e.agent===id).map(e=>e.at+MARKET.cooldown));}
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
 if(past.length%3===2||packs.length<2){const [text,pct]=fresh(news.market,x=>x[0]);return {at:now,type:'news',agent:null,key:text,text,pct};}
 const own=id=>past.filter(e=>e.agent===id),least=Math.min(...packs.map(p=>own(p.id).length));
 const pack=pick(packs.filter(p=>own(p.id).length===least)),last=own(pack.id);
 const open=last.length%2?last[last.length-1]:null;
 const up=open?open.pct<0:rng()<.5,key=fresh(up?news.up:news.down,x=>x);
 const size=open?Math.abs(open.pct):pick([5,8,10]);
 return {at:now,type:'news',agent:pack.id,key,text:key.replace('{n}',pack.name),pct:up?size:-size};
}
return {MARKET,stockId,joinMarket,leaveMarket,missionCodes,marketPrice,redeemCode,nextRedeem,marketNews,freshFirst,markSeen,bingoCard,bingoLine,bingoPoints,bingoPct,missionPct,markRisk,riskOutcome,agentTotals,missionPoints,moleRound,moleScores,shuffled,mix,allocate,allocateOne,missionScore,ranked,cardDeck,missionFits,awardRound,championshipRanking};
});
