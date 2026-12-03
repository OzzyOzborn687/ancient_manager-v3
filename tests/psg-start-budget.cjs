'use strict';
const assert=require('node:assert/strict'),{run}=require('./harness22.cjs')({modelVersion:8});
assert(run("var psgBudgetId=S.teams.find(t=>t.psg91).id; clubState13(S.teams[psgBudgetId]).budget===4000000"));
assert(run("fresh(psgBudgetId);my().psg91&&roster().length===0&&S.budget===4000000&&clubState13(my()).budget===4000000&&validSave(S)"));
assert(run("S.budget=1732156;clubState13(my()).budget=2178643;S=JSON.parse(JSON.stringify(S));migrate();S.budget===1732156&&clubState13(my()).budget===2178643&&validSave(S)"));
assert(run("fresh(S.teams.find(t=>t.name==='LGD Gaming').id);my().name==='LGD Gaming'&&S.budget===startingBudget(S.club)&&S.budget!==4000000&&validSave(S)"));
console.log('PASS PSG starting budget: $4m for team creation and new player career, empty roster, saves unaffected, LGD unchanged.');
