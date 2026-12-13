import { Mesh, rgb, tint, TAU } from './mesh.js';
import { random, land } from './world.js';

export function terrain() {
  const m=new Mesh(), rng=random(44);
  const drawPoint = (v,y,color) => m.vertex([v.x,y,v.z],color);
  function shelf(tri,level,y,thickness,top,side) {
    const cuts=[], polygon=[];
    for (let i=0;i<3;i++) {
      const a=tri[i], b=tri[(i+1)%3];
      if(a.d>=level)polygon.push(a);
      if((a.d>=level)!==(b.d>=level)) {
        const t=(level-a.d)/(b.d-a.d);
        const p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,grass:a.grass};
        cuts.push(p);
        polygon.push(p);
      }
    }
    for(let j=2;j<polygon.length;j++)
      for(const p of [polygon[0],polygon[j-1],polygon[j]])drawPoint(p,y,top||p.grass);
    if(cuts.length===2) {
      const [p,q]=cuts;
      const col=tint(side,.88+.19*rng());
      drawPoint(p,y,col);drawPoint(q,y,col);drawPoint(q,y-thickness,col);
      drawPoint(q,y-thickness,col);drawPoint(p,y-thickness,col);drawPoint(p,y,col);
    }
  }
  function tile(tri) {
    const min=Math.min(...tri.map(p=>p.d)),max=Math.max(...tri.map(p=>p.d));
    if(min<.35) {
      m.mode=2;
      for(const p of tri)drawPoint(p,-.49,[p.d,0,0]);
      m.mode=0;
    }
    if(max>-.36&&min<.48)shelf(tri,-.36,-.31,.23,rgb('ffdc98'),'d7a369');
    if(max>.04)shelf(tri,.04,0,.32,null,'bb8449');
  }
  function point(x,z) {
    x+=rng()*.34; z+=rng()*.34;
    const n=.42*Math.sin(.58*x+.3*z)+.29*Math.sin(z*1.01-.34*x)+.18*Math.cos(z*1.91+x*1.1)+.14*rng();
    const grass=[.635+n*.095,.752+n*.049,.348+n*.059];
    return {x,z,d:land(x,z),grass};
  }
  const coords=[-110,...Array.from({length:117},(_,i)=>i*.56-32.5),110];
  let before;
  for(const z of coords){
    const row=coords.map(x=>point(x,z));
    if(before)for(let j=1;j<row.length;j++){
      tile([before[j-1],before[j],row[j]]);
      tile([before[j-1],row[j-1],row[j]]);
    }
    before=row;
  }
  return m;
}

export function roads(paths) {
  const m=new Mesh(),rng=random(147);
  for(const {x,z} of paths) {
    const r=.475+rng()*.079;
    m.disk(x,.012,z,r,r,'d7ab70',1,1,10);
  }
  for(const {x,z} of paths) {
    const dx=rng()-.5, dz=rng()-.5, r=.02+rng()*.059;
    m.disk(x+dx,.016,z+dz,r*1.45,r,rng()>.58?'cda571':'deb77c',1,1,5);
  }
  return m;
}

export function tree(m,x,z,variant,size,seed) {
  const rng=random(seed);
  m.group(x,0,z,rng()*TAU,()=>{
    const trunk='815031';
    m.cylinder(0,0,0,.157,.081,1.89,trunk,6);
    for(let i=0;i<3;i++)m.group(0,0,0,i*2.09,()=>{
      m.beam([0,.405,0],[.275,.028,0],.104,trunk);
    });
    if(variant===0 && seed%3){
      const col=['3c8b5c','317859','42884b','54984f'][seed%4];
      for(let i=0;i<4;i++){
        const y=.714+i*.566, w=.99-i*.162;
        m.cylinder(.054*Math.sin(i),y,0,w,w*.29,1.039,tint(col,.82+i*.088),7,i);
        m.cylinder(.054*Math.sin(i),y,0,w*.819,w,.123,tint(col,.72+i*.089),7,i);
      }
      m.cylinder(.016,2.889,0,.399,0,.997,tint(col,1.13),7);
    } else {
      const col=['599753','83af3e','72a449','52985b','6baa5b','7fa53c','388767'][seed%7];
      const lean=.141+rng()*.341, h=1.89+rng()*.54;
      m.beam([0,.812,0],[lean,h,.173],.196,trunk);
      m.gem(lean,h+.134,0,1.173,.861,1.064,col,8,rng());
      for(let i=0;i<4;i++) {
        const a=TAU*i/4, x=lean+Math.cos(a)*(.68+rng()*.49),z=Math.sin(a)*(.68+rng()*.41);
        const y=h-.645+rng()*.717;
        m.beam([0,.87,0],[x*.84,y,z*.84],.116,trunk);
        const r=.582+rng()*.379;
        m.gem(x,y+.118,z,r,r*.763,r,tint(col,.82+.3*rng()),7,rng());
      }
    }
  },size);
}

