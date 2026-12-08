/* Shared catalogue for private textile stock, shop sales, and dyed output. */
const FARM_THREAD_COLORS=Object.freeze({
  white:["branca","White","白色"],red:["vermelha","Red","红色"],
  pink:["rosa","Pink","粉色"],orange:["laranja","Orange","橙色"],
  yellow:["amarela","Yellow","黄色"],green:["verde","Green","绿色"],
  blue:["azul","Blue","蓝色"],purple:["roxa","Purple","紫色"],
  brown:["marrom","Brown","棕色"],amber:["amarelo-âmbar","Amber","琥珀色"],
  straw:["cor de palha","Straw","麦秆色"],forest:["verde-escura","Forest-green","深绿色"],
  lime:["verde-clara","Light green","浅绿色"],olive:["verde-oliva","Olive","橄榄绿"],
  aubergine:["berinjela","Aubergine","茄紫色"],peach:["pêssego","Peach","蜜桃色"]
});
const FARM_THREAD_IDS=Object.freeze(Object.keys(FARM_THREAD_COLORS).map(color=>"thread-"+color));
const FARM_TEXTILE_ITEMS_ART="assets/farm-painted/";
const FARM_TEXTILE_INVENTORY_COPY={
  "pt-BR":{
    material:"Material têxtil",wool:"Lã",woolInfo:"Produzida no aprisco. Use lã no tear para fazer linha branca.",
    woolGold:"No tear, lã de ouro vira somente linha de ouro.",whiteInfo:"Use linha branca com uma fruta ou legume na bacia de tingimento. Com fruta ou legume de ouro, vira linha de ouro.",
    dyedInfo:"Linha tingida na bacia com a cor de uma fruta ou legume.",goldName:"Linha de ouro",
    threadGold:"Feita com lã de ouro no tear, ou com linha branca e uma fruta ou legume de ouro na bacia."
  },
  en:{
    material:"Textile material",wool:"Wool",woolInfo:"Produced at the sheepfold. Spin wool into white thread at the loom.",
    woolGold:"Golden wool makes only golden thread at the loom.",whiteInfo:"Dye white thread with a fruit or vegetable at the basin. A golden fruit or vegetable makes golden thread.",
    dyedInfo:"Thread dyed at the basin using the color of a fruit or vegetable.",goldName:"Golden thread",
    threadGold:"Made from golden wool at the loom, or from white thread and a golden fruit or vegetable at the basin."
  },
  zh:{
    material:"纺织材料",wool:"羊毛",woolInfo:"产自羊圈，在织机上可纺成白线。",
    woolGold:"黄金羊毛在织机上只会制成金线。",whiteInfo:"在染色盆用水果或蔬菜给白线染色。使用黄金水果或蔬菜会制成金线。",
    dyedInfo:"在染色盆中用水果或蔬菜染成的线。",goldName:"金线",
    threadGold:"可用黄金羊毛在织机上制作，也可在染色盆中用白线和一份黄金水果或蔬菜制作。"
  }
};
function farmWoolItem(locale=language){
  const c=FARM_TEXTILE_INVENTORY_COPY[locale]||FARM_TEXTILE_INVENTORY_COPY["pt-BR"];
  return {id:"wool",name:c.wool,category:c.material,art:FARM_TEXTILE_ITEMS_ART+"wool.webp",level:25,price:45,description:c.woolInfo};
}
function farmThreadItem(id,locale=language){
  if(!FARM_THREAD_IDS.includes(id))return null;
  const c=FARM_TEXTILE_INVENTORY_COPY[locale]||FARM_TEXTILE_INVENTORY_COPY["pt-BR"];
  const [pt,en,zh]=FARM_THREAD_COLORS[id.slice(7)],white=id==="thread-white";
  const name=locale==="en"?en+" thread":locale==="zh"?zh+"线":"Linha "+pt;
  return {id,name,category:c.material,art:FARM_TEXTILE_ITEMS_ART+id+".webp",level:25,
    price:white?60:85,description:white?c.whiteInfo:c.dyedInfo};
}
