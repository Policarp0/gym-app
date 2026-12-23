"""Oclusão de ambiente assada no Blender (Cycles, CPU)."""
import bpy,pickle,sys,numpy as np
sys.argv=sys.argv[:1]+sys.argv[1:]; from real import *
s=sys.argv[1]; P,P2,Pp,h=pickle.load(open(f'{s}.pkl','rb')); V=relevo(Pp,h)
bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('c'); me.from_pydata(V.tolist(),[],T2.tolist()); uv=me.uv_layers.new(); uv.data.foreach_set('uv',TU.reshape(-1).astype(np.float32)); me.shade_smooth() if hasattr(me,'shade_smooth') else None
o=bpy.data.objects.new('c',me); sc=bpy.context.scene; sc.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
m=bpy.data.materials.new('m'); m.use_nodes=True; me.materials.append(m); im=bpy.data.images.new('ao',1024,1024); n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=24; w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=2.5
bpy.ops.object.bake(type='AO',margin=8); a=np.array(im.pixels[:],np.float32).reshape(1024,1024,4)[::-1,:,0]; a=nd.gaussian_filter(a,1.2); Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f'ao_{s}.png')
