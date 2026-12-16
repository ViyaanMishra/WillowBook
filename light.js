import { height } from './valley.js'
import { river, width } from './plan.js'
import { game } from './progress.js'
import { climate } from './climate.js'
import { air, windShader } from './wind.js'
import { shadows } from './people.js'
import skyShader from './atmosphere.glsl'
import { hours, probes, span, levels } from './radiance.js'
import surfaceShader from './materials.glsl'
import { webgl, tileArray, surfaceUniforms } from './scans-runtime.js'
import { atmosphere } from './breeze.js'
import { finishingPass } from './finish.js'
import { texels, SIDE, COUNT, releaseAtlas } from './textures.js'
import { software } from './cpu.js'
import * as T from 'three'
export function studio(canvas, houses = []) {
  if (!webgl) return software(canvas)
  const quality = ['Low', 'Balanced', 'High', 'Ultra'].indexOf(game.quality)
  const renderer = new T.WebGLRenderer({
    canvas,
    // The offscreen target already resolves 4x MSAA before the fullscreen pass.
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info')
  const slow =
    info &&
    /swiftshader|llvmpipe|software/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    )
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.06, 1100)
  let pixels = new Uint8Array(256 * 256)
  for (let j = 0; j < pixels.length; j++) pixels[j] = Math.random() * 255
  const noise = new T.DataTexture(pixels, 256, 256, T.RedFormat)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  const size = slow || quality < 2 ? 2048 : 4096
  const shadow = new T.WebGLRenderTarget(size, size, {
    depthTexture: new T.DepthTexture(size, size),
  })
  shadow.depthTexture.compareFunction = T.LessEqualCompare
  shadow.depthTexture.minFilter = shadow.depthTexture.magFilter = T.LinearFilter
  const sun = new T.OrthographicCamera(-125, 125, 125, -125, 1, 310)
  sun.position.set(...hours[0].direction).setLength(154)
  sun.lookAt(0, 0, 0)
  sun.updateMatrixWorld()
  const mirror = new T.PerspectiveCamera(),
    ref = new T.WebGLRenderTarget(slow ? 448 : 960, slow ? 256 : 540)
  const farSun = new T.OrthographicCamera(-172, 172, 172, -172, 1, 480)
  const farDepth = new T.DepthTexture(1536, 1536)
  farDepth.compareFunction = T.LessEqualCompare
  farDepth.minFilter = farDepth.magFilter = T.LinearFilter
  const farShadow = new T.WebGLRenderTarget(1536, 1536, {
    depthTexture: farDepth,
  })
  const focus = new T.Vector3()
  const uniforms = {
    anchor: { value: focus },
    farDepth: { value: farDepth },
    farLight: { value: new T.Matrix4() },
    skyMix: { value: new T.Vector4() },
    mist: { value: 0 },
    inside: { value: 0 },
    framePaint: { value: 0 },
    residents: { value: shadows },
    hour: { value: 0 },
    probeMap: { value: null },
    ...surfaceUniforms(renderer),
    tiles: { value: tileArray(texels, SIDE, COUNT, renderer, 12) },
    depthMap: { value: shadow.depthTexture },
    mirrorView: { value: ref.texture },
    clock: { value: 0 },
    windTime: { value: 0 },
    windGain: { value: 1 },
    noiseTex: { value: noise },
    lightMatrix: {
      value: new T.Matrix4().multiplyMatrices(
        sun.projectionMatrix,
        sun.matrixWorldInverse,
      ),
    },
    lightDir: { value: sun.position.clone().normalize() },
    texel: { value: 1 / size },
    reflecting: { value: 0 },
    reflectionMatrix: { value: new T.Matrix4() },
  }
  function material(type) {
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms,
      defines: { [type]: 1 },
      vertexShader: `
  attribute vec3 tint,fabric;varying vec3 coord;
  ${windShader}
  attribute float flex;
  uniform float clock;
  uniform mat4 lightMatrix,reflectionMatrix;
  varying vec3 pos,n,col,lpos;
  varying vec4 refl; varying float verge;
  void main(){
   mat4 model=modelMatrix;
   #ifdef USE_INSTANCING
    model*=instanceMatrix;
   #endif
   vec4 P=model*vec4(position,1.);
   verge=flex>=8.?flex-10.:-10.;
   float gleam=sway(P,flex>=8.?0.:flex,fabric.z);
   coord=fabric;pos=P.xyz;
   n=mat3(model)*normal;
   col=tint*gleam;
   lpos=(lightMatrix*P).xyz*.5+.5;
   refl=reflectionMatrix*P;
   gl_Position=projectionMatrix*viewMatrix*P;
  }`,
      fragmentShader: `
  uniform highp sampler2DArray tiles;varying vec3 coord;uniform highp sampler2DShadow depthMap;
  uniform sampler2D noiseTex,mirrorView;
  uniform vec4 skyMix;
  uniform vec3 anchor;
  uniform float mist,inside,framePaint;
  uniform highp sampler2DShadow farDepth;
  uniform mat4 farLight;
  uniform vec3 lightDir;uniform vec4 residents[9];
  uniform float texel,clock,reflecting;
  varying vec3 pos,n,col,lpos;
  varying vec4 refl; varying float verge;
  float noise(vec2 p){return texture2D(noiseTex,p/256.).r;}
  
${surfaceShader}
${skyShader}
float light(float d){
    vec3 q=lpos;
    if(inside>.5)return .64;
    if(min(min(q.x,q.y),min(1.-q.x,1.-q.y))<.02){
      vec3 farCoord=(farLight*vec4(pos,1.)).xyz*.5+.5;
      return texture(farDepth,farCoord-vec3(0.,0.,.00127));
    }
    q.z-=texel*(.56+1.99*(1.-d));
    vec2 e=vec2(.74,-.29)*texel;
    return .25*(texture(depthMap,q+vec3(e.xy,0.))+texture(depthMap,q-vec3(e.xy,0.))+texture(depthMap,q+vec3(e.yx,0.))+texture(depthMap,q-vec3(e.yx,0.)));
  }
  void main(){
   vec3 N=normalize(n);
   float d=clamp(dot(N,lightDir),0.,1.);
   vec3 V=pos-cameraPosition;
   float r=length(V);
   vec3 albedo=col;
   vec3 applied=coord;
   if(coord.z>.5){
    vec3 sampleUV=coord;
    float edgeBlend=0.;
    if(verge>-4.){
      // Signed metres to the verge interpolate across triangles. The two
      // material layers meet along a granular edge, independent of grid size.
      float fleck=0.;
      float chips=0.; if(abs(verge)<.49){fleck=noise(pos.xz*6.)-.5;chips=noise(pos.xz*39.)-.5;}
      float line=verge+.26*fleck+.15*chips;
      float fade=coord.z>6.5?.095:.27;
      edgeBlend=smoothstep(-fade,fade,line);
      if(edgeBlend>=1.)sampleUV.z=5.;
    }
    vec4 stamp=detailSample(sampleUV,r);
    // Sample exposed strata in world space so rock texture continues around
    // corners without stretching. A second scale supplies fractures and lichen.
    if(abs(coord.z-22.)<.1&&r<56.){
      vec3 weights=pow(abs(N),vec3(4.));
      weights/=max(.001,dot(weights,vec3(1.)));
      vec3 p=pos*.42;
      vec3 strata=texture(tiles,vec3(p.zy,22.)).rgb*weights.x+
                  texture(tiles,vec3(p.xz,22.)).rgb*weights.y+
                  texture(tiles,vec3(p.xy,22.)).rgb*weights.z;
      vec2 flow=vec2(pos.x+pos.z*.86,pos.y*2.31);
      float strataNoise=noise(flow*.74)+.36*noise(flow*4.8);
      float moss=smoothstep(.45,1.27,strataNoise+.72*N.y);
      stamp.rgb=mix(stamp.rgb,strata,.68)*mix(vec3(.91,.94,.99),vec3(.72,.87,.51),moss*.77);
      stamp.rgb*=.89+.22*smoothstep(.19,1.2,strataNoise);
    }
    if(r<40.&&(abs(coord.z-4.)<.12||abs(coord.z-3.)<.12||abs(coord.z-1.)<.12)){
      // Uneven lime wash, mineral stains and grain along the timber.
      float stain=noise(coord.xy*vec2(17.,2.7))*.32+noise(pos.xz*.93+.29*pos.y)*.68;
      stamp.rgb*=.87+.25*stain;
      stamp.rgb*=mix(vec3(.8,.81,.72),vec3(1.),smoothstep(.19,.55,stain));
    }
    if(edgeBlend>0.&&edgeBlend<1.)stamp=mix(stamp,texture(tiles,vec3(coord.xy,5.)),edgeBlend);
    if(verge>-4.){
      float flecks=noise(pos.xz*10.8)*.35+noise(pos.xz*.84)*.65;
      stamp.rgb*=.8+.36*flecks;
      if(edgeBlend>.001){
       float patchNoise=noise(pos.xz*.39)*.7+.3*noise(pos.xz*4.7);
       stamp.rgb*=mix(vec3(1.),mix(vec3(.70,.79,.72),vec3(1.15,1.08,.97),patchNoise),edgeBlend);
      }
      stamp.rgb*=1.-.14*(1.-smoothstep(.01,.145,abs(verge+.08)));
      if(coord.z<6.5)stamp.rgb*=1.-.105*(1.-smoothstep(.018,.155,abs(verge+.77)));
    }
    applied=sampleUV;
    if(stamp.a<.48)discard;
    albedo*=stamp.rgb*1.9921875;
    // Convert the surface gradient of a material into a small normal
    // perturbation. This gives the mortar and timber relief in raking light.
    if(r<21. && coord.z>21.5 && coord.z<28.5){
      vec3 dx=dFdx(pos),dy=dFdy(pos);
      float h=dot(stamp.rgb,vec3(.25,.54,.21));
      float strength=coord.z<22.5?.032:.008;
      vec3 a=cross(dy,N),b=cross(N,dx);
      float det=dot(dx,a);
      vec3 grad=(a*dFdx(h)+b*dFdy(h))*strength*sign(det)/max(.0000001,abs(det));
      N=normalize(N-grad*(1.-smoothstep(7.,21.,r))/(1.+1.85*length(grad)));
      d=clamp(dot(N,lightDir),0.,1.);
    }
   }
   #ifdef CLOUD
    vec3 color=skyRadiance(albedo,normalize(V));
   #elif defined(MOUNTAIN)
    vec3 color=mistLight(albedo*vec3(.89+d*.21)*(hour<.5?vec3(1.):hour<1.5?vec3(.75,.47,.425):vec3(.18,.25,.4)),V,r*.78);
   #else
    if(reflecting>.5&&pos.y<0.)discard;
    float shade=light(d),contact=0.;
    if(N.y>.55&&r<49.)for(int i=0;i<9;i++){
     vec3 delta=pos-residents[i].xyz;
     if(abs(delta.y)<.32 && abs(delta.x)<1.91 && abs(delta.z)<1.91){
       vec2 vec=delta.xz;
       float l=clamp(-dot(vec,lightDir.xz)*.82,0.,1.3);
       float s=length(vec+lightDir.xz*l);
       contact=max(contact,(1.-smoothstep(.07,.59,s))*(1.-smoothstep(.073,.32,abs(delta.y)))*residents[i].w);
     }
    }
    shade*=1.-contact*.84;
    albedo*=1.-.39*contact;
    N=closeNormal(N,applied,pos,r);
    d=clamp(dot(N,lightDir),0.,1.);
    #ifdef RIVER
     vec3 color=waterRadiance(V,shade);
    #else
     vec3 sky=vec3(.47,.55,.692)+vec3(.087,.094,.059)*N.y;
     vec3 sun=vec3(.65,.521,.335)*(.32+.79*d);
     if(hour>.5){
       sky=(hour<1.5?vec3(.476,.396,.471):vec3(.15,.215,.377))*(.94+.125*N.y);
       sun=(hour<1.5?vec3(.895,.506,.216):vec3(.181,.25,.379))*(.29+.92*d);
     }
     sky=mix(sky,vec3(.476,.396,.471),skyMix.z*.64);
     sky=mix(sky,vec3(.15,.215,.377),skyMix.w*.66);
     if(inside>.5){
       vec3 roomPos=pos-vec3(0.,62.,0.);
       vec3 bulb=vec3(3.-abs(pos.x),3.37-roomPos.y,-pos.z);
       float lamp=2.8/(2.8+dot(bulb,bulb));
       float windowLight=exp(-.12*pow(abs(abs(pos.x)-3.4),2.)-.11*pow(abs(pos.z+4.53),2.))*(1.-skyMix.w*.94);
       sky=vec3(.49,.402,.344)+vec3(.47,.402,.329)*windowLight+vec3(.76,.539,.31)*lamp;
       sky*=.79+.21*smoothstep(.0,.63,roomPos.y+max(0.,N.y)*.32);
       sun=vec3(.44,.33,.21);
     }
     sun*=1.-.49*skyMix.x;
     float facing=smoothstep(-.25,.15,dot(N,lightDir));
     vec3 samplePos=(pos-anchor+vec3(128.25,.25,128.25)) / vec3(256.,20.,256.);
     vec2 field=inside>.5?vec2(0.):texture(probeMap,samplePos.xzy).rg;
     sky*=1.-.59*field.g;
     float dapple=noise(pos.xz*.103+vec2(.034*clock,.021*clock));
     vec3 color=albedo*(sky+sun*shade*facing*(.83+.24*dapple));
     if(inside<.5){
       float wrap=max(0.,-N.y)*max(0.,lightDir.y);
       color+=albedo*vec3(.104,.088,.054)*wrap;
       color*=1.-.12*field.g;
     }
     if(coord.z>33.5 && coord.z<57.5) {
       // Soft sky and ground bounce on the face and cloth in open shade.
       color+=albedo*vec3(.19,.16,.116)*(1.-.75*shade*facing)*(hour>1.5?.29:1.);
     }
     float warmth=hour<.5?.04:hour<1.5?.71:1.31;
     vec3 amber=vec3(1.,.54,.167);
     color+=amber*field.r*warmth*(.38+albedo);
     if(abs(coord.z-15.)<.25||abs(coord.z-13.)<.25){
      float panes=smoothstep(.25,.67,dot(albedo,vec3(.69,.26,.05)));
      vec3 glazing=vec3(.29,.45,.55)+.19*noise(pos.xz*1.7+pos.y);
      color=mix(color,glazing,(1.-warmth*.72)*(.28+.3*pow(1.-abs(dot(N,normalize(V))),2.)));
      color+=amber*panes*warmth*.71+albedo*vec3(.24,.21,.18);
     }
     if(coord.z>26.5&&coord.z<27.5)color=vec3(1.18,.813,.266)+amber*warmth;
     if (coord.z>25.5&&coord.z<26.5)color+=albedo*warmth*.25;
     vec2 uv=pos.xz+vec2(.54,.83)*pos.y;
     if(coord.z<.5&&coord.y>9.){
       float h=coord.y-10.;
       float spray=noise(vec2(coord.x*14.,h*2.+clock*13.));
       float threads=noise(vec2(coord.x*49.,h*2.4+clock*20.));
       float cloud=noise(vec2(coord.x*4.,h*1.6+clock*4.));
       float foam=clamp((spray*.48+threads*.27+cloud*.25)+.42*(1.-smoothstep(.0,1.2,h)),0.,1.);
       color=mix(vec3(.09,.4,.46),vec3(.87,.98,1.),smoothstep(.21,.83,foam))*(sky+sun*(.42+.58*shade));
     }else if(all(lessThan(abs(albedo-vec3(.337,.773,.784)),vec3(.01)))){
       float w=noise(pos.xz*18.+vec2(clock*1.4,-clock*2.8));
       color=mix(vec3(.045,.32,.35),vec3(.19,.61,.63),noise(pos.xz*1.7+clock*.19))*(.64+.36*shade)+.095*w+.42*smoothstep(.7,.99,w);
       color*=sky+.72*sun*shade;
     }
     float gr=noise(uv*17.)-.5;
     float mottle=noise(uv*1.47)-.5;
     color*=1.+.037*gr+.055*mottle;
     color+=(hour>1.5?.24:1.)*vec3(.024,.012,.043)*(1.-shade*facing);
     color+=vec3(.025,.012,.001)*d*shade;
     if ((coord.z>7.8 && coord.z<12.5)||(coord.z>28.5 && coord.z<33.5)||coord.z>57.5){
       color=mix(color,vec3(dot(color,vec3(.3,.57,.13))),.055);
       float backlit=max(dot(lightDir,V/r),0.);
       float scatter=backlit*backlit*backlit;
       float translucency=scatter*backlit*backlit*(1.-.57*abs(dot(N,lightDir)));
       color+=vec3(.22,.31,.069)*translucency*(.28+.72*shade)*albedo.g*(1.-skyMix.w);
       color*=vec3(.91,1.,.945);
       color+=vec3(.126,.105,.027)*scatter*(shade+.28)*(hour>1.5?.09:1.);
     }
     if(coord.z<.5 && coord.y>3.9 && coord.y<6.1){
       vec3 reflected=reflect(normalize(V),N);
       float fresnel=pow(1.-abs(dot(normalize(V),N)),3.);
       float leaves=smoothstep(.29,.62,noise(reflected.xz*17.+pos.xz*.53));
       vec3 glass=mix(vec3(.08,.21,.18)+leaves*vec3(.11,.23,.06),vec3(.55,.76,.88),smoothstep(-.13,.2,reflected.y+.12*leaves));
       color=mix(color,glass*(1.-skyMix.w*.84),.54+.39*fresnel);
       color+=.28*amber*warmth;
     }
     if(coord.z<.5 && coord.y< -1.5){
       vec3 eye=normalize(-V);
       if(framePaint>0.&&abs(coord.x-.44)<.005){
         color*=framePaint>1.5?vec3(4.8,1.42,.93):vec3(8.7,1.67,.7);
       }
       vec3 H=normalize(eye+lightDir);
       float highlight=pow(max(0.,dot(N,H)),42.)*shade;
       float rim=pow(1.-abs(dot(eye,N)),3.);
       float gleam=.19*smoothstep(.21,.39,reflect(-eye,N).y)+.18*rim;
       color+=coord.x*((hour>1.5?.41:1.)*vec3(.74,.87,1.)*gleam+sun*highlight*1.46);
       if(albedo.r>.9 && albedo.g>.82 && albedo.b<.8)color+=vec3(.96,.72,.38)*warmth;
     }
     color+=reflectionLobe(N,-normalize(V),lightDir,albedo,applied.z)*shade;
    #endif
     if(skyMix.y>.001&&N.y>.54&&applied.z>=5.5&&applied.z<7.5){
       float wet=skyMix.y*smoothstep(.12,.64,noise(pos.xz*2.1));
       color=mix(color,color*.66+.115*vec3(.63,.77,.85)+.32*pow(max(0.,dot(reflect(normalize(V),N),lightDir)),14.),wet);
     }
     color=mistLight(color,V,r);
   #endif
   if(inside<.5)color=mix(color,vec3(.68,.74,.76)*(1.-.7*skyMix.w),mist*(1.-exp(-.035*r)));
   gl_FragColor=vec4(color,1.);
  }`,
    })
  }
  const materials = {
    static: material('LAND'),
    mountains: material('MOUNTAIN'),
    sky: material('CLOUD'),
  }
  const dome = new T.Mesh(
    new T.SphereGeometry(690, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 p;void main(){
 vec3 v=normalize(p);float h=max(v.y,0.);
 vec3 sky=mix(vec3(.96,.962,.84),vec3(.243,.69,.992),smoothstep(-.06,.25,h));
 sky=mix(sky,vec3(.126,.469,.902),smoothstep(.24,.8,h));
 float sun=max(dot(v,normalize(vec3(-.63,.74,.32))),0.);
 sky+=vec3(1.,.87,.55)*(.27*pow(sun,8.)+.63*pow(sun,430.));
 gl_FragColor=vec4(sky,1.);
 }`,
    }),
  )
  dome.renderOrder = 100
  scene.add(dome)
  const water = new T.Mesh(new T.PlaneGeometry(760, 760), material('RIVER'))
  water.rotation.x = -Math.PI / 2
  scene.add(water)
  let breeze
  function bake() {
    for (const key of ['tiles', 'highMap', 'reliefMap'])
      renderer.initTexture(uniforms[key].value)
    releaseAtlas()
    canvas.addEventListener('webglcontextrestored', () => location.reload(), {
      once: true,
    })
    const field = new T.Data3DTexture(probes(), span, span, levels)
    field.format = T.RGFormat
    field.minFilter = field.magFilter = T.LinearFilter
    field.needsUpdate = true
    uniforms.probeMap.value = field
    // The first shadow pass waits for the arrival sector.
    vault = scene.getObjectByName('sky')
    breeze = atmosphere(scene)
  }
  let depthMaterial
  function relight(hour) {
    sun.position
      .set(...hours[hour].direction)
      .setLength(154)
      .add(focus)
    sun.lookAt(focus)
    farSun.position
      .set(...hours[hour].direction)
      .setLength(235)
      .add(focus)
    farSun.lookAt(focus)
    farSun.updateMatrixWorld()
    uniforms.farLight.value.multiplyMatrices(
      farSun.projectionMatrix,
      farSun.matrixWorldInverse,
    )
    sun.updateMatrixWorld()
    uniforms.hour.value = hour
    uniforms.lightDir.value.copy(sun.position).sub(focus).normalize()
    uniforms.lightMatrix.value.multiplyMatrices(
      sun.projectionMatrix,
      sun.matrixWorldInverse,
    )
    prev = ''
    const previous = scene.children.map((o) => o.visible)
    for (const o of scene.children)
      if (['static', 'fine', 'trim'].includes(o.userData.layer))
        o.visible = true
    const hidden = scene.children.filter(
      (o) =>
        ['sky', 'mountains', 'grass', 'sails', 'birds', 'smoke'].includes(
          o.userData.layer,
        ) ||
        /^(bicycle|person|butterfly|duck|swallow|drops|foam|wave)/.test(
          o.name,
        ) ||
        o.isPoints ||
        o.userData.understory ||
        /^(room|rug|lamp|books|skiff|oar|animal|flowerpot)/.test(o.name) ||
        o === dome ||
        o === water,
    )
    hidden.forEach((o) => (o.visible = false))
    const depth = (depthMaterial ??= new T.ShaderMaterial({
      uniforms: { tiles: uniforms.tiles },
      vertexShader: `attribute vec3 fabric;
      varying vec3 sampleUV;
      void main(){ sampleUV=fabric;vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
         p=instanceMatrix*p;
        #endif
        gl_Position=projectionMatrix*modelViewMatrix*p; }`,
      fragmentShader: `uniform highp sampler2DArray tiles;
      varying vec3 sampleUV;
      void main(){
        if(((sampleUV.z>8.5 && sampleUV.z<12.5)||sampleUV.z>28.5) && texture(tiles,sampleUV).a<.56)discard;
        gl_FragColor=vec4(1.);
      }`,
      side: T.DoubleSide,
      colorWrite: false,
    }))
    scene.overrideMaterial = depth
    renderer.setRenderTarget(farShadow)
    renderer.render(scene, farSun)
    renderer.setRenderTarget(shadow)
    renderer.render(scene, sun)
    renderer.setRenderTarget(null)
    scene.overrideMaterial = null
    // Cache the depth program across clock changes and sector boundaries.

    scene.children.forEach((o, i) => (o.visible = previous[i]))
  }
  const present = finishingPass(
    renderer,
    camera,
    slow || quality === 0,
    uniforms,
  )
  let last = -1,
    prev = ''
  const visible = [],
    frustum = new T.Frustum(),
    projection = new T.Matrix4()
  // Restrict the mirror pass to views that can actually contain open water.
  const waterBounds = [
    new T.Box3(new T.Vector3(-52, -1, 12), new T.Vector3(-28, 0.3, 32)),
    new T.Box3(new T.Vector3(-214, -1, -120), new T.Vector3(-140, 0.3, -72)),
    new T.Box3(new T.Vector3(-275, -1, 234), new T.Vector3(275, 0.3, 340)),
  ]
  for (let x = -320; x < 320; x += 10) {
    let lo = Infinity,
      hi = -Infinity
    for (let u = x; u <= x + 10; u++) {
      lo = Math.min(lo, river(u) - width(u) - 1)
      hi = Math.max(hi, river(u) + width(u) + 1)
    }
    waterBounds.push(
      new T.Box3(new T.Vector3(x, -1, lo), new T.Vector3(x + 10, 0.3, hi)),
    )
  }
  // Only use opaque wall cores as occluders. Project the entire bounding
  // sphere partway down the view ray. If it fits inside one wall volume,
  // every ray to this batch hits solid plaster before reaching the batch.
  const walls = houses
    .filter((h) => !h.openFrame)
    .map(([x, z, a, w, d, h]) => ({
      x,
      z,
      c: Math.cos(a),
      s: Math.sin(a),
      w: w * 0.5 - 0.18,
      d: d * 0.5 - 0.18,
      y: height(x, z),
      h: h - 0.23,
    }))
  const nearWalls = [],
    concealed = []
  function occluded({ center, radius }, eye) {
    const dx = center.x - eye.x,
      dz = center.z - eye.z,
      dist2 = dx * dx + dz * dz
    if (dist2 < 100) return false
    for (const b of nearWalls) {
      const t = ((b.x - eye.x) * dx + (b.z - eye.z) * dz) / dist2
      if (t <= 0 || t >= 1) continue
      const pad = (radius + 1.2) * t,
        y = eye.y + t * (center.y - eye.y) - b.y
      if (y - pad < 0 || y + pad > b.h) continue
      const x = eye.x + t * dx - b.x,
        z = eye.z + t * dz - b.z
      if (
        Math.abs(x * b.c - z * b.s) + pad < b.w &&
        Math.abs(x * b.s + z * b.c) + pad < b.d
      )
        return true
    }
    return false
  }
  const mirrorMatrix = new T.Matrix4()
  const actor = new T.Sphere(new T.Vector3(), 1.84)
  function inView(x, y, z) {
    actor.center.set(x, y, z)
    if (frustum.intersectsSphere(actor)) return true
    actor.center.y = -y
    return water.visible && frustum.intersectsSphere(actor)
  }
  function prepareView(room) {
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    )
    water.visible =
      !room && waterBounds.some((box) => frustum.intersectsBox(box))
    return inView
  }
  let vault
  let firstLight = true
  function draw(time) {
    const pos = camera.position,
      room = camera.userData.indoors
    if (
      firstLight ||
      (!room &&
        (Math.abs(pos.x - focus.x) > 64 || Math.abs(pos.z - focus.z) > 64))
    ) {
      const ax = room ? 0 : Math.round(pos.x / 80) * 80,
        az = room ? 0 : Math.round(pos.z / 80) * 80
      if (focus.x !== ax || focus.z !== az) {
        focus.set(ax, 0, az)
        const field = uniforms.probeMap.value
        field.image.data = probes(ax, az, field.image.data)
        field.needsUpdate = true
      }
      relight(uniforms.hour.value)
      firstLight = false
    }
    uniforms.inside.value = room ? 1 : 0
    uniforms.framePaint.value =
      game.frame === 'sage' ? 2 : game.frame === 'gold' ? 1 : 0
    uniforms.skyMix.value.set(
      climate.cloud,
      climate.rain,
      climate.dusk,
      climate.night,
    )
    uniforms.mist.value = climate.fog
    uniforms.windTime.value = air.time
    uniforms.windGain.value = air.strength
    uniforms.clock.value = time
    breeze(time, canvas.height, uniforms.hour.value, camera)
    dome.position.copy(camera.position)
    if (vault) vault.position.copy(camera.position)
    visible.length = 0
    for (let o of scene.children) {
      const type = o.userData.layer
      if (type === 'sector' || type === 'grove') {
        const sphere = o.boundingSphere || o.geometry.boundingSphere
        const range = sphere.center.distanceTo(camera.position) - sphere.radius
        o.visible =
          !room &&
          range < (o.userData.understory ? 35 : type === 'sector' ? 176 : 148)
        if (o.visible && (type === 'grove' || range > 52)) visible.push(o)
        continue
      }
      if (type !== 'fine' && type !== 'grass' && type !== 'static') continue
      const { center, radius } = o.geometry.boundingSphere
      const distance = center.distanceTo(camera.position) - radius
      o.visible =
        !room && distance < (type === 'grass' ? 23 : type === 'fine' ? 78 : 151)
      if (o.visible && (type !== 'static' || distance > 49)) visible.push(o)
    }
    if (
      water.visible &&
      (last < 0 ||
        prev !== camera.zoom ||
        !mirrorMatrix.equals(camera.matrixWorld) ||
        time - last > (slow ? 5 : 0.16))
    ) {
      prev = camera.zoom
      mirrorMatrix.copy(camera.matrixWorld)
      last = time
      mirror.copy(camera)
      mirror.position.y *= -1
      mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ')
      mirror.updateMatrixWorld()
      uniforms.reflectionMatrix.value.multiplyMatrices(
        mirror.projectionMatrix,
        mirror.matrixWorldInverse,
      )
      visible.forEach((o) => (o.visible = false))
      water.visible = false
      uniforms.reflecting.value = 1
      renderer.setRenderTarget(ref)
      renderer.render(scene, mirror)
      renderer.setRenderTarget(null)
      uniforms.reflecting.value = 0
      water.visible = true
      visible.forEach((o) => (o.visible = true))
    }
    nearWalls.length = concealed.length = 0
    if (!room)
      for (const b of walls)
        if ((b.x - pos.x) ** 2 + (b.z - pos.z) ** 2 < 900) nearWalls.push(b)
    // Immutable world batches use identity transforms. Reject their actual
    // extents after reflections have used the independent mirror camera.
    for (const mesh of scene.children) {
      if (!mesh.visible || mesh.matrixAutoUpdate) continue
      const bounds = mesh.boundingBox || mesh.geometry?.boundingBox
      if (bounds && !frustum.intersectsBox(bounds)) {
        mesh.visible = false
        concealed.push(mesh)
        continue
      }
      if (!nearWalls.length) continue
      const sphere = mesh.boundingSphere || mesh.geometry?.boundingSphere
      if (sphere && frustum.intersectsSphere(sphere) && occluded(sphere, pos)) {
        mesh.visible = false
        concealed.push(mesh)
      }
    }
    renderer.info.autoReset = false
    renderer.info.reset()
    present(scene)
    for (const o of concealed) o.visible = true
    if (window.valleyMetrics)
      Object.assign(window.valleyMetrics, {
        occluded: concealed.length,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
      })
  }
  function resize() {
    let w = innerWidth,
      h = innerHeight
    camera.aspect = w / h
    camera.fov = 57 + Math.max(0, 1.35 - camera.aspect) * 20
    camera.updateProjectionMatrix()
    renderer.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.z - b.z)
    renderer.setPixelRatio(
      Math.min(
        slow
          ? devicePixelRatio
          : Math.max(devicePixelRatio, quality === 3 ? 1.24 : 1),
        [0.82, 1, 1.5, 2][quality],
        Math.sqrt((slow ? 1150000 : 3600000) / (w * h)),
      ),
    )
    renderer.setSize(w, h, false)
    prev = ''
  }
  resize()
  window.addEventListener('resize', resize)
  return {
    scene,
    camera,
    materials,
    bake,
    draw,
    slow,
    renderer,
    relight,
    prepareView,
  }
}
