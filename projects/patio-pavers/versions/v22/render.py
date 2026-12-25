import bpy,os
s=bpy.context.scene
s.cycles.samples=32
s.cycles.use_denoising=False
s.render.resolution_percentage=80
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
for f,name in [(1,'courtyard'),(3,'stairs'),(4,'downpipe')]:
 s.frame_set(f)
 s.render.filepath=os.path.abspath('Model22-'+name+'.png')
 bpy.ops.render.render(write_still=True)
