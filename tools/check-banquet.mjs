import assert from 'node:assert/strict';
import {calendarHTML,paperHeading} from '../dist/game/morning-opening-ui.js';
import {BANQUET_BEATS,createBanquetState,banquetAllowedCalls,banquetReady,advanceBanquet,banquetBeat,banquetMinutes} from '../dist/game/banquet.js';
import {createRun} from '../dist/game/event-deck.js';
import {releaseDueCalls,dispatchState,tickShiftClock} from '../dist/game/call-scheduler.js';
import {printPatientList,roundsComplete,nasalComplete} from '../dist/game/morning-events.js';
import {checkMorningCalendar,beginConference,tickConference,nextConferenceSlide,answerConference} from '../dist/game/morning-opening.js';
import {spendShiftTime} from '../dist/game/day-pacing.js';
import {continueOR} from '../dist/game/shift-workflow.js';
import {endingDue} from '../dist/game/endings.js';
assert.equal(banquetMinutes(),38);assert.equal(new Set(BANQUET_BEATS.map(b=>b.id)).size,BANQUET_BEATS.length);
for(let index=0;index<BANQUET_BEATS.length;index++){
 const s=createBanquetState({index,preview:true}),b=banquetBeat(s);assert.equal(s.run.phases[s.phase].id,b.phase);assert.equal(s.run.mode,'banquet');assert(s.opening.conference);assert.equal(s.opening.today,'2027-01-27');assert.deepEqual(s.morning.list.map(p=>p.kind),['discharge','combine','smp']);assert.equal(s.contact.target.extension,'53361');assert.equal(s.fish.variant,'found');assert.equal(s.osaBleed.site,'tonsil');
 if(index>1)assert(roundsComplete(s.morning));if(index>2)assert(nasalComplete(s.morning));
 const allowed=banquetAllowedCalls(s);s.clock=1889;const due=releaseDueCalls(s);assert(due.every(p=>allowed.includes(p.id)));assert.deepEqual(releaseDueCalls(s),[]);assert(!due.some(p=>p.id==='airway')||b.id==='airway');
 const clock=s.clock;spendShiftTime(s,999);assert.equal(s.clock,clock);assert.equal(continueOR(s,'orOral'),null);
 s.mode='pause';const elapsed=s.banquet.elapsed;tickShiftClock(s,50);assert.equal(s.banquet.elapsed,elapsed);s.mode='walk';tickShiftClock(s,1);assert.equal(s.banquet.elapsed,elapsed+1);assert(s.clock<1890||index===16);if(index<16)assert(!endingDue(s));
}
const s=createBanquetState();checkMorningCalendar(s.opening);s.clock=450;tickConference(s.opening,450,{present:true});assert(beginConference(s.opening,450));s.opening.slide=1;assert(nextConferenceSlide(s.opening));assert.equal(s.opening.stage,'questions');assert(answerConference(s.opening,0));assert(banquetReady(s));assert(advanceBanquet(s));
printPatientList(s.morning);s.morning.visited=s.morning.list.slice(0,1).map(p=>p.id);assert(!banquetAllowedCalls(s).includes('outpatientNG'));s.morning.visited.push(s.morning.list[1].id);assert(banquetAllowedCalls(s).includes('outpatientNG'));assert.equal(s.clock,510);assert(!banquetReady(s));s.morning.visited.push(s.morning.list[2].id);assert(banquetReady(s));assert(advanceBanquet(s));assert.equal(banquetBeat(s).id,'nasal');assert(!banquetReady(s));s.morning.escort='done';assert(advanceBanquet(s));assert.equal(banquetBeat(s).id,'ng');
for(let index=3;index<16;index++){
 assert.equal(s.banquet.index,index);const b=banquetBeat(s);if(b.complete)s.completed.push(...b.complete);else if(b.id==='food'){s.food.drinkResponded=true;s.food.orders.push({id:'bento',taken:true});}
 assert(banquetReady(s));assert(advanceBanquet(s));
}
assert.equal(banquetBeat(s).id,'ending');assert.equal(s.banquet.history.length,16);assert(!advanceBanquet(s));
const skip=createBanquetState({index:14});assert(!advanceBanquet(skip));assert(advanceBanquet(skip,{skip:true}));assert.deepEqual(skip.banquet.skipped,['osa']);assert(!skip.completed.includes('tonsil'));
const solo=createRun({mode:'random',seed:'SOLO-PRESERVED'});assert.equal(solo.mode,'random');assert.equal(solo.banquet,undefined);assert.deepEqual(solo,createRun({mode:'random',seed:'SOLO-PRESERVED'}));
const late=createBanquetState({index:9});late.accepted=true;late.banquet.beatElapsed=9;assert(banquetAllowedCalls(late).includes('lunchOrder'));assert(!banquetAllowedCalls(late).includes('fish'));
console.log('Banquet passed: 17 staged entries, 38-minute budget, fixed cases and date, chronological call gates, short paper, completion-driven progression, paused timing, isolated OR work, preview prerequisites, explicit skips and unchanged solo seed behavior.');

const surprise=createBanquetState().opening;for(const stage of ['calendar','waiting','report']){surprise.stage=stage;assert(!calendarHTML(surprise,{year:2027,month:0,selected:'2027-01-27'}).includes('脾氣越來越差'));assert(!paperHeading(surprise).includes('脾氣越來越差'));}surprise.stage='slides';assert(paperHeading(surprise).includes('脾氣越來越差'));
