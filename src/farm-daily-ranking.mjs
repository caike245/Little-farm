/* UTC midnight is 21:00 in Brasília (UTC−03:00). The server independently
   enforces the cutoff; a viewer's clock cannot reveal unpublished balances. */
export const DAY_MS=86400000;
export const rankingCutoff=(now=Date.now())=>Math.floor(now/DAY_MS)*DAY_MS;
const score=value=>Number.isSafeInteger(value)&&value>=0?value:0;
export function rankCandidate(uid,snapshot,previous,now=Date.now()){
  const name=(snapshot.playerName||"Farm "+uid.slice(-8)).slice(0,28);
  const missionsCompleted=Math.min(1000000000,score(snapshot.missions?.completedCount));
  const values={name,xp:score(snapshot.xp),coins:score(snapshot.coins),bestCombo:score(snapshot.bestCombo),
    ...(missionsCompleted?{missionsCompleted}:{})};
  const signature=JSON.stringify(values);
  if(previous?.signature===signature)return null;
  const visibleAt=rankingCutoff(now)+DAY_MS;
  const slot=previous?(previous.visibleAt===visibleAt?previous.slot:1-previous.slot):0;
  return {stage:{signature,visibleAt,slot},row:{uid,visibleAt,slot,...values}};
}
export function rankRows(wire,legacy,field,cutoff){
  // Two rows per player; older confirmed rows persist for inactive players.
  const latest=new Map();
  for(const row of Object.values(wire||{})){
    if(typeof row?.uid!=="string"||!Number.isSafeInteger(row.visibleAt)||row.visibleAt>cutoff)continue;
    if(!latest.has(row.uid)||latest.get(row.uid).visibleAt<row.visibleAt)latest.set(row.uid,row);
  }
  const missions=field==="missionsCompleted",result=missions?[]:legacy.filter(row=>!latest.has(row.id));
  for(const row of latest.values())if((field!=="bestCombo"||row.bestCombo>=2)&&(!missions||score(row.missionsCompleted)>0))
    result.push({id:row.uid,name:row.name,score:score(row[field])});
  return result.filter(row=>Number.isSafeInteger(row.score)&&row.score>=0)
    .sort((a,b)=>b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,50);
}
