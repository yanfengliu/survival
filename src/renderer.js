const common = `#version 300 es
precision highp float;
uniform float uTime;
uniform vec4 uView, uAngle;
vec4 sun(vec3 p){
  return vec4((p.x+.646*p.y)/32.,(p.z-.43*p.y)/36.,-p.y/10.,1.);
}
`;
const attributes = `
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aColor;
layout(location=2) in float aKind;
`;
const vertex =
  common +
  attributes +
  `
out vec4 color;
out vec3 pos;
out float kind;
out vec2 screen;
void main(){
  color=aColor;
  kind=aKind;
  pos=aPos;
  vec2 rel=aPos.xz-uView.xy;
  float back=dot(rel,uAngle.yx);
  screen=vec2(dot(rel,vec2(uAngle.x,-uAngle.y))*uView.z,
              (pos.y*uAngle.w-back*uAngle.z)*uView.w);
  gl_Position=vec4(screen, -(back*uAngle.w+pos.y*uAngle.z)/100.,1.);
}
`;
const fragment =
  common +
  `
in vec4 color;
in vec3 pos;
in float kind;
in vec2 screen;
uniform highp sampler2DShadow uShade;
uniform vec3 uTone;
out vec4 result;
float hash(vec2 p){
  return fract(sin(dot(p, vec2(41.51, 73.61)))*2436.587);
}
vec3 sea(){
  float t=uTime*.76;
  vec2 p=pos.xz;
  float bank=color.r+.043*sin(5.*p.x+t*2.)+.058*cos(p.y*7.-t*1.6)+.06*sin(t*1.7);
  vec3 water=mix(vec3(.18,.586,.71),vec3(.265,.784,.818),smoothstep(-10.,-1.,bank));
  water=mix(water,vec3(.594,.923,.836),.62*smoothstep(-3.,-.3,bank));
  if(bank>-.72)water=mix(water,vec3(.79,.94,.83),.44);
  if(bank>-.40)water=vec3(.95,1.,.88);
  vec2 cell=p*vec2(1.76,6.2)+vec2(t*.23,.0);
  float h=hash(floor(cell));
  vec2 q=fract(cell)-.5;
  float ripple=(1.-smoothstep(.0,.006,abs(q.y-.16*sin(t*2.4+h*23.))*.03)) *
        (1.-smoothstep(.24,.47,abs(q.x)))*smoothstep(.58,.98,sin(h*273.+t*2.));
  water+=vec3(.28,.185,.132)*ripple;
  return water+.017*sin(floor(p.y*5.+sin(t+p.x*2.))+t*.3);
}
float shade(){
  vec3 s=sun(pos).xyz*.5+.5;
  if(any(greaterThan(abs(s.xy-.5),vec2(.498))))return 1.;
  s.z-=.00175;
  vec2 d=vec2(.00046,.00021);
  return .25*(texture(uShade,s+vec3(d,0.))+texture(uShade,s-vec3(d,0.))
             +texture(uShade,s+vec3(d.y,-d.x,0.))+texture(uShade,s-vec3(d.y,-d.x,0.)));
}
void main(){
  vec4 c=kind>1.5 && kind<2.5?vec4(sea(),1.):color;
  if(kind<2.5 || kind>3.5){
    c.rgb*=mix(vec3(.68,.758,.84),vec3(1),shade());
    c.rgb=mix(c.rgb,c.rgb*.78+vec3(.12,.123,.22),.41);
    c.rgb=mix(c.rgb,vec3(.97,.94,.88),.045+.13*smoothstep(-.4,1.,screen.y));
    c.rgb*=uTone;
    float night=smoothstep(.11,.52,1.-uTone.g);
    c.rgb+=night*vec3(.018,.047,.122);
    if(kind>3.5)c.rgb=mix(c.rgb,vec3(1.,.803,.367),night);
  }
  float haze=smoothstep(.48,1.3,screen.y);
  c.rgb=mix(c.rgb,vec3(.94,.965,.84),.101*haze*uTone.g);
  c.rgb*=1.026-.044*dot(screen,screen);
  result=c;
}
`;
function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  return p;
}

export function renderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
  if (!gl) throw Error('Willow Bay needs WebGL 2. Turn on hardware acceleration in your browser and reload.');
  const main = program(gl, vertex, fragment);
  const shadows = program(
    gl,
    common + attributes + 'void main(){gl_Position=sun(aPos);}',
    common + 'void main(){}',
  );
  const uniform = (name) => gl.getUniformLocation(main, 'u' + name);
  const view = uniform('View'),
    angle = uniform('Angle'),
    time = uniform('Time'),
    tone = uniform('Tone');
  const dim = 3072;
  const depth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, dim, dim);
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  const shadow = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const layers = new Map();
  let dirty = true;
  function upload(key, mesh, cast = false, blend = false) {
    let layer = layers.get(key);
    if (!layer) {
      layer = { vao: gl.createVertexArray(), buffer: gl.createBuffer(), cast, blend };
      layers.set(key, layer);
      gl.bindVertexArray(layer.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, layer.buffer);
      for (const [idx, size, offset] of [
        [0, 3, 0],
        [1, 4, 12],
        [2, 1, 28],
      ]) {
        gl.enableVertexAttribArray(idx);
        gl.vertexAttribPointer(idx, size, gl.FLOAT, false, 32, offset);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, layer.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.data.subarray(0, mesh.count * 8), cast ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW);
    layer.count = mesh.count;
    if (cast) dirty = true;
  }
  function draw(layer) {
    gl.bindVertexArray(layer.vao);
    gl.drawArrays(gl.TRIANGLES, 0, layer.count);
  }
  function render(camera, seconds, tint = [1, 1, 1]) {
    if (dirty) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
      gl.viewport(0, 0, dim, dim);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadows);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 1);
      for (const l of layers.values()) if (l.cast) draw(l);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      dirty = false;
    }
    gl.useProgram(main);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { x, z, width, height, yaw, pitch } = camera;
    gl.uniform4f(view, x, z, 2 / width, 2 / height);
    gl.uniform4f(angle, Math.cos(yaw), Math.sin(yaw), Math.sin(pitch), Math.cos(pitch));
    gl.uniform1f(time, seconds);
    gl.uniform3fv(tone, tint);
    for (const l of layers.values()) if (!l.blend) draw(l);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    for (const l of layers.values()) if (l.blend) draw(l);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  return { upload, render };
}
