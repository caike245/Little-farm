import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {tutorialActionIds,tutorialChapterIds,tutorialChapters} from "../training/practice-curriculum.mjs";
const source=path=>readFileSync(path,"utf8");
const ids=tutorialChapterIds.slice(0,-1);
for(const locale of ["pt-BR","en","zh"]){
 const chapters=tutorialChapters(locale);
 assert.deepEqual(chapters.map(chapter=>chapter.id),ids);
 for(const chapter of chapters){
  assert.ok(chapter.title.length>0&&chapter.steps.length>1);
  for(const step of chapter.steps)assert.ok(step.title.length>0&&step.detail.length>15);
 }
}
const runtime=source("training/practice-runtime.mjs");
for(const action of tutorialActionIds)assert.match(runtime,new RegExp("^  "+action+":", "m"));
assert.doesNotMatch(runtime,/firebase|globalThis\.fetch|window\.fetch/);
function mount(origin,chapter){
 const parent={},window={parent,origin},document={documentElement:{dataset:{practiceChapter:chapter,practiceLocale:"pt-BR"}},addEventListener(){}};
 const vmState=vm.createContext({window,document,Date,Math});
 vm.runInContext(source("training/practice-bootstrap.js"),vmState);
 return window;
}
const actual=mount("https://example.test","basic");
assert.equal(actual.localStorage,undefined,"real page never receives a substitute for account storage");
const practice=mount("null","basic");
assert.equal(practice.LittleFarmPracticeSession,true);
const basic=JSON.parse(practice.localStorage.getItem("littleFarmProgressV2"));
assert.equal(basic.phase,10);
assert.equal(basic.debrisRemaining.stone,1);
practice.localStorage.setItem("littleFarmProgressV2","trial only");
assert.notEqual(mount("null","basic").localStorage.getItem("littleFarmProgressV2"),"trial only","new lessons never share account state");
console.log("Curriculum: 11 practice chapters and action hooks in three languages; in-memory data is isolated per iframe.");
