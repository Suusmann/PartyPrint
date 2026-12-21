const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'),path=require('node:path');
const E=require('../prototype/js/engine.js'),context=vm.createContext({window:{}});
for(const f of ['data.js','content.js','classic-cards.js','missions.js','mole.js','bingo.js','boerse.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../prototype/js',f),'utf8'),context);
const D=context.window.PP_DATA;
assert.equal(D.missions.length,1200);
assert.equal(new Set(D.missions.map(m=>m.id)).size,1200);
assert.equal(new Set(D.missions.map(m=>m.t)).size,1200);
assert.ok(D.missions.every(m=>m.t.length<=120&&m.minPlayers>=2&&m.minPlayers<=5));
assert.deepEqual(E.mix(10),[2,2,2,2,2,0]);
const players=Array.from({length:5},(_,i)=>({id:'p'+i,name:'Spieler '+i}));
for(let j=0;j<100;j++){
 const packs=E.allocate(players,10,D.missions);
 assert.equal(new Set(packs.flatMap(p=>p.items.map(m=>m.id))).size,50);
 for(const p of packs){assert.equal(p.items.length,10);assert.equal(E.missionScore(p.items,[0,1,2,3,4,5,6,7,8,9]),30);assert.equal(p.items.filter(m=>m.d===1).length,2);assert.equal(p.items.filter(m=>m.d===2).length,2);assert.equal(p.items.filter(m=>m.d===3).length,2);assert.equal(p.items.filter(m=>m.d===4).length,2);assert.equal(p.items.filter(m=>m.d===5).length,2);assert.ok(p.items.every(m=>!m.t.includes('{p}')));}
}
assert.deepEqual(E.mix(15),[3,3,3,3,3,0]);
assert.deepEqual(E.mix(15,[5]),[0,0,0,0,15,0]);
assert.deepEqual(E.mix(9,[2,4,5]),[0,3,0,3,3,0]);
assert.throws(()=>E.mix(26),/1–25/);
assert.throws(()=>E.mix(15,[]),/Schwierigkeitsstufe/);
assert.deepEqual(E.mix(12,[1,2,3,4,5,6]),[2,2,2,2,2,2]);
for(const level of [1,2,3,4,5,6]){
 const packs=E.allocate(players,15,D.missions,Math.random,[level]);
 assert.equal(new Set(packs.flatMap(p=>p.items.map(m=>m.id))).size,75);
 assert.ok(packs.every(p=>p.items.length===15&&p.items.every(m=>m.d===level)));
}
assert.throws(()=>E.allocate([{id:1,name:'Niels'},{id:2,name:'niels'}],10,D.missions),/eindeutige/);
const all=E.cardDeck(D,'random');assert.equal(all.length,Object.values(D.cards).flat().length);assert.equal(new Set(all.map(c=>c.id)).size,all.length);
for(const game of D.games.filter(g=>!['random','maulwurf'].includes(g.id))){
 const terms=D.cards[game.id].map(c=>c.term.toLowerCase());
 assert.ok(terms.length>=150,game.id+': '+terms.length);
 assert.equal(new Set(terms).size,terms.length,game.id+' hat doppelte Karten');
}
assert.ok(D.cards.erklaer.every(c=>new Set(c.taboo).size===5));
assert.ok(D.cards.quiz.every(c=>c.answer&&!c.term.toLowerCase().includes(c.answer.toLowerCase())));
assert.ok(D.cards.rueckwaerts.every(c=>/^[A-Z]{3,9}$/.test(c.term)&&c.term!=='REGEN'&&c.answer===[...c.term].reverse().join(' ')));
// Kein Begriff kommt am selben Abend doppelt, auch nicht nach vielen Neustarts des Spiels.
let seen=[];const drawn=[];
while(drawn.length<D.cards.panto.length){const deck=E.freshFirst(E.cardDeck(D,'panto'),seen);for(let i=0;i<15&&drawn.length<D.cards.panto.length;i++){const card=deck.pop();drawn.push(card.term);seen=E.markSeen(D,seen,card);}}
assert.equal(new Set(drawn).size,D.cards.panto.length);
assert.equal(seen.length,1);
// Party-Bingo
assert.ok(D.bingo.length>=450&&new Set(D.bingo).size===D.bingo.length&&D.bingo.every(t=>t.length<=45));
const bingo=E.bingoCard(D.bingo);
assert.equal(bingo.length,25);assert.equal(bingo[12],null);assert.equal(new Set(bingo).size,25);
assert.equal(E.bingoLine([0,1,2,3]),null);
for(const line of [[0,1,2,3,4],[10,11,13,14],[2,7,17,22],[0,6,18,24],[4,8,16,20],[4,9,14,19,24]])assert.ok(E.bingoLine(line));
assert.equal(E.bingoLine([3,4,5,6,7]),null);
assert.deepEqual([0,1,2,3,9].map(E.bingoPoints),[0,5,3,1,1]);
assert.deepEqual([0,1,2,3,9].map(E.bingoPct),[0,4,3,2,2]);
assert.deepEqual([1,2,3,4,5,6].map(d=>E.missionPct({d})),[1,2,3,5,8,12]);
{const cards=[];for(let i=0;i<15;i++)cards.push(...E.bingoCard(D.bingo,Math.random,cards).filter(Boolean));assert.equal(new Set(cards).size,cards.length,'15 Karten ohne doppelte Felder');}
const memory = E.cardDeck(D,'merkduell');
assert.equal(memory.length,150);
assert.equal(new Set(memory.map(card => card.term)).size,150);
assert.ok(memory.every(card => new Set(card.term.split(' · ')).size === 5));
assert.deepEqual(E.ranked([{points:2},{points:2},{points:1}]).map(x=>x.rank),[1,1,3]);
console.log('PASS: 1200 einzigartige Missionen, 100 Standardziehungen, 75 einzigartige Aufträge je Einzelstufe, '+all.length+' Classic-Karten.');
assert.deepEqual([1,2,3,4,5,6].map(d=>D.missions.filter(m=>m.d===d).length),[200,200,200,200,200,200]);
const roster=[{id:'p0',name:'A'},{id:'p1',name:'B'},{id:'p2',name:'C'}];
let ledger=E.awardRound([],'G1',1,roster,{p0:1,p1:0});
assert.equal(ledger.length,1);
assert.deepEqual(E.championshipRanking(roster,ledger).map(p=>p.points),[3,0,0]);
assert.strictEqual(E.awardRound(ledger,'G1',1,roster,{p0:1,p1:1}),ledger);
ledger=E.awardRound(ledger,'G1',2,roster,{p1:1,p2:1});
ledger=E.awardRound(ledger,'G2',1,roster,{p1:1});
ledger=E.awardRound(ledger,'G2',2,roster,{});
assert.deepEqual(E.championshipRanking(roster,ledger).map(p=>[p.id,p.points,p.rank]),[['p1',6,1],['p0',3,2],['p2',3,2]]);
assert.equal(ledger[3].winners.length,0);
for(let n=2;n<=12;n++){
 const pool=D.missions.filter(m=>E.missionFits(m,n));
 const packs=E.allocate(Array.from({length:n},(_,i)=>({id:i,name:'Test '+i})),10,pool);
 assert.equal(new Set(packs.flatMap(p=>p.items.map(m=>m.id))).size,n*10);
}
console.log('PASS: 200 je Stufe, rundengenaue Meisterschaft, keine doppelte Wertung, Gleichstände, 2–12 Agenten.');

