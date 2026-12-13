import { Mesh, tint, TAU } from './mesh.js';
import { random } from './world.js';
import { bush } from './landscape.js';

const beam='905134',dark='6d3726',oak='c78746',warm='dda35c',stone='a59986',cream='ffebbb',ivory='ffefca';
const reds=['c94d37','cd4730','dd5f41','c24133','ce4b37'];
const blue=['4282a7','46779f','509cc2','39759c','518bb0'];

// The pitched roofs use separate courses of overlapping clay tiles.
function roof(m,w,d,y,h,red=reds) {
  const rows=Math.ceil(h*4), cols=Math.ceil(d*2.1);
  const rng=random(317);
  for(const sign of [-1,1]){
    const x=sign*w/2;
    m.quad([0,y+h,-d/2],[x,y,-d/2],[x,y,d/2],[0,y+h,d/2],dark);
    for(let j=0;j<rows;j++){
      const a=j/rows,b=(j+1.09)/rows;
      for(let i=0;i<cols;i++){
        const z=-d/2+i*d/cols, end=z+d/cols+.006;
        const lift=.025*rng(), apron=b+rng()*.031;
        const p=[x*a,y+h*(1-a)+.041+lift,z], q=[x*apron,y+h*(1-apron)+.076+lift,z];
        const r=[q[0],q[1],end], s=[p[0],p[1],end];
        const tile=red[Math.floor(rng()*red.length)];
        if(sign===1)m.quad(s,r,q,p,tile);
        else m.quad(p,q,r,s,tile);
        m.quad(q,r,[r[0],r[1]-.068,end],[q[0],q[1]-.068,z],tint(tile,.84));
      }
    }
    for(const z of [-d/2,d/2]){
      m.beam([0,y+h-.032,z],[x*1.02,y-.06,z],.16,dark,.127);
      m.beam([0,y+h-.052,z*1.012],[x,y-.079,z*1.012],.074,warm,.139);
    }
    m.box(x,y-.061,0,.12,.13,d+.12,dark);
  }
  m.box(0,y+h+.06,0,.155,.117,d+.12,red[2]);
}
function windowPane(m,x,y,z,w,shutters=true) {
  m.box(x,y,z,w+.13,w+.15,.075,dark);
  m.mode=4;
  m.box(x,y,z+.046,w,w,.032,'2c454d');
  m.mode=0;
  m.box(x,y,z+.082,.05,w,.04,cream);
  m.box(x,y,z+.082,w,.052,.04,cream);
  m.box(x,y-w*.5-.067,z,w+.21,.077,.31,oak);
  if(shutters)for(const d of [-1,1]){
    const u=x+d*(w*.673+.076);
    m.box(u,y,z+.055,w*.34,w+.079,.057,'296c67');
    for(const a of [-1,1])m.box(u,y+w*.26*a,z+.088,w*.34,.058,.03,'67b6a0');
  }
}
function doorway(m,x,z,col) {
  m.box(x,.58,z,.76,1.17,.11,dark);
  m.box(x,.544,z+.07,.592,1.045,.098,col);
  for(const y of [.22,.87])m.box(x,y,z+.135,.588,.085,.06,tint(col,.75));
  m.gem(x+.174,.54,z+.19,.058,.058,.058,'ffb637',5);
  m.box(x,.07,z+.24,.99,.14,.476,'c7b28e');
}
function cottage(m,hall,variant) {
  const w=hall?3.32:2.17,d=hall?2.89:2.09,y=hall?1.95:1.47,h=hall?1.38:1.08;
  const wall=hall?'cb8450':variant?'ab6343':'a55c44';
  m.box(0,y/2,0,w,y,d,wall);
  for(let j=0;j<6;j++){
    const h=(y-.25)/6;
    m.box(0,.25+h*(j+.5),0,w+.046,h-.009,d+.046,tint(wall,[1.034,.932,1.084,1,.936,1.02][j]));
  }
  m.box(0,.13,0,w+.105,.26,d+.105,stone);
  m.box(0,.28,0,w+.07,.076,d+.09,beam);
  for(const sign of [-1,1]) {
    const z=d*.5*sign;
    m.tri([-w*.5,y,z],[w*.5,y,z],[0,y+h,z],wall);
    m.box(0,y-.076,z,w+.08,.117,.11,beam);
    for(const x of [-w*.5,w*.5])m.box(x,y*.5,z,.126,y,.13,beam);
    m.group(sign*w*.5,0,0,sign*Math.PI/2,()=>{
      if(hall)for(const x of [-.69,.69])windowPane(m,x,.999,0,.553);
      else windowPane(m,0,.856,0,.53);
    });
  }
  const z=d*.5;
  doorway(m,hall?-.626:0,z,hall?'307d78':variant?'ad5b2d':'428f87');
  if(hall){
    windowPane(m,.74,.97,z,.62);
    m.box(0,1.781,z+.34,w+.28,.104,.91,beam);
    for(let i=0;i<10;i++)m.box((i-4.5)*.362,1.864,z+.33,.363,.079,.952,i%2?'ffdb94':'d5512d');
    for(const x of [-1.56,1.56])m.box(x,.9,z+.65,.106,1.8,.106,beam);
    m.box(.75,.477,z+.523,1.21,.554,.45,oak);
    for(let i=0;i<5;i++)m.gem(.29+i*.23,.8,z+.54,.138,.133,.139,i%2?'a8b72e':'ec622c');
  }
  windowPane(m,0,y+.33,z,hall?.53:.32,false);
  for(const s of [-1,1])m.beam([s*w*.414,y-.053,z+.062],[s*w*.209,y+h*.46,z+.062],.086,beam);
  roof(m,w+.6,d+.64,y-.047,h+.12,hall?reds:blue);
  const cx=w*-.263,cz=-d*.24;
  m.box(cx,y+h-.36,cz,.421,1.09,.433,'dcc5a5');
  m.box(cx,y+h+.198,cz,.55,.162,.551,'ac5640');
  m.box(cx,y+h+.284,cz,.324,.017,.333,dark);
  for(const side of [-1,1])bush(m,side*(w/2-.22),z+.295,hall?.36:.419,'66a03d');
  if(hall){
    m.cylinder(0,y+h,0,.041,.034,1.252,oak,6);
    m.gem(0,y+h+1.25,0,.091,.091,.091,'ffba31',6);
  }
}

