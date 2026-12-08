const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=path=>fs.readFileSync(path,"utf8");
const p=vm.runInNewContext(source("src/farm-match-runs.js")+source("training/puzzle.js")+";FarmTrainingPuzzle");
for(const [mode,target] of [["cleanup","stone"],["plant","seed"],["plant","soil"],["plant","water"],["plant","manure"],["harvest","bug"],["harvest","carrot"]]){
  for(let seed=1;seed<=35;seed++){
    const board=p.board(mode,target,seed);
    assert.equal(board.length,36);
    assert.equal(p.scan(board).size,0);
    const hint=p.hint(board,target,target==="carrot"?"bug":null);
    assert.ok(hint);
    const result=p.swap(board,...hint),clear=result.matched.map(i=>result.next[i]);
    assert.ok(clear.filter(t=>t===target).length>=3);
    if(target==="carrot"){
      assert.equal(clear.includes("bug"),false);
      assert.equal(board.filter(t=>t==="bug").length,3);
      assert.ok(p.swap(board,...p.hint(board,"bug")).matched.length>=3);
    }
    const next=p.fall(result.next,result.matched,mode,p.rng(seed));
    assert.equal(next.length,board.length);assert.ok(next.every(Boolean));
    assert.equal(p.swap(board,0,7),null,"no diagonal swaps");
    assert.equal(p.swap(board,5,6),null,"no wrapped neighbors");
  }
}
const sourceHtml=source("training/index.html"),launch=source("src/farm-training-launch.mjs");
assert.match(sourceHtml,/connect-src 'none'/);
assert.doesNotMatch(sourceHtml,/farm-account|firebase|farm-save-store|farm-realtime/);
assert.match(launch,/setAttribute\("sandbox","allow-scripts allow-forms"\)/);
assert.match(launch,/event.source!==frame\.contentWindow/);
assert.match(launch,/event.origin!=="null"/);
assert.match(launch,/script\[type=module\]/);
assert.match(launch,/connect-src 'none'/);
console.log("Training: seven deterministic objectives with real legal swaps, bug trap and safe alternative, gravity, no wrap, and sandbox without account access.");

for(const [mode,target,danger] of [
  ["harvest","strawberry","bug"],["cook","dish","slop"],["mill","feed",null],["feed","feed",null],
  ["feed","hay",null],["eggs","egg","hen"],["milk","milk",null],["incubate","egg","cracked"]
]){
  for(let seed=0;seed<24;seed++){
    const board=p.board(mode,target,seed,danger);
    const [a,b]=p.hint(board,target,danger);
    const win=p.swap(board,a,b);
    assert.ok(win.matched.filter(i=>win.next[i]===target).length>=3);
    assert.ok(!win.matched.some(i=>win.next[i]===danger));
    if(danger){
      const trap=p.swap(board,...p.hint(board,danger));
      assert.ok(trap.matched.filter(i=>trap.next[i]===danger).length>=3);
    }
    assert.ok(p.fall(win.next,win.matched,mode,p.rng(seed),danger).every(kind=>p.modes[mode].includes(kind)));
  }
}
for(const f of ["guide-shell","guide-harvest","guide-cooking","guide-animals","guide-skills","guide-farm"])
 assert.ok(sourceHtml.includes('src="'+f+'.js'));
assert.match(launch,/if\(initial\)startStory\(\)/);
assert.match(launch,/function startStory\(\)[\s\S]{0,120}ellie.intro/);
console.log("Advanced training: actual goals for cooking, milling, livestock and a mixed harvest, each with retryable hazards.");