assert.equal(E.missionScore([{d:5},{d:6}],[0,1]),15);
const agents=[{id:'a0',name:'A',items:[{d:3},{d:6}]},{id:'a1',name:'B',items:[{d:2}]},{id:'a2',name:'C',items:[{d:1}]}];
// B enttarnt A (Hardcore, 10 Punkte), C verdächtigt zweimal falsch und fällt nicht unter 0.
assert.deepEqual(E.agentTotals(agents,{a0:[0,1],a1:[0],a2:[0]},{a0:{1:'a1'}},{a2:2}).map(p=>p.points),[3,12,0]);
assert.deepEqual(E.agentTotals(agents,{a0:[0,1]}).map(p=>p.points),[13,0,0]);
assert.ok(D.molePairs.length>=150&&new Set(D.molePairs.map(p=>p.join('|'))).size===D.molePairs.length&&D.molePairs.every(p=>p.length===2&&p[0]&&p[1]&&p[0]!==p[1]));
assert.equal(new Set(D.molePairs.flat()).size,D.molePairs.length*2);
const moles=new Set();
for(let i=0;i<300;i++){
 const r=E.moleRound(players,D.molePairs,[0,1]);
 assert.ok(r.pair>1&&r.word!==r.moleWord&&D.molePairs[r.pair].includes(r.word)&&D.molePairs[r.pair].includes(r.moleWord));
 assert.equal(new Set(r.order).size,5);moles.add(r.moleId);
}
assert.equal(moles.size,5);
assert.throws(()=>E.moleRound(players.slice(0,2),D.molePairs),/3 Spieler/);
assert.deepEqual(E.moleScores(roster,'p1','p1'),{p0:1,p1:0,p2:1});
assert.deepEqual(E.moleScores(roster,'p1','p0'),{p0:0,p1:2,p2:0});
assert.deepEqual(E.moleScores(roster,'p1',null),{p0:0,p1:2,p2:0});
console.log('PASS: Hardcore-Punkte, Enttarnen, falsche Verdächtigungen und Der Maulwurf.');

