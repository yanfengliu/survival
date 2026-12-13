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
    const grass=[.628+n*.093,.782+n*.049,.337+n*.037];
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
    m.disk(x,.012,z,r,r,'eac180',1,1,10);
  }
  for(const {x,z} of paths) {
    const dx=rng()-.5, dz=rng()-.5, r=.02+rng()*.059;
    m.disk(x+dx,.016,z+dz,r*1.45,r,rng()>.58?'d5ab71':'f8d79a',1,1,5);
  }
  return m;
}

export function tree(m,x,z,variant,size,seed) {
  const rng=random(seed);
  m.group(x,0,z,rng()*TAU,()=>{
    m.cylinder(0,0,0,.163,.081,1.98,'90523b',6);
    if(variant===0) {
      const col=['429256','368866','408958','58a359'][seed%4];
      for(let i=0;i<3;i++)m.cylinder(0,.58+i*.64,0,1.01-i*.19,0,1.77-i*.12,tint(col,.87+i*.106),8,i);
    } else {
      const col=(variant===1?['91bb40','85b840','72af41','8bb83b']:['479852','51a653','58ae53','70b745'])[seed%4];
      m.beam([0,.78,0],[.67,1.67,0],.123,'935737');
      m.beam([0,1.01,0],[-.73,1.95,-.16],.109,'824735');
      m.gem(.02,2.29,0,1.03,1.19,1.04,col,7,rng());
      m.gem(.69,1.91,.09,.747,.805,.731,tint(col,.95),6,rng());
      m.gem(-.59,2.19,-.24,.76,.83,.81,tint(col,1.03),6,rng());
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
