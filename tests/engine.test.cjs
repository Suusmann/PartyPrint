const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'),path=require('node:path');
const E=require('../prototype/js/engine.js'),context=vm.createContext({window:{}});
for(const f of ['data.js','content.js','mission-expansion.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../prototype/js',f),'utf8'),context);
const D=context.window.PP_DATA;
assert.equal(D.missions.length,500);
assert.equal(new Set(D.missions.map(m=>m.id)).size,500);
assert.equal(new Set(D.missions.map(m=>m.t)).size,500);
assert.deepEqual(E.mix(10),[2,2,2,2,2]);
const players=Array.from({length:5},(_,i)=>({id:'p'+i,name:'Spieler '+i}));
for(let j=0;j<100;j++){
 const packs=E.allocate(players,10,D.missions);
 assert.equal(new Set(packs.flatMap(p=>p.items.map(m=>m.id))).size,50);
 for(const p of packs){assert.equal(p.items.length,10);assert.equal(E.missionScore(p.items,[0,1,2,3,4,5,6,7,8,9]),30);assert.equal(p.items.filter(m=>m.d===1).length,2);assert.equal(p.items.filter(m=>m.d===2).length,2);assert.equal(p.items.filter(m=>m.d===3).length,2);assert.equal(p.items.filter(m=>m.d===4).length,2);assert.equal(p.items.filter(m=>m.d===5).length,2);assert.ok(p.items.every(m=>!m.t.includes('{p}')));}
}
assert.deepEqual(E.mix(15),[3,3,3,3,3]);
assert.deepEqual(E.mix(15,[5]),[0,0,0,0,15]);
assert.deepEqual(E.mix(9,[2,4,5]),[0,3,0,3,3]);
assert.throws(()=>E.mix(26),/1–25/);
assert.throws(()=>E.mix(15,[]),/Schwierigkeitsstufe/);
for(const level of [1,2,3,4,5]){
 const packs=E.allocate(players,15,D.missions,Math.random,[level]);
 assert.equal(new Set(packs.flatMap(p=>p.items.map(m=>m.id))).size,75);
 assert.ok(packs.every(p=>p.items.length===15&&p.items.every(m=>m.d===level)));
}
assert.throws(()=>E.allocate([{id:1,name:'Niels'},{id:2,name:'niels'}],10,D.missions),/eindeutige/);
const all=E.cardDeck(D,'random');assert.equal(all.length,631);assert.equal(new Set(all.map(c=>c.id)).size,631);
assert.equal(E.cardDeck(D,'drei').length,50);
assert.equal(E.cardDeck(D,'rueckwaerts').length,50);
const memory = E.cardDeck(D,'merkduell');
assert.equal(memory.length,50);
assert.equal(new Set(memory.map(card => card.term)).size,50);
assert.ok(memory.every(card => new Set(card.term.split(' · ')).size === 5));
assert.deepEqual(E.ranked([{points:2},{points:2},{points:1}]).map(x=>x.rank),[1,1,3]);
console.log('PASS: 500 einzigartige Missionen, 100 Standardziehungen, 75 einzigartige Aufträge je Einzelstufe, 631 Classic-Karten.');
assert.deepEqual([1,2,3,4,5].map(d=>D.missions.filter(m=>m.d===d).length),[100,100,100,100,100]);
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
console.log('PASS: 100 je Stufe, rundengenaue Meisterschaft, keine doppelte Wertung, Gleichstände, 2–12 Agenten.');