// Silvester-Börse
{
 const N=D.marketNews,min=60000,t=Date.UTC(2026,11,31,18);
 const packs=[];for(const id of ['a0','a1','a2','a3']){const p=E.allocateOne({id,name:'N'+id},D.missions,packs,Math.random,{count:10});p.items=E.missionCodes(p.items,packs);packs.push(p);}
 const codes=packs.flatMap(p=>p.items.map(m=>m.code));
 assert.equal(new Set(codes).size,40);assert.ok(codes.every(c=>/^[A-Z2-9]{4}$/.test(c)));
 const [x,y]=packs[0].items,first=E.redeemCode(packs,[],' '+x.code.toLowerCase(),t);
 assert.equal(first.event.agent,'na0');assert.equal(first.event.pct,E.missionPct(x));
 const ev=[first.event];
 assert.equal(E.redeemCode(packs,ev,'AAAA',t).error,'unknown');assert.equal(E.redeemCode(packs,ev,'',t).error,'unknown');
 assert.equal(E.redeemCode(packs,ev,x.code,t+40*min).error,'used');
 assert.equal(E.redeemCode(packs,ev,y.code,t+4*min).error,'wait');
 assert.ok(E.redeemCode(packs,ev,y.code,t+5*min).event);
 assert.ok(E.redeemCode(packs,ev,packs[1].items[0].code,t+1).event);
 const bingoPack=locked=>({name:'Na0',items:[{code:'BBBB',type:'bingo',locked,pct:20,text:'x'}]});
 assert.equal(E.redeemCode([...packs,bingoPack(true)],[],'bbbb',t).error,'locked');
 assert.deepEqual(E.redeemCode([...packs,bingoPack(false)],[],'bbbb',t).event,{at:t,type:'bingo',agent:'na0',code:'BBBB',pct:20,text:'x'});
 assert.equal(E.redeemCode([...packs,bingoPack(false)],ev,'BBBB',t+4*min).error,'wait');
 {const items=[{d:1},{d:2},{d:3},{d:6},{d:5}],marked=E.markRisk(items);assert.equal(marked.filter(m=>m.risk).length,2);assert.ok(!marked[3].risk);
  const seen=new Set(),rp={name:'Rita',items:[{d:3,code:'RRRR',risk:true}]};
  for(let i=0;i<400;i++){const r=E.redeemCode([rp],[],'RRRR',t,Math.random);seen.add(r.risk);assert.equal(r.event.type,'risk');assert.equal(r.event.agent,'rita');
   assert.ok(r.extra.every(e=>e.agent===null&&e.risk==='RRRR'&&!e.code));const cap={at:t-min,agent:null,pct:50},own=E.marketPrice('rita',[cap,...r.extra,r.event],t+1),other=E.marketPrice('zz',[cap,...r.extra,r.event],t+1);
   if(r.risk==='crash')assert.ok(own<50&&other<50);if(r.risk==='fall')assert.ok(own<other);if(r.risk==='win'||r.risk==='rally')assert.ok(own>other);}
  assert.equal(seen.size,4,'alle vier Ausgänge kommen vor');
  const r=E.redeemCode([rp],[],'RRRR',t);assert.equal(E.redeemCode([rp],[r.event,...r.extra],'RRRR',t+20*min).error,'used');}
 const viaBingo=[E.redeemCode([bingoPack(false)],[],'BBBB',t).event];
 assert.equal(E.redeemCode(packs,viaBingo,x.code,t+4*min).error,'wait');
 assert.equal(E.redeemCode([bingoPack(false)],viaBingo,'BBBB',t+20*min).error,'used');
 assert.ok(E.marketPrice('na0',ev,t)>E.marketPrice('na0',[],t));assert.equal(E.marketPrice('a1',ev,t),E.marketPrice('a1',[],t));
 // Start bei 0 € ohne Schwankung; mit Kapital schwankt der Kurs höchstens ±3 €
 for(let i=0;i<5000;i++)assert.equal(E.marketPrice('a'+i%12,[],t+i*7777),0);
 const cap=[{at:t-min,agent:null,pct:100}];
 for(let i=0;i<5000;i++)assert.ok(Math.abs(E.marketPrice('a'+i%12,cap,t+i*7777)-100)<=3.01);
 const crash=[...cap,{at:t,agent:null,pct:-30}];
 assert.ok(E.marketPrice('a2',crash,t)<73.01);assert.equal(E.marketPrice('a2',crash,t+1,t+1),0);
 for(let round=0;round<200;round++){
  const news=[];for(let i=0;i<24;i++)news.push(E.marketNews(packs,news,N,t+i*20*min));
  assert.equal(news.filter(e=>e.agent===null).length,8);
  for(const p of packs){const own=news.filter(e=>e.agent===p.id);assert.equal(own.length,4);assert.equal(own.reduce((s,e)=>s+e.pct,0),0);}
  assert.ok(news.every(e=>!e.text.includes('{n}')));
 }
 let m=E.joinMarket({stocks:[],events:[],nextNews:0},['Niels','Mara'],'classic',t);
 assert.equal(m.stocks.length,2);assert.equal(m.nextNews,t+10*min);
 m=E.joinMarket(m,[' niels ','Tim'],'vag',t+min);assert.equal(m.stocks.length,3);
 assert.deepEqual(m.stocks.map(s=>s.modes.join()),['classic,vag','classic','vag']);assert.equal(m.stocks[0].joined,t);
 assert.deepEqual(E.leaveMarket(m,'vag').stocks.map(s=>s.name),['Niels','Mara']);assert.equal(E.leaveMarket(E.leaveMarket(m,'vag'),'classic').stocks.length,0);
 m.events.push({at:t+2*min,agent:'mara',pct:3});assert.equal(E.joinMarket(m,['Neu'],'classic',t+600*min).stocks.length,4);
 const late=E.joinMarket(m,['Neu'],'classic',t+800*min);assert.equal(late.stocks.length,1);assert.equal(late.events.length,0);
 for(const s of [...N.up,...N.down])assert.ok(s.includes('{n}'));
 console.log('PASS: Börse mit eindeutigen Codes, 5-Minuten-Sperre und ausgeglichenen Eilmeldungen.');
}
{ // Live-Aktionen und Händler (v2.1)
 const t=Date.UTC(2026,11,31,20),min=60000,stocks=['Mara','Bea','Niels','Jonas'].map((name,i)=>({id:name.toLowerCase(),name,joined:t-60*min}));
 const base=[{at:t-40*min,agent:null,pct:100},{at:t-30*min,agent:'mara',pct:8},{at:t-30*min,agent:'bea',pct:-6}],at=t+min,P=(ev,id)=>E.stockPrice(stocks,ev,id,at);
 let seed=7;const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // Duell: feste 5 € wandern vom Verlierer zum Sieger
 const duel=E.startLive('duel',stocks,base,['Zahl raten'],t,rng);assert.notEqual(duel.a,duel.b);assert.equal(duel.end-duel.start,E.LIVE.duelMs);
 assert.equal(E.duelResult(duel,'niemand',stocks,base,at).error,'player');
 const r=E.duelResult(duel,duel.a,stocks,base,at),after=[...base,...r.events];
 assert.equal(r.stake,E.LIVE.duelStake);
 assert.ok(Math.abs(P(after,duel.a)-P(base,duel.a)-r.stake)<.006);assert.ok(Math.abs(P(base,duel.b)-P(after,duel.b)-r.stake)<.006);
 assert.equal(r.events.filter(e=>e.lead).length,1);assert.ok(r.events.every(e=>e.grp===duel.id));
 // Geschwänzt: beide verlieren 1 €, niemand gewinnt
 const skip=E.duelTimeout(duel,stocks,at);assert.deepEqual(skip.map(e=>e.pct),[-1,-1]);assert.ok(skip.every(e=>e.outcome==='timeout'));
 // Kein Duell zweimal hintereinander mit denselben zwei Personen
 for(let i=0;i<30;i++){const d1=E.startLive('duel',stocks,after,['x'],t,rng);const pair=new Set([d1.a,d1.b]);assert.ok(!(pair.has(duel.a)&&pair.has(duel.b)));}
 // Auktion: Gebot höchstens 50 € für alle, Ergebnis genau Gebot × (Faktor − 1)
 for(const factor of [0,1,2,3]){
  const auc={id:'auction-'+factor,kind:'auction',start:t,end:t+E.LIVE.auctionMs,factor};
  assert.equal(E.auctionResult(auc,'bea','0',stocks,base,at).error,'bid');
  const max=E.auctionResult(auc,'bea',999,stocks,base,at);assert.equal(max.error,'max');assert.equal(max.max,E.LIVE.maxBid);
  const a=E.auctionResult(auc,'bea','5,50',stocks,base,at);assert.equal(a.net,5.5*(factor-1));
  assert.ok(Math.abs(P([...base,a.event],'bea')-P(base,'bea')-a.net)<.006);
 }
 const odds={0:0,1:0,2:0,3:0};for(let i=0;i<4000;i++)odds[E.auctionFactor(rng)]++;
 assert.ok(odds[0]>600&&odds[0]<1000&&odds[3]>600&&odds[3]<1000&&odds[1]>1000&&odds[2]>1000);
 // Händler: kleine Schritte, gedeckelt auf ±5 € pro Person, nie zweimal dieselbe Aktie, Kennungen eindeutig, Ruhe nach Aktionen
 assert.equal(E.marketTrade(stocks,base,at,rng,duel),null);
 assert.equal(E.marketTrade(stocks,[...base,...r.events],at+min,rng),null);
 const ev=[...base];let now=at;
 for(let i=0;i<500;i++){now+=3*min;const tr=E.marketTrade(stocks,ev,now,rng);if(!tr)continue;
  assert.ok(Math.abs(tr.pct)>=.1&&Math.abs(tr.pct)<=1);assert.match(tr.trader,/^[A-Z]{3}-\d{3}$/);ev.push(tr);}
 const trades=ev.filter(e=>e.type==='trade');assert.ok(trades.length>300);
 assert.equal(new Set(trades.map(e=>e.trader)).size,trades.length);
 assert.ok(trades.every((e,i)=>!i||e.agent!==trades[i-1].agent));
 for(const s of stocks){const net=trades.filter(e=>e.agent===s.id).reduce((v,e)=>v+e.pct,0);assert.ok(Math.abs(net)<=E.TRADE.cap+.0001,s.id+' '+net);}
 // Euro statt Prozent: dieselbe Mission bringt jedem gleich viel, egal wie hoch der Kurs ist; nie unter 10 €
 {const rich=[{at:t-40*min,agent:'mara',pct:100}],gain=ev0=>P([...ev0,{at:t,agent:'mara',pct:16}],'mara')-P(ev0,'mara');
  assert.ok(Math.abs(gain(rich)-16)<.001&&Math.abs(gain([])-16)<3.01);
  assert.deepEqual([1,2,3,4,5,6].map(d=>E.missionPct({d})),[1,2,3,5,8,12]);assert.deepEqual([1,2,3,4].map(E.bingoPct),[4,3,2,2]);
  E.NOISE.on=false;assert.equal(P(base,'mara'),108);E.NOISE.on=true;
  {const caps=[];for(const cap of [1.5,5]){const ev2=[...base];let n2=at;for(let i=0;i<300;i++){n2+=3*min;const tr=E.marketTrade(stocks,ev2,n2,rng,null,cap);if(tr)ev2.push(tr);}
   for(const s of stocks)caps.push([cap,Math.abs(ev2.filter(e=>e.type==='trade'&&e.agent===s.id).reduce((v,e)=>v+e.pct,0))]);}
   assert.ok(caps.every(([cap,v])=>v<=cap+.0001),JSON.stringify(caps));}
  {const N2={market:[['Crash',[-15,-5]]],up:['{n}+'],down:['{n}-']};for(let i=0;i<50;i++){const e=E.marketNews([],[],N2,t,rng);assert.ok(e.pct<=-5&&e.pct>=-15&&Number.isInteger(e.pct));}}
  const crash=[{at:t-40*min,agent:'jonas',pct:-500}];assert.ok(P(crash,'jonas')>=E.MARKET.floor);
  {const up=P([...crash,{at:t,agent:'jonas',pct:5}],'jonas');assert.ok(up>=4&&up<=6,'nach +5 € vom Boden: '+up);assert.equal(P([],'jonas'),0);}
  const poor=[{at:t-40*min,agent:'niels',pct:-88}],d2={...duel,a:'mara',b:'niels'};assert.ok(E.duelResult(d2,'mara',stocks,poor,at).stake===0);
  const auc={id:'auction-x',kind:'auction',start:t,end:t+1,factor:2};assert.equal(E.auctionResult(auc,'niels',999,stocks,poor,at).max,0);}
 const st=E.eveningStats(stocks,after,duel.a,at);assert.equal(st.duelsWon,1);assert.equal(st.of,4);
 {
  const auction={id:'sealed',kind:'auction',sealed:true,start:t,end:t+min,bids:{},factor:2};
  assert.ok(E.sealedBid(auction,'mara',2,stocks,base,auction.end-1).live);
  assert.deepEqual(E.sealedBid(auction,'mara',2,stocks,base,auction.end),{error:'closed'});
  E.NOISE.on=false;
  const rally=[
   {at:t-5*min,agent:null,pct:50,type:'news'},
   {at:t,agent:'paul',pct:3,type:'classic'},
   {at:t+min,agent:null,pct:8,type:'news'},
   {at:t+2*min,agent:null,pct:-4,type:'news'},
   {at:t+4*min,agent:null,pct:99,type:'news'}
  ];
  const stats=E.eveningStats([{id:'paul',joined:t}],rally,'paul',t+3*min);
  assert.equal(stats.price,7);
  assert.equal(stats.best,11);
  const empty=stocks.map(s=>({...s,joined:t})),entries=[];
  let seed=2;
  const samples=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=1;i<=200;i++){
   const now=t+i*2*min,trade=E.marketTrade(empty,entries,now,samples);
   if(trade)entries.push(trade);
   for(const s of empty)assert.ok(E.stockPrice(empty,entries,s.id,now)<=E.TRADE.cap+.001);
  }
  assert.ok(entries.length>20);
  E.NOISE.on=true;
 }
 {
  E.NOISE.on=false;
  const group=['paul','susan','mara','niels'].map((id,i)=>({id,name:id,joined:0,totalShares:[767,4600,800,400][i]}));
  const balance=amounts=>amounts.map((pct,i)=>({at:0,agent:group[i].id,pct,type:'classic'}));
  const start=(events,sealed=false,rng=()=>0)=>E.startLive('auction',group,events,[],1000,rng,sealed,'shares');
  const low=balance([8.70,2,3,5]);
  const lowRound=start(low);
  assert.ok(lowRound.offer.cap<6);
  assert.ok(lowRound.offer.shares>=20&&lowRound.offer.shares<=70);
  assert.ok(E.shareValue(group,low,lowRound.offer,1000)<=lowRound.offer.cap);
  assert.equal(E.shareValue(group,low,{issuer:'paul',shares:23,totalShares:100},1000),2);
  assert.equal(E.shareValue(group,balance([200,90,90,90]),{issuer:'paul',shares:23,totalShares:767},1000),6);
  assert.equal(E.shareValue(group,balance([200,90,90,90]),{issuer:'paul',shares:23,totalShares:4600},1000),1);
  assert.equal(start(balance([10,10,10,10])).offer.cap,10);
  assert.equal(start(balance([50,55,60,65])).offer.cap,50);
  assert.equal(start(balance([50,55,60,49])).offer.cap,49);
  assert.ok(start(balance([50,55,60,9.99])).offer.cap<=6);
  const eventBalance=balance([200,50,50,50]),offer=start(eventBalance,true);
  const seller=offer.offer.issuer,buyer=group.find(s=>s.id!==seller).id;
  assert.equal(E.sealedBid(offer,seller,1,group,eventBalance,1001).error,'player');
  const placed=E.sealedBid(offer,buyer,3,group,eventBalance,1001);
  const sale=E.sealedResult(placed.live,group,eventBalance,1002);
  assert.equal(sale.event.agent,buyer);
  assert.equal(sale.event.pct,-3);
  assert.equal(sale.extra[0].agent,seller);
  assert.equal(sale.extra[0].pct,3);
  assert.equal(sale.event.holding.totalShares,offer.offer.totalShares);
  const after=[...eventBalance,...sale.extra,sale.event];
  assert.equal(E.portfolio(group,after,buyer,1002)[0].shares,offer.offer.shares);
  assert.ok(E.portfolioTotal(group,after,buyer,1002)>0);
  assert.ok(E.portfolioTotal(group,after,buyer,1002)<=offer.offer.cap);
  assert.deepEqual(E.portfolio(group,after.filter(e=>e.grp!==sale.event.grp),buyer,1002),[]);
  const cash=E.startLive('auction',group,eventBalance,[],1000,()=>.5,false,'cash');
  assert.equal(cash.reward,8);
  assert.equal(E.auctionResult(cash,buyer,9,group,eventBalance,1001).error,'max');
  assert.equal(E.auctionResult(cash,buyer,5,group,eventBalance,1001).net,3);
  E.NOISE.on=true;
 }
 console.log(`PASS: Euro-Börse (Start 0 €, 1/2/3/5/8/12 € je Stufe, gleich viel für alle, nie unter 0 €, Zufall abschaltbar), Blitz-Duell, Auktion (×0–×3, Gebotsgrenze), ${trades.length} faire Händler-Käufe, Orakel-Zahlen.`);
}
{
 // 2.9: Enttarnt bucht den Code der enttarnten Mission für die Person, die richtig geraten hat. Nachschub ohne doppelte Missionen.
 const pool=D.missions.filter(m=>E.missionFits(m,3));
 const packs=E.allocate([{id:'a0',name:'Niels'},{id:'a1',name:'Mara'},{id:'a2',name:'Jonas'}],10,pool,()=>.3,[1,2,3,4,5]).map((p,i,all)=>({...p,items:E.missionCodes(p.items,all.slice(0,i))}));
 const m=packs[0].items.find(x=>x.d===5),events=[];
 const r=E.redeemCode(packs,events,m.code,1000,Math.random,'Mara');
 assert.deepEqual([r.event.type,r.event.agent,r.event.from,r.event.pct],['caught','mara','niels',8]);
 assert.equal(E.redeemCode(packs,events,m.code,1000,Math.random,'Niels').error,'self');
 events.push(r.event);
 assert.equal(E.redeemCode(packs,events,m.code,2000).error,'used');
 assert.equal(E.nextRedeem('mara',events),0);
 const own=E.redeemCode(packs,events,packs[1].items[0].code,1500);assert.ok(own.event&&own.event.agent==='mara');
 const more=E.refillItems(packs,pool,Math.random,{count:10,levels:[1,2,3,4,5]});
 assert.deepEqual(more.map(x=>x.d).sort(),[1,1,2,2,3,3,4,4,5,5]);
 const ids=[...packs.flatMap(p=>p.items.map(x=>x.id)),...more.map(x=>x.id)];assert.equal(new Set(ids).size,ids.length);
 assert.throws(()=>E.refillItems(packs,pool.slice(0,40),Math.random,{count:10,levels:[1,2,3,4,5]}),/keine neuen Missionen/);
 console.log('PASS: Enttarnt an der Börse (Code geht an den Enttarner, keine Sperre, nicht selbst), Nachschub ohne doppelte Missionen.');
}
