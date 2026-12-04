/* Shared rules for a simultaneous, separate goal for each ready crop species. */
const FarmBatchHarvest=(()=>{
  const copy={
    "pt-BR":{title:"Colheita em lote",goal:"Metas de todas as culturas",done:"Colheita em lote concluída!",stored:"{n} no inventário",left:"{n} aguardam espaço nos canteiros",zero:"O clima estragou toda esta produção.",changed:"Os cultivos mudaram. Volte à fazenda e inicie outra colheita."},
    en:{title:"Batch harvest",goal:"Goals for all crops",done:"Batch harvest complete!",stored:"{n} in inventory",left:"{n} left on the farm until there is room",zero:"The weather ruined all of this harvest.",changed:"The crops changed. Return to the farm and start another harvest."},
    zh:{title:"批量收获",goal:"所有作物的目标",done:"批量收获完成！",stored:"已将 {n} 件存入背包",left:"还有 {n} 件留在农场",zero:"天气毁掉了本次所有收成。",changed:"作物已变化，请返回农场重新开始。"}
  };
  const text=(key,language,values={})=>(copy[language]||copy["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,k)=>String(values[k]));
  const PER_CROP_GOAL=5;
  function goals(entries){
    const unique=[...new Set(entries.filter(entry=>!entry.remaining).map(entry=>entry.crop))];
    return Object.fromEntries(unique.map(id=>[id,PER_CROP_GOAL]));
  }
  const blank=targets=>Object.fromEntries(Object.keys(targets).map(id=>[id,0]));
  const remaining=(targets,progress,id)=>Math.max(0,(targets[id]||0)-(progress[id]||0));
  function addMoves(targets){
    const kinds=Object.keys(targets).length;
    // The largest boards need breathing room for the second match of each crop.
    // Each extra variety still adds five required pieces and less than two moves.
    return Math.floor(Math.max(0,kinds-5)*.7)+Math.max(0,kinds-10);
  }
  function record(batch,id){
    if(!Object.hasOwn(batch.goals,id)||!remaining(batch.goals,batch.progress,id))return false;
    batch.progress[id]=(batch.progress[id]||0)+1;
    return true;
  }
  function roll(chance,weather,targets,progress,rng=Math.random){
    const rare=FarmMatchWeather.rareHarvest(chance);if(rare)return rare;
    const extra=FarmMatchWeather.piece(weather),offset=extra?FarmMatchWeather.weatherShare:0;
    if(extra&&chance<offset)return extra;
    const common=chance-offset;
    if(common<.09)return "scissors";
    if(common<.16)return "gloves";
    if(common<.23)return "package";
    const ids=Object.keys(targets);
    // Completed crops may still fall, but remaining crops become easier to find.
    const weights=ids.map(id=>remaining(targets,progress,id)?1+remaining(targets,progress,id)*.10:.26);
    let ticket=rng()*weights.reduce((a,b)=>a+b,0);
    return ids.find((id,i)=>(ticket-=weights[i])<0)||ids.at(-1)||"carrot";
  }
  function allocate(entries,capacity){
    const amount=entries.map(()=>0);
    // Spread the first free slots across the batch instead of filling them all from the first bed.
    while(capacity>0){
      let changed=false;
      for(let i=0;i<amount.length&&capacity>0;i++)if(amount[i]<entries[i].quantity){
        amount[i]++;capacity--;changed=true;
      }
      if(!changed)break;
    }
    return amount;
  }
  return Object.freeze({text,goals,blank,remaining,addMoves,record,roll,allocate});
})();
