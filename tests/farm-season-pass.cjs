const assert=require("node:assert/strict");
const api=require("../src/farm-season-pass.js");
let s;
const now=(day)=>Date.UTC(2027,1,day,1);
const actions=["plant","harvest","match"];
for(let day=1;day<=28;day++){
  for(const [i,kind] of actions.entries())s=api.progress(s,kind,[2,4,2][i],now(day))||s;
  for(const period of api.periods)for(let i=0;i<3;i++){
    const previous=s, claim=api.claimMission(s,period,i,now(day));
    if(claim){assert.ok(claim.xp>previous.xp);assert.equal(api.claimMission(claim,period,i,now(day)),null);s=claim;}
  }
}
assert.equal(s.xp,5000,"50 levels in a 28-day season with basic daily activities");
assert.deepEqual(api.normalize(JSON.parse(JSON.stringify(s))),s);
assert.equal(api.claimRewards(s,"premium",false,now(28)),null);
const free=api.claimRewards(s,"free",false,now(28));
assert.equal(free.count,50);assert.equal(free.medals,10);
assert.equal(api.claimRewards(free.state,"free",false,now(28)),null);
const premium=api.claimRewards(free.state,"premium",true,now(28));
assert.equal(premium.count,50);assert.equal(premium.medals,20);
assert.equal(api.state(premium.state,Date.UTC(2027,2,1)).xp,0);
assert.equal(api.state(premium.state,Date.UTC(2027,0,31)),null);
assert.equal(api.state(premium.state,now(27)),null);
console.log("Pass: 28-day progression, rollover, separate tracks and replay protection OK");
