(function(g){
'use strict';
const VERSION=1, KEY='maslul-civics-v1';
function fresh(){return {version:VERSION,settings:{sound:true,theme:'system',bonus:false,onboarded:false,quickDifficulty:'mixed',writtenDifficulty:'mixed'},stats:{},history:[],drafts:{}}}
const difficulties=['mixed','easy','medium','hard'];
const safeId=k=>typeof k==='string' && /^[a-z0-9_-]{1,60}$/i.test(k) && !['__proto__','prototype','constructor'].includes(k);
function importBackup(v){
if(!v || typeof v!=='object' || v.version!==VERSION || !v.settings || typeof v.settings.sound!=='boolean' || !['light','dark','system'].includes(v.settings.theme)|| typeof v.settings.bonus!=='boolean'||typeof v.settings.onboarded!=='boolean'||!v.stats||typeof v.stats!=='object'||Array.isArray(v.stats)||!Array.isArray(v.history)||!v.drafts||typeof v.drafts!=='object'||Array.isArray(v.drafts))throw new Error('גיבוי לא תקין או אינו שייך למסלול אזרחות');
const s=fresh(); for(const k of ['sound','theme','bonus','onboarded'])s.settings[k]=v.settings[k];
for(const k of ['quickDifficulty','writtenDifficulty']){if(v.settings[k]!==undefined){if(!difficulties.includes(v.settings[k]))throw new Error('רמת קושי לא תקינה');s.settings[k]=v.settings[k]}}
for(const [k,x] of Object.entries(v.stats)){if(!safeId(k)||!x||!Number.isSafeInteger(x.total)||x.total<1||!Number.isSafeInteger(x.wrong)||x.wrong<0||x.wrong>x.total||typeof x.last!=='boolean')throw new Error('נתוני תרגול לא תקינים');s.stats[k]={total:x.total,wrong:x.wrong,last:x.last,lastAt:typeof x.lastAt==='number'&&Number.isFinite(x.lastAt)?x.lastAt:0}}
s.history=v.history.slice(-500).filter(x=>x&&typeof x.date==='number'&&Number.isFinite(x.date)&&typeof x.kind==='string'&&Number.isFinite(x.score)&&Number.isFinite(x.count)).map(x=>({date:x.date,kind:x.kind.slice(0,40),score:x.score,count:x.count}));
for(const [k,vv] of Object.entries(v.drafts)) if(safeId(k)&&typeof vv==='string')s.drafts[k]=vv.slice(0,8000);
return s;
}
function record(s,id,correct){if(!safeId(id)||typeof correct!=='boolean')return;const p=s.stats[id]||{total:0,wrong:0,last:false};p.total++;if(!correct)p.wrong++;p.last=correct;p.lastAt=Date.now();s.stats[id]=p;return p}
function mistakes(s){return Object.keys(s.stats).filter(k=>!s.stats[k].last)}
function summary(s,ids){let seen=0,mastered=0,attempts=0,correct=0;for(const id of ids){let p=s.stats[id];if(!p)continue;seen++;if(p.last)mastered++;attempts+=p.total;correct+=p.total-p.wrong}return{seen,mastered,total:ids.length,percent:ids.length?Math.round(mastered/ids.length*100):0,accuracy:attempts?Math.round(correct/attempts*100):null,attempts}}
function pool(q,topic,bonus,difficulty='mixed'){return q.filter(x=>(topic==='all'||topic===x.topic)&&(bonus||x.tier==='core')&&(difficulty==='mixed'||x.difficulty===difficulty))}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function prioritize(q,s){return shuffle(q).sort((a,b)=>{let rank=x=>!s.stats[x.id]?0:!s.stats[x.id].last?1:2;return rank(a)-rank(b)})}
function chooseRound(q,s,limit=10,mixed=false){
const ordered=prioritize(q,s);if(!mixed)return ordered.slice(0,limit);const selected=[];
for(const level of ['easy','medium','hard']){const x=ordered.find(x=>x.difficulty===level);if(x&&selected.length<limit)selected.push(x)}
const ids=new Set(selected.map(x=>x.id));for(const x of ordered){if(selected.length>=limit)break;if(!ids.has(x.id)){selected.push(x);ids.add(x.id)}}
return shuffle(selected);
}
g.Civics={fresh,importBackup,record,mistakes,summary,pool,shuffle,prioritize,chooseRound,KEY};
})(globalThis);
