uniform highp sampler3D probeMap;
uniform float hour;
float hash21(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec3 skyRadiance(vec3 base,vec3 ray){
 float clouds=smoothstep(.28,.77,noise(ray.xz*96.+vec2(clock*.68,clock*.09))*.77+noise(ray.xz*176.+vec2(clock*.76,clock*.18))*.23);
 base=mix(base,vec3(.61,.68,.72)+clouds*.18,skyMix.x*.83);
 float h=clamp(ray.y,0.,1.),toward=max(0.,dot(ray,lightDir));
 float cloud=smoothstep(.08,.87,base.r);
 vec3 dusk=mix(vec3(1.,.49,.245),vec3(.21,.255,.55),smoothstep(.06,.64,h));
 vec3 sunset=mix(dusk,mix(vec3(1.,.79,.49),vec3(.71,.41,.44),smoothstep(.15,.56,h)),cloud);
 sunset+=vec3(.59,.36,.13)*pow(toward,9.)+vec3(1.,.76,.53)*pow(toward,287.);
 vec3 night=mix(vec3(.26,.32,.53),vec3(.032,.055,.164),smoothstep(.04,.6,h));
 night+=vec3(.13,.147,.21)*cloud+vec3(.285,.35,.41)*pow(toward,22.);
 vec2 star=ray.xz/(.34+ray.y)*218.;
 float id=hash21(floor(star));
 float size=length(fract(star)-.5);
 night+=smoothstep(.974,1.,id)*(1.-smoothstep(0.,.23,size))*(1.-cloud)*(.7+.25*sin(id*1027.+clock*1.5));
 vec3 sky=hour<.5?base*vec3(1.,1.013,1.04):hour<1.5?sunset:night;
 float r=length(ray-lightDir);
 sky+=vec3(1.,.85,.52)*.24*exp(-r*10.);
 float disk=1.-smoothstep(.027,.029,r);
 vec3 moon=vec3(1.,.96,.805)*(.82+.22*noise(ray.xy*188.));
 return mix(sky,hour>1.5?moon:vec3(1.7,1.38,1.15),disk);
}
vec3 waterRadiance(vec3 V, float shade) {
 vec2 p=pos.xz;
 float a=noise(p*vec2(1.55,7.8)+vec2(-clock*1.12,clock*.73));
 float b=noise(p*vec2(2.85,12.)-vec2(-clock*1.4,clock*1.2));
 float c=sin(p.y*5.+p.x*.84+clock*1.7+3.1*a);
 vec2 ripple=vec2(.034*(a+b-1.),.069*(b-a)+.024*c);
 vec3 normal=normalize(vec3(ripple.x,1.,ripple.y));
 vec2 uv=refl.xy/refl.w*.5+.5;
 vec3 reflected=texture2D(mirrorView,clamp(uv+ripple*.49,.002,.998)).rgb;
 vec3 view=-normalize(V);
 float fresnel=pow(1.-max(0.,dot(normal,view)),2.84);
 float shine=max(dot(reflect(-lightDir,normal),view),0.);
 vec3 tint=hour<.5?vec3(.062,.609,.646):hour<1.5?vec3(.126,.326,.365):vec3(.019,.111,.203);
 float band=noise(p*.16+clock*.013);
 tint*=mix(vec3(.54,.68,.81),vec3(.94,1.09,1.02),band);
 vec3 water=mix(tint*(.61+.44*shade+.19*(a-.5)),reflected,.28+.64*fresnel);
 float crest=smoothstep(.88,.99,.53*a+.29*b+.18*c);
 water+=vec3(.33,.49,.51)*crest*(1.-skyMix.w);
 vec3 glint=hour>1.5?vec3(.49,.74,1.):vec3(1.,.865,.57);
 water+=glint*(1.6*pow(shine,580.)+.22*pow(shine,48.)+.43*smoothstep(1.58,1.84,b+a+.08*c))*shade;
 return water+skyMix.y*.112*smoothstep(.64,.86,noise(p*73.+clock*19.));
}
vec3 mistLight(vec3 color,vec3 V,float r){
 float glare=pow(max(0.,dot(normalize(V),lightDir)),5.);
 vec3 mist=hour<.5?mix(vec3(.617,.748,.855),vec3(.98,.936,.774),glare):hour<1.5?mix(vec3(.68,.455,.497),vec3(1.,.696,.332),glare):mix(vec3(.133,.2,.353),vec3(.463,.55,.76),glare);
 float density=(hour<.5?1.:1.48)*(.000052*r*r+.00143*r);
 float lowFog=1.+.41*(1.-smoothstep(0.,9.,pos.y));
 return mix(color,mist,.89*(1.-exp(-density*lowFog))); 
}

