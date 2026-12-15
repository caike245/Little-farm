const assert=require("node:assert/strict");
const api=require("../src/farm-season-pass.js");
let s;
const now=(day)=>Date.UTC(2027,1,day,1);
const actions=["plant","harvest","match"];
for(let day=1;day<=28;day++){
  for(const [i,kind] of actions.entries())s=api.progress(s,kind,[2,4,2][i],now(day))||s;
  for(const period of api.periods)for(const {i} of api.missions(s,period)){
    const previous=s, claim=api.claimMission(s,period,i,now(day));
    if(claim){assert.ok(claim.xp>previous.xp);assert.equal(api.claimMission(claim,period,i,now(day)),null);s=claim;}
  }
}
assert.equal(s.xp,5000,"50 levels in a 28-day season with basic daily activities");
let dailyOnly;
for(let day=1;day<=28;day++){
  for(const [i,kind] of actions.entries())dailyOnly=api.progress(dailyOnly,kind,[2,4,2][i],now(day))||dailyOnly;
  for(const m of api.missions(dailyOnly,"day")){
    assert.equal(m.xp,60);
    dailyOnly=api.claimMission(dailyOnly,"day",m.i,now(day))||dailyOnly;
  }
  if(day===1)assert.equal(dailyOnly.xp,180);
  if(day===27)assert.equal(dailyOnly.xp,4860);
}
assert.equal(dailyOnly.xp,5000,"daily missions alone can finish February");
assert.deepEqual(api.normalize(JSON.parse(JSON.stringify(s))),s);
assert.equal(api.claimRewards(s,"premium",false,now(28)),null);
const free=api.claimRewards(s,"free",false,now(28));
assert.equal(free.count,50);assert.equal(free.medals,10);
assert.equal(api.claimRewards(free.state,"free",false,now(28)),null);
const premium=api.claimRewards(free.state,"premium",true,now(28));
assert.equal(premium.count,50);assert.equal(premium.medals,30);
assert.equal(premium.coins,free.coins*3);
assert.equal(api.reward("free",1).coins,100);
assert.equal(api.reward("free",50).coins,10000);
assert.equal(api.reward("premium",1).coins,300);
assert.equal(api.reward("premium",50).coins,30000);
assert.equal(api.claimRewards({...s,xp:100,free:[]},"free",false,now(28)).coins,100);
for(let level=2;level<=50;level++){
  const previous=api.reward("free",level-1),prize=api.reward("free",level);
  assert.ok(prize.coins>previous.coins);
  assert.equal(api.reward("premium",level).coins,prize.coins*3);
}
assert.equal(free.seeds.filter(seed=>seed.golden).length,3);
assert.equal(free.seeds.filter(seed=>!seed.golden).length,5);
assert.equal(api.reward("free",4).seed,undefined);
assert.deepEqual(api.reward("free",5).seed,{crop:"carrot",golden:false,count:3});
assert.deepEqual(api.reward("premium",5).seed,{crop:"carrot",golden:false,count:9});
assert.deepEqual([5,10,15,20,25,30].map(n=>api.reward("free",n).seed.crop),
  ["carrot","tomato","strawberry","carrot","corn","tomato"]);
assert.ok(Array.from({length:39},(_,i)=>!api.reward("premium",i+1).seed?.golden).every(Boolean));
const atFive={...s,xp:500};
assert.deepEqual(api.claimRewards(atFive,"free",false,now(28)).seeds,[{crop:"carrot",golden:false,count:3}]);
assert.equal(api.claimRewards({...atFive,free:[1,2,3,4,5]},"free",false,now(28)),null,
  "levels claimed before the update do not produce duplicate rewards");
assert.deepEqual(premium.seeds,free.seeds.map(seed=>({...seed,count:seed.count*3})));
assert.deepEqual(premium.outfits,["pass-red-gala"]);
assert.equal(free.outfits,undefined);
assert.equal(api.reward("premium",50).outfit,"pass-red-gala");
assert.equal(api.reward("premium",49).outfit,undefined);
assert.equal(api.reward("free",50).outfit,undefined);
assert.equal(api.claimRewards({...s,xp:4999},"premium",true,now(28)).outfits,undefined);
assert.equal(api.claimRewards(premium.state,"premium",true,now(28)),null);
assert.equal(api.state(premium.state,Date.UTC(2027,2,1)).xp,0);
assert.equal(api.state(premium.state,Date.UTC(2027,0,31)),null);
assert.equal(api.state(premium.state,now(27)),null);
const legacy={month:"2027-02",xp:123,day:{key:2,counts:[2,3,2],claimed:5},week:{key:1,counts:[12,23,10],claimed:5},monthly:{key:1,counts:[45,38,20],claimed:1},free:[1],premium:[]};
let updated=api.state(legacy,now(2));
assert.deepEqual(api.missions(updated,"day").map(m=>m.kind),actions);
assert.deepEqual(api.missions(updated,"week").map(m=>m.kind),[...actions,"earn","seed","cook","harvest"]);
assert.deepEqual(api.missions(updated,"month").map(m=>m.kind),[...actions,"earn","seed","cook","harvest","plant"]);
assert.deepEqual(api.missions(updated,"week").filter(m=>m.claimed).map(m=>m.i),[0,2]);
assert.equal(api.missions(updated,"week")[6].count,23);
assert.equal(api.missions(updated,"month")[7].count,45);
assert.equal(api.claimMission(updated,"week",6,now(2)),null);
updated=api.progress(updated,"harvest",32,now(2));
updated=api.claimMission(updated,"week",6,now(2));
assert.equal(updated.xp,263);
assert.equal(api.missions(api.normalize(updated),"week")[6].claimed,true);
assert.equal(api.claimMission(updated,"week",6,now(2)),null);
assert.equal(api.missions(api.state(updated,now(8)),"week")[6].claimed,false);
assert.equal(api.missions(api.state(updated,now(8)),"month")[6].count,70);
for(const [kind,index,count] of [["earn",3,3500],["seed",4,18],["cook",5,18],["plant",7,50]]){
  updated=api.progress(updated,kind,count,now(2));
  assert.ok(api.missions(updated,"month")[index].count>=api.missions(updated,"month")[index].target);
  updated=api.claimMission(updated,"month",index,now(2));
  assert.equal(api.missions(api.normalize(updated),"month")[index].claimed,true);
}
assert.equal(api.missions(api.state(updated,Date.UTC(2027,2,1)),"month")[7].claimed,false);
console.log("Pass: 3 daily, 7 weekly, 8 monthly, legacy compatibility, 28-day basic progression, rollover, and replay protection OK");

const alertDay=now(7);
let alert=api.progress(null,"plant",12,alertDay);
alert=api.progress(alert,"harvest",4,alertDay);
assert.deepEqual(api.readyByPeriod(alert),{day:2,week:1,month:0},"counts only finished tasks in each tab");
alert=api.claimMission(alert,"day",0,alertDay);
assert.deepEqual(api.readyByPeriod(alert),{day:1,week:1,month:0},"claim clears one alert");
const dayBoundary=Date.parse("2027-02-08T00:00:00Z");
assert.deepEqual(api.readyByPeriod(api.state(alert,dayBoundary-1)),{day:1,week:1,month:0});
assert.deepEqual(api.readyByPeriod(api.state(alert,dayBoundary)),{day:0,week:0,month:0},"alert expires at 21h Brasília");
assert.deepEqual(api.readyByPeriod({...alert,xp:api.maxXp}),{day:0,week:0,month:0},"maxed pass has no claimable XP");
assert.deepEqual(api.readyByPeriod(null),{day:0,week:0,month:0},"no account has no alerts");
