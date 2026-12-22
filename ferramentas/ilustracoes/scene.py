import bpy, numpy as np
from mathutils import Matrix
def lin(h):
    c=np.array([int(h[i:i+2],16) for i in(1,3,5)])/255;return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
C2B=np.array([[1,0,0],[0,0,-1],[0,1,0]],float) # Y-up -> Z-up
MATS={}
def mat(n,col,rough=.5,metal=0,attr=False,coat=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*lin(col),1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat
    if attr:
        a=m.node_tree.nodes.new('ShaderNodeAttribute');a.attribute_name='Col';m.node_tree.links.new(a.outputs['Color'],b.inputs['Base Color'])
    MATS[n]=m
def init(res=512,spp=20):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_denoising=True;c.max_bounces=4;c.diffuse_bounces=2;c.glossy_bounces=2;c.caustics_reflective=False;c.caustics_refractive=False
    c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    s.render.resolution_x=s.render.resolution_y=res;s.render.use_persistent_data=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.85,.88,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.38
    mat('corpo','#cfcfd2',.48,attr=True);mat('aco','#b4b6bb',.28,.75);mat('quadro','#6a6b72',.42,.1);mat('estofado','#3b3b41',.55);mat('ferro','#4a4a51',.4,.2);mat('amarelo','#FFD400',.45);mat('cabo','#d8d8dc',.4);mat('madeira','#8d8a84',.6);mat('borracha','#54545b',.7)
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));s.collection.objects.link(cam);s.camera=cam
    for n in('key','rim','fill'):
        l=bpy.data.lights.new(n,'AREA');o=bpy.data.objects.new(n,l);s.collection.objects.link(o)
    return s
def mesh(name,V,F,matn,col=None,sub=0,smooth=True):
    o=bpy.data.objects.get(name);V=np.asarray(V,float)@C2B.T
    if o is not None:
        me=o.data
        if len(me.vertices)==len(V):
            me.vertices.foreach_set('co',V.astype('f').ravel());me.update();return o
        bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    me=bpy.data.meshes.new(name);me.from_pydata(V.tolist(),[],[list(dict.fromkeys(map(int,f))) for f in F]);me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);me.materials.append(MATS[matn])
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f').ravel())
    if sub: md=o.modifiers.new('s','SUBSURF');md.levels=md.render_levels=sub
    return o
def look(o,p,t):
    p=np.asarray(p,float);t=np.asarray(t,float);f=(t-p)/np.linalg.norm(t-p);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f)
    R=C2B@np.stack([r,u,-f],1);m=np.eye(4);m[:3,:3]=R;m[:3,3]=C2B@p;o.matrix_world=Matrix(m.tolist())
def camera(pts,az,el,margin=1.08,lens=70):
    """enquadra todos os pontos; az 0 = de frente, 90 = lado esquerdo do boneco (+X)"""
    a,e=np.radians(az),np.radians(el);v=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
    f=-v;r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f);cam=bpy.data.objects['cam'];cam.data.lens=lens;cam.data.sensor_width=36
    k=18/lens/margin;c=pts.mean(0);D=5
    for _ in range(30):
        q=pts-(c+v*D);z=q@f;X=q@r/z;Y=q@u/z
        c=c+r*(X.max()+X.min())/2*D+u*(Y.max()+Y.min())/2*D
        D*=max(X.max()-X.min(),Y.max()-Y.min())/2/k
    look(cam,c+v*D,c)
    s=max(1.,np.ptp(pts,0).max()/1.9)
    for n,off,pw,sz in(('key',r*-1.6+u*2.2+v*1.8,118,1.6),('rim',r*1.9+u*1.8-v*2.0,230,1.2),('fill',r*2.2+u*.2+v*1.8,40,2.5)):
        o=bpy.data.objects[n];o.data.energy=pw*s*s;o.data.size=sz*s;look(o,c+off*s,c)
def render(path): 
    s=bpy.context.scene;s.render.filepath=path;bpy.ops.render.render(write_still=True)
