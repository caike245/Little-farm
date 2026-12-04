/* Extra, independently matched types in the harvest draw. Sunshine leaves the normal draw intact. */
const FarmMatchWeather=(()=>{
  const kinds=Object.freeze({snow:"weather-ice",rain:"weather-puddle",wind:"weather-leaves",heat:"weather-dry-soil"});
  const sprites=Object.freeze(Object.fromEntries(Object.values(kinds).map(key=>[key,"assets/farm-weather/piece-"+key.slice(8)+".webp"])));
  const labels={
    "pt-BR":{snow:["Neve","Gelo"],rain:["Chuva","Poça"],wind:["Ventania","Folhas"],heat:["Calor intenso","Terra seca"],sun:["Sol",""],tip:"Combine três peças iguais para removê-las. Peças do clima não contam como colheita."},
    en:{snow:["Snow","Ice"],rain:["Rain","Puddle"],wind:["Gale","Leaves"],heat:["Extreme heat","Dry soil"],sun:["Clear",""],tip:"Match three identical pieces to remove them. Weather pieces do not count toward the harvest."},
    zh:{snow:["下雪","冰块"],rain:["下雨","水洼"],wind:["大风","落叶"],heat:["酷热","干土"],sun:["晴朗",""],tip:"消除三个相同棋子即可移除。天气棋子不计入收获。" }
  };
  const lang=language=>labels[language]||labels["pt-BR"];
  const info=(kind,language)=>lang(language)[kind]||lang(language).sun;
  const piece=kind=>Object.hasOwn(kinds,kind)?kinds[kind]:null;
  const sprite=type=>Object.hasOwn(sprites,type)?sprites[type]:null;
  function label(type,language){
    const kind=Object.keys(kinds).find(key=>kinds[key]===type);
    return kind?info(kind,language)[1]:null;
  }
  const weatherShare=.14,rareFrom=.98;
  function rollHarvest(roll,crop,kind){
    // Rare coins and pests retain their existing odds. Weather takes space from ordinary pieces.
    if(roll>=rareFrom)return roll<.995?"coin":"bug";
    const extra=piece(kind);
    if(extra&&roll<weatherShare)return extra;
    const ordinary=extra?(roll-weatherShare)*rareFrom/(rareFrom-weatherShare):roll;
    if(ordinary<.44)return crop;
    if(ordinary<.64)return "scissors";
    if(ordinary<.81)return "gloves";
    return "package";
  }
  return Object.freeze({piece,sprite,info,label,tip:language=>lang(language).tip,rollHarvest});
})();
