const jackets=['c54e42','f0ac37','437cb2','2c997a','e68c44','db584c','5677bc','e7bd5d'];
const hair=['693320','a04a25','422827','512d27','c37735','44261a','2d2526','a74828'];
const skin=['ebaa76','b7714a','f4b981','965533','c48854','f2a678','e18e4d','ffa974'];

// Local +z is forward. The hands move together when carrying a delivery.
export function person(m,shadow,v,t,index) {
  const i=index%8, shirt=jackets[i], hue=skin[i], locks=hair[i];
  const stride=v.moving?Math.sin(t*11.8+i):0;
  const working=!v.moving&&v.task!=='roam';
  const lift=working?.5+.5*Math.sin(t*5.3+i):0;
  const dress=i%3===0;
  const pants=dress?'873c40':'354257';
  const y=Math.abs(stride)*.045+.013*Math.sin(t*3+i)-.053*lift;
  m.group(v.x,0,v.z,v.angle,()=>{
    for(const side of [-1,1]){
      const dx=side*.093,dz=stride*side*.163,dy=Math.max(0,-side*stride)*.054;
      m.beam([dx,.365+y,0],[dx,.103+dy,dz],.118,pants);
      m.box(dx,.091+dy,dz+.032,.143,.139,.184,'522f28');
      const hand=v.carry?[side*.206,.486+y,.326]:[side*.236,.351+y+lift*.26,.042-dz+lift*.145];
      const elbow=[side*.214,.561+y,.02+(hand[2]-.02)*.51];
      m.beam([side*.149,y+.68,0],elbow,.145,shirt);
      m.beam(elbow,hand,.107,hue);
      m.gem(...hand,.073,.078,.073,hue,5);
    }
    m.cylinder(0,.244+y,0,dress?.273:.187,.157,.224,pants,8);
    m.cylinder(0,.414+y,0,.174,.213,.286,shirt,8);
    m.cylinder(0,.649+y,0,.219,.121,.085,'ffde9d',8);
    const head=.908+y;
    m.gem(0,head,.028,.215,.246,.213,hue,8);
    m.gem(0,head+.097,-.035,.247,.206,.244,locks,7,i);
    if(dress)m.gem(0,head+.164,-.217,.146,.151,.136,locks,7);
    for(const side of [-1,1]){
      m.gem(side*.192,head,0,.058,.067,.058,hue,5);
      m.box(side*.084,head+.016,.221,.029,.054,.015,'38241c');
    }
    m.gem(0,head-.016,.232,.049,.046,.054,hue,5);
    if(i===1||i===2||i===7){
      m.cylinder(0,head+.125,0,.349,.337,.052,'f7be54',11);
      m.cylinder(0,head+.17,0,.225,.168,.176,'f6c55c',10);
      m.cylinder(0,head+.183,0,.233,.214,.059,'bc4b29',10);
    }else if(i===4||i===6){
      m.cylinder(0,head+.117,-.015,.25,.203,.098,shirt,9);
      m.gem(0,head+.204,-.062,.216,.108,.218,shirt,7);
    }
    if(v.carry){
      m.box(0,.524+y,.37,.474,.234,.362,'aa6234');
      m.box(0,.642+y,.37,.493,.056,.375,'da9c5c');
      for(let a=-1;a<=1;a++)m.gem(.139*a,.7+y,.37,.096,.104,.126,v.carry==='food'?'ed5831':v.carry==='stone'?'a1a6a8':'d78c42',5);
    }
  },.891+.045*(i%3));
  shadow.disk(v.x,.025,v.z,.413,.361,'382621',.57,0);
  shadow.disk(v.x+.311,.022,v.z-.187,.504,.297,'38442a',.35,.23,10);
}
