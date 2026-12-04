/* Weather lives on cells underneath the matching engine. It cannot block moves or alter the goal. */
const FarmMatchWeather=(()=>{
  const rules=Object.freeze({
    snow:Object.freeze({count:5,layers:2,near:false}),
    rain:Object.freeze({count:6,layers:1,near:true}),
    wind:Object.freeze({count:6,layers:1,near:true}),
    heat:Object.freeze({count:5,layers:1,near:false})
  });
  const labels={
    "pt-BR":{snow:["Neve","Gelo","Quebre o gelo com duas combinações ou poderes na própria célula."],rain:["Chuva","Poça","Seque as poças com combinações ou poderes sobre elas ou ao lado."],wind:["Ventania","Folhas","Espalhe as folhas combinando peças sobre elas ou ao lado."],heat:["Calor intenso","Terra seca","Quebre a terra seca com uma combinação ou poder na própria célula."],sun:["Sol","",""]},
    en:{snow:["Snow","Ice","Break ice with two matches or powers on its cell."],rain:["Rain","Puddle","Dry puddles with a match or power on or next to them."],wind:["Gale","Leaves","Scatter leaves with a match or power on or next to them."],heat:["Extreme heat","Dry soil","Break dry soil with a match or power on its cell."],sun:["Clear","",""]},
    zh:{snow:["下雪","冰块","在冰块所在格消除或使用道具两次即可破冰。"],rain:["下雨","水洼","在水洼格或相邻格消除，即可清除水洼。"],wind:["大风","树叶","在树叶格或相邻格消除，即可吹散树叶。"],heat:["酷热","干土","在干土所在格消除或使用道具，即可打碎干土。"],sun:["晴朗","",""]}
  };
  const copy=(kind,lang)=> (labels[lang]||labels["pt-BR"])[kind]||(labels[lang]||labels["pt-BR"]).sun;
  function create(kind,size,enabled,rng=Math.random){
    const state={kind,cells:new Map()};
    const rule=rules[kind];
    if(!enabled||!rule)return state;
    const spots=Array.from({length:size*size},(_,i)=>i);
    for(let i=0;i<rule.count&&spots.length;i++){
      const [cell]=spots.splice(Math.floor(rng()*spots.length),1);
      state.cells.set(cell,rule.layers);
    }
    return state;
  }
  function hit(state,size,clear){
    const rule=rules[state.kind],changed=[];
    if(!rule||!state.cells.size)return changed;
    const affected=new Set(clear);
    if(rule.near)for(const i of clear){
      const col=i%size,row=Math.floor(i/size);
      if(col>0)affected.add(i-1);
      if(col<size-1)affected.add(i+1);
      if(row>0)affected.add(i-size);
      if(row<size-1)affected.add(i+size);
    }
    for(const i of affected){
      const old=state.cells.get(i);
      if(!old)continue;
      if(old===1)state.cells.delete(i);else state.cells.set(i,old-1);
      changed.push(i);
    }
    return changed;
  }
  return Object.freeze({copy,create,hit});
})();
