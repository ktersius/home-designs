const fs=require('fs'), assert=require('node:assert/strict')
const html=fs.readFileSync('Patio-v23.html','utf8')
const el={},labels=[]
function element(){
 const context=new Proxy({fillText:value=>labels.push(value),measureText:()=>({width:80})},{get:(o,k)=>o[k]||(()=>{})})
 return {set id(k){el[k]=this},dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},children:[],clientWidth:950,clientHeight:660,append(){},appendChild(){},getContext:()=>context,add(){},addEventListener(){},removeEventListener(){},setAttribute(){},getRootNode(){return this},value:'',getScreenCTM(){return {inverse(){return {}}}}}
}
for(const m of html.split('<script>')[0].matchAll(/<[^>]*?\bid="?([\w-]+)[^>]*>/g))el[m[1]]=Object.assign(element(),{value:m[0].match(/value="([^"]*)"/)?.[1]||''})
el.kind.value='none';el.surfaceReading.value='surface';el.stakeBlock.value='120';el.showValues.checked=el.showGrid.checked=true
el.mount.value='sleeper';el.gridCoords.checked=el.showGrid.checked=el.showValues.checked=true
global.document={getElementById:id=>el[id],createElement:element,querySelector:element,addEventListener(){},removeEventListener(){},documentElement:element()}
global.Option=class{constructor(text,value){this.text=text;this.value=value}};global.window=global;global.self=global;global.devicePixelRatio=1;global.ResizeObserver=class{observe(){}}
const events={},storage={};global.addEventListener=(k,f)=>events[k]=f;global.localStorage={setItem:(k,v)=>storage[k]=v,getItem:k=>storage[k]||null}
global.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
const renderer={domElement:element(),setPixelRatio(){},setClearColor(){},setSize(){},render(){}}
renderer.domElement.ownerDocument=document
const listeners={};renderer.domElement.addEventListener=(type,fn)=>{(listeners[type]??=[]).push(fn)};renderer.domElement.getBoundingClientRect=()=>({left:0,top:0,width:950,height:660})
const src=html.split('<script>')[1].split('</script>')[0].replace('Dr=new fh({antialias:!0})','Dr=renderer')
new Function('renderer',src)(renderer)

function row(id,x,y,z,reading){
 const found='<tr><td>'+id+'</td><td>'+x+'</td><td>'+y+'</td><td>'+z+'</td><td>'+reading+'</td>'
 assert(el.aggRows.innerHTML.includes(found),found+' actual '+el.aggRows.innerHTML.slice(0,250))
}
el.tabMeasure.onclick();el.kind.value='aggregate';el.kind.onchange()
assert.equal(+el.beam.value,140)
assert(el.blockRow.hidden)
row('Main',0,0,135.2,'↓ 4.8 mm')
el.surfaceReading.value='stakes';el.surfaceReading.onchange()
assert(!el.seePaving.checked&&!el.seeMortar.checked&&!el.seeBase.checked)
assert.equal(el.aggSurfaceTapeHead.hidden,false)
assert(!el.blockRow.hidden)
assert.match(el.stakeGuide.textContent,/String line equals finished paving/)
row('A1 · Main',0,0,135.2,'↓ 4.8 mm')
row('A4 · Main',4890,0,37.4,'↓ 102.6 mm')
assert(labels.includes('A1 · String ↓ 4.8'))
assert(labels.includes('Surface ↓ 124.8'))
assert(el.aggRows.innerHTML.includes('<td>↓ 4.8 mm</td><td>↓ 124.8 mm</td>'))
el.stakeBlock.value='150';el.stakeBlock.onchange()
row('A1 · Main',0,0,165.2,'↑ 25.2 above mm')
el.stakeBlock.value='-1';el.stakeBlock.onchange()
assert.equal(+el.stakeBlock.value,150)
el.stakeBlock.value='120';el.stakeBlock.onchange()
el.mount.value='manual';el.mount.onchange();el.beam.value='200';el.beam.oninput()
row('A1 · Main',0,0,135.2,'↓ 64.8 mm')
el.seeBase.checked=true;el.seeBase.onchange()
el.stakeBlock.value='60';el.stakeBlock.onchange()
row('A1 · Main',0,0,135.2,'↓ 64.8 mm')
el.seeMortar.checked=true;el.seeMortar.onchange()
el.stakeBlock.value='37';el.stakeBlock.onchange()
row('A1 · Main',0,0,135.2,'↓ 64.8 mm')
el.seePaving.checked=true;el.seePaving.onchange()
el.stakeBlock.value='0';el.stakeBlock.onchange()
row('A1 · Main',0,0,135.2,'↓ 64.8 mm')
const click={isPrimary:true,clientX:475,clientY:330}
for(const type of ['pointerdown','pointerup'])listeners[type][0](click)
assert.match(el.aggSpot.textContent,/laser to string.*laser to surface/)
el.aggX.value='4';el.aggX.onchange()
row('A5 · Main',4890,0,37.4,'↓ 162.6 mm')
assert.match(el.aggRows.innerHTML,/L1 · Left/)
assert.match(el.aggRows.innerHTML,/R1 · Landing/)
el.reportDialog.showModal=()=>{el.reportDialog.open=true}
el.reportType.value='3';el.reports.onclick()
assert.match(el.reportBody.innerHTML,/String-line stake marks/)
assert.match(el.reportBody.innerHTML,/A5 · Main/)
el.surfaceReading.value='surface';el.surfaceReading.onchange()
assert(el.blockRow.hidden)
assert(el.aggSurfaceTapeHead.hidden)
row('Main',0,0,135.2,'↓ 64.8 mm')
el.reportType.onchange()
assert(!el.reportBody.innerHTML.includes('String-line stake marks'))
assert.match(el.stockRows.innerHTML,/R 535/,'R blank includes plumb end cuts')
console.log('V23 stake reading modes, layer offsets, laser changes, labels, spot readings and reports passed')