function mill(m) {
  m.cylinder(0,0,0,1.18,.71,3.52,'ffebc0',12,Math.PI/12);
  m.cylinder(0,0,0,1.21,1.16,.427,stone,12,Math.PI/12);
  m.cylinder(0,2.47,0,.947,.94,.115,beam,12,Math.PI/12);
  for(let i=0;i<4;i++) m.group(0,0,0,i*1.571,()=>{
    if(i===0)doorway(m,0,1.116,'8c5133');
    else windowPane(m,0,.973,1.033,.427,false);
    windowPane(m,0,2.058,.87,.351,false);
  });
  m.cylinder(0,3.32,0,.896,.896,.201,dark,12);
  for(let i=0;i<4;i++)m.cylinder(0,3.5+i*.212,0,1.053-i*.212,.804-i*.213,.27,reds[i],12);
  m.cylinder(0,4.31,0,.272,.063,.35,'a03d28',12);
  m.gem(0,4.718,0,.13,.129,.13,warm);
  m.beam([0,3.033,.5],[0,3.033,1.501],.247,dark);
}
function sails(m,a) {
  for(let i=0;i<4;i++)m.group(0,3.033,1.42,0,()=>{
    m.box(0,1.2,0,.111,2.525,.111,beam);
    m.quad([.045,.61,0],[.327,.608,0],[.52,2.5,0],[.045,2.5,0],ivory);
    m.beam([.322,.61,0],[.518,2.5,0],.048,oak);
    for(let j=0;j<5;j++){
      const w=.346+j*.049;
      m.box(w/2,.623+.465*j,.039,w,.046,.043,oak);
    }
    m.box(.271,2.298,.027,.443,.108,.02,'ce492b');
  },1,a+i*TAU/4);
  m.gem(0,3.033,1.55,.292,.283,.197,dark,8);
  m.gem(0,3.033,1.69,.175,.172,.11,warm,8);
}
function well(m){
  m.cylinder(0,0,0,.648,.568,.546,'ab9c83',10);
  m.cylinder(0,.516,0,.636,.66,.123,'d1b693',10);
  m.cylinder(0,.638,0,.488,.493,.024,'305459',10);
  for(const x of [-.49,.49])m.box(x,1.08,0,.111,1.33,.131,beam);
  m.box(0,1.198,0,1.356,.112,.116,dark);
  m.box(.024,.962,0,.036,.49,.038,oak);
  roof(m,1.492,1.104,1.49,.512);
}
export function buildings(list) {
  const m=new Mesh(),soft=new Mesh();
  for(const b of list){
    if(b.progress!==1)continue;
    m.group(b.x,0,b.z,b.angle,()=>model(m,b));
    soft.disk(b.x,.024,b.z,b.r*1.571,b.r*1.4,'513016',.56,0);
  }
  return {m,soft};
}
export function model(m,b) {
  switch(b.type){
    case 'hall': case 'cottage': cottage(m,b.type==='hall',b.z<0); break;
    case 'mill': mill(m);break;
    case 'well': well(m);break;
    case 'farm': case 'orchard': field(m,b.type==='orchard');break;
    case 'dock': dock(m);break;
    case 'quarry': quarry(m);break;
    case 'lumber': lumber(m);break;
  }
}
export function animateBuilding(m,b,t) {
  m.group(b.x,0,b.z,b.angle,()=>{
    if(b.progress<1){
      const w=b.r*.67;
      m.box(0,.062,0,2*w,.101,2*w,'bc8758');
      const h=.48+1.17*b.progress;
      for(const x of [-w,w])for(const z of [-w,w])m.box(x,h*.5,z,.106,h,.119,oak);
      for(const x of [-w,w]){
        m.box(0,h-.092,x,2*w,.098,.106,warm);
        m.box(x,h-.092,0,.098,.098,2*w,warm);
        m.beam([-w,.13,x],[w,h-.13,x],.085,beam);
      }
      for(let i=0;i<5*b.progress+1;i++)m.box(-.22,.157+i*.119,.24,1.424,.099,.385,i%2?oak:warm);
      return;
    }
    if(b.type==='dock')boat(m,t);
    if(b.type==='mill')sails(m,.598+t*.32);
    if(b.type==='hall') {
      const y=4.53;
      m.tri([0,y,0],[0,y-.552,0],[1.02,y-.35,.19*Math.sin(t*3)],'e83d20');
    }
  });
}

