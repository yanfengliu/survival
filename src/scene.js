import { Mesh, TAU } from './mesh.js';
import { renderer } from './renderer.js';
import { terrain, woodland, roads, meadow, understory } from './landscape.js';
import { buildings, animateBuilding, model } from './buildings.js';
import { person } from './people.js';
import { DAY, TYPES } from './sim.js';
import { catalog } from './panels.js';

function ring(m,{x,z},r,color){
  const pt=(i,d)=>[x+d*Math.cos(i*TAU/48),.072,z+d*Math.sin(i*TAU/48)];
  const w=Math.min(.066,r*.11);
  for(let j=0;j<48;j++){
    m.quad(pt(j,r-w),pt(j+1,r-w),pt(j+1,r),pt(j,r),color);
  }
}

function light(hour){
  const keys=[[0,1.025,.993,.964],[.34,1.014,1.028,1.016],[.61,1.06,.98,.901],
    [.718,1.092,.808,.716],[.803,.49,.544,.773],[.902,.39,.475,.735],[.969,.934,.775,.796],[1,1.025,.993,.964]];
  const i=keys.findIndex(k=>k[0]>hour);
  const a=keys[i-1],b=keys[i],f=(hour-a[0])/(b[0]-a[0]);
  return [1,2,3].map(j=>a[j]+(b[j]-a[j])*f);
}

function chimney(m,b,t,night){
  const hall=b.type==='hall';
  const x=hall?-.873:-.571,z=hall?-.691:-.502,h=hall?3.67:2.857;
  m.group(b.x,0,b.z,b.angle,()=>{
    if(night>0)m.disk(0,.042,hall?1.78:1.23,hall?3:2.1,1.94,'ffb337',night*.56,0,18);
    for(let i=0;i<6;i++){
      const u=((t*.28+i/6+b.x*3)%1+1)%1;
      const d=.109+u*.18;
      const start=m.count;
      m.gem(x+u*u*.858+.051*Math.sin(6*u+t),h+1.525*u,z-.228*u,d,d*1.033,d,'fff5df',5,i);
      for(let j=start;j<m.count;j++)m.data[8*j+6]=(.44-.38*night)*(1-u);
    }
  });
}

export function createScene(canvas) {
  const gpu=renderer(canvas);
  // Render the building picker with the same models, angles and materials as the island.
  const sheet=new Mesh(), w=canvas.width,h=canvas.height;
  canvas.width=750;canvas.height=400;
  catalog.forEach((type,i)=>{
    const b={x:5*(i%3-1),z:i>=3?4:0,angle:.55,type,progress:1};
    const factor=[.893,.797,.713,1.03,1.01,.682][i];
    sheet.group(b.x,0,i>=3?3.785:-2.20,0,()=>{
      b.x=b.z=0;
      sheet.group(0,0,0,b.angle,()=>model(sheet,b));
      animateBuilding(sheet,b,0);
    },factor);
  });
  gpu.upload('sheet',sheet);
  gpu.render({x:0,z:-.21,width:15,height:8,yaw:0,pitch:.79},0);
  document.documentElement.style.setProperty('--gallery','url('+canvas.toDataURL()+')');
  sheet.count=0;
  gpu.upload('sheet',sheet);
  canvas.width=w;canvas.height=h;
  gpu.upload('ground',terrain());
  const motion=new Mesh(),fx=new Mesh(),ghost=new Mesh();
  let lastState,lastNodes,lastPaths,lastHouses,lastMeadow;
  function refresh(s,dragging) {
    if(lastState!==s){
      lastState=s;
      lastPaths=lastHouses=lastNodes=lastMeadow=null;
    }
    if(lastPaths!==s.paths.length){
      gpu.upload('roads',roads(s.paths));
      lastPaths=s.paths.length;
      lastMeadow=null;
    }
    if(!dragging&&lastMeadow!==s.paths.length){
      gpu.upload('meadow',meadow(s.paths));
      lastMeadow=s.paths.length;
    }
    if(lastNodes!==s.nodes.length){
      const wild=woodland(s.nodes);
      gpu.upload('trees',wild.m,true);
      gpu.upload('undergrowth',understory(s.nodes),true);
      gpu.upload('treeShade',wild.soft,false,true);
      lastNodes=s.nodes.length;
    }
    const houses=s.buildings.map(b=>b.id+(b.progress===1?'!':'')).join(',');
    if(lastHouses!==houses){
      const town=buildings(s.buildings);
      gpu.upload('town',town.m,true);
      gpu.upload('buildingShade',town.soft,false,true);
      lastHouses=houses;
    }
  }

  return function draw(s,camera,ui) {
    refresh(s,ui.drawing);
    motion.count=fx.count=ghost.count=0;
    fx.mode=3;
    const t=(s.day-1)*DAY+s.clock;
    const tone=light(s.clock/DAY),night=Math.min(1,Math.max(0,(.91-tone[1])*2.4));
    for(const b of s.buildings){
      animateBuilding(motion,b,t);
      if(b.progress===1&&(b.type==='hall'||b.type==='cottage'))chimney(fx,b,t,night);
    }
    s.villagers.forEach((v,i)=>person(motion,fx,v,t,i));
    for(const n of s.nodes)if(n.marked) ring(fx,n,n.size*.82,'ffbc39');
    const selected=ui.selected||ui.hover;
    if(selected)ring(fx,selected,selected.r||selected.size*.842||.432,ui.tool==='remove'?'ff8161':'fff7ce');
    if(ui.cursor&&ui.type){
      const {x,z}=ui.cursor, type=ui.type, r=TYPES[type].r;
      const valid=!ui.error;
      const color=valid?'cdff83':'ff624d';
      ring(fx,ui.cursor,r,color);
      fx.disk(x,.054,z,r,r,color,.36,.27,48);
      ghost.group(x,.06,z,ui.angle,()=>model(ghost,{type,z}));
      for(let j=0;j<ghost.count;j++){
        const k=j*8;
        if(!valid){ghost.data[k+3]=.994;ghost.data[k+4]*=.58;ghost.data[k+5]*=.58;}
        ghost.data[k+6]=.451;
      }
    } else if(ui.cursor&&['path','erase'].includes(ui.tool)){
      ring(fx,ui.cursor,.52,ui.tool==='path'?'fffddb':'ff7661');
    }
    gpu.upload('moving',motion);
    gpu.upload('fx',fx,false,true);
    gpu.upload('plan',ghost,false,true);
    gpu.render(camera,t,tone);
  };
}
