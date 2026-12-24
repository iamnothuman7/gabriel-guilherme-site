// Motor 3D da casa. WebGL2 puro, com luz pré-calculada: leve no celular.
import { montar } from './malhas.js';
/* ---------- Sombreadores ---------- */
const LUZ = `
uniform vec3 uSol,uCeu,uLamp;uniform float uExp;
vec3 tom(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const VS = `#version 300 es
precision highp float;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec2 aL;layout(location=4)in vec3 aC;layout(location=5)in vec2 aM;
uniform mat4 uVP;uniform float uEsp,uT;out vec3 vP,vN,vC;out vec2 vU,vL;flat out vec2 vM;
void main(){float mt=aM.x*255.;vec3 p=aP;if(mt>8.5&&mt<9.5&&aM.y>.605){p.x+=sin(uT*1.1+p.y*1.7+p.z)*.018;p.y+=sin(uT*1.4+p.x*2.1)*.012;}
vP=p;vN=aN;vC=aC;vU=aU;vL=aL;vM=vec2(mt,aM.y);if(uEsp>.5)p.y=.44-p.y;gl_Position=uVP*vec4(p,1);}`;
const FS = `#version 300 es
precision highp float;precision highp int;
in vec3 vP,vN,vC;in vec2 vU,vL;flat in vec2 vM;out vec4 O;
uniform sampler2D uLS,uLC,uLL;uniform vec3 uEye;uniform float uCorte,uEsp,uCresce,uFinal,uNoite;uniform vec2 uRes;uniform vec3 uF1,uF2;${LUZ}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
uniform sampler2D uGrao;float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(uGrao,(i+f+.5)/256.,0.).r;} // h2() já sorteado numa textura: uma leitura em vez de quatro contas
float fb(vec2 p){return ru(p)*.55+ru(p*2.1+7.)*.3+ru(p*4.3+3.)*.15;}
float risco(float x,float l){float w=max(fwidth(x),1e-5);float d=abs(fract(x-.5)-.5);return 1.-smoothstep(l,l+w,d);}
vec3 ambiente(vec3 r){float t=clamp(r.y*.5+.5,0.,1.);return uCeu*mix(.35,1.15,smoothstep(.42,.8,t))+uSol*pow(max(dot(r,normalize(vec3(-.62,.62,.7))),0.),260.)*5.;}
void main(){
#ifdef CORTA
 if(vP.y>uCorte&&vP.x>-2.1&&vP.x<11.3&&vP.z>-.62)discard;if(uEsp>.5&&vP.y<.2)discard;
#endif
 int m=int(vM.x+.5);
#ifdef CORTA
 if(uCorte<7.&&m==1&&vU.x<0.)discard;
#endif
 vec3 N=normalize(vN),V=normalize(uEye-vP),c=vC;vec3 L;float ru0=.7,F0=.0;
#ifdef CORTA
 if(m==14){if(vL.x>uCresce)discard;L=uSol*(max(dot(N,normalize(vec3(-.5,.7,.6))),0.)*.45+.42)+uCeu*.35;vec3 k=c*L;k+=pow(max(dot(reflect(-V,N),normalize(vec3(-.5,.7,.6))),0.),30.)*.25;k+=c*smoothstep(.03,0.,uCresce-vL.x)*2.*step(uCresce,.999);O=vec4(tom(k/max(uExp,.01)*.8),uFinal);return;}
#endif
 if(m==12){O=vec4(tom(c*vec3(1.,.9,.74)*mix(1.2,3.2,clamp(uLamp.x,0.,1.))/max(uExp,.5)),1);return;}
 if(vU.x<0.){float s=max(dot(N,normalize(vec3(-.62,.62,.7))),0.);
  if(m==9){float a=vM.y;s=max(0.,dot(N,normalize(vec3(-.62,.62,.7)))*.65+.35);L=uSol*s*a*a+uCeu*(.35+.4*N.y+.2)*a+uLamp*.05*smoothstep(3.,.5,vP.y);c*=.85+.3*h2(floor(vP.xz*9.));L+=uSol*pow(max(dot(-V,normalize(vec3(-.62,.4,.7))),0.),3.)*.25*a;}
  else L=uSol*s*.5+uCeu*.4+uLamp*.35;}
 else{float a=texture(uLS,vU).r,b=texture(uLC,vU).r,d=texture(uLL,vU).r;L=uSol*a*a*1.5+uCeu*b*b*1.2+uLamp*d*d*6.;}
 if(m==10){// chão infinito: cor do fundo, só com a sombra
  vec3 f=mix(uF1,uF2,gl_FragCoord.y/uRes.y);float ab=dot(uSol*.6+uCeu*.95,vec3(.33));float k=clamp(dot(L,vec3(.33))/ab,0.,1.25);float dd=length(vP.xz-vec2(4,4));k=mix(k,1.,smoothstep(12.,34.,dd));O=vec4(f*mix(.35,1.,k)+uLamp*vec3(.02)*smoothstep(16.,5.,dd),1);return;}
 if(m==1||m==16){vec2 q=vL*vec2(1.,14.);float t=0.;if(m==16){float r=floor(vL.y/.14);q=vec2(vL.x+h2(vec2(r,3.))*9.,vL.y*14.);t=risco(vL.y/.14,.012)+risco((vL.x+h2(vec2(r,1.))*1.7)/1.7,.0016);c*=.86+.26*h2(vec2(r,floor((vL.x+h2(vec2(r,1.))*1.7)/1.7)));}
  float g=fb(q*vec2(1.3,2.2)+fb(q*.7)*1.6);c*=.78+.44*g;c*=1.-.45*min(t,1.);ru0=.42;F0=.035;}
 else if(m==2){c*=.96+.07*fb(vL*3.);c*=1.-.2*min(1.,risco(vL.x/1.2,.0016)+risco(vL.y/1.2,.0016));ru0=.12;F0=.045;}
 else if(m==11){c*=.93+.12*fb(vL*7.);c*=1.-.28*min(1.,risco(vL.x/.9,.004)+risco(vL.y/.9,.004));}
 else if(m==3){float g=fb(vL*2.3);c*=.8+.3*g+.06*fb(vL*17.);c*=1.-.14*risco(vL.y/.6,.006);}
 else if(m==4){c*=.7+.5*fb(vP.xz*2.2)*(.6+.8*ru(vP.xz*26.));}
 else if(m==5){c*=.92+.1*ru(vL*vec2(160.,160.))+.05*fb(vL*5.);}
 else if(m==15){c*=.9+.14*h2(floor(vL/.12));c*=1.-.22*min(1.,risco(vL.x/.12,.03)+risco(vL.y/.12,.03));if(vP.y<.1&&vP.z>9.){float q=ru(vP.xz*3.5+vec2(uNoite*0.+fb(vP.xz*2.)*2.))*ru(vP.zx*4.1);c*=.75+q*1.1;}ru0=.15;F0=.03;}
 else if(m==13){float g=fb(vL*1.6+fb(vL*3.)*1.8);c*=1.-.26*smoothstep(.035,.0,abs(g-.5));ru0=.08;F0=.05;}
 else if(m==7){vec2 q=vL/.1625;float l=max(risco(q.x,.035),risco(q.y,.035));c=mix(c,vec3(.3,.38,.47),l*.4);ru0=.05;F0=.07;}
 else if(m==6){ru0=.3;F0=.05;if(vM.y>.5){ru0=.04;F0=.1;}}
 else c*=.975+.04*fb(vL*4.);
 vec3 k=c*L;
 if(F0>0.){vec3 R=reflect(-V,N);float f=F0+(1.-F0)*pow(1.-max(dot(N,V),0.),5.)*(1.-ru0);float oc=clamp(dot(L,vec3(.4)),0.05,1.);k=mix(k,ambiente(R)*oc+uLamp*.12*oc,f);}
 O=vec4(tom(k),1);
 O.rgb*=uFinal;}`;
const VT = `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP;uniform float uCorte;out vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uVP*vec4(aP,1);}`;
const FV = `#version 300 es
precision highp float;in vec3 vP,vN;out vec4 O;uniform vec3 uEye;uniform float uCorte;${LUZ}
void main(){if(vP.y>uCorte)discard;vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=.045+.8*pow(1.-dot(N,V),5.);vec3 R=reflect(-V,N);vec3 a=uCeu*mix(.5,1.1,smoothstep(-.1,.6,R.y));float fx=smoothstep(.02,.0,abs(fract((vP.x+vP.y*.9)*.16)-.42)-.07);a+=uSol*fx*.10;O=vec4(tom(a),clamp(f+fx*.03,0.,.75));}`;
const FA = `#version 300 es
precision highp float;in vec3 vP,vN;out vec4 O;uniform vec3 uEye;uniform float uCorte,uT;uniform sampler2D uEspelho;uniform vec2 uRes;${LUZ}
void main(){if(vP.y>uCorte)discard;vec2 q=vP.xz;vec2 g=vec2(cos(q.x*5.+uT*1.3+sin(q.y*3.+uT)),cos(q.y*6.-uT*1.1+sin(q.x*4.-uT*.8)))*.5+vec2(cos(q.x*13.+q.y*7.+uT*2.),cos(q.y*15.-q.x*6.+uT*1.7))*.25;
vec3 V=normalize(uEye-vP),N=normalize(vec3(g.x*.035,1.,g.y*.035));float f=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 r=texture(uEspelho,gl_FragCoord.xy/uRes+g*.007).rgb;vec3 ag=tom(vec3(.05,.23,.28)*(uSol*.8+uCeu)+uLamp*vec3(.05,.22,.26)*.5);
vec3 H=normalize(V+normalize(vec3(-.62,.62,.7)));float s=pow(max(dot(N,H),0.),900.)*dot(uSol,vec3(.3));O=vec4(mix(ag,r,clamp(f*1.7+.05,0.,1.))+s,mix(.5,.97,clamp(f*2.,0.,1.)));}`;
const VC = `#version 300 es
precision highp float;layout(location=0)in vec4 aB;layout(location=1)in vec2 aY;layout(location=2)in vec2 aQ;uniform mat4 uVP;uniform float uCorte;void main(){vec2 p=mix(aB.xy,aB.zw,aQ);float ok=step(aY.x,uCorte)*step(uCorte,aY.y);gl_Position=ok>.5?uVP*vec4(p.x,uCorte+.0015,p.y,1):vec4(2,2,2,1);}`;
const FC = `#version 300 es
precision highp float;out vec4 O;uniform vec3 uCor;void main(){O=vec4(uCor,1);}`;
const VF = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,1,1);}`;
const FF = `#version 300 es
precision highp float;out vec4 O;uniform vec2 uRes;uniform vec3 uF1,uF2;void main(){vec3 c=mix(uF1,uF2,gl_FragCoord.y/uRes.y);O=vec4(c,1);}`;