function barrel(m,x,y,z,scale=1){
  m.group(x,y,z,0,()=>{
    m.cylinder(0,0,0,.24,.284,.337,oak,10);
    m.cylinder(0,.333,0,.284,.24,.336,oak,10);
    for(const dy of [.089,.517])m.cylinder(0,dy,0,.265,.27,.058,'695447',10);
    m.cylinder(0,.665,0,.207,.207,.011,warm,10);
  },scale);
}
function fence(m,x,z,yaw,count,span=.88) {
  m.group(x,0,z,yaw,()=>{
    for(let j=0;j<=count;j++){
      m.box(j*span,.322,0,.104,.644,.116,oak);
      m.cylinder(j*span,.644,0,.078,.05,.074,warm,4,.785);
      if(j>0)for(const y of [.211,.474])m.box((j-.5)*span,y,0,span,.077,.058,warm);
    }
  });
}
function field(m,orchard){
  const rng=random(74);
  m.box(0,.024,0,3.34,.076,3.37,'a26033');
  for(let j=0;j<7;j++)m.box(-1.42+j*.473,.072,0,.321,.084,3.312,'ba743c');
  fence(m,-1.74,-1.71,0,4);
  fence(m,1.734,-1.692,-Math.PI*.5,4);
  fence(m,-1.74,.804,-Math.PI*.5,1);
  fence(m,-1.74,1.71,0,2);
  fence(m,.886,1.71,0,1);
  if(orchard){
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.group((i-1)*1.101,0,(j-1)*1.105,i+j,()=>{
      m.cylinder(0,.061,0,.107,.069,1.144,beam,7);
      m.gem(0,1.249,0,.676,.753,.649,i%2?'6eab43':'88b63e',7,i+j);
      for(let a=0;a<7;a++)m.gem(.589*Math.cos(a*TAU/7),1.14+rng()*.431,.59*Math.sin(a*TAU/7),.117,.132,.111,'ed4020',6);
    },.89+rng()*.141);
    return;
  }
  const gold=['e9a443','ffcf61','f0b74d','eaae43','ffcf71'];
  for(let i=0;i<7;i++)for(let j=0;j<14;j++){
    const x=(i-3)*.476+rng()*.09-.045,z=(j-6.5)*.218+rng()*.078;
    const h=.469+rng()*.362;
    m.box(x,h*.5,z,.254,h,.194,gold[(i+j)%3]);
    for(const side of [-1,1]){
      const k=h+rng()*.181;
      m.tri([x-.141,.087,z],[x+.144,.087,z],[x+side*.237,k,z-.079],'ffe058');
      for(let l=0;l<5;l++){
        const a=x+side*rng()*.17, b=z+.13*rng(), top=k+rng()*.18;
        m.tri([a-.076,h-.21,b],[a+.071,h-.21,b+.041],[a+.113,top,b-.039],gold[Math.floor(rng()*5)]);
      }
    }
  }
}
function dock(m){
  for(let i=0;i<13;i++)
    m.box(0,.116,i*.283,1.63+.086*Math.cos(i*3),.142,.268,[oak,'b47540','c08757','bd7c47'][i%4]);
  for(const x of [-.701,.701])for(const z of [.211,1.696,3.356]){
    m.cylinder(x,-.75,z,.121,.116,1.235,beam,8);
    m.cylinder(x,.483,z,.121,.121,.016,warm,8);
    m.cylinder(x,.341,z,.131,.124,.057,'e8c488',8);
  }
  barrel(m,-.324,.179,2.933,.93);
  barrel(m,.37,.181,1.22,.807);
  m.box(-.65,.936,1.734,.074,1.643,.071,beam);
  m.tri([-.65,1.752,1.734],[-.65,1.391,1.734],[-1.21,1.536,1.69],'fb6d24');
}
function boat(m,t){
  m.group(1.96,-.361+.043*Math.sin(t*1.92),2.513,-.626+.058*Math.cos(t*.85),()=>{
    const hull=[[0,-1.246],[.462,-.57],[.52,.742],[.357,1.011],[-.357,1.011],[-.52,.742],[-.462,-.57]];
    for(let i=0;i<hull.length;i++){
      const [x,z]=hull[i],[a,b]=hull[(i+1)%hull.length];
      const p=[x,.257-z*.041,z],q=[a,.257-b*.041,b];
      m.quad([x*.72,-.182,z*.8],[a*.72,-.182,b*.8],q,p,'97452b');
      m.beam(p,q,.097,cream);
      m.tri([0,0,0],[a,0,b],[x,0,z],beam);
    }
    for(const z of [-.373,.39])m.box(0,.171,z,.862,.081,.22,warm);
    m.beam([-.76,.19,-.211],[.63,.312,.487],.078,'884731');
    m.box(-.592,.197,-.155,.417,.064,.204,oak);
  },1.081,.046*Math.cos(t*1.328));
}
function lumber(m){
  m.box(0,.041,0,2.721,.106,2.213,'bb8142');
  for(const x of [-1.046,1.046])for(const z of [-.812,.625])m.box(x,.663,z,.146,1.326,.143,beam);
  m.box(0,.724,-.765,2.15,1.319,.121,oak);
  for(let i=0;i<8;i++)m.box(0,1.476-i*.03,i*.266-1.062,2.59,.122,.267,i%2?'4681a1':'5494ab');
  for(let i=0;i<4;i++)for(let j=0;j<3-i;j++){
    m.group(-.617+i*.399+j*.196,.287+j*.344,.207,Math.PI/2,()=>{
      m.cylinder(0,-.777,0,.19,.19,1.462,beam,8);
      m.cylinder(0,.682,0,.143,.145,.021,warm,8);
    },1,Math.PI/2);
  }
  barrel(m,.923,.095,.819);
  for(let j=0;j<3;j++)m.box(.14,.19+j*.134,1.204,1.695,.117,.309,j%2?warm:oak);
}
function quarry(m) {
  m.cylinder(0,0,0,1.41,1.412,.068,'aaa090',9);
  for(let i=0;i<5;i++)m.gem((i-2)*.411,.349,-.623,.607,.578+.41*Math.cos((i-2)*.89),.7,i%2?'969599':'a6aab1',6,i);
  m.box(.981,1.09,.484,.148,2.18,.155,beam);
  m.box(.294,2.13,.484,1.896,.156,.155,oak);
  m.beam([.98,1.1,.484],[.156,2.07,.484],.136,beam);
  m.box(-.44,1.6,.484,.046,1.18,.049,dark);
  m.box(-.44,.829,.484,.722,.422,.636,oak);
  for(let i=0;i<4;i++)m.box(.206+i*.282,.161,1.059,.27,.229,.467,'b4b8bb');
}
