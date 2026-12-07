/* Shared horizontal and vertical Match-3 run detection. */
function farmMatchRuns(grid,SIZE){
  const at=(r,c)=>r*SIZE+c;
  const cells = new Map();
  const addRun = (indices, direction) => {
    if(indices.length < 3) return;
    for(const i of indices){
      if(!cells.has(i)) cells.set(i,{dirs:new Set(),runs:[]});
      const entry=cells.get(i); entry.dirs.add(direction); entry.runs.push(indices.length);
    }
  };
  for(let r=0;r<SIZE;r++){
    let start=0;
    for(let c=1;c<=SIZE;c++){
      if(c<SIZE && grid[at(r,c)]?.type===grid[at(r,start)]?.type) continue;
      if(grid[at(r,start)])addRun(Array.from({length:c-start},(_,n)=>at(r,start+n)),"h"); start=c;
    }
  }
  for(let c=0;c<SIZE;c++){
    let start=0;
    for(let r=1;r<=SIZE;r++){
      if(r<SIZE && grid[at(r,c)]?.type===grid[at(start,c)]?.type) continue;
      if(grid[at(start,c)])addRun(Array.from({length:r-start},(_,n)=>at(start+n,c)),"v"); start=r;
    }
  }
  return cells;
}