export function bush(m,x,z,r,col='74ac42',fruit=false) {
  for(let j=0;j<3;j++){
    const h=r*(j===1?.82:.57),cx=x+(j-1)*r*.51;
    m.gem(cx,h*.58,z+(j===1?-.16:0),h,h,h,col,5,j*1.53);
    if(fruit)for(let k=0;k<3;k++)m.gem(cx+Math.cos(k*1.95)*h*.74,h*(1.2+k*.09),z+h*Math.sin(k*1.95),.085,.091,.085,'e73922',5);
  }
}

export function woodland(nodes) {
  const m=new Mesh(),soft=new Mesh();
  for(const {type,x,z,size:s,variant,id} of nodes){
    const seed=Number(id.slice(1))+37;
    soft.disk(x,.021,z,1.28*s,1.15*s,'304b21',.52,0);
    if(type==='tree')tree(m,x,z,variant,s,seed);
    else if(type==='berry')bush(m,x,z,s*.67,'4a923d',true);
    else {
      m.gem(x,.24*s,z,.67*s,.59*s,.54*s,'989798',6,seed);
      m.gem(x+.46*s,.16*s,z+.32*s,.39*s,.39*s,.37*s,'b7b5a8',5,seed);
      m.gem(x-.48*s,.07*s,z+.33*s,.28*s,.27*s,.28*s,'aaa89a',5,seed);
    }
  }
  return {m,soft};
}

// Flat, folded leaves retain a recognizable silhouette at the distant village scale.
function frond(m,x,y,z,r,col,rng){
  for(let i=0;i<7;i++){
    const a=i*TAU/7,u=Math.cos(a),v=Math.sin(a), length=(.46+.62*rng())*r;
    const p=[x,y,z], q=[x+u*length*.43,y+.48*r,z+v*length*.43];
    const end=[x+u*length,y+r*(.27+rng()*.66),z+v*length];
    for(const s of [-1,1]){
      const t=[q[0]+v*.21*r*s,q[1]-.088*r,q[2]-u*.21*r*s];
      m.quad(p,q,end,t,tint(col,s<0?1.07:.87));
    }
  }
}

export function meadow(paths){
  const m=new Mesh(), rng=random(982);
  for(let j=0;j<6300;j++){
    const x=rng()*55-28,z=rng()*46-32, d=land(x,z);
    if(d<.42){
      if(d>-.97 && d<.05 && rng()<.22 && Math.abs(x-6)>2){
        const r=.194+.376*rng();
        m.gem(x,-.396,z,r*1.2,r*.727,r,'a39e9a',6,j);
        m.gem(x+r,-.464,z+.174,r*.73,r*.49,r*.69,'b4aa9e',5,j);
      }
      if(d>.049 && Math.abs(x-5.2)>.93 && rng()<.48)frond(m,x,0,z,rng()*.367+.24,'768c2c',rng);
      continue;
    }
    const start=m.count;
    const r=rng()*.274+.081;
    const col=rng()<.5?'bdcf5f':'8cb03f';
    if(j%3===1)m.disk(x,.005,z,r*1.51,r*.72,rng()<.5?'aaca57':'99b74e',1,1,6);
    if(Math.sin(.813*x+.7*z)+Math.cos(z*.924-x*.283)+rng()<.117)continue;
    for(let i=0;i<5;i++){
      const u=x+rng()*.367,v=z+rng()*.305,k=.044+rng()*.175;
      m.tri([u-.06,0,v],[u+.049,0,v],[u+.093*rng()-.04,k,v-.06],col);
    }
    if(rng()<.105){
      const blossoms=['fff3c8','ffbc3d','fffbe1','ff9669','ef5881'][j%5];
      for(let i=0;i<4;i++){
        const u=x+rng()*.477,v=z+rng()*.325;
        const k=.086+rng()*.178;
        m.tri([u-.067,0,v],[u+.039,0,v],[u,k,v],'779b37');
        m.gem(u,k,v,.063,.046,.063,blossoms,5,i);
      }
    }
    if(paths.some(p=>(x+.19-p.x)**2+(z+.15-p.z)**2<.36))m.count=start;
  }
  return m;
}

export function understory(nodes){
  const m=new Mesh();
  for(const n of nodes){
    if(n.type!=='tree')continue;
    const rng=random(14141+Number(n.id.slice(1)));
    const {x,z,size:s}=n;
    if(rng()>.34)bush(m,x-.52*s,z+.217*s,rng()*.378+.27,rng()<.5?'618e37':'80a539');
    if(rng()<.88)frond(m,x+.37,0,z+.284,.419+rng()*.456,'81ad39',rng);
    if(rng()<.75)frond(m,x-.42,0,z+.52,.32+rng()*.34,'a3bd37',rng);
  }
  return m;
}
