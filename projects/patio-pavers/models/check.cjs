const fs=require('fs'),assert=require('node:assert/strict'),s=fs.readFileSync('Patio-v22.html','utf8')
for(const m of s.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new Function(m[1])
const code=s.slice(s.indexOf('function bH('),s.indexOf('ST.exports={main:bH'))
const geom=new Function('MT','yT',code+';return bH')((color,polygons)=>({color,polygons}),{fromPoints:x=>x})
const opts=Object.fromEntries(new Function("return ("+s.slice(s.indexOf("SH=()=>")+3,s.indexOf("function bH(")).trim().replace(/;$/,"")+")()")().map(o=>[o.name,o.initial]));opts.wall=opts.leftWall=false
const boxes=geom(opts).map(o=>[...o.polygons[0],o.polygons[1][2],o.polygons[2][0],o.polygons[2][2],o.polygons[2][1],o.polygons[3][1]].map(([x,y,z])=>[x+3125,2100-y,z]))
assert(boxes.flat(2).every(Number.isFinite))
assert.equal(geom({...opts,only:true}).length,16)
const tiles=boxes.slice(2,161).filter((_,i)=>i%3===0)
assert.equal(tiles.length,53)
for(let i=0;i<45;i++){
 const [[x,y,z],,[r,t,h]]=tiles[i]
 assert.equal(x,10+610*Math.floor(i/5));assert.equal(y,10+610*(i%5))
 assert.equal(r-x,600);assert.equal(t-y,600);assert(Math.abs(z-h-24)<1e-6)
}
assert.equal(boxes[161][0][0],5500);assert.equal(boxes[162][0][1],3060)
console.log('45 main pavers, 10 mm gaps, 2% falls, 16 timbers',boxes.length)
fs.writeFileSync('mesh.json',JSON.stringify(boxes))
if(+process.argv[2]>=2){
 const [a,b,c,d]=tiles.slice(49)
 assert.equal(a[0][1]-2230,10);assert.equal(b[0][1]-a[2][1],10)
 assert.equal(d[0][1]-b[2][1],10);assert.equal(c[0][1]-3135,10)
 assert(c[0][0]-4965>=10);assert(Math.abs((c[2][0]-c[0][0])*Math.hypot(1,290/6250)-600)<1e-6)
 assert.equal(d[0][0],a[0][0]);assert(d[0][0]-c[2][0]>=10)
 assert(a[0][0]-5575>=10 && 6175-a[2][0]>=10)
 for(let p of [c,d])for(let [x,y] of p.slice(1,3))assert(Math.abs((4155-x/10-y)/Math.sqrt(1.01)-85)<1e-6)
}
const phase=Number(process.argv[2])
assert.equal(opts.base,phase>=4?60:100)
for(let i=2;i<161;i+=3)for(let j=0;j<4;j++){
 let z=boxes[i][j][2]
 for(let [h,expected] of [[boxes[i][j+4][2],37],[boxes[i+1][j][2],37],[boxes[i+1][j+4][2],phase>=3?60:57],[boxes[i+2][j][2],phase>=3?60:57],[boxes[i+2][j+4][2],(phase>=3?60:57)+opts.base]])assert(Math.abs(z-h-expected)<1e-6)
}
console.log('All 53 layer stacks verified')
if(phase>=5){
 const seen=new Set()
 for(let [x,y,z] of tiles.slice(0,45).flatMap(t=>t.slice(0,4))){
   assert(Math.abs(z-(135.2-.02*(x+y)))<1e-6)
   seen.add(x+','+y)
 }
 assert.equal(seen.size,180)
 assert.equal(boxes[176][2][0]-boxes[176][0][0],675)
 assert.equal(boxes[165][0][0]-boxes[161][2][0],600)
 for (let i=0;i<53;i++)for(let j=i+1;j<53;j++){
   const [a,b]=[tiles[i],tiles[j]]
   const dx=Math.max(a[0][0]-b[2][0],b[0][0]-a[2][0])
   const dy=Math.max(a[0][1]-b[2][1],b[0][1]-a[2][1])
   assert(Math.max(dx,dy)>=9.999, i+' vs '+j)
 }
 console.log('All pairs clear; main plane, stair opening and T verified')
}
