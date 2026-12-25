"""Run Blender 4.3 on the V21 file after node check.cjs 5."""
import bpy, json
from mathutils import Vector
from pathlib import Path
boxes=json.loads(Path('mesh.json').read_text())
def apply(o, index):
    assert len(o.data.vertices)==8
    pts=[Vector(((x-3125)/1000,(2100-y)/1000,z/1000)) for x,y,z in boxes[index]]
    o.location=sum(pts,Vector())/8
    bpy.context.view_layer.update()
    for v,i in zip(o.data.vertices,[0,1,2,3,4,6,5,7]):
        v.co=o.matrix_world.inverted()@pts[i]
        assert (o.matrix_world@v.co-pts[i]).length<0.000002
    o.data.update()
    assert all(f.area>0 and f.normal.dot(f.center)>0 for f in o.data.polygons),o.name
O=bpy.data.objects
for j in range(53):
    suffix=f'.{j:03}' if j else ''
    tile=next(o for o in bpy.data.collections['Pavers'].objects if o.name.startswith(f'{j+1:02} |'))
    for k,obj in enumerate([tile,O['Bedding'+suffix],O['GAP20'+suffix]]):
        apply(obj,2+j*3+k)
for j,name in enumerate('S F S2 F2 E P1 P2 P3 P4 G L R'.split()):
    apply(O[name],161+j)
for j,name in enumerate('H H2 T T2 Soil.001'.split()):
    apply(O[name],174+j)
soil=O['Soil']
for v in soil.data.vertices:
    p=soil.matrix_world@v.co
    x=p.x+3.125
    f=(-1.025-p.y)/(4.155-x*.1-.075374-3.125)
    p.x+=.010
    p.y-=.010-.011*f
    p.z-=.0002+.000264*f
    v.co=soil.matrix_world.inverted()@p
soil.data.update()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Patio-Model22.blend').resolve()),compress=True)
