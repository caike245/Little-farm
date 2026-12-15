import assert from "node:assert/strict";
globalThis.document={getElementById:()=>null,createElement:()=>({values:new Map(),classes:new Set(),
 style:{setProperty(key,value){this.owner.values.set(key,value);}},classList:{add(name){this.owner.classes.add(name);}},
 addEventListener(){}})};
globalThis.CROP_BY_ID={grape:{},strawberry:{}};
globalThis.cropRasterSprite=id=>"assets/game-sprites/crops/"+(id==="grape"?"grapes":id)+".webp";
const node={append(child){child.style.owner=child;child.classList.owner=child;}};
const {paintFarmMailCrop,frameFarmReceiptCrop}=await import("../src/farm-mailbox.mjs");
const grapes=paintFarmMailCrop(node,"grape");
assert.match(grapes.src,/grapes\.webp$/);
assert.equal(grapes.values.get("--farm-mail-crop-top"),"19%");
assert.ok(grapes.classes.has("farm-receipt-crop-trim"));
const strawberry=paintFarmMailCrop(node,"strawberry");
assert.ok(!strawberry.classes.has("farm-receipt-crop-trim"));
frameFarmReceiptCrop(strawberry,"assets/game-sprites/crops/corn.webp");
assert.equal(strawberry.values.get("--farm-mail-crop-top"),"20%");
console.log("Mailbox and receipts: clip known atlas bleed by resolved asset, including the grape alias.");
