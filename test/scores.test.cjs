const test=require('node:test'),fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {join}=require('node:path');
function load(){
 const html=fs.readFileSync(join(__dirname,'../index.html'),'utf8');
 const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],{value:'',textContent:'',focus(){}}]));
 const window={};const ctx={window,document:{getElementById:id=>elements[id]||null}};
 vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],ctx);window.onload();
 return {submit(score){elements.score.value=score;elements.calculate.onclick();return {results:elements.results.value,error:elements.score_error.textContent}}};
}
test('two scores produce correct high, low, integer average and total',()=>{
 const app=load();app.submit('80');const result=app.submit('100');
 assert.match(result.results,/Highest score: 100/);assert.match(result.results,/Lowest score: 80/);
 assert.match(result.results,/Average Score: 90/);assert.match(result.results,/Total: 180/);
});
test('reject empty, partial, fractional and unsafe integer inputs without changing results',()=>{
 const app=load();const before=app.submit('80').results;
 for(const value of ['','82oops','80.9','1e2','9007199254740992']){
  const result=app.submit(value);assert.equal(result.error,'Please enter a whole number.');assert.equal(result.results,before);
 }
});
test('highest score honors signed values accepted by the original exercise',()=>{
 const app=load();const result=app.submit('-10');assert.match(result.results,/Highest score: -10/);
});
