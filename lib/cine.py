"""Caméras (un plan = une caméra liée au marqueur de temps) + boucle de rendu qui saute les images déjà faites.
Argv après « -- » : largeur debut fin _ _ dossier.  MIDS=1 : une image au milieu de chaque plan (test)."""
import bpy, math, os, sys, random
from mathutils import Vector
from toon import F, key, interp

SHOTS = []
ENVFN = {}

def _aim(cam, loc, tgt, roll=0.0):
    cam.location = loc
    d = Vector(tgt) - Vector(loc); q = d.to_track_quat('-Z', 'Y'); e = q.to_euler(); e.rotate_axis('Z', roll) if roll else None
    cam.rotation_euler = e

def shot(name, t0, t1, lens, a, b, env='day', crash=None, ease=False, shake=0.0):
    """Plan de t0 à t1 : caméra de a=(pos, cible) à b=(pos, cible). crash=k : zoom brutal (lens*k -> lens en 0,15 s)."""
    sc = bpy.context.scene
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.clip_start = 0.05; cd.clip_end = 900
    cam = bpy.data.objects.new(name, cd); sc.collection.objects.link(cam)
    f0, f1 = F(t0), max(F(t1) - 1, F(t0) + 1)
    rnd = random.Random(hash(name) % 1000)
    pa, ga = Vector(a[0]), Vector(a[1]); pb, gb = Vector(b[0]), Vector(b[1])
    if (pa - pb).length < 0.01 and (ga - gb).length < 0.01:   # jamais de plan fixe : petite poussée
        pb = pa + (ga - pa) * 0.06
    n = f1 - f0
    for f in range(f0, f1 + 1, 2) if n > 2 else (f0, f1):
        u = (f - f0) / max(1, n)
        if ease: u = u * u * (3 - 2 * u)
        p = pa.lerp(pb, u); g = ga.lerp(gb, u)
        if shake: p = p + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * shake * max(0, 1 - (f - f0) / 15)
        _aim(cam, p, g); interp('LINEAR'); key(cam, f, loc=tuple(cam.location), rot=tuple(cam.rotation_euler))
    if crash:
        cd.lens = lens * crash; cd.keyframe_insert('lens', frame=f0); cd.lens = lens; cd.keyframe_insert('lens', frame=f0 + 5)
    m = sc.timeline_markers.new(name, frame=f0); m.camera = cam
    SHOTS.append((name, f0, f1, env, cam))
    return cam

def env_at(f):
    e = 'day'; c = None
    for n, f0, f1, en, cam in SHOTS:
        if f0 <= f: e = en; c = cam
    return e, c

def render(D, last):
    sc = bpy.context.scene
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    W = int(a[0]) if a else 540; f0 = int(a[1]) if len(a) > 1 else 1; f1 = min(int(a[2]) if len(a) > 2 else last, last)
    out = os.path.join(D, a[5] if len(a) > 5 else 'frames'); os.makedirs(out, exist_ok=True)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = int(os.environ.get('CSAMP', '3')); sc.cycles.use_denoising = True; sc.render.use_persistent_data = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2
    sc.cycles.transmission_bounces = 2; sc.cycles.transparent_max_bounces = 4; sc.cycles.use_adaptive_sampling = True
    if os.environ.get('ENGINE') == 'EEVEE':
        sc.render.engine = 'BLENDER_EEVEE_NEXT'; ee = sc.eevee
        ee.taa_render_samples = int(os.environ.get('ESAMP', '16')); ee.use_shadows = True
        ee.use_raytracing = True; ee.ray_tracing_options.resolution_scale = '2'
        ee.use_gtao = True; ee.fast_gi_method = 'GLOBAL_ILLUMINATION'
    sc.render.resolution_x = W; sc.render.resolution_y = int(W * 16 / 9); sc.render.fps = 30
    sc.view_settings.view_transform = os.environ.get('VIEW', 'Standard'); sc.view_settings.look = os.environ.get('LOOK', 'None')
    sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
    sc.frame_start = 1; sc.frame_end = last
    frames = range(f0, f1 + 1)
    if os.environ.get('MIDS'):
        frames = [(s[1] + s[2]) // 2 for s in SHOTS]
    for f in frames:
        p = os.path.join(out, 'f_%04d.jpg' % f)
        if os.path.exists(p): continue
        sc.frame_set(f)
        e, cam = env_at(f)
        if cam: sc.camera = cam
        if e in ENVFN: ENVFN[e]()
        sc.render.filepath = p; bpy.ops.render.render(write_still=True)
        print('FRAME', f, flush=True)