/* ---------- Contas ---------- */
const mul = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; };
const sub = (a, b) => a.map((x, i) => x - b[i]), nor = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, crz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Monta as peças em outra linha de trabalho. Navegador antigo sem esse recurso monta aqui mesmo
const geometria = () => new Promise(ok => {
  const aqui = () => setTimeout(() => ok(montar())); let w; try { w = new Worker(new URL('./malhas.js', import.meta.url), { type: 'module' }); } catch { return aqui(); }
  w.onmessage = e => { ok(e.data); w.terminate(); }; w.onerror = e => { e.preventDefault?.(); w.terminate(); aqui(); };
});

export async function criar(canvas, base = '') {
  const g = canvas.getContext('webgl2', { antialias: false, depth: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: canvas.dataset.guardar === '1' });
  if (!g) throw new Error('sem WebGL2');
  // Nada aqui pode segurar a página: a geometria é montada em segundo plano e a placa prepara os materiais sem ninguém esperar por ela
  const pausa = ms => new Promise(r => setTimeout(r, ms)), pecas = geometria(), junto = g.getExtension('KHR_parallel_shader_compile');
  const prog = (v, f) => { const p = g.createProgram(), o = [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].map(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); return o; }); g.linkProgram(p); return { p, o, u: {} }; };
  const P = { casa: prog(VS, FS), corta: prog(VS, FS.replace('precision highp float;', '#define CORTA\nprecision highp float;')), // sem cortes a placa descarta sozinha o que está escondido
     vidro: prog(VT, FV), agua: prog(VT, FA), corte: prog(VC, FC), fundo: prog(VF, FF) };
  g.flush();
  const prontos = (async () => { for (const { p, o, u } of Object.values(P)) {
    if (junto) while (!g.isContextLost() && !g.getProgramParameter(p, junto.COMPLETION_STATUS_KHR)) await pausa(20); else await pausa(0);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || g.getShaderInfoLog(o[1]) || 'desenho não preparado');
    for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } } })(); prontos.catch(() => {});
  const PB = 'compacto';
  const vao = (d, partes, passo) => { const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d.v, g.STATIC_DRAW); let o = 0; if (partes === PB) [[3, g.FLOAT, 0, 0], [3, g.BYTE, 1, 12], [2, g.SHORT, 1, 16], [2, g.FLOAT, 0, 20], [3, g.UNSIGNED_SHORT, 1, 28], [2, g.UNSIGNED_BYTE, 1, 34]].forEach(([n, t, z, d], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, !!z, 36, d); }); else partes.forEach((n, i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, passo * 4, o * 4); o += n; }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, d.i, g.STATIC_DRAW); return { a, n: d.i.length, solido: d.solido, moitas: d.moitas }; };
  const imagem = async (n, un) => { const r = await fetch(base + n); if (!r.ok) throw new Error(n); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }); const t = g.createTexture(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, b); b.close(); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  const luzes = ['casa', 'estrutura'].map(n => Promise.all(['sol', 'ceu', 'lampada'].map(k => imagem(`luz/${n}-${k}.webp`)))); luzes.forEach(l => l.catch(() => {}));
  const mod = {}, pc = await pecas;
  for (const [k, n] of ['casa', 'estrutura'].entries()) { const m = pc[n]; mod[n] = { ...vao(m, PB), tampa: vao(m.tampa, [4, 2, 2], 8), vidro: m.vidro && vao(m.vidro, [3, 3], 6), luz: await luzes[k] }; await pausa(0); }
  const grao = g.createTexture(), GR = new Uint8Array(65536), fr = x => x - Math.floor(x); // mesmo sorteio de h2(), feito uma vez só
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { let a = fr(i * 123.34), b = fr(j * 456.21); const d = a * (a + 45.32) + b * (b + 45.32); a += d; b += d; GR[j * 256 + i] = fr(a * b) * 255; }
  g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, grao); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 256, 0, g.RED, g.UNSIGNED_BYTE, GR); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT]]) g.texParameteri(g.TEXTURE_2D, k, v);
  const canos = vao(pc.canos, PB);
  const agua = vao({ v: new Float32Array([5, .22, 9.6, 0, 1, 0, 5, .22, 12.6, 0, 1, 0, 11, .22, 12.6, 0, 1, 0, 11, .22, 9.6, 0, 1, 0]), i: new Uint32Array([0, 1, 2, 0, 2, 3]) }, [3, 3], 6);
  const ES = 512, esp = g.createTexture(), fb = g.createFramebuffer(), rb = g.createRenderbuffer(); g.activeTexture(g.TEXTURE7); g.bindTexture(g.TEXTURE_2D, esp); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, ES, ES, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
  g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, ES, ES); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, esp, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); g.bindFramebuffer(g.FRAMEBUFFER, null);
  g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); g.depthFunc(g.LEQUAL);

  /* e: { eye, tgt, fov, dx, dy (deslocamento na tela, -1 a 1), divisa (0 a 1), corte, cresce, sol, ceu, lamp, exp, fundoG, fundoM, t } */
  let folhagem = 1;
  // Desenha num quadro interno e amplia para a tela. Mudar a definição só muda a área usada: refazer o canvas congelava a página.
  const AM = Math.min(4, g.getParameter(g.MAX_SAMPLES)), quadro = g.createFramebuffer(), limpo = g.createFramebuffer(); let rc = null, rz = null, rt = null, tam = '';
  const preparar = () => {
    const w = canvas.width, h = canvas.height; if (tam === `${w}x${h}`) return; tam = `${w}x${h}`; for (const r of [rc, rz, rt]) r && g.deleteRenderbuffer(r);
    const novo = (f, am, fb, onde) => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, am, f, w, h); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferRenderbuffer(g.FRAMEBUFFER, onde, g.RENDERBUFFER, r); return r; };
    rc = novo(g.RGBA8, AM, quadro, g.COLOR_ATTACHMENT0); rz = novo(g.DEPTH_COMPONENT24, AM, quadro, g.DEPTH_ATTACHMENT); rt = novo(g.RGBA8, 0, limpo, g.COLOR_ATTACHMENT0);
  };
  function desenhar(e, definicao = 1) {
    preparar(); const W = Math.round(canvas.width * definicao), H = Math.round(canvas.height * definicao), asp = W / H, near = .12, far = 160, f = 1 / Math.tan(e.fov / 2), z = nor(sub(e.eye, e.tgt)), x = nor(crz([0, 1, 0], z)), y = crz(z, x);
    const vis = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -pto(x, e.eye), -pto(y, e.eye), -pto(z, e.eye), 1]);
    const prj = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -e.dx, -e.dy, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]), VP = mul(prj, vis);
    const planos = [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2]].map(([s, k]) => { const q = [0, 1, 2, 3].map(j => VP[j * 4 + 3] + s * VP[j * 4 + k]), l = Math.hypot(q[0], q[1], q[2]); return q.map(v => v / l); });
    const comum = (p, q) => { g.useProgram(p.p); const u = p.u, c = q === 'casa' ? e.fundoG : e.fundoM; g.uniformMatrix4fv(u.uVP, false, VP); u.uEye && g.uniform3fv(u.uEye, e.eye); u.uSol && g.uniform3fv(u.uSol, e.sol); u.uCeu && g.uniform3fv(u.uCeu, e.ceu); u.uLamp && g.uniform3fv(u.uLamp, e.lamp); u.uExp && g.uniform1f(u.uExp, e.exp); u.uCorte && g.uniform1f(u.uCorte, e.corte); u.uT && g.uniform1f(u.uT, e.t); u.uRes && g.uniform2f(u.uRes, W, H); u.uF1 && g.uniform3fv(u.uF1, c[0]); u.uF2 && g.uniform3fv(u.uF2, c[1]); };
    const solido = (q, espelho) => {
      const m = mod[q], p = espelho || e.corte < 8 || q === 'estrutura' && e.cresce > 0 ? P.corta : P.casa; comum(p, q); g.uniform1i(p.u.uLS, 0); g.uniform1i(p.u.uLC, 1); g.uniform1i(p.u.uLL, 2); g.uniform1i(p.u.uGrao, 4); m.luz.forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); });
      g.uniform1f(p.u.uEsp, espelho ? 1 : 0); g.uniform1f(p.u.uCresce, e.cresce); g.uniform1f(p.u.uFinal, q === 'estrutura' && !espelho ? 1 - .5 * Math.min(1, e.cresce * 3) : 1); if (espelho) g.uniform2f(p.u.uRes, ES, ES);
      g.frontFace(espelho ? g.CW : g.CCW); g.bindVertexArray(m.a); g.drawElements(g.TRIANGLES, m.solido, g.UNSIGNED_INT, 0);
      // folhas: só os grupos dentro da tela; no reflexo, que é pequeno e tremido, bastam poucas
      g.disable(g.CULL_FACE); for (const f of m.moitas) { const c = espelho ? [f.c[0], .44 - f.c[1], f.c[2]] : f.c; if (planos.some(q => q[0] * c[0] + q[1] * c[1] + q[2] * c[2] + q[3] < -f.R)) continue; g.drawElements(g.TRIANGLES, 6 * Math.ceil(f.n * (espelho ? .2 : folhagem)), g.UNSIGNED_INT, f.i0 * 4); } g.enable(g.CULL_FACE);
      if (q === 'estrutura' && e.cresce > 0 && !espelho) { // trechos escondidos no concreto aparecem mais fracos
        g.bindVertexArray(canos.a); g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.depthFunc(g.GREATER); g.uniform1f(p.u.uFinal, .5); g.drawElements(g.TRIANGLES, canos.n, g.UNSIGNED_INT, 0);
        g.disable(g.BLEND); g.depthMask(true); g.depthFunc(g.LEQUAL); g.uniform1f(p.u.uFinal, 1); g.drawElements(g.TRIANGLES, canos.n, g.UNSIGNED_INT, 0); } g.frontFace(g.CCW);
    };
    const fundo = (q, w, h) => { g.depthMask(false); g.disable(g.DEPTH_TEST); g.useProgram(P.fundo.p); const c = q === 'casa' ? e.fundoG : e.fundoM; g.uniform2f(P.fundo.u.uRes, w, h); g.uniform3fv(P.fundo.u.uF1, c[0]); g.uniform3fv(P.fundo.u.uF2, c[1]); g.bindVertexArray(agua.a); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST); g.depthMask(true); };
    const cx = Math.round(W * Math.min(1, Math.max(0, e.divisa)));
    // a piscina só gasta espelho quando aparece
    const naTela = [[5, 9.6], [11, 9.6], [5, 12.6], [11, 12.6]].map(([a, b]) => { const w = VP[3] * a + VP[7] * .22 + VP[11] * b + VP[15]; return w > 0 ? [(VP[0] * a + VP[4] * .22 + VP[8] * b + VP[12]) / w, (VP[1] * a + VP[5] * .22 + VP[9] * b + VP[13]) / w] : null; }).filter(Boolean);
    const temAgua = cx > 0 && naTela.length && naTela.some(p => p[0] > -1) && naTela.some(p => p[0] < 1) && naTela.some(p => p[1] > -1) && naTela.some(p => p[1] < 1);
    g.disable(g.SCISSOR_TEST); g.disable(g.BLEND);
    if (temAgua) { g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, ES, ES); g.clear(g.DEPTH_BUFFER_BIT); if (naTela.length === 4) { const l = k => { const v = naTela.map(p => (p[k] * .5 + .5) * ES); return [Math.max(0, Math.min(...v) - 10 | 0), Math.min(ES, Math.max(...v) + 10 | 0)]; }, [a, b] = l(0), [c, d] = l(1); g.enable(g.SCISSOR_TEST); g.scissor(a, c, Math.max(1, b - a), Math.max(1, d - c)); }
      fundo('casa', ES, ES); solido('casa', true); g.disable(g.SCISSOR_TEST); }
    g.bindFramebuffer(g.FRAMEBUFFER, quadro); g.viewport(0, 0, W, H); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.SCISSOR_TEST);
    for (const [q, x0, w] of [['casa', 0, cx], ['estrutura', cx, W - cx]]) {
      if (w <= 0) continue; g.scissor(x0, 0, w, H); fundo(q, W, H); solido(q, false);
      if (e.corte < 7) { const p = P.corte; comum(p, q); g.uniform3fv(p.u.uCor, e.corTampa); g.bindVertexArray(mod[q].tampa.a); g.drawElements(g.TRIANGLES, mod[q].tampa.n, g.UNSIGNED_INT, 0); }
      if (q === 'casa') { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false);
        if (temAgua) { comum(P.agua, q); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, esp); g.uniform1i(P.agua.u.uEspelho, 3); g.bindVertexArray(agua.a); g.drawElements(g.TRIANGLES, 6, g.UNSIGNED_INT, 0); }
        g.disable(g.CULL_FACE); comum(P.vidro, q); g.bindVertexArray(mod[q].vidro.a); g.drawElements(g.TRIANGLES, mod[q].vidro.n, g.UNSIGNED_INT, 0); g.enable(g.CULL_FACE); g.depthMask(true); g.disable(g.BLEND); }
    }
    g.disable(g.SCISSOR_TEST);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, quadro); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, limpo); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST); g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, limpo); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); g.blitFramebuffer(0, 0, W, H, 0, 0, canvas.width, canvas.height, g.COLOR_BUFFER_BIT, definicao < 1 ? g.LINEAR : g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  await prontos;
  // desenha uma vez, sem mostrar, e só volta quando a placa terminou
  const aquecer = async e => { desenhar(e, .4); const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); for (let i = 0; i < 150 && g.clientWaitSync(f, 0, 0) === g.TIMEOUT_EXPIRED; i++) await pausa(12); g.deleteSync(f); await pausa(0); };
  // tempo real de um desenho leve, em ms, esperando a placa terminar
  const custo = e => { const p = new Uint8Array(4), ler = () => { g.bindFramebuffer(g.READ_FRAMEBUFFER, limpo); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); g.bindFramebuffer(g.READ_FRAMEBUFFER, null); }; ler(); const t = performance.now(); desenhar(e, .6); ler(); return performance.now() - t; };
  return { desenhar, aquecer, custo, gl: g, folhas: v => { folhagem = v; } };
}
