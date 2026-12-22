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
const {aggZ,gridPoints}=new Function(extract('function aggZ','const mirrors')+';return {aggZ,gridPoints}')()
assert.equal(gridPoints(3,2).length,22)
assert.equal(gridPoints(4,3).length,30)
assert(Math.abs(aggZ(opt,0,0,'Main')-75.2)<1e-6)
assert.equal(aggZ(opt,5500,3060,'Main'),-96)
assert(Math.abs(aggZ(opt,6000,2500,'Landing')+238.4)<1e-6)
const zoneAt=new Function(extract('function aggZones','let spot=null')+';return zoneAt')()
for(let [x,y,zone] of [[3000,2500,'Main'],[600,3400,'Left'],[5200,3300,'Landing'],[5600,2500,'Landing'],[5600,1700,undefined],[2300,3400,undefined],[5525,2500,undefined]])assert.equal(zoneAt(x,y),zone)
const {surfaceZ,hitSurface}=new Function(extract('function aggZ','const mirrors')+extract('function hitSurface','let tapStart')+';return {surfaceZ,hitSurface}')()
for(const [paving,mortar,layers,depth] of [[true,true,true,0],[false,true,true,37],[false,false,true,60],[false,false,false,120],[true,false,false,0]]){
 const config={...opt,paving,mortar,layers,base:60}
 for(const [x,y,z] of gridPoints(3,2))assert(Math.abs(surfaceZ(config,x,y,z)-aggZ(opt,x,y,z)-60+depth)<1e-7)
 for(const [x,y] of [[1400,1000],[500,3300],[5900,2500],[5200,3300]]){
 const level=surfaceZ(config,x,y,zoneAt(x,y))
 const [a,b]=hitSurface(config,{x:x-3125-100,y:2100-y-100,z:level+1000},{x:.1,y:.1,z:-1})
 assert(Math.hypot(a-x,b-y)<0.001)
 }
}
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
// Check the entrance against independently generated mesh vertices.
for(const [paving,mortar,layers,depth] of [[true,true,true,0],[false,true,true,37],[false,false,true,60],[false,false,false,120]]){
 const cfg={...opt,paving,mortar,layers,base:60}
 for(const x of [0,610,1230]){
 assert(Math.abs(surfaceZ(cfg,x,3060,'Left')-surfaceZ(cfg,x,3060,'Main'))<1e-6)
 const y=4155-x/10-75*Math.sqrt(1.01)
 assert(Math.abs(surfaceZ(cfg,x,y,'Left')-(100-290*x/6250-depth))<1e-6)
 }
 const entry=geom({...cfg,paving:true,mortar:false,layers:false,wall:false,leftWall:false,wood:false,fill:false,concrete:false}).slice(45,49)
 assert.equal(entry.length,4)
 for(const tile of entry)for(const face of tile.polygons.slice(0,2))for(const [u,v,z] of face.vertices)
 assert(Math.abs(surfaceZ(cfg,u+3125,2100-v,'Left')-(z-depth))<1e-6)
}
// Compare each left cut mark with the corresponding 3D edge.
const leftCuts=new Function('aggZ',extract('function leftCuts','function RR()')+';return leftCuts')(aggZ)
for(const cfg of [opt,{...opt,bed:115,cross:145,pathFall:270}]){
 const mesh=geom({...cfg,paving:true,mortar:false,layers:false,wood:false,concrete:false,fill:false})
 leftCuts(cfg).forEach(([l,r],index)=>{
  const tile=mesh[46+2*index], [a,b,c]=tile.polygons[0].vertices,d=tile.polygons[1].vertices[2]
  for(const [edge,start,end] of [[l,a,b],[r,d,c]]){
   assert(Math.abs(edge.depth-Math.hypot(...start.map((v,i)=>v-end[i])))<1e-7)
   assert(Math.abs((4155-edge.x/10-edge.end)/Math.hypot(1,.1)-85)<1e-7)
  }
  assert.equal(r.x-l.x,600)
  if(cfg===opt) console.log(l.depth.toFixed(1),r.depth.toFixed(1))
 })
}
// Closed-form trapezoid areas, independent of the grid sampler.
const edgeY=x=>4155-x/10-75*Math.sqrt(1.01)
const leftArea=1230*(edgeY(615)-3060)/1e6
const landingArea=(600*905+1210*(edgeY(5570)-3135))/1e6
assert(Math.abs(areas.Left-leftArea)<1e-9)
assert(Math.abs(areas.Landing-landingArea)<1e-9)
assert.equal((areas.Total*.060).toFixed(3),'1.141')
for(const [x,y,reading] of [[0,0,4.8],[5500,0,114.8],[0,3060,66],[5500,3060,176]]){
 assert(Math.abs(140-aggZ(opt,x,y,'Main')-60-reading)<1e-6)
}
// Confirm every proposed rough cut covers its longest edge and the full stock fits.
const stock=plan(boards)
assert.equal(stock.length,10)
assert.equal(stock.flatMap(r=>r.cuts).length,16)
for(const sheet of stock){
 let used=0
 for(const {id,mm} of sheet.cuts){
  const [a,b,c,d]=boards[id]
  const length=Math.max(...[[a,b],[a,c],[b,d],[c,d]].map(([p,q])=>Math.hypot(...p.map((v,i)=>v-q[i]))))
  assert(mm>=length+20-1e-6)
  used+=mm+4
 }
 assert(used<=2400)
}
const paving=geom({...opt,paving:true,mortar:false,layers:false,wood:false,concrete:false,fill:false})
assert.equal(paving.length,53)
const whole=paving.filter(tile=>{
 const [a,b,c]=tile.polygons[0].vertices
 return Math.abs(c[0]-a[0]-600)<1e-6&&Math.abs(a[1]-b[1]-600)<1e-6
})
assert.equal(whole.length,47)
assert.equal(paving.length-whole.length,6)
