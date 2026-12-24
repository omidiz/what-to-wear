"""Blender helpers: meshes, strands, materials, studio."""
import bpy,numpy as np
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.render.threads_mode='AUTO'; return s
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh(name,v,f,mat=None,attrs=None,uv=None,smooth=True,cols=None):
    m=bpy.data.meshes.new(name); v=np.asarray(v,np.float32); f=np.asarray(f,np.int32); m.vertices.add(len(v)); m.vertices.foreach_set('co',v.ravel()); k=f.shape[1]; m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.ravel()); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32)); m.update(calc_edges=True); m.validate()
    if smooth: m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool))
    for n,a in (attrs or {}).items(): m.attributes.new(n,'FLOAT','POINT').data.foreach_set('value',np.asarray(a,np.float32))
    if uv is not None: l=m.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',np.asarray(uv,np.float32)[f.ravel()].ravel())
    o=link(bpy.data.objects.new(name,m)); 
    if mat: m.materials.append(mat)
    return o
def strands(name,P,rad,mat,tone=None):
    """P: (strands, points, 3); rad: (strands, points) or (points,)"""
    P=np.asarray(P,np.float32); n,k,_=P.shape; c=bpy.data.hair_curves.new(name); c.add_curves([k]*n); c.attributes['position'].data.foreach_set('vector',P.ravel()); a=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',np.broadcast_to(rad,(n,k)).astype(np.float32).ravel())
    c.attributes.new('tone','FLOAT','CURVE').data.foreach_set('value',np.asarray(tone if tone is not None else np.random.rand(n),np.float32)); c.materials.append(mat); return link(bpy.data.objects.new(name,c))
def srgb(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return tuple(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))+(1.,)
class N:
    def __init__(s,name): s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,ty,**k):
        x=s.t.nodes.new(ty)
        for a,b in k.items(): setattr(x,a,b)
        return x
    def set(s,node,**k):
        for a,b in k.items():
            i=node.inputs[a.replace('_',' ')]
            if isinstance(b,bpy.types.NodeSocket): s.t.links.new(b,i)
            else: i.default_value=b
        return node
    def l(s,a,b): s.t.links.new(a,b)
    def attr(s,n): return s.n('ShaderNodeAttribute',attribute_name=n).outputs['Fac']
    def math(s,op,a,b=None,c=None):
        x=s.n('ShaderNodeMath',operation=op)
        for i,q in enumerate((a,b,c)):
            if q is None: continue
            if isinstance(q,bpy.types.NodeSocket): s.l(q,x.inputs[i])
            else: x.inputs[i].default_value=q
        return x.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode); I=[i for i in x.inputs if i.enabled]
        for i,q in zip(I,(f,a,b)):
            if isinstance(q,bpy.types.NodeSocket): s.l(q,i)
            else: i.default_value=q
        return [o for o in x.outputs if o.enabled][0]
    def ramp(s,f,stops):
        x=s.n('ShaderNodeValToRGB'); s.l(f,x.inputs[0]); e=x.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=c
        return x.outputs[0]
    def noise(s,scale,detail=3,coord='Object',**k):
        t=s.n('ShaderNodeTexCoord'); x=s.n('ShaderNodeTexNoise'); s.l(t.outputs[coord],x.inputs['Vector']); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=detail; return x.outputs[0]
    def bump(s,h,strength,dist): b=s.n('ShaderNodeBump'); s.set(b,Strength=strength,Distance=dist,Height=h); return b.outputs[0]
    def pbr(s,**k): x=s.n('ShaderNodeBsdfPrincipled'); s.set(x,**k); s.l(x.outputs[0],s.out.inputs[0]); return x
