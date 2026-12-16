import * as T from 'three'

// Depth-aware contact shading, highlight bloom and colour grading.
// Evaluate occlusion in opposite pairs to avoid darkening flat slopes.
export function finishingPass(renderer, camera, slow, world) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: slow ? 0 : 4,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  target.texture.generateMipmaps = true
  const screen = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const shader = new T.ShaderMaterial({
    uniforms: {
      inverseProjection: { value: camera.projectionMatrixInverse },
      viewToWorld: { value: camera.matrixWorld },
      sunlight: world.lightMatrix,
      direction: world.lightDir,
      shadows: world.depthMap,
      hour: world.hour,
      skyMix: world.skyMix,
      clock: world.clock,
      inside: world.inside,
      frame: { value: target.texture },
      depth: { value: target.depthTexture },
      size: { value: new T.Vector2() },
      near: { value: camera.near },
      far: { value: camera.far },
    },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
  varying vec2 st;
  uniform highp sampler2DShadow shadows;
  uniform mat4 inverseProjection,viewToWorld,sunlight;
  uniform vec3 direction;
  uniform float hour,clock,inside;uniform vec4 skyMix;
  uniform sampler2D frame,depth;
  uniform float near,far;
  uniform vec2 size;
  float z(vec2 q){return near*far/(far+(near-far)*texture2D(depth,q).x);}
  float elevation(vec2 q,float d,float s){
   float dz=d-z(q);
   return clamp(dz*s,-1.,1.)*(1.-smoothstep(.07,1.25,abs(dz)));
  }
  float pair(vec2 off,float d){
   float s=size.y/(max(1.,length(off))*d);
   vec2 v=off/size;
   return clamp((elevation(st+v,d,s)+elevation(st-v,d,s))*.68-.05,0.,1.);
  }
  void main(){
   float d=z(st),ao=0.;
   if(d<48.){
    float r=clamp(.072*size.y/d,2.,13.);
    for(int i=0;i<6;i++){
      float phi=float(i)*2.399;
      ao+=pair(r*(.34+.26*float(i))*vec2(cos(phi),sin(phi)),d);
    }
    ao*=.093*(1.-smoothstep(23.,48.,d));
   }
   vec3 col=texture2D(frame,st).rgb;
   vec3 soft=textureLod(frame,st,3.6).rgb;
   vec3 glow=(soft+textureLod(frame,st,5.6).rgb)*.5;
   float luma=dot(glow,vec3(.29,.56,.15));
   col*=1.-ao*vec3(1.,1.,.86);
   col+=glow*smoothstep(.47,.91,luma)*vec3(.072,.055,.037);
   // A depth-limited, contrast-adaptive detail pass. Avoid sharpening
   // silhouettes and bright foliage against the sky.
   vec2 dp=1./size;
   vec3 crossAvg=.25*(texture2D(frame,st+vec2(dp.x,0.)).rgb+
     texture2D(frame,st-vec2(dp.x,0.)).rgb+texture2D(frame,st+vec2(0.,dp.y)).rgb+
     texture2D(frame,st-vec2(0.,dp.y)).rgb);
   vec3 detail=texture2D(frame,st).rgb-crossAvg;
   col+=detail*.34*(1.-smoothstep(.04,.18,length(detail)))*(1.-smoothstep(15.,58.,d));
   col=mix(col,soft,.018);
   col=(col-.42)*vec3(1.072,1.056,1.035)+.42;
   col+=vec3(.029,.024,.057)*max(0.,1.-luma*1.65);
   col=mix(vec3(dot(col,vec3(.27,.61,.12))),col,hour<.5?.91:.93);
   col+=vec3(-.008,.004,.015)*(1.-smoothstep(.16,.48,luma));
   col*=1.+.051*(smoothstep(.09,.75,luma)-.46);
   col*=vec3(1.016,.998,.976);
   col-=.43*max(vec3(0.),col-.88);

   vec3 ray=mat3(viewToWorld)*(inverseProjection*vec4(st*2.-1.,1.,1.)).xyz;
   float len=length(ray);ray/=len;
   float toward=max(0.,dot(ray,direction));
   float dist=min(56.,d*len);
   vec3 q=(sunlight*vec4(viewToWorld[3].xyz,1.)).xyz*.5+.5;
   vec3 stepSun=mat3(sunlight)*ray*(.5*dist/12.);
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   q+=stepSun*jitter;
   float integral=0.;
   for(int k=0;k<12;k++){
     integral+=texture(shadows,q);
     q+=stepSun;
   }
   vec3 hue=hour<.5?vec3(1.,.821,.48):hour<1.5?vec3(1.,.599,.22):vec3(.41,.6,1.);
   float haze=(.038+.145*pow(toward,8.))*(hour<.5?.82:hour<1.5?1.1:.45);
   col+=hue*haze*integral*dist/672.;
   col+=hue*max(0.,luma-.49)*vec3(.18,.16,.14);
   if(hour>1.5)col+=glow*smoothstep(.18,.71,luma)*.19;
   vec2 p=st-.5;
   col*=1.-.58*pow(dot(p,p),1.94);
   if(inside<.5&&skyMix.y>.01){
     vec2 cell=vec2(st.x*92.+st.y*9.,st.y*8.+clock*7.);
     float rnd=fract(sin(dot(floor(cell),vec2(77.3,111.7)))*4326.67);
     float drop=smoothstep(.84,.99,rnd)*(1.-smoothstep(0.,.09,abs(fract(cell.x)-rnd*.77)))*smoothstep(.24,.74,fract(cell.y));
     col+=vec3(.31,.37,.45)*drop*skyMix.y;
   }
   gl_FragColor=vec4(col,1.);
  }`,
  })
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader))
  return function present(scene) {
    const size = renderer.getDrawingBufferSize(shader.uniforms.size.value)
    if (target.width !== size.x || target.height !== size.y)
      target.setSize(size.x, size.y)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(screen, lens)
  }
}
