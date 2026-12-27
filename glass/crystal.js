/* Local WebGL sculpture for the portfolio and the document assistant. No downloads. */
(()=>{
'use strict';
const vertex=`
precision highp float;
attribute vec2 uv;
uniform vec3 rot;
uniform float time,strength,kind,sz;
varying vec3 vPos,vN;
varying vec2 vUV;
const float tau=6.28318530718;
mat2 M(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 path(float u){
 if(kind<.5) return vec3(sin(u)+2.*sin(2.*u),cos(u)-2.*cos(2.*u),-1.10*sin(3.*u));
 if(kind<1.5) return vec3(2.62*cos(u),2.52*sin(u),1.25*cos(u*3.));
 if(kind<2.5) return vec3(2.53*cos(u),1.54*sin(2.*u),1.26*sin(u));
 return vec3(0.);
}
vec3 surface(vec2 p){
 float u=p.x,v=p.y;
 if(kind>2.5){
   float a=clamp(v*.5-1.570796,-1.570795,1.570795);
   vec3 N=vec3(cos(u)*cos(a),sin(a),sin(u)*cos(a));
   float waves=sin(N.y*4.+time*1.6+cos(N.x*4.+time*.6))*sin(N.z*4.-time*.6)*.14+cos(6.*N.x+N.y*2.+time)*.064;
   return N*(3.25+waves*(1.+strength*1.3));
 }
 vec3 center=path(u);
 vec3 t=normalize(path(u+.002)-path(u-.002));
 vec3 b=normalize(cross(t,vec3(0,0,1)));vec3 n=cross(t,b);
 float twist=u*2.+.34*cos(u*3.)+.35*sin(time*.27);
 vec2 st=vec2(cos(v),sin(v));
 vec2 rect=sign(st)*pow(abs(st),vec2(.72));
 vec2 section=M(twist)*(rect*vec2(1.02,.58));
 if(kind>.5&&kind<1.5)section=M(twist)*(rect*vec2(1.10,.66));
 if(kind>1.5)section=M(u+time*.08)*(rect*vec2(.76,.80));
 return center+(b*section.x+n*section.y)*(1.+.045*cos(u*6.-time*.4));
}
vec3 spin(vec3 p){
 p.yz=M(rot.x)*p.yz;p.xz=M(rot.y)*p.xz;p.xy=M(rot.z)*p.xy;return p;
}
void main(){
 vec2 u=uv*tau;
 vec3 n=normalize(cross(surface(u+vec2(.002,0))-surface(u-vec2(.002,0)),surface(u+vec2(0,.002))-surface(u-vec2(0,.002))));
 vN=spin(n);vPos=spin(surface(u));vUV=u;
 gl_Position=vec4((vPos.xy*sz)/4.3,-vPos.z*.095,1.-vPos.z*.037);
}`;
const fragment=`
precision highp float;
uniform float time,kind,strength,day;
varying vec3 vPos,vN;
varying vec2 vUV;
float band(float x,float w){return exp(-abs(x)/w);}
float spec(vec3 dir,vec3 axis,float p){return pow(max(0.,dot(dir,normalize(axis))),p);}
vec3 env(vec3 d){
 vec3 outC=vec3(.018,.014,.06);
 float l=d.y+.3*d.x;
 float u=d.x-.3*d.y;
 outC+=vec3(.23,.18,.67)*band(l-.54,.27);
 outC+=vec3(.52,.38,1.)*band(u-.58,.12);
 outC+=vec3(.41,.89,1.)*band(u+.73,.12)*smoothstep(-.63,.66,d.z);
 outC+=vec3(.22,.31,.89)*band(l+.58,.18);
 outC+=vec3(.6,.12,.68)*spec(d,vec3(1.,-.7,-.8),6.);
 outC+=vec3(.26,.55,.95)*spec(d,vec3(0.,1.,-.8),6.);
 outC+=vec3(.91,.97,1.)*band(l-.79,.042)*(.3+.7*smoothstep(-.2,.7,d.z));
 outC+=vec3(1.)*band(u+.63,.018)*smoothstep(-.45,.42,d.z);
 outC+=vec3(.96,.72,1.)*band(l+.63,.016)*smoothstep(-.8,.73,-d.x);
 outC+=vec3(1.,.92,.98)*band(l-.19,.04)*smoothstep(.42,.91,d.x);
 outC+=vec3(.9,1.,1.)*band(d.x-.03,.036)*smoothstep(.43,.71,d.y);
 outC+=vec3(.8,.87,1.)*spec(d,vec3(-1.,1.,.52),36.);
 return outC;
}
void main(){
 vec3 n=normalize(vN),v=normalize(vec3(0.,0.,27.)-vPos);
 if(dot(v,n)<0.)n=-n;
 float f=clamp(dot(n,v),0.,1.);
 vec3 r=reflect(-v,n);
 float a=vUV.x,b=vUV.y;
 vec3 ink=vec3(.08,.13,.43);
 if(kind<2.5){
   float k=.5+.5*cos(a*3.+b+.2*time);
   vec3 rays=refract(-v,n,.71);
   float stripe=sin(b*94.+sin(a*6.)*1.5);
   vec3 grad=mix(vec3(.09,.15,.82),vec3(.49,.12,.87),.5+.5*sin(a*2.-b+.86));
   grad=mix(grad,vec3(.12,.61,1.),smoothstep(.3,1.,cos(a*3.+.15)+r.x*.24));
   float t=.5+.5*cos(b*4.+sin(a*3.+time*.1));
   ink=grad*(.09+.34*t+.33*(1.-f))+.018;
   vec3 refl=env(r);
   vec3 rr=normalize(rays+vPos*.13+.4*vec3(sin(a),cos(a),0.));
   vec3 thru=vec3(env(normalize(rr+vec3(.037,0.,0.))).r,env(rr).g,env(normalize(rr-vec3(.03,0.,0.))).b);
   ink+=thru*.33+refl*(.32+.59*pow(1.-f,1.6));
   float groove=pow(abs(cos(b*2.)),15.);
   ink+=vec3(.24,.26,.4)*groove*(.28+refl);
   float rib=pow(.5+.5*stripe,3.);
   ink+=rib*grad*.27*smoothstep(.35,1.,cos(2.*b+.25));
   ink+=vec3(.16,.29,.53)*pow(.5+.5*cos(98.*b),9.)*(1.-f);
   ink*=.78+.29*vPos.z/2.;
   ink+=vec3(.25,.32,.49)*pow(1.-f,3.8);
   ink+=vec3(.87,.86,1.)*band(1.-f,.064);
   ink+=vec3(.62,.67,.95)*spec(r,vec3(.15,1.,.48),80.);
   ink+=vec3(1.,.94,1.)*pow(abs(cos(b*2.)),500.)*smoothstep(.16,.9,f)*.36;
   ink=mix(ink,ink*.89+vec3(.095,.045,.02),day*.34);
 }else{
   vec3 d=normalize(vPos);
   float fx=sin(d.y*3.+time*1.22+cos(d.x*3.+time*.6))*sin(d.z*3.+time*1.1);
   float y=d.y+.24*cos(d.x*3.5+time*.6)+.22*fx+.09*sin(d.z*6.+time);
   vec3 hue=mix(vec3(.20,.36,.95),vec3(.70,.22,.93),.5+.5*sin(d.x*3.+fx+time*.5));
   hue=mix(hue,vec3(.04,.87,1.),.73*smoothstep(-.1,.8,d.x+fx*.22));
   float rings=pow(.5+.5*cos(y*117.+d.x*9.),8.);
   ink=vec3(.035,.045,.16)+hue*(.18+.5*band(y,.33)+.45*band(y-.38,.14));
   ink+=hue*rings*(.24+.32*band(y,.27))*(.5+.5*f);
   ink+=vec3(.80,.91,1.)*band(y,.05)*(.39+.38*strength);
   ink+=env(r)*(.19+.57*pow(1.-f,1.4));
   ink+=vec3(.65,.83,1.)*pow(1.-f,3.);
   ink+=vec3(.62,.85,1.)*band(1.-f,.075);
 }
 ink=1.0-exp(-1.28*ink*ink);
 ink=sqrt(ink)*.93+.07*ink;
 gl_FragColor=vec4(ink,1.);
}`;
function init(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
 if(!gl)return;
 const kind=+canvas.dataset.crystal||0,orb=kind===3;
 const us=orb?148:324,vs=orb?96:116,verts=new Float32Array((us+1)*(vs+1)*2),idx=new Uint16Array(us*vs*6);
 let pos=0,tri=0,u,lost=false;
 for(let i=0;i<=us;i++)for(let j=0;j<=vs;j++){
   verts[pos++]=i/us;verts[pos++]=j/vs;
   if(i<us&&j<vs){
     const a=i*(vs+1)+j;
     idx[tri++]=a;idx[tri++]=a+1;idx[tri++]=a+vs+1;
     idx[tri++]=a+1;idx[tri++]=a+vs+1;idx[tri++]=a+vs+2;
   }
 }
 // Rebuild only GPU resources on restore so state, focus and listeners stay on this canvas.
 function prepare(){
   const program=gl.createProgram();
   function compile(type,src){
    const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh)
   }
   compile(gl.VERTEX_SHADER,vertex);compile(gl.FRAGMENT_SHADER,fragment);
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
   u=Object.fromEntries(['rot','kind','time','sz','strength','day'].map(x=>[x,gl.getUniformLocation(program,x)]));
   let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
   const a=gl.getAttribLocation(program,'uv');
   gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(a);
   let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
 }
 prepare();
 let dragging=false,still=matchMedia('(prefers-reduced-motion: reduce)'),visible=true;
 let px=0,py=0,rx=0,ry=0,x=0,y=0,last=0,clock=0,request=0,dx=0,dy=0,pulse=0,touch=0;
 const base=(canvas.dataset.angles||'-.11,.28,.13').split(',').map(Number);
 let size=0;
 function resize(){
  let target=Math.max(2,Math.min(orb?660:1250,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.85))));
  if(canvas.width!==target||canvas.height!==target)canvas.width=canvas.height=target;
  gl.viewport(0,0,target,target);
  size=target;
 }
 function draw(now){
   request=0;
   if(!visible||document.hidden||lost)return;
   let dt=Math.min(.09,(now-last)/1000);
   if(dt<.033&&!dragging&&!still.matches){resume();return}
   last=now;
   const move=still.matches?0:1;
   let activity=canvas.dataset.active==='true'?1:0;
   pulse+=((activity||touch)-pulse)*.12;touch*=.89;
   if(!size)resize();
   clock+=move*dt*(1+pulse*1.9);
   rx+=(px-rx)*(move?.09:1);ry+=(py-ry)*(move?.09:1);
   let t=clock;
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform1f(u.time,t);gl.uniform1f(u.strength,pulse);
   gl.uniform1f(u.kind,kind);gl.uniform1f(u.sz,(+canvas.dataset.zoom||1)*(1+move*(Math.sin(.9*t)*.012+pulse*.044)));
   gl.uniform1f(u.day,document.documentElement.dataset.theme==='light'?1:0);
   gl.uniform3f(u.rot,base[0]+ry+dy+.10*Math.sin(t*.51),base[1]+rx+dx+(orb?.1:.12)*Math.sin(t*.6),base[2]+(orb?.025:.095)*Math.sin(t*.31));
   gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
   if(canvas.dataset.ready!=='true')canvas.dataset.ready='true';
   if(!still.matches||Math.abs(px-rx)>.005||Math.abs(py-ry)>.005)resume();
 }
 function resume(){if(!request&&visible&&!document.hidden&&!lost)request=requestAnimationFrame(draw)}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)resume()});
 observer.observe(canvas);
 const resizer=new ResizeObserver(()=>{size=0;resume()});resizer.observe(canvas);
 document.addEventListener('visibilitychange',resume);still.addEventListener?.('change',resume);
 canvas.addEventListener('pointermove',e=>{
   if(dragging){dx+=(e.clientX-x)*.009;dy+=(e.clientY-y)*.009;x=e.clientX;y=e.clientY}
   else{const r=canvas.getBoundingClientRect();px=((e.clientX-r.left)/r.width-.5)*.49;py=((e.clientY-r.top)/r.height-.5)*.42}
   resume();
 });
 canvas.addEventListener('pointerdown',e=>{
   dragging=true;canvas.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;touch=1;resume()
 });
 canvas.addEventListener('lostpointercapture',()=>dragging=false);
 canvas.addEventListener('pointerleave',()=>{px=py=0;resume()});
 canvas.addEventListener('dblclick',()=>{dx=dy=0;resume()});
 canvas.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home'].includes(e.key))return;e.preventDefault();
  if(e.key==='Home')dx=dy=0;
  dx+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;
  dy+=e.key==='ArrowDown'?.2:e.key==='ArrowUp'?-.2:0;resume();
 });
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault();
   lost=true;dragging=false;
   cancelAnimationFrame(request);request=0;
   delete canvas.dataset.ready;
 });
 canvas.addEventListener('webglcontextrestored',()=>{
   try{
     prepare();size=0;last=0;lost=false;resume();
   }catch(e){console.warn('3D preview',e.message)}
 });
 new MutationObserver(resume).observe(document.documentElement,{attributeFilter:['data-theme']});
 document.addEventListener('crystalPulse',()=>{touch=1;resume()});
 resume()
}
for(const c of document.querySelectorAll('canvas[data-crystal]')){try{init(c)}catch(e){console.warn('3D preview',e.message)}}
})();
