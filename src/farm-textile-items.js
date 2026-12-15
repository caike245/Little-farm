/* Shared catalogue for private textile stock, shop sales, and dyed output. */
const FARM_THREAD_COLORS=Object.freeze({
  white:["branca","White","白色","blanco","白"],red:["vermelha","Red","红色","rojo","赤"],
  pink:["rosa","Pink","粉色","rosa","ピンク"],orange:["laranja","Orange","橙色","naranja","オレンジ"],
  yellow:["amarela","Yellow","黄色","amarillo","黄"],green:["verde","Green","绿色","verde","緑"],
  blue:["azul","Blue","蓝色","azul","青"],purple:["roxa","Purple","紫色","morado","紫"],
  brown:["marrom","Brown","棕色","marrón","茶"],amber:["amarelo-âmbar","Amber","琥珀色","ámbar","琥珀色"],
  straw:["cor de palha","Straw","麦秆色","color paja","麦わら色"],forest:["verde-escura","Forest-green","深绿色","verde oscuro","深緑"],
  lime:["verde-clara","Light green","浅绿色","verde lima","黄緑"],olive:["verde-oliva","Olive","橄榄绿","verde oliva","オリーブ色"],
  aubergine:["berinjela","Aubergine","茄紫色","berenjena","なす紺"],peach:["pêssego","Peach","蜜桃色","melocotón","桃色"]
});
const FARM_THREAD_IDS=Object.freeze(Object.keys(FARM_THREAD_COLORS).map(color=>"thread-"+color));
const FARM_TEXTILE_ITEMS_ART="assets/farm-painted/";
const FARM_TEXTILE_INVENTORY_COPY={
  es:{
    "material":"Material textil",
    "wool":"Lana",
    "woolInfo":"Producida en el corral de ovejas. Hila la lana en el telar para obtener hilo blanco.",
    "woolGold":"La lana dorada solo produce hilo dorado en el telar.",
    "whiteInfo":"Tiñe hilo blanco con fruta o verdura. Si utilizas una fruta o verdura dorada, obtendrás hilo dorado.",
    "dyedInfo":"Hilo teñido con el color de una fruta o verdura.",
    "goldName":"Hilo dorado",
    "threadGold":"Se obtiene con lana dorada en el telar o con hilo blanco y una fruta o verdura dorada en la tina."
  },
  ja:{
    "material":"繊維素材",
    "wool":"羊毛",
    "woolInfo":"羊小屋で生産されます。織り機で紡ぐと白い糸になります。",
    "woolGold":"黄金の羊毛からは金の糸ができます。",
    "whiteInfo":"染色桶で果物や野菜を使って白い糸を染めます。黄金の作物を使うと金の糸になります。",
    "dyedInfo":"果物や野菜で染めた糸です。",
    "goldName":"金の糸",
    "threadGold":"織り機で黄金の羊毛を紡ぐか、染色桶で白い糸と黄金の作物を使うと作れます。"
  },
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
  const [pt,en,zh,es,ja]=FARM_THREAD_COLORS[id.slice(7)],white=id==="thread-white";
  const name=locale==="en"?en+" thread":locale==="zh"?zh+"线":locale==="es"?"Hilo "+es:locale==="ja"?ja+"の糸":"Linha "+pt;
  return {id,name,category:c.material,art:FARM_TEXTILE_ITEMS_ART+id+".webp",level:25,
    price:white?60:85,description:white?c.whiteInfo:c.dyedInfo};
}
