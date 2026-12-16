uniform highp sampler2DArray reliefMap,highMap;
float roughnessMap=-1.;
vec3 closeNormal(vec3 n,vec3 uv,vec3 world,float dist){
 int layer=int(uv.z+.5);
 vec2 dx=dFdx(uv.xy),dy=dFdy(uv.xy);
 vec3 px=dFdx(world),py=dFdy(world);
 if(dist>34.||layer<1||layer>22||(layer>7&&layer<21))return n;
 float mapIndex=float(layer<=7?layer-1:layer-14);
 vec3 raw=textureGrad(reliefMap,vec3(uv.xy,mapIndex),dx,dy).xyz;
 roughnessMap=raw.b;
 float a=layer==3?.56:layer==1?.85:layer==4||layer==7?1.18:.91;
 vec3 u=cross(py,n),v=cross(n,px);
 vec3 tangent=u*dx.x+v*dy.x,bitangent=u*dx.y+v*dy.y;
 float signUV=sign(dot(px,u));
 float m=inversesqrt(max(1e-12,max(dot(tangent,tangent),dot(bitangent,bitangent))));
 vec3 delta=tangent*(2.*raw.r-1.)-bitangent*(2.*raw.g-1.);
 return normalize(n+delta*(a*signUV*m*(1.-smoothstep(10.,34.,dist))));
}
// Add a second, much finer texture frequency to the materials that can
// be inspected at eye level. Use the same UV frame as the base material
// so that grain remains oriented with each beam and planked surface.
vec4 detailSample(vec3 uv, float distanceToEye){

 vec2 ux=dFdx(uv.xy),uy=dFdy(uv.xy);
 int id = int(uv.z+.5);
 int fine=id==1?0:id==4?1:id==6?2:id==7?3:-1;
 vec4 base=fine<0?textureGrad(tiles,uv,ux,uy):textureGrad(highMap,vec3(uv.xy,float(fine)),ux,uy);
 bool soil = id==5 || id==6 || id==7;
 bool wood = id==1 || id==16;
 bool stone = id==2 || id==4 || id==21 || id==22;
 bool plaster = id==3;
 bool textile = id==24 || id==23;
 if (!(soil || wood || stone || plaster || textile)) return base;
 float weight = 1.-smoothstep(3.,15.,distanceToEye);
 if(weight <= 0.)return base;
 vec2 scale = wood ? vec2(5.67,2.76) : vec2(4.39);
 float layer = wood ? 1. : soil ? 6. : stone ? 22. : plaster ? 3. : 24.;
 vec3 subCoord=vec3(uv.xy*scale+vec2(.377,.889),layer);
 vec2 dx=ux*scale,dy=uy*scale;
 vec3 micro=textureGrad(tiles,subCoord,dx,dy).rgb;
 vec3 avg=textureGrad(tiles,subCoord,dx*9.,dy*9.).rgb;
 vec3 relief=clamp(micro-avg,vec3(-.21),vec3(.21));
 base.rgb*=1.+weight*(wood?1.12:soil?1.23:stone?.96:1.14)*relief;
 return base;
}
// Schlick Fresnel and isotropic GGX for the sun. Limit only the peak
// reflection for the current LDR render target.
vec3 reflectionLobe(vec3 normal,vec3 eye,vec3 incident,vec3 albedo,float id){
 int k=int(id+.5);
 float rough=.84;
 float f0=.035;
 if(k==13||k==15){rough=.24;f0=.052;}
 else if(k==25){rough=.41;f0=.22;}
 else if(k==1||k==14||k==16)rough=.59;
 else if(k==2||k==21)rough=.48;
 else if(k==4||k==7||k==22)rough=.70;
 else if(k==8||k==9||k==10||k==12)rough=.55;
 else if(k==0)return vec3(0.);
 if(roughnessMap>=0.)rough=clamp(mix(rough,roughnessMap,.57),.32,.95);
 float nl=max(dot(normal,incident),0.);
 float nv=max(.001,dot(normal,eye));
 vec3 halfVec=normalize(eye+incident);
 float nh=max(dot(halfVec,normal),0.);
 float vh=clamp(dot(halfVec,eye),0.,1.);
 float fresnel=f0+(1.-f0)*pow(1.-vh,5.);
 float a2=rough*rough*rough*rough;
 float denom=nh*nh*(a2-1.)+1.;
 float nd=a2/(3.14159*denom*denom);
 float g=.125*(rough+1.)*(rough+1.);
 float vis=.25/(mix(nl,1.,g)*mix(nv,1.,g));
 float spec=min(.32,nl*nd*vis*fresnel);
 return spec*vec3(1.,.884,.722)*(k==25?albedo:vec3(1.));
}