const assert=require("node:assert/strict");
const pass=require("../src/farm-season-pass.js");
const now=Date.UTC(2026,11,15,12);
for(const period of pass.periods){
  let s=pass.state(null,now);
  s=pass.progress(s,"plant",2,now);
  if(period!=="day")s=pass.progress(s,"plant",43,now);
  s=pass.claimMission(s,period,0,now);
  s=pass.progress(s,"match",36,now);
  const order=()=>pass.sortedMissions(s,period).map(m=>m.i);
  const first=[2,...pass.missions(s,period).slice(1).filter(m=>m.i!==2).map(m=>m.i),0];
  assert.deepEqual(order(),first,period+": ready, pending, claimed");
  assert.equal(pass.readyByPeriod(s)[period],1);
  assert.equal(pass.missions(s,period)[2].kind,"match");
  s=pass.claimMission(s,period,2,now);
  assert.deepEqual(order(),[...first.slice(1),2],period+": claim moves to bottom");
  assert.equal(pass.readyByPeriod(s)[period],0);
}
assert.deepEqual(pass.sortedMissions(null,"day"),[]);
console.log("Mission ordering and resgates verified for day, week and month.");
