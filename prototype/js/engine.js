/* Independent, testable game rules. No DOM or storage dependency. */
(function(root,factory){const e=factory();if(typeof module==='object')module.exports=e;else root.PP_ENGINE=e;})(typeof window==='object'?window:globalThis,function(){
'use strict';
function shuffled(a,rng=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function mix(count, levels=[1,2,3,4,5]){
 if(!Number.isInteger(count)||count<1||count>25)throw Error('Bitte 1–25 Missionen pro Agent wählen.');
 const selected=[...new Set(levels)].sort((a,b)=>a-b);
 if(!selected.length||selected.some(d=>!Number.isInteger(d)||d<1||d>5))throw Error('Bitte mindestens eine Schwierigkeitsstufe wählen.');
 const base=Math.floor(count/selected.length),extra=count%selected.length;
 return [1,2,3,4,5].map(d=>{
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
 }).map(m=>({...m,points:m.d}));
 return {...player,name,items:shuffled(items,rng)};
}
function allocate(players,n,pool,rng=Math.random,levels){mix(n,levels);const out=[];for(const p of players)out.push(allocateOne(p,pool,out,rng,{count:n,levels}));return out;}
function missionScore(items,done){return items.reduce((sum,m,i)=>sum+(done.includes(i)?m.d:0),0);}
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
return {shuffled,mix,allocate,allocateOne,missionScore,ranked,cardDeck,missionFits,awardRound,championshipRanking};
});
