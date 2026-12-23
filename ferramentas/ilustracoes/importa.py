"""Lê o avatar do projeto (glb) e grava vértices, faces, pesos e ossos em .npz (Y para cima, frente +Z)."""
import bpy,sys,numpy as np
for sx in(sys.argv[1:] or('masculino','feminino')):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'/mnt/project-files/avatar3d/avatar-{sx}.glb')
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];bn=[b.name for b in arm.data.bones]
    V=[];F=[];W=[];P=[];names=[];C=np.array([[1,0,0],[0,0,1],[0,-1,0]],float)
    for o in sorted(bpy.data.objects,key=lambda o:o.name):
        if o.type!='MESH' or not o.vertex_groups: continue
        k=len(names);names.append(o.name);off=len(V);gn=[g.name for g in o.vertex_groups]
        for v in o.data.vertices:
            V.append(C@np.array(o.matrix_world@v.co));w=np.zeros(len(bn))
            for g in v.groups: w[bn.index(gn[g.group])]+=g.weight
            W.append(w/w.sum());P.append(k)
        for f in o.data.polygons:
            q=[off+i for i in f.vertices];F.append(q if len(q)==4 else q+[q[-1]])
    M=np.array(arm.matrix_world);h=lambda p:C@(M[:3,:3]@np.array(p)+M[:3,3])
    np.savez(f'dados/{sx}.npz',V=np.array(V),F=np.array(F),W=np.array(W),P=np.array(P),names=names,bn=bn,par=[b.parent.name if b.parent else '' for b in arm.data.bones],head=[h(b.head_local) for b in arm.data.bones],tail=[h(b.tail_local) for b in arm.data.bones])
    V=np.array(V);print(sx,V.shape,V.min(0),V.max(0))
    for n in('upperleg01.L','upperleg02.L','lowerleg01.L','foot.L','upperarm01.L','lowerarm01.L','wrist.L','spine05','spine01','head','clavicle.L'): print(n,arm.data.bones[n].parent.name,h(arm.data.bones[n].head_local).round(3))
