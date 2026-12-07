/* The practice farm shares run detection with the game, but has no account state. */
const FarmTrainingPuzzle=(()=>{
  const size=6, count=size*size;
  const sets={
    cleanup:["stone","branch","grass","can","shoe"],
    plant:["seed","soil","water","manure","hoe"],
    harvest:["carrot","strawberry","bug","scissors","gloves","package","coin"],
    cook:["dish","wood","fire","pan","slop"],
    mill:["feed","corn","mill","gear","straw"],
    feed:["feed","hen","egg","insect","soil","hay","cow","milk"],
    eggs:["egg","corn","worm","nest","hen"],
    milk:["milk","cow","hay","insect","soil"],
    incubate:["egg","incubator","cold","heat","chick","cracked"]
  };
  function rng(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  }
  function scan(tiles){return farmMatchRuns(tiles.map(type=>type?{type}:null),size);}
  function adjacent(a,b){
    return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<count&&b<count&&
      Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1;
  }
  function swap(tiles,a,b){
    if(!adjacent(a,b)||tiles[a]===tiles[b])return null;
    const next=[...tiles];[next[a],next[b]]=[next[b],next[a]];
    const matched=[...scan(next).keys()];
    return matched.length?{next,matched}:null;
  }
  function hint(tiles,target,danger){
    for(let a=0;a<count;a++)for(const b of [a+1,a+size]){
      const result=swap(tiles,a,b);
      if(!result)continue;
      const types=result.matched.map(i=>result.next[i]);
      if(types.includes(target)&&(!danger||!types.includes(danger)))return [b,a];
    }
    return null;
  }
  function board(mode,target,seed=1,danger=mode==="harvest"&&target!=="bug"?"bug":null){
    const random=rng(seed),kinds=sets[mode],others=kinds.filter(t=>t!==target&&t!==danger);
    // Each round has at least one learnable swap, but unrelated matches still work.
    for(let attempt=0;attempt<500;attempt++){
      const tiles=Array.from({length:count},()=>others[Math.floor(random()*others.length)]);
      [tiles[0],tiles[1],tiles[8]]=[target,target,target];
      if(danger){tiles[21]=danger;tiles[22]=danger;tiles[29]=danger;}
      if(scan(tiles).size||!hint(tiles,target,danger))continue;
      return tiles;
    }
    throw Error("Practice board missing a legal move");
  }
  function fall(tiles,matched,mode,random,danger=mode==="harvest"?"bug":null){
    const removed=new Set(matched),next=Array(count).fill(null);
    const kinds=sets[mode].filter(t=>t!==danger);
    for(let col=0;col<size;col++){
      let end=size-1;
      for(let row=size-1;row>=0;row--){
        const i=row*size+col;
        if(!removed.has(i))next[end--*size+col]=tiles[i];
      }
    }
    for(let i=count-1;i>=0;i--){
      if(next[i])continue;
      const nextTwo=i%size<size-2&&next[i+1]===next[i+2]?next[i+1]:null;
      const belowTwo=i+2*size<count&&next[i+size]===next[i+2*size]?next[i+size]:null;
      const options=kinds.filter(k=>k!==nextTwo&&k!==belowTwo);
      next[i]=options[Math.floor(random()*options.length)];
    }
    return next;
  }
  return Object.freeze({size,count,modes:Object.freeze(Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,Object.freeze(v)]))),scan,adjacent,swap,hint,board,fall,rng});
})();
