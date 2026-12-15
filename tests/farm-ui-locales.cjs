
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const locales=["pt-BR","en","zh","es","ja"];
// These dictionaries are directly selected by locale, without per-key fallback.
const dicts={
 "farm-batch-harvest.js":["copy"],
 "farm-batch-ui.js":["copy"],
 "farm-bed.js":["FARM_BED_COPY"],
 "farm-gold.js":["FARM_GOLD_COPY","FARM_GOLD_COOK_COPY"],
 "farm-interior.js":["INTERIOR_EDIT_COPY"],
 "farm-match-weather.js":["labels"],
 "farm-plot-details.js":["copy"],
 "farm-fishing.js":["FARM_FISHING_COPY"],
 "farm-livestock.js":["LIVESTOCK_COPY","LIVESTOCK_REMOVAL_COPY","LIVESTOCK_STORAGE_COPY"],
 "farm-poultry.js":["POULTRY_COPY"],
 "farm-sheep.js":["FARM_SHEEP_COPY"],
 "farm-textile-items.js":["FARM_TEXTILE_INVENTORY_COPY"],
 "farm-textile.js":["TEXTILE_COPY"],
 "farm-worm-farm.js":["FARM_WORM_FARM_COPY"],
 "farm-skills-panel.js":["words"],
 "farm-world-editor.js":["EDITOR_COPY","FIT_COPY","LAND_COPY"]
};
const flatten=(value,prefix="")=>typeof value==="string"?{[prefix]:value}:
 Object.fromEntries(Object.entries(value).flatMap(([k,v])=>Object.entries(flatten(v,prefix+"."+k))));
const slots=s=>[...(s.match(/\{\w+\}/g)||[])].sort().join();
let count=0;
for(const [file,names] of Object.entries(dicts)){
 const source=fs.readFileSync(path.join(root,"src",file),"utf8").replace(/\r\n/g,"\n");
 for(const name of names){
  const marker=source.match(new RegExp("(^|\\n)(\\s*)const "+name+"\\s*=\\s*(\\{)"));
  assert(marker,file+" "+name);
  const start=marker.index+marker[0].length-1;
  const end=source.indexOf("\n"+marker[2].replace(/^\n/,"")+"};",start);
  // Indentation may include blank lines in the marker. Match the first closing line aligned with the declaration.
  const indent=marker[2].split("\n").at(-1);
  const close=end>=0?end:source.indexOf("\n"+indent+"};",start);
  assert(close>start,file+" "+name);
  const table=vm.runInNewContext("("+source.slice(start,close)+"})");
  for(const locale of ["es","ja"]){
   if(table[locale])continue;
   const assignment=source.match(new RegExp("\\n"+indent+name+"\\."+locale+"\\s*=\\s*(\\{[\\s\\S]*?)\\n"+indent+"\\};"));
   if(assignment)table[locale]=vm.runInNewContext("("+assignment[1]+"})");
  }
  const ref=flatten(table["pt-BR"]);
  for(const locale of locales){
   assert(table[locale],file+" missing "+locale);
   const v=flatten(table[locale]);
   assert.deepEqual(Object.keys(v).sort(),Object.keys(ref).sort(),file+" "+locale);
   for(const k of Object.keys(ref)){
    assert(slots(v[k])===slots(ref[k]),file+" "+locale+" "+k+" placeholders");
    if(ref[k])assert(v[k].trim(),file+" "+locale+" "+k+" blank");
   }
  }
  count+=Object.keys(ref).length;
 }
}
assert(count>350);
console.log("PASS:",count,"localized UI entries with parity in five locales");
