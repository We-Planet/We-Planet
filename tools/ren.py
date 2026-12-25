import bpy,numpy as np,math
from mathutils import Vector
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def toB(P):P=np.asarray(P);return np.stack([P[:,0],-P[:,2],P[:,1]],1)
def mat(name,col=None,rough=.6,sss=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
    if col is None:
        a=m.node_tree.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';m.node_tree.links.new(a.outputs[0],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=(*col,1)
    return m
def obj(name,P,F,m=None,col=None,at=(0,0,0),smooth=True):
    me=bpy.data.meshes.new(name);P=np.asarray(P)+np.asarray(at);me.from_pydata(toB(P).tolist(),[],[list(map(int,f)) for f in F]);me.update()
    if smooth:me.shade_smooth()
    if col is not None:
        c=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a=np.ones((len(P),4));a[:,:3]=col;c.data.foreach_set('color',a.ravel())
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    if m:me.materials.append(m)
    return o
def sub(F,n=None):
    F=[f for f in F];ids=np.unique(np.concatenate([np.array(f) for f in F]));m=-np.ones(ids.max()+1,int);m[ids]=np.arange(len(ids));return ids,[[m[i] for i in f] for f in F]
def shoot(path,eye,look,w=900,h=600,fov=20,samples=24):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.device='CPU';s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Standard'
    if not s.world:
        W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.42,.5,.62,1);W.node_tree.nodes['Background'].inputs[1].default_value=.75
        for e,loc,c in((3.2,(-2,4,3.4),(1,.93,.84)),(1.4,(3,-3,2),(.7,.82,1))):
            l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=.1;o=bpy.data.objects.new('s',l);s.collection.objects.link(o);o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c');c.angle=math.radians(fov);o=bpy.data.objects.new('c',c);s.collection.objects.link(o);E=Vector((eye[0],-eye[2],eye[1]));L=Vector((look[0],-look[2],look[1]));o.location=E;o.rotation_euler=(L-E).to_track_quat('-Z','Y').to_euler();s.camera=o;s.render.filepath=path;bpy.ops.render.render(write_still=True)
