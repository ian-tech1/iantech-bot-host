import test from 'node:test'; import assert from 'node:assert';
import { templates, plans, listNodes } from './store.js';
test('catalog: templates + free plan',()=>{assert.ok(templates.length>=8);assert.equal(plans[0].price,0);});
test('nodes honest: no fake online nodes without worker',()=>{
  const ns=listNodes(); assert.ok(ns.every(n=>n.status!=='online'||n.lastSeen));});
