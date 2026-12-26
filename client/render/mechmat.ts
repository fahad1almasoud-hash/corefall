/** Robot surface shader: paint channels, patterns, edge wear, battle damage and glow on top of three's PBR lighting. */
import * as THREE from 'three'; import type { Paint } from '../../shared/build.ts'; import { NOISE, TX } from './tex.ts';
const FIN: [number, number][] = [[0.72, 0.1], [0.46, 0.25], [0.2, 0.35], [0.34, 0.85], [0.08, 1]];
export interface MechMat extends THREE.MeshStandardMaterial { u: Record<string, { value: any }> }
export function mechMaterial(paint: Paint, skinned = true): MechMat {
  const m = new THREE.MeshStandardMaterial({ metalness: 0.5, roughness: 0.5 }) as MechMat; const [r, mt] = FIN[paint.fin] ?? FIN[1], C = (h: string | number) => new THREE.Color(h as any);
  m.u = { uCol: { value: [C(paint.a), C(paint.b), C(0x1b1d20), C(0x9a9fa3), C(paint.c), C(0x0c0c0d), C(0x05080a), C(0x8a4f2a)] }, uRM: { value: [new THREE.Vector2(r, mt), new THREE.Vector2(r + 0.06, mt), new THREE.Vector2(0.5, 0.85), new THREE.Vector2(0.26, 1), new THREE.Vector2(0.4, 0), new THREE.Vector2(0.92, 0), new THREE.Vector2(0.06, 0.6), new THREE.Vector2(0.35, 1)] }, uDmg: { value: [0, 0, 0, 0, 0, 0, 0] }, uPat: { value: paint.pat }, uWear: { value: paint.wear }, uGlow: { value: 2.6 }, uTime: { value: 0 }, uCloak: { value: 0 }, uFlash: { value: 0 }, uSeed: { value: Math.random() * 10 }, uFx: { value: new THREE.Vector3() }, uDet: { value: 1 }, ...TX };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC; varying vec4 vC; varying vec3 vL; varying vec3 vLN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC; vL=position; vLN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vC; varying vec3 vL; varying vec3 vLN; uniform vec3 uCol[8]; uniform vec2 uRM[8]; uniform float uDmg[7]; uniform float uPat,uWear,uGlow,uTime,uCloak,uFlash,uSeed;
uniform sampler2D tP; uniform vec3 uFx; uniform float uDet;
${NOISE}
vec2 pl(vec3 p,vec3 n){vec3 a=abs(n);return a.x>a.y&&a.x>a.z?p.zy:a.y>a.z?p.xz:p.xy;} float gR,gM,gH; vec3 gE;`)
      .replace('#include <color_fragment>', `
int c=int(vC.x+.5); int zn=int(vC.z+.5); float uD=uDet*(1.-vC.w); vec3 col=uCol[c]; gR=uRM[c].x; gM=uRM[c].y; gE=vec3(0.); gH=0.; vec2 uv=pl(vL,vLN); vec4 F=texture2D(tF,uv*.11+uSeed*.1), F2=texture2D(tF,uv*.63+.37); float big=F.r, fine=F2.a, mid=F2.r; vec4 N=texture2D(tP,uv*(c<2?.30:.52)+vec2(uSeed*.13,vC.z*.17));
if(c<2){ float p=uPat; vec3 o=c==0?uCol[1]:uCol[0]; float g1=F.g;
 if(p>.5&&p<1.5){ float s=abs(vL.x); if(c==0&&s>.16&&s<.34) col=o; }
 else if(p<2.5&&p>1.5){ float q=F.g*.7+F2.r*.3; col=q>.56?mix(col,o,.85):q<.43?col*.55:col; }
 else if(p>2.5&&p<3.5){ float q=vn(floor(uv*5.)*.55+uSeed); col=q>.62?mix(col,o,.85):q<.34?col*.5:col; }
 else if(p>3.5&&p<4.5){ if(c==0&&fract((uv.x+uv.y)*1.1)<.5&&vn(floor(uv*.8)+3.)>.55) col=vec3(.02); }
 else if(p>4.5&&p<5.5){ vec2 g=uv*3.; float band=floor(g.y); float t=abs(fract(g.x)-.5)*2.; float tri=step(t,fract(g.y)); if(c==0&&mod(band,3.)<.5) col=tri>.5?o:vec3(.03); else if(c==0&&mod(band,3.)<1.5&&fract(g.y)<.16) col=o; }
 else if(p>5.5&&p<6.5){ if(c==0&&vL.y+.25*sin(vL.x*3.)>.15) col=o; }
 else if(p>6.5&&p<7.5){ float q=sin(uv.y*9.+(F.g-.5)*16.+abs(uv.x)*3.); if(c==0&&q>.35) col=o*.8; }
 else if(p>7.5&&p<8.5){ vec2 g=uv*vec2(5.,6.); g.x+=step(.5,fract(g.y*.5))*.5; vec2 f=fract(g)-vec2(.5,.0); float r=length(f*vec2(1.,.9)); if(c==0){ col*=.62+.6*smoothstep(.75,.2,r); col=mix(col,o,smoothstep(.05,.0,abs(r-.56))*.6); gH+=smoothstep(.7,.1,r)*.02; } }
 else if(p>8.5&&p<9.5){ float q=vL.y+.55+(F.g-.5)*1.3+abs(fract(uv.x*2.2)-.5)*.9; if(c==0) col=q<.35?vec3(1.,.72,.12):q<.6?vec3(.95,.3,.04):col; }
 else if(p>9.5&&p<10.5){ vec2 g=fract(uv*1.6)-.5; float a=atan(g.y,g.x),r=length(g); float st=abs(cos(a*4.))*.12+.22; float k=smoothstep(.025,.0,abs(r-st))+smoothstep(.02,.0,abs(r-.44))+smoothstep(.02,.0,abs(abs(g.x)+abs(g.y)-.5)); if(c==0) col=mix(col,o,clamp(k,0.,1.)); }
 else if(p>10.5&&p<11.5){ vec2 g=uv*4.,i=floor(g),f=fract(g); float h=hh(i); float l=h<.35?step(abs(f.y-.5),.05):h<.7?step(abs(f.x-.5),.05):step(length(f-.5),.17); if(c==0&&l>.5){ gE+=uCol[4]*(.35+.65*step(.7,fract(h*7.+uTime*.6-uv.y*.3)))*uGlow*.35; col=uCol[4]*.4; } }
 else if(p>11.5){ vec2 g=uv*14.; float w=step(.5,fract(g.x*.5+floor(g.y)*.5)); if(c==0){ col=mix(vec3(.018),vec3(.05),w); gR=.22+.2*w; gM=.3; } }
 col*=mix(1.,.84+.32*N.g,uD); col*=mix(1.,N.a,.68*uD); gH+=N.r*.022*uD; gR=clamp(gR+(N.g-.5)*.2+(big-.5)*.25,.05,1.); float bolt=smoothstep(.75,.95,N.b)*uD; col=mix(col,vec3(.36,.37,.38),bolt); gM=mix(gM,.95,bolt);
 float w=smoothstep(1.0-uWear*.75,1.1-uWear*.6,vC.y*.75+mid*.42+big*.2); float chip=smoothstep(.70-uWear*.13,.73-uWear*.12,mid*.62+big*.42); float scr=smoothstep(.45,.62,N.b)*(1.-bolt)*uWear; w=max(w*vC.y,max(chip*uWear,scr*.6)); col=mix(col,vec3(.42,.43,.44),w*.85); gM=mix(gM,.95,w); gR=mix(gR,.36,w); gH-=chip*uWear*.012; col*=mix(1.,.62+.62*big,uWear*.8); col=mix(col,vec3(.16,.12,.085),smoothstep(.50,.66,F.g)*uWear*.42*(1.-w));
} else if(c==2){ col*=(.6+1.*big)*mix(1.,N.a,.8); col*=.8+.5*N.g; gH+=N.r*.03; gR+=(mid-.5)*.4; col=mix(col,vec3(.3),vC.y*.5+smoothstep(.75,.95,N.b)*.5); } else if(c==3){ col*=.62+.7*big; gR+=(mid-.5)*.3+(fine-.5)*.08; col*=mix(1.,N.a,.4); }
else if(c==4){ gE=col*uGlow*(.85+.15*sin(uTime*3.+vL.y*2.)); col*=.2; } else if(c==7){ col*=.6+.8*big; col=mix(col,vec3(.12,.16,.3),smoothstep(.5,.62,F.g)*.5); }
float d=uDmg[zn]; if(d>.02){ float k=F.g*.72+F2.g*.42-.07; float ch=smoothstep(1.0-d*.85,1.08-d*.73,k+.22); col=mix(col,vec3(.018,.016,.015),ch); gR=mix(gR,.95,ch); gM=mix(gM,.2,ch); if(c==4) gE*=d>.95?(step(.6,fract(sin(uTime*9.)*43.))*.3):1.-d*.5; float em=smoothstep(.028,.0,abs(k-.80+d*.32)); if(d>.55&&c!=4) gE+=vec3(1.6,.32,.04)*em*(d-.5)*2.*(.7+.3*sin(uTime*7.+k*30.)); }
if(uFx.x>.01){ float f=texture2D(tF,uv*.5-vec2(0.,uTime*.12)).r; gE+=vec3(2.2,.6,.08)*smoothstep(.52,.72,f)*uFx.x; } if(uFx.y>.01){ float f=smoothstep(.62-uFx.y*.4,.72-uFx.y*.3,mid*.7+vLN.y*.25+.12); col=mix(col,vec3(.72,.88,.97),f); gR=mix(gR,.18,f); gM=mix(gM,.0,f); } if(uFx.z>.01) gE+=vec3(.5,.7,1.6)*step(.93,vn(uv*7.+floor(uTime*18.)*3.7))*uFx.z*2.; gE+=vec3(1.)*uFlash; diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(gR,.04,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gE;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1); float hx=dFdx(gH),hy=dFdy(gH); vec3 g=sign(dt)*(hx*r1+hy*r2); float fa=1.-smoothstep(22.,60.,length(vViewPosition)); normal=normalize(abs(dt)*normal-g*fa); }')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
if(uCloak>.01){ float f=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.); if(hh(gl_FragCoord.xy)<uCloak*(1.-f*.7)) discard; gl_FragColor.rgb=mix(gl_FragColor.rgb,uCol[4]*f*1.5,uCloak); }`);
  }; m.customProgramCacheKey = () => 'mech' + skinned; return m;
}
export function repaint(m: MechMat, p: Paint) { const u = m.u, [r, mt] = FIN[p.fin] ?? FIN[1]; u.uCol.value[0].set(p.a); u.uCol.value[1].set(p.b); u.uCol.value[4].set(p.c); u.uRM.value[0].set(r, mt); u.uRM.value[1].set(r + 0.06, mt); u.uPat.value = p.pat; u.uWear.value = p.wear; }
