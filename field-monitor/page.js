(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, view = $('#view'), stage = $('#stage'), pin = $('.pin');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ramp = (v, a, b) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

/* ---------- The picture: one drawn scene, rendered into a texture, then put through the monitor's tools ---------- */
const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';

// An empty stage. Three distances: microphone (.12), bulbs, amplifier and drum (.55), lamps and curtain (.95).
const SCENE = `
precision highp float;varying vec2 v;uniform vec4 win;uniform float t,f,ev;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cover(float d,float c){return 1.-smoothstep(-c,c,d);}
float blur(float d){return abs(d-f)*.058+.0011;}
float g(float x){return exp(-x*x);}
vec3 lampTint(float i){return mod(i,2.)<.5?vec3(1.,.72,.42):vec3(.62,.8,1.);}
void main(){
  vec2 uv=win.xy+v*win.zw;
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0.);return;}
  vec2 p=(uv-.5)*vec2(1.7778,1.);
  float cf=blur(.95),cm=blur(.55),cn=blur(.12);
  // far: curtain, truss, lamps and their beams in the haze
  float fold=.5+.5*sin(p.x*64.+2.2*sin(p.x*9.)+.6*sin(p.y*5.+p.x*20.));
  fold=mix(.5,fold,exp(-cf*cf*900.));
  vec3 c=mix(vec3(.003,.005,.009),vec3(.015,.02,.028),fold)*(.5+.9*g((p.y-.12)/.5));
  float haze=.55+.9*noise(p*vec2(3.,5.)+vec2(t*.09,-t*.04))*noise(p*7.-vec2(t*.12,0.)+3.);
  float truss=0.;
  float zig=abs(fract(p.x*11.)-.5)*.13;
  truss=max(cover(abs(p.y-.485)-.005,cf),max(cover(abs(p.y-.425)-.005,cf),cover(abs(p.y-.4225-zig)-.0035,cf)*cover(abs(p.y-.455)-.032,cf)));
  c=mix(c,vec3(.05,.055,.062),truss*.9);
  for(int k=0;k<6;k++){
    float i=float(k);vec2 l=vec2(-.82+i*.3,.362),q=p-l;vec3 tint=lampTint(i);
    float an=.5*sin(t*.23+i*1.9)+(2.5-i)*.09;vec2 d=vec2(sin(an),-cos(an));
    float al=dot(q,d),ac=q.x*d.y-q.y*d.x;
    c=mix(c,vec3(.012),cover(box(q-vec2(0.,.022),vec2(.03,.04),.01),cf)*.95);
    c+=tint*g(ac/(.012+.15*max(al,0.)))*exp(-max(al,0.)*2.1)*smoothstep(-.01,.03,al)*haze*(.17+.06*sin(t*.4+i*2.));
    float r=.0165,R=r+cf*.8,e=.0025+cf*.75;
    c+=tint*(1.-smoothstep(R-e,R+e*.4,length(q)))*7.*max(r*r/(R*R),.05);
    c+=tint*.022/(1.+length(q)*length(q)*900.)*2.;
  }
  // stage floor
  float fl=smoothstep(-.355-cf,-.355+cf,-p.y-.71);
  fl=smoothstep(-.33+cf,-.33-cf,p.y);
  float dep=.35/(.02-(p.y+.31));
  vec3 floorC=vec3(.022,.021,.021)+vec3(.12,.085,.05)*g((p.x+.15)/.6)*exp((p.y+.33)*7.)*(.7+.5*noise(vec2(p.x*dep*.9,dep*.7)));
  c=mix(c,floorC,fl);
  // middle: amplifier
  vec2 a=p-vec2(-.47,-.185);
  float am=cover(box(a,vec2(.185,.2),.018),cm);
  if(am>0.){
    vec3 b=vec3(.022,.023,.026)+vec3(.12,.09,.06)*g((a.y-.198)/.012);
    float gr=cover(box(a+vec2(0.,.045),vec2(.165,.14),.008),cm);
    float weave=mix(.5,.5+.25*(sin(a.x*620.)+sin(a.y*620.)),exp(-cm*cm*160000.));
    vec2 s=vec2(abs(a.x)-.08,a.y+.045);
    vec3 cl=vec3(.09,.085,.078)*(.35+1.1*weave)*(.5+.6*smoothstep(.095,.03,length(s))+.9*g((a.x-.16)/.12));
    cl+=vec3(.12)*g((length(s)-.072)/(.004+cm));
    b=mix(b,cl,gr);
    b=mix(b,vec3(.3,.28,.25),cover(abs(box(a+vec2(0.,.045),vec2(.165,.14),.008))-.0022,cm)*.8);
    float pn=cover(box(a-vec2(0.,.142),vec2(.165,.03),.004),cm);
    b=mix(b,vec3(.2,.19,.18),pn);
    vec2 kn=vec2((fract((a.x+.15)/.042)-.5)*.042,a.y-.142);
    float ki=step(-.15,a.x)*step(a.x,.102);
    b=mix(b,vec3(.015),ki*cover(length(kn)-.0125,cm));
    b+=vec3(.8)*ki*cover(box(kn-vec2(0.,.006),vec2(.0014,.005),.001),cm);
    b+=vec3(3.,.25,.08)*cover(length(a-vec2(.135,.142))-.006-cm*.5,cm+.001)*.00012/(.00012+cm*cm*.4);
    c=mix(c,b,am);
  }
  // middle: drum and cymbal
  vec2 dr=p-vec2(.56,-.2);float dl=length(dr);
  float dm=cover(dl-.185,cm);
  if(dm>0.){
    float an=atan(dr.y,dr.x);
    vec3 b=vec3(.16,.155,.145)*(.45+.75*smoothstep(.2,-.2,dr.x+dr.y*-.6))+vec3(.12,.09,.05)*g((dl-.06)/.09);
    float rim=cover(abs(dl-.173)-.012,cm);
    b=mix(b,vec3(.035)+vec3(.9,.72,.5)*pow(max(0.,cos(an-2.35)),12.)+vec3(.35,.45,.6)*pow(max(0.,cos(an-.5)),10.),rim);
    float lug=cover(abs(fract(an/6.2832*10.)-.5)*.6283*dl-.007,cm)*cover(abs(dl-.17)-.021,cm);
    b=mix(b,vec3(.5,.5,.5),lug*.8);
    b=mix(b,vec3(.03),cover(dl-.034,cm));
    c=mix(c,b,dm);
  }
  c=mix(c,vec3(.12),cover(box(p-vec2(.74,-.1),vec2(.0035,.26),.002),cm));
  vec2 cy=p-vec2(.74,.158);cy=mat2(.985,.174,-.174,.985)*cy;
  float cyD=(length(cy*vec2(1.,9.))-.13)*.35;
  c=mix(c,vec3(.32,.22,.09)*(.5+1.7*g((cy.x+.05)/.03)+.4*sin(length(cy*vec2(1.,9.))*420.)*exp(-cm*cm*250000.)),cover(cyD,cm*.6));
  // middle: a string of bulbs
  float wy=.225-.085*cos(p.x*4.6+.3);
  c=mix(c,vec3(.02),cover(abs(p.y-wy-.02)-.0016,cm)*.8*.0016/(.0016+cm*.5));
  float sp=.115,bi=floor(p.x/sp);
  for(int k=-1;k<=1;k++){
    float j=bi+float(k)+.5,bx=j*sp,by=.225-.085*cos(bx*4.6+.3)+.004*sin(t*.8+j);
    vec2 q=p-vec2(bx,by-.006);float r=.0125,R=r+cm*.8,e=.002+cm*.7;
    float D=length(q*vec2(1.,.86));
    float on=.82+.18*sin(t*1.3+j*2.7);
    c=mix(c,vec3(.03),cover(box(q-vec2(0.,.019),vec2(.0055,.009),.002),cm)*.9);
    c+=vec3(1.,.6,.25)*on*(1.-smoothstep(R-e,R+e*.4,D))*2.1*max(r*r/(R*R),.09);
    c+=vec3(1.,.9,.7)*on*3.*cover(box(q,vec2(.0022,.0055),.002),cm)*exp(-cm*220.);
    c+=vec3(1.,.55,.2)*on*.05/(1.+D*D*700.);
  }
  // near: microphone on its stand
  vec2 q=p-vec2(.1,.12);
  c=mix(c,vec3(.03)+vec3(.55,.42,.3)*g((q.x+.0045)/.003)+vec3(.2,.25,.32)*g((q.x-.007)/.003),cover(box(q+vec2(0.,.5),vec2(.0115,.345),.002),cn));
  c=mix(c,vec3(.05)+vec3(.8,.62,.42)*g((q.x+.011)/.006),cover(box(q+vec2(0.,.172),vec2(.021,.03),.006),cn));
  float cs=.985,sn=.174;vec2 m=mat2(cs,-sn,sn,cs)*q;
  vec2 hb=vec2(.077,.128);float md=box(m,hb,.068);
  float mm=cover(md,cn);
  if(mm>0.){
    float nx=clamp(m.x/hb.x,-1.,1.),ny=m.y/hb.y;
    vec3 w=vec3(1.6,1.08,.66),k=vec3(.5,.68,.95);
    vec3 ch=vec3(.075,.08,.086)+w*g((nx+.6)/.2)*(.75+.3*ny)+k*.85*g((nx-.7)/.14)+vec3(.2)*g((nx-.12)/.25)+vec3(.5,.42,.34)*smoothstep(.55,1.05,ny);
    float ar=asin(nx);
    float rib=sin(ar*24.);
    float soft=exp(-cn*cn*90000.);
    float open=smoothstep(-.1,.45,rib);
    vec3 grill=ch*mix(.42,open*1.05+.02,soft);
    // cloth seen between the ribs
    grill+=vec3(.012,.01,.01);
    vec3 b=grill;
    float bars=cover(min(abs(m.y+.012)-.0145,min(abs(m.y-.062)-.004,abs(m.y+.078)-.004)),cn*.7);
    b=mix(b,ch*1.08,bars);
    b=mix(b,ch*.95+vec3(.05),cover(abs(m.x)-.0095,cn*.7));
    b=mix(b,ch*1.15,cover(-md-.0095,cn*.7));
    b*=mix(1.,.35,cover(abs(-md-.0115)-.0014,cn*.6)*soft);
    b*=mix(1.,.3,cover(abs(abs(m.y+.012)-.0165)-.0014,cn*.6)*soft);
    c=mix(c,b,mm);
  }
  c*=1.-.35*dot(p*vec2(.62,1.),p*vec2(.62,1.));
  c*=exp2(ev)*1.55;
  c=c/(1.+c*.1);
  c=pow(max(c,0.),vec3(.4545));
  c=max((c-.09)/.91,0.);
  c=mix(c,c*c*(3.-2.*c),.35);
  c+=(hash(uv*913.+fract(t)*7.)-.5)*.018;
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

// The monitor's own rules: same brightness weights, colour ranges, stripe share and edge test as the app.
const TOOLS = `
precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 cut,px,size;uniform float strict,peak,zebra,falseC,split,stripe,guide,line;uniform vec3 peakC;uniform vec4 frame;
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float L(vec2 d){return luma(texture2D(s,clamp(v*cut+d*px,vec2(0.),cut-px)).rgb);}
void main(){
  vec4 src=texture2D(s,v*cut);
  if(src.a<.5){gl_FragColor=vec4(0.);return;}
  vec3 c=src.rgb;float y=luma(c);
  if(v.x>=split){
    if(falseC>.5){
      if(y<.03)c=vec3(.5,0.,.7);else if(y<.10)c=vec3(0.,.15,1.);else if(y<.40)c=vec3(.25);
      else if(y<.45)c=vec3(0.,.8,.2);else if(y<.55)c=vec3(.5);else if(y<.65)c=vec3(1.,.45,.65);
      else if(y<.90)c=vec3(.75);else if(y<.95)c=vec3(1.,1.,0.);else c=vec3(1.,0.,0.);
    }
    if(zebra>0.&&y>=zebra-.002){float st=step(stripe*.5,mod(v.x*size.x+v.y*size.y,stripe));c=mix(c,vec3(st),.72);}
    if(peak>.5){
      float a=L(vec2(-1.,1.)),b=L(vec2(0.,1.)),d=L(vec2(1.,1.)),e=L(vec2(-1.,0.)),f=L(vec2(1.,0.)),g=L(vec2(-1.,-1.)),h=L(vec2(0.,-1.)),i=L(vec2(1.,-1.));
      c=mix(c,peakC,step(strict,length(vec2(d+2.*f+i-a-2.*e-g,a+2.*b+d-g-2.*h-i)))*.85);
    }
  }
  if(guide>0.){
    vec2 q=(v-frame.xy)/frame.zw,w=line/(size*frame.zw);float on=0.;
    vec2 D=abs(q-.5);float in1=step(max(D.x,D.y),.5);
    if(guide<1.0001&&guide>.9999){vec2 r=abs(D-.16667);on=max(step(r.x,w.x*.5),step(r.y,w.y*.5))*in1;}
    else if(guide>1.9&&guide<2.1){vec2 P=D/w;on=max(step(P.x,.5)*step(P.y,18.),step(P.y,.5)*step(P.x,18.));}
    else{float W=min(size.x*frame.z,size.y*frame.w*guide);vec2 h=vec2(W,W/guide)*.5;vec2 z=abs(q-.5)*size*frame.zw;
      vec2 k=h-z;on=step(0.,min(k.x,k.y))*step(min(k.x,k.y),line);}
    c=mix(c,vec3(1.),on*.75);
  }
  gl_FragColor=vec4(c,1.);
}`;

let gl, P1, P2, P3, fbo, tex, small, smallTex, texW = 0, texH = 0, lost = false;
const bytes = new Uint8Array(128 * 72 * 4);
function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = { p };
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return u;
}
function target(w, h) {
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
  return [fb, tx];
}
function setup() {
  gl = view.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) throw Error('no webgl');
  P1 = program(VERT, SCENE); P2 = program(VERT, TOOLS);
  P3 = program(VERT, 'precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 cut;void main(){gl_FragColor=texture2D(s,v*cut);}');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  [small, smallTex] = target(128, 72); texW = texH = 0;
}

/* Draw one picture. pic = where the whole 16:9 picture lies inside the w x h area (pixels, y down). */
function draw(w, h, pic, o, area) {
  w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
  if (w > texW || h > texH) {
    if (tex) { gl.deleteTexture(tex); gl.deleteFramebuffer(fbo); }
    texW = Math.max(w, texW); texH = Math.max(h, texH); [fbo, tex] = target(texW, texH);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.useProgram(P1.p);
  gl.uniform4f(P1.win, -pic.x / pic.w, 1 - (h - pic.y) / pic.h, w / pic.w, h / pic.h);
  gl.uniform1f(P1.t, o.t); gl.uniform1f(P1.f, o.f); gl.uniform1f(P1.ev, o.ev);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  const cx = w / texW, cy = h / texH;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(area.x, view.height - area.y - h, w, h); gl.useProgram(P2.p);
  const step = Math.max(1, pic.w / 1500);
  gl.uniform2f(P2.cut, cx, cy); gl.uniform2f(P2.px, step / texW, step / texH); gl.uniform2f(P2.size, w, h);
  gl.uniform1f(P2.peak, o.peak ? 1 : 0); gl.uniform3fv(P2.peakC, o.peakC || [1, 0, 0]);
  gl.uniform1f(P2.strict, clamp(.36 * 1300 / pic.w, .36, 1.15)); gl.uniform1f(P2.zebra, o.zebra || 0); gl.uniform1f(P2.falseC, o.falsec ? 1 : 0);
  gl.uniform1f(P2.split, o.split == null ? -1 : o.split); gl.uniform1f(P2.stripe, o.stripe || 12);
  gl.uniform1f(P2.guide, o.guide || 0); gl.uniform1f(P2.line, o.line || 1.5);
  const x0 = clamp(pic.x, 0, w), x1 = clamp(pic.x + pic.w, 0, w), y0 = clamp(pic.y, 0, h), y1 = clamp(pic.y + pic.h, 0, h);
  gl.uniform4f(P2.frame, x0 / w, 1 - y1 / h, Math.max(1, x1 - x0) / w, Math.max(1, y1 - y0) / h);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  return [cx, cy];
}
/* The histogram reads the plain picture at 128 x 72, about six times a second, as the app does. */
function levels(cut) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, small); gl.viewport(0, 0, 128, 72); gl.useProgram(P3.p);
  gl.uniform2f(P3.cut, cut[0], cut[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.readPixels(0, 0, 128, 72, gl.RGBA, gl.UNSIGNED_BYTE, bytes); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const bins = new Uint32Array(256);
  for (let i = 0; i < bytes.length; i += 4) if (bytes[i + 3]) bins[(bytes[i] * 54 + bytes[i + 1] * 183 + bytes[i + 2] * 19) >> 8]++;
  return bins;
}

try { setup(); } catch (e) { root.classList.add('no-gl'); return; }
root.classList.add('has-gl');

/* ---------- State ---------- */
const S = { t: 0, f: 1, ev: 0, peak: true, zebra: false, falsec: false, histo: false, thirds: false, touched: false, plugged: true, plug: 1 };
const focusIn = $('#focus'), expoIn = $('#expo'), iso = $('#iso'), scope = $('#scope'), bracket = $('#bracket');
const rig = $('#rig'), rigBox = $('.rig-box'), intro = $('.intro'), rail = $('#rail'), readout = $('#readout'), plugText = $('.plug-text'), unplug = $('#unplug');
let stageOn = true, raf = 0, last = 0, lastDraw = 0, lastLevels = 0, clock = 0, seen = -1, slow = 0, count = 0;
let vw, vh, travel, dock, cover, quality = Math.min(devicePixelRatio || 1, 2) * .8, progress = 0, dirty = true;
const MIC = .5 + .1 / 1.7778; // where the microphone stands, across the picture

function coverRect(w, h, at = .5) { // fill w x h with a 16:9 picture, keeping the microphone near `at`
  const pw = Math.max(w, h * 16 / 9), ph = pw * 9 / 16;
  return { x: clamp(w * at - pw * MIC, w - pw, 0), y: (h - ph) / 2, w: pw, h: ph };
}
function measure() {
  root.classList.toggle('live', !calm.matches);
  const box = calm.matches ? $('.first') : pin;
  vw = box.clientWidth; vh = box.clientHeight; travel = Math.max(1, stage.offsetHeight - vh);
  cover = coverRect(vw, vh, vw < 760 ? .42 : .61);
  if (!calm.matches) {
    rig.style.transform = 'none';
    const r = rig.getBoundingClientRect(), p = pin.getBoundingClientRect(), k = Math.min(r.width / 640, r.height / 610);
    const x = r.left - p.left, y = r.top - p.top;
    dock = { rx: x, ry: y, x: x + (r.width - 640 * k) / 2 + 128.5 * k, y: y + (r.height - 610 * k) / 2 + 32 * k, w: 423 * k, h: 423 * k * 9 / 16 };
  }
  sizeView(); for (const t of tools) t.size();
  dirty = true; wake();
}
function sizeView() {
  const w = Math.round(vw * quality), h = Math.round(vh * quality);
  if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
}
function setFocus(f) { S.f = clamp(f); focusIn.value = S.f * 100; dirty = true; }
function setExpo(e) {
  S.ev = clamp(e, -3, 3); expoIn.value = Math.round(S.ev * 3); dirty = true;
  const list = [100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400];
  iso.textContent = 'ISO ' + list[9 + Math.round(S.ev * 3)];
}
const touched = () => { S.touched = true; };
focusIn.addEventListener('input', () => { touched(); S.f = focusIn.value / 100; dirty = true; wake(); });
expoIn.addEventListener('input', () => { touched(); setExpo(expoIn.value / 3); wake(); });
rail.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.tool; S[k] = !S[k]; b.setAttribute('aria-pressed', S[k]);
  if (k === 'histo') { scope.classList.toggle('on', S.histo); scope.style.visibility = S.histo ? 'visible' : 'hidden'; }
  if (k === 'peak') $('#tiny').setAttribute('stroke', S.peak ? '#72e4c5' : '#e3e9ef');
  lastLevels = 0; dirty = true; wake();
});

/* Drag across the picture to pull focus, up and down to change exposure. Tap to focus on that spot. */
let drag = null, pull = null;
view.addEventListener('pointerdown', e => { if (progress > .15) return; drag = { x: e.clientX, y: e.clientY, f: S.f, ev: S.ev, way: '' }; view.setPointerCapture(e.pointerId); });
view.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.way && Math.hypot(dx, dy) > 8) { drag.way = Math.abs(dx) > Math.abs(dy) ? 'focus' : 'expo'; pull = null; touched(); }
  if (drag.way === 'focus') setFocus(drag.f + dx / Math.min(vw * .8, 600)); else if (drag.way === 'expo') setExpo(drag.ev - dy / 90);
  wake();
});
view.addEventListener('pointerup', e => {
  if (drag && !drag.way) {
    touched();
    const r = view.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top;
    const px = ((X - cover.x) / cover.w - .5) * 1.7778, py = .5 - (Y - cover.y) / cover.h;
    const wire = .22 - .085 * Math.cos(px * 4.6 + .3);
    let d = .95;
    if (Math.abs(py - wire) < .05 || (py < .02 && (Math.abs(px + .47) < .19 || Math.hypot(px - .56, py + .2) < .19))) d = .55;
    if ((Math.abs(px - .1) < .1 && Math.abs(py - .12) < .15) || (Math.abs(px - .1) < .03 && py < .1)) d = .12;
    pull = { from: S.f, to: d, at: performance.now() };
    bracket.style.transform = `translate(${X}px,${Y}px)`; bracket.style.setProperty('--c', '#fff'); bracket.style.opacity = 1;
    if (calm.matches) { setFocus(d); pull = null; bracket.style.setProperty('--c', '#4ade80'); setTimeout(() => { bracket.style.opacity = 0; }, 1200); }
    wake();
  }
  drag = null;
});
view.addEventListener('pointercancel', () => { drag = null; });

unplug.addEventListener('click', () => { S.plugged = !S.plugged; unplug.textContent = S.plugged ? 'Unplug the cable' : 'Plug it back in'; if (calm.matches) S.plug = +S.plugged; dirty = true; wake(); });
function drawCable() {
  const u = 1 - S.plug, x = mix(26, -2, u), y = mix(483, 560, u * u);
  $('#wire').setAttribute('d', `M22 151C-16 151 -8 ${mix(230, 250, u)} -8 ${mix(317, 360, u)}S${x - 40 + 30 * u} ${y - 10 * u} ${x} ${y}`);
  $('#plug').setAttribute('transform', `translate(${x - 26} ${y - 483}) rotate(${u * 24} 26 483)`);
  if (calm.matches) $('#shot').style.opacity = S.plug;
}

/* ---------- Tool sections: rendered by the same context, copied into their own canvas ---------- */
const tools = $$('.tool').map(el => {
  const fig = $('figure', el), cv = $('canvas', fig), ctx = cv.getContext('2d'), split = $('.split', el), kind = el.dataset.kind;
  const T = { el, kind, near: false, f: .12, ev: kind === 'zebra' ? 4 / 3 : 0, level: .95, colour: [1, 0, 0], guide: .5625, split: split ? split.getAttribute('aria-valuenow') / 100 : null, own: false, dirty: true };
  T.size = () => { T.w = fig.clientWidth; T.h = fig.clientHeight; T.dirty = true; };
  T.render = () => {
    const q = Math.min(quality, view.width / T.w, view.height / T.h), w = Math.round(T.w * q), h = Math.round(T.h * q);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const pic = coverRect(w, h, kind === 'peak' ? .5 : .54);
    const cut = draw(w, h, pic, { t: S.t, f: T.f, ev: T.ev, split: T.split, peak: kind === 'peak', peakC: T.colour, zebra: kind === 'zebra' ? T.level : 0, falsec: kind === 'falsec', guide: kind === 'guide' ? T.guide : 0, stripe: 11 * q, line: 1.6 * q }, { x: 0, y: 0 });
    ctx.drawImage(view, 0, 0, w, h, 0, 0, w, h);
    el.classList.add('on');
    if (kind === 'falsec' && (T.dirty || performance.now() - T.last > 160)) { T.last = performance.now(); drawBands(levels(cut)); }
    T.dirty = false;
  };
  $$('[data-set]', el).forEach(i => i.addEventListener('input', () => { T.own = T.dirty = true; if (i.dataset.set === 'focus') T.f = i.value / 100; else T.ev = i.value / 3; wake(); }));
  $$('[data-choice]', el).forEach(f => f.addEventListener('change', e => {
    const val = e.target.value; if (f.dataset.choice === 'colour') T.colour = val.split(',').map(Number); else T[f.dataset.choice] = +val;
    T.dirty = true; wake();
  }));
  T.focusInput = $('[data-set=focus]', el);
  if (split) {
    const put = x => { T.split = clamp(x, .02, .98); split.style.left = T.split * 100 + '%'; split.setAttribute('aria-valuenow', Math.round(T.split * 100)); T.dirty = true; wake(); };
    put(T.split);
    let on = false; const at = e => { const r = fig.getBoundingClientRect(); put((e.clientX - r.left) / r.width); };
    fig.addEventListener('pointerdown', e => { on = true; fig.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') at(e); });
    fig.addEventListener('pointermove', e => on && at(e));
    fig.addEventListener('pointerup', e => { if (on) at(e); on = false; }); fig.addEventListener('pointercancel', () => { on = false; });
    split.addEventListener('keydown', e => { const d = { ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05, Home: -1, End: 1 }[e.key]; if (d) { e.preventDefault(); put(T.split + d); } });
  }
  return T;
});

function drawBands(bins) {
  const c = $('#levels'), x = c.getContext('2d'), W = c.width, H = c.height;
  const edges = [[.03, '#8000b3'], [.1, '#0026ff'], [.4, '#404040'], [.45, '#00cc33'], [.55, '#808080'], [.65, '#ff73a6'], [.9, '#bfbfbf'], [.95, '#ffff00'], [2, '#ff0000']];
  x.clearRect(0, 0, W, H);
  const max = Math.pow(Math.max(...bins), .5);
  for (let i = 0; i < 128; i++) {
    const n = bins[i * 2] + bins[i * 2 + 1], v = (i * 2 + 1) / 255, h = Math.min(H, Math.pow(n / 2, .5) / max * H);
    x.fillStyle = edges.find(e => v < e[0])[1]; x.fillRect(i / 128 * W, H - h, W / 128 - 1.5, h);
  }
}
function drawScope(bins) {
  const x = scope.getContext('2d'), W = 480, H = 200, max = Math.max(1, ...bins);
  x.clearRect(0, 0, W, 236); x.fillStyle = 'rgba(0,0,0,.73)'; x.fillRect(0, 0, W, 236);
  x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath();
  for (let i = 0; i < 256; i++) x.lineTo(W * i / 255, H - (H - 8) * bins[i] / max);
  x.stroke(); x.fillStyle = '#fff'; x.font = '600 22px Archivo,sans-serif'; x.fillText('LUMA', 10, 226);
}

/* ---------- One loop. It runs only while a picture is on screen and the tab is open. ---------- */
function idle() { return document.hidden || lost || !(stageOn || tools.some(t => t.near)); }
function wake() { if (!raf && !idle()) { last = 0; raf = requestAnimationFrame(tick); } }

function place() {
  const p = calm.matches ? 0 : clamp(-stage.getBoundingClientRect().top / travel);
  if (p === seen) return; seen = progress = p; dirty = true;
  if (calm.matches) return;
  const out = 1 - ramp(p, .02, .2), tin = ramp(p, .56, .72);
  for (const e of [intro, rail, readout, scope]) { e.style.opacity = out; e.style.visibility = out ? (e === scope && !S.histo ? 'hidden' : 'visible') : 'hidden'; }
  plugText.style.opacity = unplug.style.opacity = tin; plugText.style.visibility = unplug.style.visibility = tin ? 'visible' : 'hidden';
  view.style.pointerEvents = p > .15 ? 'none' : ''; view.style.touchAction = 'pan-y';
  if (p < .35 && !S.plugged) { S.plugged = true; S.plug = 1; unplug.textContent = 'Unplug the cable'; drawCable(); }
}
function picRect() { // the camera pull-back: the picture shrinks around one fixed point until it sits in the phone
  if (calm.matches) return cover;
  const e = ramp(progress, .03, .62), big = cover.w / dock.w, s = Math.exp(Math.log(big) * (1 - e)), k = (s - 1) / (big - 1);
  const w = dock.w * s, h = dock.h * s;
  const cx = mix(dock.x + dock.w / 2, cover.x + cover.w / 2, k), cy = mix(dock.y + dock.h / 2, cover.y + cover.h / 2, k);
  return { x: cx - w / 2, y: cy - h / 2, w, h, s };
}
function auto(time) { // until someone touches it, the lens finds the microphone, then looks around
  const keys = [[0, 1], [.5, 1], [2.6, .12], [7, .12], [9, .55], [12, .55], [14, .95], [17, .95], [19, .12]];
  const x = time < 7 ? time : 7 + (time - 7) % 12;
  for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) return mix(keys[i - 1][1], keys[i][1], ramp(x, keys[i - 1][0], keys[i][0]));
  return .12;
}
function drawStage(now) {
  const r = picRect(), q = quality;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, view.width, view.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  if (!calm.matches) {
    rig.style.visibility = progress > .02 ? 'visible' : 'hidden';
    rig.style.transform = `translate(${r.x - dock.x - (dock.x - dock.rx) * (r.s - 1)}px,${r.y - dock.y - (dock.y - dock.ry) * (r.s - 1)}px) scale(${r.s})`;
  }
  view.style.opacity = calm.matches ? 1 : (S.plug > .82 ? 1 : 0);
  if (!calm.matches && S.plug <= .82) return;
  // only the part of the picture that is on screen is drawn
  const x0 = Math.max(0, Math.round(r.x * q)), y0 = Math.max(0, Math.round(r.y * q)), x1 = Math.min(view.width, Math.round((r.x + r.w) * q)), y1 = Math.min(view.height, Math.round((r.y + r.h) * q));
  const docked = calm.matches ? 0 : ramp(progress, .2, .62);
  const cut = draw(x1 - x0, y1 - y0, { x: r.x * q - x0, y: r.y * q - y0, w: r.w * q, h: r.h * q }, { t: S.t, f: S.f, ev: S.ev, peak: S.peak, zebra: S.zebra ? .95 : 0, falsec: S.falsec, guide: S.thirds ? 1 : 0, stripe: mix(12, 6, docked) * q, line: 1.4 * q }, { x: x0, y: y0 });
  if (S.histo && progress < .2 && now - lastLevels > 160) { lastLevels = now; drawScope(levels(cut)); }
}
function tick(now) {
  raf = 0; if (idle()) return;
  const dt = last ? Math.min(100, now - last) : 16; last = now;
  place();
  let busy = !!drag || dirty;
  if (!calm.matches) {
    clock += dt / 1000; S.t += dt / 1000;
    if (pull) {
      const k = ramp(now - pull.at, 0, 550); setFocus(mix(pull.from, pull.to, k)); busy = true;
      if (k >= 1) { pull = null; bracket.style.setProperty('--c', '#4ade80'); setTimeout(() => { bracket.style.opacity = 0; }, 900); }
    } else if (!S.touched && stageOn) setFocus(auto(clock));
    if (S.plug !== +S.plugged) { S.plug = S.plugged ? Math.min(1, S.plug + dt / 380) : Math.max(0, S.plug - dt / 380); drawCable(); busy = true; }
  }
  for (const t of tools) if (t.near && t.kind === 'peak' && !t.own && !calm.matches) { // the scroll pulls the focus until the slider is used
    const b = t.el.getBoundingClientRect(), f = mix(.12, .95, ramp((innerHeight - b.top) / innerHeight, .55, 1));
    if (Math.abs(f - t.f) > .002) { t.f = f; t.focusInput.value = f * 100; t.dirty = true; }
  }
  // 60 pictures a second while something is being moved, 30 when it only drifts
  const due = now - lastDraw > 30;
  if (busy || due) {
    let drew = false;
    for (const t of tools) if (t.near && (t.dirty || (due && !calm.matches))) { t.render(); drew = true; }
    if (stageOn && (dirty || drew || (due && !calm.matches))) drawStage(now);
    dirty = false; if (due) lastDraw = now;
  }
  // A slow phone gets a smaller picture, never a slow page
  if (!calm.matches && dt < 100 && clock > 1) {
    slow += dt; if (++count === 45) { if (slow / count > 24 && quality > .7) { quality = Math.max(.65, quality * .8); sizeView(); dirty = true; for (const t of tools) t.dirty = true; } slow = count = 0; }
  }
  if (!calm.matches || drag) raf = requestAnimationFrame(tick);
}

const io = new IntersectionObserver(list => { for (const e of list) { if (e.target === stage) stageOn = e.isIntersecting; else { const t = tools.find(x => x.el === e.target); t.near = e.isIntersecting; if (t.near) t.dirty = true; } } dirty = true; wake(); }, { rootMargin: '80px' });
io.observe(stage); tools.forEach(t => io.observe(t.el));
document.addEventListener('visibilitychange', wake);
view.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; root.classList.remove('has-gl', 'live'); root.classList.add('no-gl'); });
let W0 = 0, wait;
addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (innerWidth !== W0 || pin.clientHeight !== vh) { W0 = innerWidth; seen = -1; measure(); } }, 120); });
calm.addEventListener('change', () => { location.reload(); });
if (calm.matches) { setFocus(.12); S.t = 4; }
measure(); place(); W0 = innerWidth;
document.fonts && document.fonts.ready.then(() => { seen = -1; measure(); });
})();
