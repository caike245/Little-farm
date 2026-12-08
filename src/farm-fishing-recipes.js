/* Fish dishes unlock together with fishing. Fish pantry keys never overlap crops. */
const FARM_FISH_RECIPES=(()=>{
  const rows=[
    ["traira",20,[
      ["traira-grilled","Traíra na brasa","Charcoal-grilled traira","炭烤狼鱼",1,55],
      ["traira-crispy","Iscas crocantes de traíra","Crispy traira bites","香脆狼鱼条",2,75],
      ["traira-stew","Ensopado de traíra","Traira stew","炖狼鱼",3,100]
    ],["Traíra dourada de festa","Golden feast traira","节日黄金狼鱼"]],
    ["tilapia",32,[
      ["tilapia-steamed","Tilápia no vapor","Steamed tilapia","清蒸罗非鱼",1,55],
      ["tilapia-seared","Tilápia selada","Pan-seared tilapia","香煎罗非鱼",2,75],
      ["tilapia-broth","Caldo de tilápia","Tilapia broth","罗非鱼汤",3,100]
    ],["Tilápia dourada da casa","House golden tilapia","招牌黄金罗非鱼"]],
    ["tuna",52,[
      ["tuna-seared","Atum selado","Seared tuna","香煎金枪鱼",1,60],
      ["tuna-skewers","Espetinhos de atum","Tuna skewers","金枪鱼串",2,80],
      ["tuna-salad","Salada morna de atum","Warm tuna salad","温拌金枪鱼沙拉",3,105]
    ],["Atum dourado do rio","River gold tuna","金河金枪鱼"]],
    ["salmon",65,[
      ["salmon-grilled","Salmão grelhado","Grilled salmon","香烤三文鱼",1,65],
      ["salmon-smoked","Salmão defumado","Smoked salmon","烟熏三文鱼",2,85],
      ["salmon-roasted","Salmão assado com ervas","Herb-roasted salmon","香草烤三文鱼",3,110]
    ],["Salmão dourado nobre","Royal golden salmon","皇家黄金三文鱼"]]
  ];
  const art=id=>"assets/farm-fishing/"+id+".webp?v=painted-2";
  function dish(id,ingredients,name,prepSeconds,salePrice,goldInput){
    return Object.freeze({id,ingredients:Object.freeze(ingredients),level:5,
      name:Object.freeze({"pt-BR":name[0],en:name[1],zh:name[2]}),prepSeconds,salePrice,
      kind:goldInput?"gold-special":"fish",art:art(id),...(goldInput?{goldInput}:{})});
  }
  return Object.freeze(rows.flatMap(([fish,price,dishes,rareName])=>{
    const ingredient="fish:"+fish;
    return [
      ...dishes.map(([id,pt,en,zh,count,seconds])=>dish(id,{[ingredient]:count},[pt,en,zh],seconds,2*price*count+5)),
      dish("rare-fish-"+fish,{["gold:"+ingredient]:1},rareName,150,20*price+5,ingredient)
    ];
  }));
})();
