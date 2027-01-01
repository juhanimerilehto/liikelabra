'use strict';
// Reuse one matching per outage. A missing edge helps iff it can join two alternating forests.
module.exports=function roolivara(a,{absent},{t,check,metric:m,pack,chart,unique,distinct,index,group,sum}){
 distinct(a,['person','role']);
 const people=unique(a.map(r=>r.person)).sort(index),roles=unique(a.map(r=>r.role)).sort(index);
 check(people.length>=absent+1&&people.length<=(absent===1?80:32)&&roles.length<=25,'Käytä 2–80 henkilöä (kahdella poissaololla 3–32) ja enintään 25 tehtävää.','Use 2–80 people (3–32 for two absences) and at most 25 roles.');
 const slots=[];
 for(const [role,rows] of group(a,'role')){
  check(rows[0].need<=80&&rows.every(r=>r.need===rows[0].need),'Saman tehtävän tarpeen on oltava sama kaikilla riveillä ja enintään 80.','Repeat a consistent demand of at most 80 for each role.');
  for(let i=0;i<rows[0].need;i++)slots.push(role);
 }
 check(slots.length<=90,'Enintään 90 samanaikaista paikkaa.','At most 90 simultaneous slots.');
 const skills=people.map(k=>new Set(a.filter(z=>z.person===k).map(z=>z.role)));
 const edges=skills.map(s=>slots.flatMap((r,i)=>s.has(r)?[i]:[]));
 const cand=[];
 for(let i=0;i<people.length;i++)for(const r of roles)if(!skills[i].has(r))cand.push({i,r,worst:0,gain:0,fixes:0});
 function scenario(out,proof=false,skill=null){
  const adj=skill?edges.map((row,i)=>i===skill.i?[...row,...slots.flatMap((r,j)=>r===skill.r?[j]:[])]:row):edges;
  const pair=slots.map(()=>-1),match=people.map(()=>-1);
  function augment(i,seen){
   for(const j of adj[i])if(!seen[j]){
    seen[j]=1;
    if(pair[j]===-1||augment(pair[j],seen)){pair[j]=i;match[i]=j;return true}
   }
   return false;
  }
  for(const [i] of people.entries())if(!out.has(i))augment(i,[]);
  const deficit=pair.filter(k=>k===-1).length;
  if(proof)return {pair,deficit};
  if(!deficit)return 0;
  let left=people.flatMap((_,i)=>!out.has(i)&&match[i]===-1?[i]:[]);
  const L=new Set(left);
  for(const i of left)for(const j of edges[i])if(pair[j]>=0&&!L.has(pair[j])){L.add(pair[j]);left.push(pair[j])}
  const R=new Set(slots.filter((_,j)=>pair[j]===-1));
  for(const r of R)for(const [i,j] of match.entries())if(j>=0&&skills[i].has(r))R.add(slots[j]);
  for(const c of cand){
    const g=Number(L.has(c.i)&&R.has(c.r));c.gain+=g;c.fixes+=Number(g&&deficit===1);c.worst=Math.max(c.worst,deficit-g);
  }
  return deficit;
 }
 const losses=[],outs=[];
 function include(indices){const out=new Set(indices);outs.push(out);losses.push(scenario(out))}
 for(let i=0;i<people.length;i++){
  if(absent===1)include([i]);
  else for(let j=0;j<i;j++)include([j,i]);
 }
 cand.sort((a,b)=>a.worst-b.worst||b.fixes-a.fixes||b.gain-a.gain||index(a.r,b.r)||a.i-b.i);
 const ranked=roles.map(r=>cand.find(c=>c.r===r)).filter(Boolean).sort((a,b)=>b.gain-a.gain);
 const best=cand[0],before=losses.filter(Boolean).length,fix=best?.fixes||0;
 const skill=best?.gain?best:null,witnesses=[];
 const assignments=outs.flatMap((out,h)=>{
   const missing=[...out].map(i=>people[i]),base=scenario(out,true),trained=skill?scenario(out,true,skill):base;
   witnesses.push([missing[0],missing[1]??'',losses[h],trained.deficit]);
   return slots.map((r,j)=>[missing[0],missing[1]??'',j+1,r,people[base.pair[j]]??'',people[trained.pair[j]]??'',Number(trained.pair[j]===-1)]);
 });
 const result=pack([m(t('Vajaaksi jää','Short-staffed'),before,'/ '+losses.length,0),m(t('Lisätaidolla korjautuu','Fully restored'),fix,'',0),m(t('Pahin vajaus jälkeen','Worst gap after'),best?.worst??Math.max(...losses),'',0)],
 best?.gain?t('Kun '+people[best.i]+' voi hoitaa myös tehtävän '+best.r+', yksi lisäpaikka täyttyy '+best.gain+' tilanteessa. Kaikki poissaoloyhdistelmät painavat yhtä paljon.',
 'Training '+people[best.i]+' for '+best.r+' covers an extra slot in '+best.gain+' scenarios. Absence combinations have equal weight.'):t('Yksi uusi pätevyys ei vähennä vajausta näissä tilanteissa.','One additional skill cannot reduce the gap for these absences.'),
 chart('bars',t('Paras lisätaito tehtävittäin','Best additional skill per role'),[t('Vajaus pienenee','Fewer gaps'),t('Kaikki paikat täyttyvät','Fully covered')],ranked.map(c=>[c.r+' · '+people[c.i],c.gain,c.fixes]).slice(0,10)),
 [t('Tunniste','Code'),t('Uusi tehtävä','New role'),t('Vajaus pienenee','Improves'),t('Korjautuu','Fixed'),t('Pahin vajaus','Worst gap')],cand.map(c=>[people[c.i],c.r,c.gain,c.fixes,c.worst]),
 {scenarios:losses.length,deficits:sum(losses),worst:Math.max(...losses),before,fix,skill:skill?[people[skill.i],skill.r]:null});
 const labels=[t('Poissa 1','Absent 1'),t('Poissa 2','Absent 2')];
 result.reports=[{title:t('Vajaus poissaoloittain','Gaps by absence'),description:t('Puuttuvien henkilöiden määrä ennen ehdotettua koulutusta ja sen jälkeen.','Unfilled positions before and after the suggested training.'),headers:[...labels,t('Ennen','Before'),t('Jälkeen','After')],rows:witnesses},
 {title:t('Työnjako','Assignments'),description:t('Yksi mahdollinen jako. Tyhjä paikka jää täyttämättä. Varmista kelpoisuudet ja saatavuus erikseen.','One feasible allocation. Blanks are unfilled positions. Verify qualifications and availability separately.'),headers:[...labels,t('Paikka','Position'),t('Tehtävä','Role'),t('Ennen','Before'),t('Jälkeen','After'),t('Yhä avoin','Still vacant')],rows:assignments}];
 return result;
};
