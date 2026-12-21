import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,LEVELS,EVENTS,settings,eligible,delay} from '../config.js';
test('defaults and all event categories',()=>{assert.equal(settings().volume,35);assert.deepEqual(Object.keys(DEFAULTS.events),Object.keys(EVENTS));});
test('invalid input clamps volume and restores activity',()=>{assert.equal(settings({volume:999,level:'bad'}).volume,100);assert.equal(settings({volume:-2}).volume,0);assert.equal(settings({level:'bad'}).level,'normal');});
test('disabled, mute, and disabled event suppress audio',()=>{for(const cfg of [settings({enabled:false}),settings({volume:0}),settings({events:{open:false}})])assert.equal(eligible(cfg,'open',0,100000,()=>0),false);});
test('cooldown and probability for every level',()=>{for(const [level,p] of Object.entries(LEVELS)){const cfg=settings({level});assert.equal(eligible(cfg,'open',1000,1000+p.cooldown-1,()=>0),false);assert.equal(eligible(cfg,'open',1000,1000+p.cooldown,()=>0),true);if(p.chance<1)assert.equal(eligible(cfg,'open',0,100000,()=>.999),false);}});
test('random flight uses interval instead of chance',()=>{const cfg=settings({level:'low'});assert.equal(eligible(cfg,'random',0,100000,()=>.999),true);assert.equal(delay(cfg,()=>0),12);assert.equal(delay(cfg,()=>1),25);});
