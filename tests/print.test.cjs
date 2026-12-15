const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({window:{}}),dir=path.join(__dirname,'../prototype/js');for(const f of ['data.js','content.js','mission-expansion.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx);
const D=ctx.window.PP_DATA,E=require('../prototype/js/engine.js');
function render(file,params){
 const html=fs.readFileSync(path.join(__dirname,'../print',file+'.html'),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes={};
 const document={body:{classList:{add(){}}},getElementById(id){return nodes[id]??=( {innerHTML:''} );}};
 const window={addEventListener(){},parent:{},print(){}};
 vm.runInNewContext(script,{URLSearchParams,location:{search:'?'+new URLSearchParams(params)},document,window,Date});
 return Object.values(nodes).map(n=>n.innerHTML).join('');
}
for(const [type,deck] of Object.entries(D.cards))for(const c of deck){
 const html=render('classic-card',{type,term:c.term,hint:c.hint||'',taboo:(c.taboo||[]).join('|'),answer:c.answer||'',game:type,player:'Niels',round:'1',no:'01'});
 assert.ok(html.includes('PARTY'));assert.ok(html.includes('Niels'));assert.ok(!html.includes('undefined'));
 if(c.answer)assert.ok(html.includes(c.answer));
}
const players=Array.from({length:5},(_,i)=>({id:i,name:'Agent '+i,codename:'Code '+i}));
const packs=E.allocate(players,10,D.missions);
const one=render('mission-pack',{name:packs[0].name,code:packs[0].codename,end:'2027-01-01T00:00',m:JSON.stringify(packs[0].items)});
assert.equal((one.match(/class="label"/g)||[]).length,11);
const all=render('mission-pack',{end:'2027-01-01T00:00',packs:JSON.stringify(packs.map(p=>({name:p.name,code:p.codename,m:p.items})))});
assert.equal((all.match(/class="label"/g)||[]).length,55);
for(const p of packs)assert.ok(all.includes(p.name));
for(const points of ['1 Punkt','2 Punkte','3 Punkte','4 Punkte','5 Punkte'])assert.ok(one.includes(points));
assert.ok(one.includes('Sofort Karte aufdecken'));
assert.ok(one.indexOf('AGENTENKARTE')<one.indexOf('MISSION 01'));
assert.equal((one.match(/Code 0/gi)||[]).length,11);
const hard = E.allocate(players,15,D.missions,Math.random,[5])[0];
const hardPrint = render('mission-pack',{name:hard.name,code:hard.codename,m:JSON.stringify(hard.items)});
assert.equal((hardPrint.match(/class="label"/g)||[]).length,16);
assert.ok(hardPrint.includes('15 Karten · 1 Stufe'));
assert.ok(hardPrint.includes('MISSION 15 / 15'));
const reverse=render('classic-card',{type:'rueckwaerts',term:'STERNSCHNUPPE',player:'Mara',reader:'Niels'});
assert.ok(reverse.includes('STERN&shy;SCHNUPPE'));
assert.ok(reverse.includes('Niels liest vor.'));
assert.ok(reverse.includes('Mara buchstabiert'));
const memory=render('classic-card',{type:'merkduell',reader:'Mara',term:'Zitrone · Wolke · Koffer · Hafen · Pinguin'});
assert.match(memory, /Mara liest vor/);
assert.equal((memory.match(/<li>/g)||[]).length,5);
console.log('PASS: 631 Classic-Druckinhalte, Standardpaket mit 11 und Stufe-5-Paket mit 16 Etiketten.');
