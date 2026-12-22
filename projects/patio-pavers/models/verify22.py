"""Run node check.cjs 5, then blender -b Patio-Model22.blend --python-exit-code 1 --python verify22.py"""
import bpy, json, math
from pathlib import Path
m=json.loads(Path('mesh.json').read_text())
def check(name,index):
    o=bpy.data.objects[name]
    expected=m[index]
    actual=[]
    for vertex in o.data.vertices:
        x,y,z=o.matrix_world@vertex.co
        actual.append((3125+x*1000,2100-y*1000,z*1000))
    assert len(actual)==len(expected)==8
    for p in expected:
        nearest=min(actual,key=lambda a: math.dist(p,a))
        assert math.dist(p,nearest)<0.002,(name,p,nearest)
        actual.remove(nearest)
def near(a,b):
    assert abs(a-b)<.001,(a,b)
for j in range(53):
    suffix=f'.{j:03}' if j else ''
    name=next(o.name for o in bpy.data.collections['Pavers'].objects if o.name.startswith(f'{j+1:02} |'))
    for k,n in enumerate([name,'Bedding'+suffix,'GAP20'+suffix]):
        check(n,2+j*3+k)
    for x,y,z in m[2+j*3][:4]:
        if j<45: near(z,135.2-.02*(x+y))
        elif j>=49: near(z,100-.0464*x)
        else:
            a=74-.02*x
            near(z,a+(100-.0464*x-a)*(y-3060)/(1095-.1*x-75*math.sqrt(1.01)))
for i,name in enumerate('S F S2 F2 E P1 P2 P3 P4 G L R'.split()): check(name,161+i)
for i,name in enumerate('H H2 T T2'.split()): check(name,174+i)
near(140-m[166][0][2],40)
near(140-m[169][2][2],330)
for j in (46,48,51,52):
    for x,y,z in m[2+j*3][1:3]:
        near((41550-x-10*y)/math.sqrt(101),85)
for j in (49,50):
    a,b,c,d=m[2+j*3][:4]
    near(math.dist(a,d),580)
    near(math.dist(a,b),442.5)
print('Matched 1,400 vertices across 175 objects. Independent falls, entries, cuts and laser checks passed.')