def skin(col,lip=None,blush=.5,freckles=0,H=.105):
    k=N('skin'); c=np.array(srgb(col)); lum=lum0=float(c[:3]@[.3,.6,.1]); rosy=tuple(np.clip(c[:3]*np.array([1.08,.42,.36]),0,1))+(1.,); lipc=srgb(lip) if lip else tuple(np.clip(c[:3]*np.array([.92,.40,.36]),0,1))+(1.,)
    b=k.mix(k.math('MULTIPLY',k.attr('blush'),blush),tuple(c),rosy); n=k.noise(9/H*.1,4); b=k.mix(k.math('MULTIPLY',n,.16),b,rosy); b=k.mix(k.math('MULTIPLY',k.attr('lip'),.72),b,lipc); b=k.mix(k.math('MULTIPLY',k.attr('line'),.85),b,tuple(c[:3]*np.array([.36,.13,.10]))+(1.,)); b=k.mix(k.math('MULTIPLY',k.attr('rim'),.75),b,tuple(c[:3]*np.array([.30,.14,.12]))+(1.,))
    if freckles: v=k.n('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=170; t=k.n('ShaderNodeTexCoord'); k.l(t.outputs['Object'],v.inputs['Vector']); f=k.math('LESS_THAN',v.outputs['Distance'],.23); f=k.math('MULTIPLY',f,k.math('GREATER_THAN',k.noise(110,1),.53)); f=k.math('MULTIPLY',f,k.math('MULTIPLY',k.attr('freck'),freckles)); b=k.mix(f,b,tuple(c[:3]*np.array([.55,.28,.18]))+(1.,))
    k.pbr(Base_Color=b,Roughness=k.math('ADD',.40 if lum0>.25 else .47,k.math('MULTIPLY',k.attr('lip'),-.10)),Subsurface_Weight=.55 if lum>.25 else .35,Subsurface_Radius=(1.,.32,.18),Subsurface_Scale=.012,Specular_IOR_Level=.42,Normal=k.bump(k.noise(420,2),.05,.0006)); return k.m
def hairmat(col,rough=.32,var=.35):
    k=N('hair'); c=np.array(srgb(col)); t=k.attr('tone'); a=tuple(np.clip(c[:3]*(1-var),0,1))+(1.,); b=tuple(np.clip(c[:3]*(1+var)+.004,0,1))+(1.,); col=k.ramp(t,[(0,a),(1,b)])
    h=k.n('ShaderNodeBsdfHairPrincipled'); h.parametrization='COLOR'; k.set(h,Color=col,Roughness=rough,**{'Radial Roughness':.45}); k.l(h.outputs[0],k.out.inputs[0]); return k.m
def studio(bg,scale=1.,target=(0,0,1),key=1.):
    s=bpy.context.scene; b=srgb(bg); w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=tuple(np.array(b[:3])*.5+.4)+(1,); w.node_tree.nodes['Background'].inputs[1].default_value=.38
    t=np.array(target,float)
    def area(p,size,e,col=(1,1,1)):
        from mathutils import Vector; l=bpy.data.lights.new('a','AREA'); l.size=size*scale; l.energy=e*scale**2*key; l.color=col; o=link(bpy.data.objects.new('a',l)); o.location=t+np.array(p)*scale; o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler(); return o
    area((-2.3,-2.3,2.3),1.3,165,(1,.95,.88)); area((2.8,-2.4,.5),2.4,30,(.92,.96,1)); area((2.0,2.3,2.0),1.1,130,(1,.97,.93)); area((-2.2,2.2,1.6),1.1,70,(.93,.97,1))
    # seamless backdrop
    k=N('bg'); k.pbr(Base_Color=b,Roughness=.9,Specular_IOR_Level=.1); R=1.2; pr=[(-7.,0.)]+[(2.4+R*np.sin(a),R-R*np.cos(a)) for a in np.linspace(0,np.pi/2,14)]+[(2.4+R,9.)]; v=[(x,y,z) for y,z in pr for x in(-14,14)]; f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)]; return mesh('bg',v,f,k.m)
def camera(at,dist,height,lens=70,look=None,x=0):
    from mathutils import Vector; c=bpy.data.cameras.new('c'); c.lens=lens; o=link(bpy.data.objects.new('c',c)); o.location=(at[0]+x,at[1]-dist,height); o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; c.dof.use_dof=False; return o
def render(path,w,h,samples=64):
    s=bpy.context.scene; s.render.resolution_x,s.render.resolution_y=w,h; s.cycles.samples=samples; s.cycles.adaptive_threshold=.02; s.view_settings.view_transform='AgX'
    for l in('AgX - Medium High Contrast','Medium High Contrast'):
        try: s.view_settings.look=l; break
        except TypeError: pass
    s.render.filepath=path; bpy.ops.render.render(write_still=True)
