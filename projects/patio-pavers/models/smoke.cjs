const fs=require('fs'), assert=require('node:assert/strict')
const html=fs.readFileSync('Patio-v22.html','utf8')
const el={}
function element(){
 const context=new Proxy({measureText:()=>({width:80})},{get:(o,k)=>o[k]||(()=>{})})
 return {style:{},classList:{toggle(){},add(){},remove(){}},children:[],clientWidth:950,clientHeight:660,append(){},appendChild(){},getContext:()=>context,add(){},addEventListener(){},removeEventListener(){},setAttribute(){},getRootNode(){return this},value:'',getScreenCTM(){return {inverse(){return {}}}}}
}
for(const m of html.split('<script>')[0].matchAll(/<[^>]*?\bid="?([\w-]+)[^>]*>/g))el[m[1]]=Object.assign(element(),{value:m[0].match(/value="([^"]*)"/)?.[1]||''})
el.kind.value='sizes'
global.document={getElementById:id=>el[id],createElement:element,querySelector:element,addEventListener(){},removeEventListener(){},documentElement:element()}
global.window=global;global.self=global;global.devicePixelRatio=1;global.ResizeObserver=class{observe(){}}
global.DOMPoint=class{constructor(x,y){this.x=x;this.y=y}matrixTransform(){return this}}
const renderer={domElement:element(),setPixelRatio(){},setClearColor(){},setSize(){},render(){}}
renderer.domElement.ownerDocument=document
const src=html.split('<script>')[1].split('</script>')[0].replace('Dr=new fh({antialias:!0})','Dr=renderer')
new Function('renderer',src)(renderer)
el.measure.checked=true;el.measure.onchange()
for(let mode of ['setout','timber','aggregate','spot','levels','risers','cuts','sizes']){
 el.kind.value=mode;el.kind.onchange()
 if(mode==='spot'){
 el.beam.value='140';el.beam.oninput()
 el.aggSvg.onclick({clientX:5500,clientY:3060})
 assert.match(el.aggSpot.textContent,/tape 236/)
 }
}
assert.match(el.marks.innerHTML,/AC/)
assert.match(el.volumes.innerHTML,/1.141/)
console.log('All measurement handlers passed with simulated DOM and renderer')
