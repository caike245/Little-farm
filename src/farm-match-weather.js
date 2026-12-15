/* Extra, independently matched types in the harvest draw. Sunshine leaves the normal draw intact. */
const FarmMatchWeather=(()=>{
  const kinds=Object.freeze({snow:"weather-ice",rain:"weather-puddle",wind:"weather-leaves",heat:"weather-dry-soil"});
  const sprites=Object.freeze(Object.fromEntries(Object.values(kinds).map(key=>[key,"assets/farm-weather/piece-"+key.slice(8)+".webp"])));
  const labels={
    "pt-BR":{snow:["Neve","Gelo"],rain:["Chuva","Poça"],wind:["Ventania","Folhas"],heat:["Calor intenso","Terra seca"],sun:["Sol",""],tip:"Combine três peças iguais para removê-las. Peças do clima não contam como colheita."},
    en:{snow:["Snow","Ice"],rain:["Rain","Puddle"],wind:["Gale","Leaves"],heat:["Extreme heat","Dry soil"],sun:["Clear",""],tip:"Match three identical pieces to remove them. Weather pieces do not count toward the harvest."},
    zh:{snow:["下雪","冰块"],rain:["下雨","水洼"],wind:["大风","落叶"],heat:["酷热","干土"],sun:["晴朗",""],tip:"消除三个相同棋子即可移除。天气棋子不计入收获。" },
  es:{"snow":["Nieve","Hielo"],"rain":["Lluvia","Charco"],"wind":["Vendaval","Hojas"],"heat":["Calor extremo","Tierra seca"],"sun":["Soleado",""],"tip":"Combina tres fichas iguales para quitarlas. Las del clima no cuentan para la cosecha."},
  ja:{"snow":["雪","氷"],"rain":["雨","水たまり"],"wind":["強風","落ち葉"],"heat":["猛暑","乾いた土"],"sun":["晴れ",""],"tip":"同じピースを3つそろえると消せます。天気のピースは収穫に数えません。"}
  };
  const lang=language=>labels[language]||labels["pt-BR"];
  const info=(kind,language)=>lang(language)[kind]||lang(language).sun;
  const piece=kind=>Object.hasOwn(kinds,kind)?kinds[kind]:null;
  const sprite=type=>Object.hasOwn(sprites,type)?sprites[type]:null;
  function label(type,language){
    const kind=Object.keys(kinds).find(key=>kinds[key]===type);
    return kind?info(kind,language)[1]:null;
  }
  const weatherShare=.14,pestChance=.04,coinChance=.015;
  const pestFrom=1-pestChance,rareFrom=pestFrom-coinChance;
  const rareHarvest=roll=>roll>=pestFrom?"bug":roll>=rareFrom?"coin":null;
  function rollHarvest(roll,crop,kind){
    // Weather and pests take space from ordinary pieces, not coins.
    const rare=rareHarvest(roll);
    if(rare)return rare;
    const extra=piece(kind);
    if(extra&&roll<weatherShare)return extra;
    const ordinary=extra?(roll-weatherShare)*.98/(rareFrom-weatherShare):roll*.98/rareFrom;
    if(ordinary<.44)return crop;
    if(ordinary<.64)return "scissors";
    if(ordinary<.81)return "gloves";
    return "package";
  }
  return Object.freeze({piece,sprite,info,label,tip:language=>lang(language).tip,pestChance,coinChance,weatherShare,rareHarvest,rollHarvest});
})();
