import {test} from 'node:test';
import assert from 'node:assert/strict';
import {settings,ambient} from '../config.js';
import {environmentMode,targets,effectiveSettings,environmentDelay,transitionEnvironment,environmentView,environmentLocation} from '../environment.js';

test('defaults, migration, relative levels and clamping',()=>{
 const cfg=settings({volume:35,activity:80});
 assert.deepEqual([cfg.backgroundVolume,cfg.backgroundActivity,cfg.backgroundInterval,cfg.departureSeconds,cfg.arrivalSeconds,cfg.idleVolume,cfg.idleActivity],[59,50,10,35,20,10,15]);
 assert.equal(effectiveSettings(cfg,'background').volume,35*.59);
 assert.equal(effectiveSettings(cfg,'background').activity,40);
 assert.equal(effectiveSettings(cfg,'idle').activity,12);
 assert.deepEqual(targets(cfg,'locked'),{volume:0,activity:0});
 assert.equal(ambient(effectiveSettings(settings({backgroundEnabled:false}),'background')),false);
 assert.equal(ambient(effectiveSettings(settings({backgroundActivity:0}),'background')),false);
 assert.equal(settings({backgroundInterval:1,arrivalSeconds:150,idleVolume:-1}).backgroundInterval,6);
 assert.equal(settings({backgroundInterval:1,arrivalSeconds:150,idleVolume:-1}).arrivalSeconds,120);
 assert.equal(settings({backgroundInterval:1,arrivalSeconds:150,idleVolume:-1}).idleVolume,0);
});
test('background opportunity interval is recomputed with +/- five minutes',()=>{
 const cfg=settings({backgroundInterval:12});
 assert.equal(environmentDelay(cfg,'background',()=>0),7);
 assert.equal(environmentDelay(cfg,'background',()=>.5),12);
 assert.equal(environmentDelay(cfg,'background',()=>1),17);
 assert.equal(environmentDelay(settings({backgroundInterval:6}),'background',()=>0),1);
});
test('foreground, background, idle, locked detection',()=>{
 assert.equal(environmentMode('active',true),'foreground');
 assert.equal(environmentMode('active',false),'background');
 assert.equal(environmentMode('idle',true),'idle');
 assert.equal(environmentMode('locked',true),'locked');
});
test('individual transitions, rapid reversal without a volume jump, no periodic writes',()=>{
 const cfg=settings(),now=100000;
 const fg=transitionEnvironment(null,cfg,'foreground',now);
 const bg=transitionEnvironment(fg,cfg,'background',now);
 const middle=now+10000;
 assert.equal(environmentView(bg,'gustav',now).level,1);
 assert.ok(environmentView(bg,'gustav',middle).level>environmentView(bg,'frieda',middle).level);
 assert.equal(environmentView(bg,'hugo',now+35000).level,.59);
 assert.equal(transitionEnvironment(bg,cfg,'background',middle),bg);
 const back=transitionEnvironment(bg,cfg,'foreground',middle);
 assert.deepEqual(environmentView(back,'hugo',middle).level,environmentView(bg,'hugo',middle).level);
 assert.equal(environmentLocation(back,'hugo',middle),'nähert sich');
 assert.equal(environmentView(back,'gustav',middle+24000).level,1);
 const locked=transitionEnvironment(back,cfg,'locked',middle+1000);
 assert.equal(environmentView(locked,'gustav',middle+1000).level,0);
 const zero=transitionEnvironment(fg,settings({departureSeconds:0}),'background',now);
 assert.equal(environmentView(zero,'hugo',now).level,.59);
});
