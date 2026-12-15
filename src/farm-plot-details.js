/* Live growing-bed details. The plant's existing weather-aware timer remains authoritative. */
const FarmPlotDetails=(()=>{
  const copy={
    "pt-BR":{title:"Canteiro {n}",close:"Fechar",growing:"Crescendo",fruiting:"Frutificando",ready:"Pronto para colher",time:"Até a colheita",yield:"Produção estimada",units:"{n} unidades",wood:"{n} de madeira",cycles:"Tipo de colheita",once:"Uma vez",repeat:"Recorrente",completed:"Colheitas registradas",harvest:"Colher",remove:"Remover plantação",confirmTitle:"Remover esta plantação?",warning:"O canteiro ficará livre. A semente e o progresso desta plantação serão perdidos.",confirm:"Sim, remover",cancel:"Manter plantação",removed:"Plantação removida. O canteiro está livre.",failed:"Não foi possível salvar. A plantação foi mantida."},
    en:{title:"Garden bed {n}",close:"Close",growing:"Growing",fruiting:"Growing fruit",ready:"Ready to harvest",time:"Until harvest",yield:"Estimated yield",units:"{n} units",wood:"{n} wood",cycles:"Harvest type",once:"One harvest",repeat:"Recurring",completed:"Recorded harvests",harvest:"Harvest",remove:"Remove crop",confirmTitle:"Remove this crop?",warning:"The bed will be cleared. The seed and this crop’s progress will be lost.",confirm:"Yes, remove",cancel:"Keep crop",removed:"Crop removed. The bed is free.",failed:"Could not save. The crop was kept."},
    zh:{title:"第 {n} 个菜床",close:"关闭",growing:"生长中",fruiting:"结果中",ready:"可以收获",time:"距离收获",yield:"预估产量",units:"{n} 份",wood:"{n} 份木材",cycles:"收获类型",once:"单次收获",repeat:"可重复收获",completed:"已记录的收获次数",harvest:"收获",remove:"移除作物",confirmTitle:"要移除这株作物吗？",warning:"菜床将被清空，种子和这株作物的生长进度不会返还。",confirm:"确认移除",cancel:"保留作物",removed:"作物已移除，菜床已腾空。",failed:"无法保存，作物已保留。"},
  es:{"title":"Bancal {n}","close":"Cerrar","growing":"En crecimiento","fruiting":"Dando frutos","ready":"Listo para cosechar","time":"Hasta la cosecha","yield":"Producción estimada","units":"{n} unidades","wood":"{n} de madera","cycles":"Tipo de cosecha","once":"Una sola cosecha","repeat":"Cosecha recurrente","completed":"Cosechas registradas","harvest":"Cosechar","remove":"Quitar cultivo","confirmTitle":"¿Quitar este cultivo?","warning":"El bancal quedará libre. Perderás la semilla y el progreso de este cultivo.","confirm":"Sí, quitar","cancel":"Conservar cultivo","removed":"Quitaste el cultivo. El bancal está libre.","failed":"No se pudo guardar. El cultivo se conservó."},
  ja:{"title":"畑{n}","close":"閉じる","growing":"成長中","fruiting":"実が育っています","ready":"収穫できます","time":"収穫まで","yield":"収穫見込み","units":"{n}個","wood":"木材{n}個","cycles":"収穫タイプ","once":"1回だけ","repeat":"繰り返し収穫","completed":"収穫した回数","harvest":"収穫する","remove":"作物を取り除く","confirmTitle":"この作物を取り除きますか？","warning":"畑が空きます。種と成長の進み具合は戻りません。","confirm":"取り除く","cancel":"作物を残す","removed":"作物を取り除きました。畑が空きました。","failed":"保存できませんでした。作物は残っています。"}
  };
  function text(key,n){return (copy[language]||copy["pt-BR"])[key].replace("{n}",String(n??""));}
  function contextAvailable(){
    return !farmScreen.classList.contains("screen-hidden")&&
      !farmScreen.classList.contains("is-world-editing")&&
      !document.querySelector(".farm-visits-dialog[open]")&&
      (typeof window.LittleFarmCanPlay!=="function"||window.LittleFarmCanPlay());
  }
  function facts(plant,crop,now=Date.now()){
    const {sproutAt,readyAt,production}=FarmWeather.growth(plant,crop,now);
    return {
      remaining:Math.max(0,readyAt-now),
      ready:now>=readyAt||!!plant.pendingYield,
      fruiting:!!crop.perennial&&now>=sproutAt,
      min:Math.floor(crop.minHarvest*production+1e-9),
      max:Math.ceil(crop.maxHarvest*production-1e-9),
      completed:Number.isSafeInteger(plant.harvestCount)&&plant.harvestCount>=0?plant.harvestCount:0
    };
  }
  let ui=null,selection=null,timer=null;
  function field(parent,className){
    const row=add(parent,"div","farm-plot-fact "+(className||""));
    return {row,term:add(row,"dt"),value:add(row,"dd")};
  }
  function add(parent,tag,className){
    const node=document.createElement(tag);if(className)node.className=className;parent.append(node);return node;
  }
  function button(parent,className,onClick){
    const node=add(parent,"button",className);node.type="button";node.addEventListener("click",onClick);return node;
  }
  function build(){
    const dialog=add(document.body,"dialog","farm-plot-details");
    dialog.id="farmPlotDetails";
    dialog.setAttribute("aria-labelledby","farmPlotDetailsTitle");
    const card=add(dialog,"section","seed-shop-card farm-plot-details-card");
    const head=add(card,"header","seed-shop-head");
    const headArt=add(head,"img","farm-ui-sprite panel-title-sprite");headArt.alt="";headArt.src=farmRasterSprite("seed");
    const title=add(head,"h2");title.id="farmPlotDetailsTitle";
    const closeBtn=button(head,"seed-shop-close",()=>close());
    closeBtn.innerHTML=farmSprite("close","farm-ui-sprite");closeBtn.autofocus=true;
    const overview=add(card,"div","farm-plot-overview");
    const hero=add(overview,"div","farm-plot-hero");
    const art=add(hero,"img","farm-plot-produce-art");art.alt="";
    const description=add(hero,"div");
    const cropNameNode=add(description,"h3");
    const status=add(description,"p","farm-plot-status");status.setAttribute("aria-live","polite");
    const stats=add(overview,"dl","farm-plot-facts");
    const countdown=field(stats),production=field(stats),cycles=field(stats),completed=field(stats,"farm-plot-stat-wide");
    const harvest=button(overview,"farm-plot-action farm-plot-harvest",()=>harvestSelection());
    const remove=button(overview,"farm-plot-action farm-plot-remove",()=>showConfirmation(true));
    const confirmation=add(card,"section","farm-plot-confirmation");confirmation.hidden=true;
    const confirmTitle=add(confirmation,"h3");
    const warning=add(confirmation,"p");
    const confirmActions=add(confirmation,"div","farm-plot-actions");
    const cancel=button(confirmActions,"farm-plot-action",()=>showConfirmation(false));
    const confirm=button(confirmActions,"farm-plot-action farm-plot-remove",()=>removeSelection());
    const error=add(card,"p","farm-plot-error");error.hidden=true;error.setAttribute("role","alert");
    dialog.addEventListener("click",event=>{if(event.target===dialog)close();});
    dialog.addEventListener("close",()=>{if(!dialog.open)clearSelection();});
    return {dialog,title,closeBtn,overview,art,cropNameNode,status,countdown,production,cycles,completed,harvest,remove,confirmation,confirmTitle,warning,cancel,confirm,error};
  }
  function clearSelection(){clearInterval(timer);timer=null;selection=null;}
  function close(){if(ui?.dialog.open)ui.dialog.close();clearSelection();}
  function isCurrent(){
    return !!selection&&contextAvailable()&&farmState.clearedPlots[selection.index]&&farmState.plots[selection.index]===selection.plant;
  }
  function set(node,value){if(node.textContent!==value)node.textContent=value;}
  function refresh(){
    if(!ui?.dialog.open)return;
    if(!isCurrent()){close();return;}
    const {plant,crop,index}=selection,growth=facts(plant,crop);
    const unitCount=growth.min===growth.max?farmQuantity(growth.min):farmQuantity(growth.min)+"–"+farmQuantity(growth.max);
    const when=growth.ready?text("ready"):growth.fruiting?text("fruiting"):text("growing");
    set(ui.title,text("title",farmQuantity(index+1)));set(ui.cropNameNode,cropName(crop.id));
    const closeLabel=text("close");if(ui.closeBtn.getAttribute("aria-label")!==closeLabel)ui.closeBtn.setAttribute("aria-label",closeLabel);
    set(ui.status,when);set(ui.countdown.term,text("time"));set(ui.countdown.value,formatGrowthTime(growth.remaining));
    set(ui.production.term,text("yield"));set(ui.production.value,text(crop.category==="wood"?"wood":"units",unitCount));
    set(ui.cycles.term,text("cycles"));set(ui.cycles.value,text(crop.perennial?"repeat":"once"));
    set(ui.completed.term,text("completed"));set(ui.completed.value,farmQuantity(growth.completed));
    ui.harvest.hidden=!growth.ready;set(ui.harvest,text("harvest"));set(ui.remove,text("remove"));
    set(ui.confirmTitle,text("confirmTitle"));set(ui.warning,text("warning"));set(ui.cancel,text("cancel"));set(ui.confirm,text("confirm"));
  }
  function showConfirmation(show){
    if(!isCurrent()){close();return;}
    ui.error.hidden=true;ui.overview.hidden=show;ui.confirmation.hidden=!show;
    (show?ui.cancel:ui.remove).focus();
  }
  function removeSelection(){
    if(!isCurrent()){close();return;}
    const {index,plant}=selection;
    farmState.plots[index]=null;
    if(!persistFarmState()){
      farmState.plots[index]=plant;
      ui.error.textContent=text("failed");ui.error.hidden=false;return;
    }
    close();updateFarmScreen();showFarmToast(text("removed"));
  }
  function harvestSelection(){
    if(!isCurrent()||!facts(selection.plant,selection.crop).ready){close();return;}
    const {index}=selection;close();handlePlotTap(index);
  }
  function open(index){
    if(!Number.isInteger(index)||!farmState.clearedPlots[index])return false;
    const plant=farmState.plots[index],crop=plant&&CROP_BY_ID[plant.crop];
    if(!crop||facts(plant,crop).ready)return false;
    // Growing plants never fall through to the harvest puzzle, even if a modal/login blocks the tap.
    if(!contextAvailable()||document.querySelector("dialog[open]"))return true;
    ui ||= build();
    selection={index,plant,crop};ui.art.src=cropRasterSprite(crop.id);
    ui.overview.hidden=false;ui.confirmation.hidden=true;ui.error.hidden=true;
    ui.dialog.showModal();refresh();ui.closeBtn.focus();timer=setInterval(refresh,1000);
    return true;
  }
  return Object.freeze({open,facts});
})();
function openGrowingPlotDetails(index){return FarmPlotDetails.open(index);}
