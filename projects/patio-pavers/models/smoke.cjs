const fs=require('fs'), assert=require('node:assert/strict')
const html=fs.readFileSync('Patio-v22.html','utf8')
const el={},labels=[]
function element(){
 const context=new Proxy({fillText:value=>labels.push(value),measureText:()=>({width:80})},{get:(o,k)=>o[k]||(()=>{})})
 return {set id(k){el[k]=this},dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},children:[],clientWidth:950,clientHeight:660,append(){},appendChild(){},getContext:()=>context,add(){},addEventListener(){},removeEventListener(){},setAttribute(){},getRootNode(){return this},value:'',getScreenCTM(){return {inverse(){return {}}}}}
}
for(const m of html.split('<script>')[0].matchAll(/<[^>]*?\bid="?([\w-]+)[^>]*>/g))el[m[1]]=Object.assign(element(),{value:m[0].match(/value="([^"]*)"/)?.[1]||''})
el.kind.value='none'
el.mount.value='sleeper';el.gridCoords.checked=el.showGrid.checked=el.showValues.checked=true
global.document={getElementById:id=>el[id],createElement:element,querySelector:element,addEventListener(){},removeEventListener(){},documentElement:element()}
global.window=global;global.self=global;global.devicePixelRatio=1;global.ResizeObserver=class{observe(){}}
const events={},storage={};global.addEventListener=(k,f)=>events[k]=f;global.localStorage={setItem:(k,v)=>storage[k]=v,getItem:k=>storage[k]||null}
global.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
const renderer={domElement:element(),setPixelRatio(){},setClearColor(){},setSize(){},render(){}}
renderer.domElement.ownerDocument=document
const listeners={};renderer.domElement.addEventListener=(type,fn)=>{(listeners[type]??=[]).push(fn)};renderer.domElement.getBoundingClientRect=()=>({left:0,top:0,width:950,height:660})
const src=html.split('<script>')[1].split('</script>')[0].replace('Dr=new fh({antialias:!0})','Dr=renderer')
new Function('renderer',src)(renderer)
assert.equal(+el.beam.value,140);assert.equal(el.paneView.hidden,false);assert.equal(el.paneMeasure.hidden,true);el.tabMeasure.onclick()
el.measure.checked=true;el.measure.onchange()
for(let mode of ['setout','timber','aggregate','levels','risers','cuts','sizes']){
 labels.length=0;el.kind.value=mode;el.kind.onchange()
 if(mode==='sizes'){
 for(const mm of ['4,345','1,232','6,250','2,230'])assert(labels.includes(mm),mm)
 for(const mm of ['5,500','3,060'])assert(labels.filter(v=>v===mm).length>=2,mm)
 }
 if(mode==='timber'){
 const dimensions=new Set(labels.filter(v=>/^[A-Z]\d? · \d+ × 200 × 75$/.test(v)))
 assert.equal(dimensions.size,16)
 assert(dimensions.has('F · 2310 × 200 × 75'))
 assert(dimensions.has('F2 · 610 × 200 × 75'))
 assert(dimensions.has('P1 · 1237 × 200 × 75'))
 }
 if(mode==='aggregate'){
 assert(!html.includes('value="spot"'))
 assert(labels.includes('(0, 0)'))
 assert(labels.includes('(5500, 3060)'))
 assert(labels.includes('(1833.3, 1530)'))
 labels.length=0
 el.beam.value='140';el.beam.oninput()
 const click={isPrimary:true,clientX:475,clientY:330};for(const type of ["pointerdown","pointerup"])listeners[type][0](click);assert.match(el.aggSpot.textContent,/tape/);assert(labels.includes(el.aggSpot.textContent.match(/\([0-9.]+, [0-9.]+\)/)[0]))
 assert.match(el.aggTitle.textContent,/Finished paving/)
 const schedule=el.aggRows.innerHTML
 labels.length=0;el.gridCoords.checked=false;el.gridCoords.onchange()
 assert(!labels.includes('(0, 0)'))
 assert(labels.includes(el.aggSpot.textContent.match(/\([0-9.]+, [0-9.]+\)/)[0]))
 assert.equal(el.aggRows.innerHTML,schedule)
 el.gridCoords.checked=true;el.gridCoords.onchange()
 for(const [id,title,reading] of [['seePaving','Top of mortar','41.8'],['seeMortar','Compacted GAP20','64.8'],['seeBase','Prepared ground','124.8']]){
 el[id].checked=false;el[id].onchange()
 assert(el.aggTitle.textContent.includes(title))
 assert.match(el.aggSpot.textContent,/tape/);assert(labels.includes(el.aggSpot.textContent.match(/\([0-9.]+, [0-9.]+\)/)[0]))
 assert(el.aggRows.innerHTML.includes('↓ '+reading+' mm'))
 }
 el.seeBase.checked=true;el.seeBase.onchange()
 assert(el.aggRows.innerHTML.includes("↓ 236 mm"))
 }
}
assert.match(el.marks.innerHTML,/AC/)
assert.match(el.volumes.innerHTML,/1.141/)
console.log('All measurement handlers passed with simulated DOM and renderer')
for(const preset of ['site','timber','base','layout','full']){
 el.layerPreset.value=preset;el.layerPreset.onchange()
 assert.equal(el.mortar.checked,preset==='full')
 assert.equal(el.layers.checked,['base','full'].includes(preset))
}
el.kind.value="setout";el.kind.onchange()
assert.match(el.marks.innerHTML,/↓ 40 mm/);assert.match(el.marks.innerHTML,/↓ 330 mm/)
el.bed.value=115;el.bed.onchange();assert.equal(+el.beam.value,155)
assert.match(el.marks.innerHTML,/↓ 40 mm/)
el.mount.value='ground';el.mount.onchange();assert.equal(+el.beam.value,40);assert.match(el.marks.innerHTML,/↑ 75 above/)
assert.equal(+el.datum.value,130);assert.equal(+el.pathFall.value,290)
el.mount.value='sleeper';el.mount.onchange();el.bed.value=100;el.bed.onchange()
assert(el.datum.disabled&&el.pathFall.disabled)
el.editSurvey.checked=true;el.editSurvey.onchange();assert(!el.datum.disabled)
assert.equal(+el.cross.value,2);el.cross.onchange()
assert.match(el.slope.textContent,/2.00%/)
assert.equal(el.buildDepth.textContent,"Total depth 120 mm")
el.collapse.onclick();assert(el.sidebar.hidden);el.collapse.onclick();assert(!el.sidebar.hidden)
el.tabConfigure.onclick();el.cross.value=3;el.cross.onchange()
el.resetCam.onclick();assert.equal(+el.cross.value,3)
el.pathFall.value=280;el.pathFall.onchange();el.reset.onclick()
assert.equal(+el.cross.value,2);assert.equal(+el.pathFall.value,280)
el.layerPreset.value='site';el.layerPreset.onchange();events.pagehide()
const saved=JSON.parse(Object.values(storage)[0]);assert.equal(saved.tab,'Configure');assert.equal(saved.layers.paving,false)
assert(!('pathFall' in saved))
new Function('renderer',src)(renderer)
assert.equal(el.paneConfigure.hidden,false);assert.equal(el.paving.checked,false)
console.log('Workspace save and restore passed')
el.tabMeasure.onclick();el.kind.value="setout";el.kind.onchange()
assert(!el.beamPanel.hidden && el.pathPanel.hidden)
el.elev.checked=true;el.elev.onchange();assert(!el.elevHead.hidden)
el.markZ.value='150';el.markDelta.value='20';el.calibrate.onclick()
assert.equal(+el.beam.value,170);assert.equal(el.mount.value,'manual')
el.bed.value=125;el.bed.onchange();assert.equal(+el.beam.value,170)
el.mount.value='sleeper';el.mount.onchange();assert.equal(+el.beam.value,165)
el.tabView.onclick();assert(!el.measure.checked)
console.log('Phase 3 laser modes and tab visibility passed')
el.reportDialog.showModal=()=>{el.reportDialog.open=true}
el.reportDialog.close=()=>{el.reportDialog.open=false}
el.reportType.value="all";el.reports.onclick()
assert(el.reportDialog.open)
assert.equal(el.reportBody.innerHTML.split('<section>').length,6)
assert.match(el.reportBody.innerHTML,/Volume pending both front/)
assert(!/undefined|NaN/.test(el.reportBody.innerHTML))
for(let i=0;i<5;i++){
 el.reportType.value=String(i);el.reportType.onchange()
 assert.equal(el.reportBody.innerHTML.split('<section>').length,2)
}
el.closeReport.onclick();assert(!el.reportDialog.open)
el.reportType.value="1";el.reportType.onchange();assert.match(el.reportBody.innerHTML,/53 blanks/)
el.reportType.value='0';el.reportType.onchange()
const layout=el.reportBody.innerHTML
assert.equal(layout.match(/class="stockCard"/g).length,11)
assert.equal(layout.match(/class="blank"/g).length,16)
assert.equal(layout.match(/class="kerf"/g).length,16)
assert.match(layout,/Spare · leave intact/)
assert.equal(layout.match(/class="cutSheet"/g).length,2)
const marks=[...layout.matchAll(/data-mark="(\d+)"/g)].map(m=>+m[1])
assert.deepEqual(marks.slice(-3),[700,1404,2043])
assert(layout.includes('Offcut   353 mm'))
assert(layout.includes('Spare · leave intact'))
el.reportType.value="1";el.reportType.onchange();assert.match(el.reportBody.innerHTML,/53 blanks/)
el.reportType.value='0';el.reportType.onchange()
assert.equal(el.reportBody.innerHTML,layout)
const lengthsFrom=card=>[...card.matchAll(/<text [^>]*y="104"[^>]*>([0-9]+)</g)].map(m=>+m[1])
layout.split('class="stockCard"').slice(1,11).forEach((card,i)=>{
 let start=0
 const expected=lengthsFrom(card).map(len=>{start+=len+4;return start-4})
 assert.deepEqual([...card.matchAll(/data-mark="(\d+)"/g)].map(m=>+m[1]),expected)
 assert.equal(+card.match(/Offcut\s+(\d+)/)[1]+start,2400)
})

async function testFullScreen(){
 const root=document.documentElement
 el.sidebar.hidden=false
 for(const method of [undefined,async()=>{throw Error('denied')},async()=>{document.fullscreenElement=root}]){
  root.requestFullscreen=method
  document.exitFullscreen=async()=>{document.fullscreenElement=null}
  await el.fullScreen.onclick()
  assert(el.sidebar.hidden)
  assert.equal(el.fullScreen.title,'Exit full screen')
  el.collapse.onclick()
  assert(!el.sidebar.hidden)
  await el.fullScreen.onclick()
  assert(!el.sidebar.hidden)
  assert.equal(el.fullScreen.title,'Full screen')
  assert(!document.fullscreenElement)
 }
 el.collapse.onclick()
 await el.fullScreen.onclick()
 await el.fullScreen.onclick()
 assert(el.sidebar.hidden)
 console.log('Full screen and menu restoration passed')
}
testFullScreen().catch(error=>{console.error(error);process.exitCode=1})
