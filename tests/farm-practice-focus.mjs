import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {practiceRoutes} from "../training/practice-focus.mjs";
import {tutorialActionIds} from "../training/practice-curriculum.mjs";

assert.deepEqual(Object.keys(practiceRoutes).sort(),[...tutorialActionIds].sort(),"every interactive lesson has a guided path");
assert.ok(Object.values(practiceRoutes).every(route=>route.length>0));
const css=readFileSync("training/ellie-guide.css","utf8");
assert.match(css,/#farmTrainingDialog\[data-playing\] iframe\{position:absolute;inset:0;width:100%;height:100%/);
const game=readFileSync("src/06-puzzle-board-input-and-combos.js","utf8");
assert.match(game,/LittleFarmPracticeSession&&globalThis.origin==="null"&&globalThis.LittleFarmPracticeAllowsSwap/);
const portrait=readFileSync("assets/farm-ellie/ellie-tutorial-portrait.webp");
assert.equal(portrait.toString("ascii",8,12),"WEBP");
console.log("Tutorial focus routes, full viewport, practice-only swap guard, and painted portrait asset checked.");
