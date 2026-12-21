const s=require('fs').readFileSync('Patio-v22.html','utf8'),assert=require('assert/strict')
function extract(start,end){let a=s.indexOf(start),b=s.indexOf(end,a);assert(a>=0&&b>a);return s.slice(a,b)}
let beamDown=new Function(extract('function beamDown','let previousBeam')+';return beamDown')()
assert.equal(beamDown(-290,140),'430');assert.match(beamDown(100,40),/above/)
const map={},Se=k=>map[k]??={},Es=[{value:'130'},{value:''},{value:'30'},{value:'10'}]
Se('beam').value=40;Se('markZ').value=100;Se('markDelta').value=40
new Function('Se','Es','PR','Pp','TR','sa',extract('let previousBeam','Se("pieceId").onchange'))(Se,Es,()=>+Se('beam').value,()=>{},()=>{},()=>{})
Se('calibrate').onclick();assert.equal(Se('beam').value,140);assert.equal(Es[0].value,230);assert.equal(Es[3].value,'10')
const geom=new Function('MT','yT',extract('function bH(','ST.exports={main:bH')+';return bH')((color,polygons)=>({color,polygons:polygons.map(vertices=>({vertices}))}),{fromPoints:x=>x})
const EH=new Function("wH",extract('function EH(','bT.exports=EH')+';return EH')(geom)
const opt={pathFall:290,bed:100,patio:74,cross:125,grade:2,extra:true}
const {boards,points}=EH(opt)
assert.equal(points.map(x=>x[0]).join(' '),'A B J C D K U V W X Y Z AA AB AC')
assert.deepEqual(points[12].slice(2,4),points[14].slice(2,4));assert(points[14][4]>points[12][4])
const plan=new Function(extract('function cutPlan','function showStock')+';return cutPlan')()
assert(Math.abs(points[14][4]-(-20.9))<.001)
for(let extra of [true,false]){
 let timber=EH({...opt,extra}).boards,bins=plan(timber)
 assert.deepEqual(bins.flatMap(b=>b.cuts.map(c=>c.id)).sort(),Object.keys(timber).sort())
 assert(bins.length<=11&&bins.every(b=>b.left>=0&&b.left+b.cuts.reduce((a,c)=>a+c.mm+4,0)===2400))
 console.log(extra,bins.length,bins.map(b=>b.left))
}
const {aggZ,gridPoints}=new Function(extract('function aggZ','function renderAggregate')+';return {aggZ,gridPoints}')()
assert.equal(gridPoints(3,2).length,22)
assert.equal(gridPoints(4,3).length,30)
assert(Math.abs(aggZ(opt,0,0,'Main')-75.2)<1e-6)
assert.equal(aggZ(opt,5500,3060,'Main'),-96)
assert(Math.abs(aggZ(opt,6000,2500,'Landing')+238.4)<1e-6)
const zoneAt=new Function(extract('function aggZones','let spot=null')+';return zoneAt')()
for(let [x,y,zone] of [[3000,2500,'Main'],[600,3400,'Left'],[5200,3300,'Landing'],[5600,2500,'Landing'],[5600,1700,undefined],[2300,3400,undefined],[5525,2500,undefined]])assert.equal(zoneAt(x,y),zone)
const render=new Function('Se','be','PR','beamDown',extract('function aggZ','Se(\x27aggSvg\x27).style.cursor')+';return p=>{spot=p;renderAggregate()}')(Se,{...opt,base:60},()=>140,beamDown)
Se('measure').checked=true;Se('kind').value='spot';Se('aggX').value=3;Se('aggY').value=2
render([5500,3060]);assert.match(Se('aggSpot').textContent,/tape 236/)
Se('earth').checked=true;render([0,0]);assert.match(Se('aggSpot').textContent,/ground tape 124.8/)
render([3000,3500]);assert.match(Se('aggSpot').textContent,/Outside/)
const {earthTotals,areaSummary,baseTable}=new Function(extract('function aggZ','let spot=null')+extract('function earthTotals','function RR()')+';return {earthTotals,areaSummary,baseTable}')()
const b={...opt,base:60},areas=areaSummary(b)
assert(Math.abs(areas.Main-16.83)<1e-9)
assert(Math.abs(areas.Main*.06-1.0098)<1e-9)
assert.match(baseTable(b,10),/1.010/)
for(const off of [-50,0,50]){
 const [cut,fill]=earthTotals(b,15.2+off,-94.8+off,-46+off,-156+off,0)
 assert(Math.abs(cut-Math.max(0,off)*.01683)<1e-9)
 assert(Math.abs(fill-Math.max(0,-off)*.01683)<1e-9)
}
console.log(areas,areas.Total*.06)
