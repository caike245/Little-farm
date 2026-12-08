const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const cameraCode=fs.readFileSync("src/farm-interior-camera.js","utf8");
const editorCode=fs.readFileSync("src/farm-interior.js","utf8");
const start=editorCode.slice(editorCode.indexOf("function houseFurnitureKinds("),editorCode.indexOf("function updateStovePlacementPreview("));
const viewport={getBoundingClientRect:()=>({width:360,height:450,left:0,top:0}),
  handlers:{},addEventListener(type,handler){this.handlers[type]=handler;},setPointerCapture(){}};
const world={offsetWidth:700,offsetHeight:600,style:{}};
const actions=[],camera={initialized:true,scale:1,x:-100,y:-30},grip={col:1.1,row:.35};
const state=vm.createContext({viewport,world,camera,actions,grip,performance,
  setTimeout,clearTimeout,houseRoom:{hidden:false},farmState:{stove:{purchased:true,position:23}},
  housePlacing:false,houseDraft:null,interiorCanOpen:()=>true,renderFarmInterior(){}});
vm.runInContext(cameraCode+start+`
  enterHouseEditor();
  var cameraUI=mountHouseCamera(viewport,world,camera,{
    grabStove:(node,x,y)=>{actions.push(["grab",node.id,x,y]);return grip;},
    dragStove:(x,y,held)=>actions.push(["drag",x,y,held]),
    dropStove:held=>actions.push(["drop",held]),
    cancelStove:held=>actions.push(["cancel",held])
  });
`,state);
assert.equal(state.houseDraft.position,23,"entering Edit directly prepares the installed stove");
const stove={id:"stove"},target={closest:selector=>selector==="[data-drag-stove]"?stove:null};
function emit(type,x,y,targetArg=target,id=1){
  viewport.handlers[type]({type,pointerId:id,pointerType:"touch",button:0,clientX:x,clientY:y,target:targetArg});
}
emit("pointerdown",140,130);emit("pointermove",143,132);
assert.equal(actions.length,1,"brief jitter is not a drag");
emit("pointermove",169,152);
emit("lostpointercapture",169,152,stove);
emit("pointerup",193,176);
assert.deepEqual(JSON.parse(JSON.stringify(actions)),[["grab","stove",140,130],["drag",169,152,grip],["drag",193,176,grip],["drop",grip]]);
assert.equal(camera.x,-100,"moving the stove does not pan the room");
const blank={closest:()=>null};
emit("pointerdown",170,200,blank);emit("pointermove",130,200,blank);emit("pointerup",130,200,blank);
assert.equal(camera.x,-140,"dragging the bare floor still pans");
camera.x=-100;
actions.length=0;
emit("pointerdown",140,130);emit("pointermove",169,152);emit("pointercancel",169,152);
assert.equal(actions.at(-1)[0],"cancel");
assert.equal(actions.filter(action=>action[0]==="drop").length,0);
actions.length=0;
emit("pointerdown",140,130);emit("pointermove",169,152);emit("pointerdown",197,153,blank,2);
assert.equal(actions.at(-1)[0],"cancel","pinching rolls back the furniture preview");
emit("pointermove",225,153,blank,2);emit("pointerup",225,153,blank,2);emit("pointerup",169,152);
assert.equal(actions.filter(action=>action[0]==="drop").length,0,"pinch cannot place furniture");
vm.runInContext("cameraUI.setPan(true)",state);
actions.length=0;const from=camera.x;
emit("pointerdown",170,200);emit("pointermove",130,200);emit("pointerup",130,200);
assert.equal(actions.length,0,"camera mode never grabs or moves furniture");
assert.notEqual(camera.x,from,"camera mode pans even when the gesture starts on a stove");
console.log("Interior editor: direct activation, preserved stove grab point, no room pan for furniture drag, floor pan unaffected.");
