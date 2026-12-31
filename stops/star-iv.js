// Наша звезда IV. Художественный слой из film.src, управление временем — ниже.
window.prepareStarIV=async function(img,cancelled){
 const PI=Math.PI,S=Math.sin,sat=x=>Math.min(1,Math.max(0,x))
 const board=()=>Object.assign(document.createElement('canvas'),{width:852,height:1846})
 const bg=board(),litbg=board()
 let ctx=bg.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(img,0,0,852,1846)
 let dark=ctx.getImageData(0,0,852,1846),bright=ctx.createImageData(852,1846)
 const D=dark.data,B=bright.data
 B.set(D.subarray(0,815*852*4))
 let slice=performance.now()
 for(let y=815;y<1846;y++){
  if(performance.now()-slice>6){
   await new Promise(resolve=>setTimeout(resolve,0))
   if(cancelled())return null
   slice=performance.now()
  }
  for(let x=0;x<852;x++){
  let i=(y*852+x)*4,r=D[i],m=D[i+1],b=D[i+2]
  let snowMask=sat((m-47)/117)*sat((b-r+16)/53)
  let brick=sat((r-b+9)/58)*sat((r-59)/127)
  let edge=sat((m-D[i-852*16]+14)/60)
  let f=sat((y-835)/80)*sat(m/95)*(.69+.31*edge)
  let waterRegion=x<330&&y>1242+(330-x)*.12&&y<1470-.68*x
  let rim=1-Math.min(1,Math.abs(418-x)/580)
  let energy=f*((snowMask*.91+brick*.49)*(.86+rim*.36)+.12*edge)
  if(waterRegion)energy*=.85
  if(x>315&&x<560)energy*=1-.62*S(PI*(x-315)/245)*sat((y-1020)/180)
  let dim=(1-.20*f-.13*energy)
  D[i]=r*dim;D[i+1]=m*(1-.18*f);D[i+2]=b*(1-.08*f)
  B[i]=r+(255-r)*.69*energy;B[i+1]=m+(239-m)*.35*energy;B[i+2]=b*(1-.13*energy)+6*energy
 }
 }
 ctx.putImageData(dark,0,0);litbg.getContext('2d').putImageData(bright,0,0)
 return {bg,litbg}
};
window.createStarIV=function(cv,layersReady,done,cue){
'use strict';
const {bg,litbg}=layersReady
const g=cv.getContext('2d',{alpha:false})
const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,sat=x=>Math.min(1,Math.max(0,x)),E=x=>sat(x)**2*(3-2*sat(x)),L=(x,y,t)=>x+(y-x)*t
const red='#ac243e',ivory='#fff3d4',gold='#ffbc63',X=196.5,Y=308
let d=2,W=393,H=852,sy=1,seed=1827
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
function resize(scale){
 W=393;H=393*cv.clientHeight/cv.clientWidth;sy=H/852
 d=scale||Math.min(2.5,Math.max(2,devicePixelRatio))
 cv.width=Math.round(W*d);cv.height=Math.round(H*d)
 g.lineCap='round';g.lineJoin='round'
}
function local(x,y,r,s,fn,a=1){
 if(a<=0||s<=0)return;g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.globalAlpha*=sat(a);fn();g.restore()
}
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function glow(x,y,r,c,a,aspect=1){
 if(a<.001)return
 g.save();g.globalAlpha*=sat(a);g.translate(x,y);g.scale(1,aspect)
 let f=g.createRadialGradient(0,0,0,0,0,r);f.addColorStop(0,c);f.addColorStop(.28,c+'99');f.addColorStop(.68,c+'32');f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(-r,-r,r*2,r*2);g.restore()
}
function line(ctx,p,c,w){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath()
 for(let i=0;i<p.length;i++)i?ctx.lineTo(...p[i]):ctx.moveTo(...p[i])
 ctx.stroke()
}
function flash(x,y,r,a){
 local(x,y,0,r,()=>{
  glow(0,0,1.9,gold,.42)
  for(let j=0;j<4;j++){
   g.rotate(PI/2);g.beginPath();g.moveTo(-.11,0);g.quadraticCurveTo(-.02,.08,0,j%2?1:.73);g.quadraticCurveTo(.02,.08,.11,0);g.fillStyle='#fffae7';g.fill()
  }
  dot(0,0,.088,'#fff')
 },a)
}
function type(str,y,size,italic,alpha){
 local(X,y,0,1,()=>{g.textAlign='center';g.fillStyle=ivory;g.shadowColor='#030815';g.shadowBlur=6*d;g.font=(italic?'italic ':'')+size+'px Georgia,"Times New Roman",serif';g.fillText(str,0,0,367)},alpha)
}
const snow=Array.from({length:139},()=>[rnd()*430,rnd()*920,rnd()**3,rnd()*TAU])
const stars=Array.from({length:82},()=>[rnd()*393,rnd()*448,rnd(),rnd()*TAU])
const water=Array.from({length:110},()=>[rnd(),rnd(),rnd(),rnd()*TAU])
function cubic(p,f){
 let i=Math.min(p.length-2,Math.floor(f*(p.length-1))),t=f*(p.length-1)-i
 return [0,1].map(k=>{let a=p[Math.max(i-1,0)][k],b=p[i][k],c=p[i+1][k],d=p[Math.min(i+2,p.length-1)][k];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))})
}

// Layers in physical image coordinates. Separate exposures preserve shadows on the facades.
const board=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})

const roofs=[
 [[-10,1360],[8,1363],[35,1358],[64,1371],[61,1427],[91,1435],[147,1427],[181,1436],[205,1456],[231,1493],[245,1534],[264,1566],[251,1580],[270,1620],[337,1734],[390,1774],[389,1810],[412,1850],[-10,1850]],
 [[860,1361],[822,1357],[793,1361],[745,1338],[710,1339],[686,1352],[658,1396],[634,1453],[601,1494],[578,1545],[538,1610],[498,1660],[437,1805],[427,1852],[860,1852]]
]
const route=[[[73,745],[115,679],[160,617],[150,527],[150,466],[188,420],[204,388],[202,362],[X,344]],
 [[342,757],[309,689],[241,634],[213,557],[237,479],[242,432],[205,391],[187,368],[X,344]]]
function world(t,tm,l){
 let u=E(t/16.8),w=S(u*PI),h=Math.max(.893,sy),crop=(sy-h)*530
 let z=1.018+.035*u,dx=-3.4*w,dy=2-10*u
 g.save()
 g.translate(X+dx,440*h+crop+dy);g.scale(z,h*z);g.translate(-X,-440)
 function image(L){
  g.drawImage(bg,0,0,393,852)
  if(L>0){g.globalAlpha=L;g.drawImage(litbg,0,0,393,852);g.globalAlpha=1}
 }
 image(l)
 // Different motion for distant high clouds above the skyline.
 g.save();g.translate(X,0);g.scale(1.055-.028*u,1);g.translate(-X-dx*.78,0)
 g.globalAlpha=.72;g.drawImage(bg,0,0,852,644,0,0,393,297)
 for(let row=0;row<20;row++){g.globalAlpha=.72*(1-row/20);g.drawImage(bg,0,644+row*8,852,8,0,297+3.69*row,393,3.8)}
 g.restore()
 for(let [x,y,v,a] of stars){
  g.globalAlpha=(.28+.17*S(tm*1.35+a))*v
  dot(x-dx*.7,y-dy*.61,.32+v*.49,ivory)
 }
 g.globalAlpha=1
 const spread=E((t-14.61)/1.90)
 for(let [a,q,w,phi] of water){
  let x=10+a*103,y=603+q*(50-.39*x)-.125*x
  let f=(.14+.59*spread)*(.55+.43*S(phi+tm*2.7))*(1-q*.78)
  if(f>0){g.fillStyle='rgba(255,199,112,'+f+')';g.fillRect(x+S(tm+phi)*1.6,y,1+4*w,.35+.38*w)}
 }
 for(let [x,y,r] of [[62,492,26],[313,462,28],[362,494,21],[114,565,14],[34,569,18],[286,550,13]]){
   glow(x,y,r,gold,l*.22*(.9+.1*S(tm+x)))
 }
 // Roofline occlusion, with each attic tracking its own focus plane.
 for(let k=0;k<2;k++){
   let point=route[k][0],sign=k?1:-1
   let dx2=-sign*(2+u*5)+3*w,dy2=-2-6*u
   g.save();g.translate(point[0]+dx2,point[1]+dy2);g.scale(1.035+.041*u,1.035+.041*u);g.translate(-point[0],-point[1])
   g.beginPath();for(let [x,y] of roofs[k])g.lineTo(x*393/852,y*852/1846);g.closePath();g.clip()
   image(E((t-14.72)/1.94))
   let a=E((t-.44-k*.28)/1.45)
   glow(point[0],point[1],32,gold,.19+.21*a+.23*spread,1.38)
   glow(point[0],point[1],10,ivory,.23*a+.12*l)
   g.restore()
   point[2]=dx2;point[3]=dy2
 }
 g.restore()
 return [h,z,dx,dy,crop]
}
function silk(p,w,k,t){
 line(g,p,'#240f22ad',w*1.35)
 line(g,p,'#580f2a',w*1.09)
 line(g,p,red,w*.86)
 // Project highlights onto the twists, spaced by length, not by sample count.
 const rim=[],picks=new Path2D(),pale=new Path2D(),dark=new Path2D()
 let next=1.1+k*.7,length=0
 for(let i=1;i<p.length;i++){
  let [x,y]=p[i-1],vx=p[i][0]-x,vy=p[i][1]-y,d=Math.hypot(vx,vy)
  if(d<.0001)continue
  vx/=d;vy/=d
  let nx=-vy*w,ny=vx*w
  rim.push([x+.328*nx,y+.328*ny])
  while(next<length+d){
   let u=next-length,xx=x+vx*u,yy=y+vy*u
   let dx=vx*w*(k?.51:-.54),dy=vy*w*(k?.51:-.54)
   picks.moveTo(xx-.36*nx-dx,yy-.36*ny-dy)
   picks.quadraticCurveTo(xx-.31*dx,yy-.31*dy,xx+.4*nx+dx,yy+.4*ny+dy)
   pale.moveTo(xx+.08*nx,yy+.08*ny)
   pale.lineTo(xx+.32*nx+.65*dx,yy+.32*ny+.65*dy)
   dark.moveTo(xx-.42*nx+.78*vx-dx,yy-.42*ny+.78*vy-dy)
   dark.lineTo(xx+.12*nx+.78*vx,yy+.12*ny+.78*vy)
   next+=2.91+.26*S(next*.34+k)+.12*S(next*.61)
  }
  length+=d
 }
 line(g,rim,'#ffb48867',w*.23)
 for(let [path,color,width] of [[dark,'#470c2682',.52],[picks,'#f99b806c',.84],[pale,'#ffd3b458',.60]]){
  g.lineWidth=width;g.strokeStyle=color;g.stroke(path)
 }
}
function tension(t,k,u){
 let x=0
 for(let turn of beats[k]){
  let s=t-turn-(1-u)*.33
  if(s>0&&s<.94)x+=S(s*8.6)*Math.exp(-s*4.55)*(1-E((s-.7)/.24))
 }
 return x
}
function ribbon(t,tm,k,cam,hub){
 let [h,z,dx,dy,crop]=cam,curve=route[k],v=E((t-1.22-k*.19)/(4.42-.19*k)),p=[]
 if(!v)return
 let [a,b,ox,oy]=curve[0]
 let x0=X+dx+(a+ox-X)*z,y0=440*h+crop+dy+(b+oy-440)*z*h
 for(let i=0;i<=Math.ceil(220*v);i++){
  let u=Math.min(v,i/220),[x,y]=cubic(curve,u)
  let wave=S(PI*u),pull=E((t-5.45)/5.7)
  let drift=wave*(1-.8*pull)
  let tug=tension(t,k,u),hand=k?1:-1
  x+=hand*wave*(tug*3.1+.63*S(5*u+.79*tm+hand))
  y-=wave*tug*1.9
  x+=drift*(6*S(u*9+tm*1.63+3*k)+3*C(14*u-tm))+pull*wave*(k?6:1)
  x+=L(x0-a,hub[0]-X,u)
  y=L(y0,hub[1],(y-b)/(344-b))+drift*4*C(8*u+tm)
  p.push([x,y])
 }
 silk(p,2.05+.31*(1-E((t-5.5)/4)),k,t)
 glow(x0,y0,12,gold,.57);glow(x0,y0,5,ivory,.62)
 let [x,y]=p.at(-1),q=1-E((t-5.66)/.37)
 glow(x,y,10,'#ffc180',.35*q)
 local(x,y,0,1,()=>{dot(0,0,1.42,red);dot(-.48,-.52,.62,ivory)},q)
}


// Twisted wool. Paint a tubular sweep into the weave buffer only once per new section.
const R=4,N=960,loom=board(N,N),ctx=loom.getContext('2d')
let pixels=ctx.createImageData(N,N),buf=pixels.data
function strand(time,end,points,width,side,phase){
 let path=[]
 const corner=(a,b,t)=>a.map((v,i)=>L(v,b[i],t))
 function approach(a,b){return corner(a,b,Math.min(.18,5/Math.hypot(a[0]-b[0],a[1]-b[1])))}
 for(let i=0;i<points.length;i++){
  let b=points[i]
  if(!i||i===points.length-1){path.push(b);continue}
  let a=approach(b,points[i-1]),c=approach(b,points[i+1])
  for(let j=0;j<=12;j++){let v=j/12;path.push(corner(corner(a,b,v),corner(b,c,v),v))}
 }
 let arc=[0]
 for(let j=1;j<path.length;j++)arc.push(arc.at(-1)+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]))
 return {path,arc,time,end,width,side,phase,cursor:0,k:1}
}
const threads=[],hub=[0,112]
const span=[108,67,98,68,112,69,99,67]
const axis=(i,r,w=0)=>[S(i*PI/4)*r+C(i*PI/4)*w,-C(i*PI/4)*r+S(i*PI/4)*w]
const tip=i=>axis(i,span[(i+8)%8])
function curve(p,a,b,c){
 let x=p.at(-1)
 for(let j=1;j<=52;j++){
  let t=j/52,u=1-t
  p.push([0,1].map(k=>u**3*x[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t**3*c[k]))
 }
}
// Two unbroken lengths, from the common lower tip to the last crossed stitch.
for(let side of [-1,1]){
 let i=side*2,j=side,k=side*3
 let start=hub, tick=5.64
 function go(until,w,controls){
  let p=[start]
  for(let [a,b,c] of controls)curve(p,a,b,c)
  threads.push(strand(tick,until,p,w,side,threads.length))
  tick=until;start=p.at(-1)
 }
 go(8.22+side*.17,2.64,[
  [[side*8,65],[side*9,48],[side*18,31]],
  [[side*30,37],[side*39,42],tip(k)],
  [[side*37,31],[side*33,22],[side*30,17]],
  [[side*49,8],[side*83,4],tip(i)],
  [[side*67,-6],[side*50,-7],[side*30,-17]],
  [[side*35,-25],[side*37,-34],tip(j)],
  [[side*40,-42],[side*25,-34],[side*18,-31]],
  [[side*10,-46],[side*6,-70],tip(0)]
 ])
 go(9.68+side*.15,2.27,[
  [[-side*7,-36],[-side*2,-9],tip(-i)],
  [[-side*28,5],[-side*8,9],hub]
 ])
 go(11.34+side*.15,2.05,[
  [[side*4,24],[-side*2,8],tip(-k)],
  [[-side*8,9],[-side*8,-11],tip(-j)],
  [[-side*14,-12],[side*16,-11],tip(j)]
 ])
 go(13.13,1.89,[
  [[side*11,-10],[side*7,8],tip(k)],
  [[side*27,31],[-side*15,-11],axis(-j,60)],
  [[-side*20,-8],[side*17,20],axis(k,59)],
  [[side*6,7],[side*3,-10],axis(0,98)],
  [[-side*5,-3],[side*6,7],axis(-i,91)],
  [[-side*23,-1],[-side*3,3],[0,0]]
 ])
}
// The same two threads run all the way from the lower tip to the centre.
// Integrate time over arc length. Small turn radii take longer than straight runs.
const beats=[[],[]]
for(const side of [-1,1]){
 let length=0
 for(const s of threads.filter(v=>v.side===side)){
  s.offset=length;length+=s.arc.at(-1)
  const n=s.arc.length-1, turns=[0,s.arc[n]]
  for(let i=1;i<n;i++){
   let a=s.path[i-1],b=s.path[i],c=s.path[i+1]
   let cos=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/((s.arc[i]-s.arc[i-1])*(s.arc[i+1]-s.arc[i])||1)
   if(cos<.968 && s.arc[i]>9&&s.arc[n]-s.arc[i]>9&&!turns.some(d=>Math.abs(d-s.arc[i])<9))turns.push(s.arc[i])
  }
  for(let j=12;j+12<=n;j+=12){
   let a=s.path[j-12],b=s.path[j],c=s.path[j+12]
   let cos=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/((s.arc[j]-s.arc[j-12])*(s.arc[j+12]-s.arc[j])||1)
   if(cos<.6 && !turns.some(d=>Math.abs(d-s.arc[j])<14))turns.push(s.arc[j])
  }
  s.rate=[0]
  for(let i=1;i<=n;i++){
   let x=(s.arc[i-1]+s.arc[i])/2
   let drag=turns.reduce((sum,z)=>sum+1.55*Math.exp(-((x-z)**2)/69),1)
   s.rate.push(s.rate[i-1]+(s.arc[i]-s.arc[i-1])*drag)
  }
  for(let i=0;i<n;i++){
   if(turns.includes(s.arc[i]))beats[side===1?1:0].push(L(s.time,s.end,s.rate[i]/s.rate[n]))
  }
 }
}
const owner=new Int32Array(N*N),occlusion=new Uint8Array(N*N)
let previous=-1,noise=27
// Include both the yarn and its shadow in this frame's upload.
let left=N,topEdge=N,right=0,bottom=0
function resetLoom(){
 for(let s of threads){s.cursor=0;s.k=1;s.tip=null;s.j=1}
 buf.fill(0);owner.fill(0);occlusion.fill(0);ctx.clearRect(0,0,N,N);noise=27
}
function spool(s,t){
 let progress=sat((t-s.time)/(s.end-s.time)),clock=s.rate.at(-1)*progress
 let j=s.j||1
 while(j<s.rate.length-1&&s.rate[j]<clock)j++
 s.j=j
 const distance=L(s.arc[j-1],s.arc[j],(clock-s.rate[j-1])/(s.rate[j]-s.rate[j-1]||1))
 let rad=s.width*.5*R
 for(;s.cursor<distance;s.cursor+=.138){
  let j=s.k
  while(j<s.arc.length-1&&s.arc[j]<s.cursor)j++
  s.k=j
  let a=s.path[j-1],b=s.path[j],l=s.arc[j]-s.arc[j-1]
  if(!l)continue
  let vx=(b[0]-a[0])/l,vy=(b[1]-a[1])/l
  let x=N/2+R*(a[0]+vx*(s.cursor-s.arc[j-1])),y=N/2+R*(a[1]+vy*(s.cursor-s.arc[j-1]))
  let q=s.cursor+s.offset, twist=q*(s.side===1?1.26:-1.37)+.33*S(q*.48)+.22*S(.123*q+s.side)
  const mark=(1+Math.round(q*5))*s.side
  s.tip=[(x-N/2)/R,(y-N/2)/R]
  let nx=-vy,ny=vx, light=-(.41*nx+.83*ny),radius=rad*(1+.045*S(twist)+.028*S(q*.62))
  let pad=radius+6
  left=Math.min(left,Math.floor(x-pad));right=Math.max(right,Math.ceil(x+pad))
  topEdge=Math.min(topEdge,Math.floor(y-pad));bottom=Math.max(bottom,Math.ceil(y+pad))
  for(let h=-radius-5;h<=radius+5;h+=.61){
   let m=Math.floor(x+nx*h)+Math.floor(y+ny*h)*N,i=m*4
   if(Math.abs(h)>radius+.28){
    // Occlusion belongs to the underlying yarn, not the upper ply.
    if(owner[m]&&Math.abs(owner[m]-mark)>33){
     const f=sat(1-(Math.abs(h)-radius)/4.85)
     let shadow=Math.round(255*f*f*(.53-.25*light*Math.sign(h)))
     if(shadow>occlusion[m]){
      let r=(255-shadow)/(255-occlusion[m])
      buf[i]*=r;buf[i+1]*=r;buf[i+2]*=r;occlusion[m]=shadow
     }
    }
    continue
   }
   let u=h/radius,theta=Math.asin(Math.max(-1,Math.min(u,1)))
   let phase=theta*3+twist,coil=.5+.5*C(phase)
   noise=(Math.imul(noise,1664525)+1013904223)>>>0
   let rand=noise/4294967296
   if(Math.abs(u)>.882+.112*coil+rand*.057&&rand<.973)continue
   let normal=theta+.31*S(phase)+.055*S(phase*4+.3*S(q))
   let facing=Math.max(0,.68*C(normal)+light*S(normal))
   let spec=Math.max(0,.88*C(normal)+.49*light*S(normal))**12
   let nap=.051*S(phase*5+.42*S(q*.31))+.078*(rand-.5)
   let shade=.40+.72*facing+.07*coil-.21*(1-coil)**7+nap+.055*S(q*.204+s.side)
   let shine=.54*spec+.10*coil**4+.52*nap
   buf[i]=172*shade+85*shine
   buf[i+1]=36*shade+94*shine
   buf[i+2]=62*shade+65*shine
   buf[i+3]=255;owner[m]=mark;occlusion[m]=0
  }
 }
}
// Propagate light along the actual woven network, including joins. No circular reveal.
const halo=board(N,N),hc=halo.getContext('2d'),warmPixels=hc.createImageData(N,N)
let finished=false
const F=240,arrival=new Int16Array(F*F),ids=new Int32Array(N*N),heat=new Float32Array(N*N),reflect=new Float32Array(N*N)
let count=0
function gild(){
 let queue=[],out=warmPixels.data
 arrival.fill(-2);count=0;out.fill(0)
 for(let m=0;m<owner.length;m++)if(owner[m]){
  let x=(m%N)/R|0,y=m/N/R|0,j=x+F*y
  if(arrival[j]===-2){
   if((x-120)**2+(y-120)**2<13){arrival[j]=0;queue.push(j)}
   else arrival[j]=-1
  }
  ids[count++]=m
 }
 for(let pos=0;pos<queue.length;pos++){
  const m=queue[pos]
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   let n=m+dx+dy*F
   if(arrival[n]===-1){arrival[n]=arrival[m]+1;queue.push(n)}
  }
 }
 for(let k=0;k<count;k++){
  let m=ids[k],i=m*4,x=(m%N)/R,y=Math.floor(m/N)/R
  let h=sat((buf[i+1]-18)/73),a=Math.atan2(y-120,x-120)
  let distance=arrival[(x|0)+F*(y|0)]
  if(distance<0)distance=Math.hypot(x-120,y-120)
  heat[k]=distance*.0128+.055*C(a*5+distance*.071)
  reflect[k]=(.19+.81*h)*(.64+.36*S(a*4+distance*.071+1.6))*(1-occlusion[m]/255)
  out[i]=255;out[i+1]=161+64*h;out[i+2]=72+82*h
 }
 finished=true
}
function gleam(dt){
 const out=warmPixels.data
 for(let k=0;k<count;k++){
  let v=dt-heat[k]
  out[ids[k]*4+3]=reflect[k]*(167*E(v/.54)+91*E(v/.29)*(1-E((v-.29)/.42)))
 }
 hc.putImageData(warmPixels,0,0)
}
function weave(t,idle){
 if(t<previous){resetLoom();finished=false;previous=-1}
 if(t>=5.64&&t!==previous&&previous<13.2){
  for(let step=Math.max(5.64,previous);step<t;step+=.016)
   for(let s of threads)if(s.time<step+.016&&s.end>=step)spool(s,Math.min(step+.016,t))
  if(right>left)ctx.putImageData(pixels,0,0,left,topEdge,right-left,bottom-topEdge)
  left=topEdge=N;right=bottom=0
 }
 previous=t
 if(t<5.64)return
 const dt=t-13.68,pulse=E(dt/1.26),warm=E((dt-.22)/1.73)
 const breath=.967+.018*S(idle*1.41)+.012*C(idle*2.15+.6)+.012*S(idle*.79)
 glow(0,0,110,'#ffb25d',.29*warm*breath)
 g.drawImage(loom,-120,-120,240,240)
 for(let s of threads)if(t>s.time&&t<s.end&&s.tip){
   let [x,y]=s.tip;dot(x,y,s.width*.47,red);dot(x-.26,y-.32,.45,'#ffc091')
 }
 // Compute light propagation after the last stitch, before the first pulse.
 if(!finished&&t>=13.2)gild()
 if(!pulse)return
 if(dt<2.8)gleam(dt)
 local(0,0,0,1,()=>g.drawImage(halo,-120,-120,240,240),breath)
 for(let i=0;i<8;i++){
   let r=span[i],[x,y]=tip(i),arrival=dt-r*.0128
   let f=E(arrival/.43),spark=.21*E((arrival-.04)/.28)*(1-E((arrival-.33)/.5))
   let shimmer=.52+.084*S(i*4+idle*.95)+.072*C(i*2.1+idle*1.34)
   glow(x,y,13,gold,.215*f)
   flash(x,y,i%2?3.7:5.25,f*shimmer+spark)
 }
 for(let [x,y,j] of [[-20,-21.5,1],[20,21,3],[9.5,-11,5],[-10,11,6],[-14,-.5,7],[17,0,10]]){
   let a=.5+.3*S(idle*1.22+j)+.2*C(idle*1.64-j*2.2)
   flash(x,y,2.1+2.5*a,.50*warm*a*a*a)
 }
 glow(0,0,39,'#ffb353',.72*pulse*breath)
 glow(0,0,16,ivory,.82*pulse*breath)
 flash(0,0,5+19*pulse*breath,pulse*.92)
}
function render(t,idle=t){
 g.setTransform(cv.width/W,0,0,cv.height/H,0,0)
 let lit=E((t-14.44)/1.97)
 g.fillStyle='#061631';g.fillRect(0,0,W,H)
 let c=world(t,idle,lit)
 let size=(.938+.068*E((t-3.1)/10.38))*Math.min(1,.46+.54*sy)
 let y=sy*274+(1-sy)*96-7*E(t/12)
 let center=[X,y+size*hub[1]]
 for(let k=0;k<2;k++)ribbon(t,idle,k,c,center)
 local(X,y,0,size,()=>weave(t,idle))
 if(t<1.6){
  const f=1-E(t/1.26)
  glow(X,y,36,gold,.3*f);flash(X,y,7+S(idle*2),f)
 }
 for(let [x,j,z,phi] of snow){
  let h=(j+(5+z*20)*idle)%920-34
  let r=.29+z*1.25,dx=x-17+S(phi+idle*.6)*6-z*E(t/16)*18+1.6*C(phi+idle*(.64+.16*z))+S(.26*idle)*8
  g.globalAlpha=(.16+.38*z)*(.91+.09*S(idle*3+phi))
  if(z>.84)glow(dx,h*sy,r*1.85,'#fff6df',.9)
  else dot(dx,h*sy,r,ivory)
 }
 g.globalAlpha=1
 const opening=1-E(t/.98),end=E((t-16.82)/1.16)
 type('Полночь',116*sy,34,true,opening);type('Минск и Нижний Новгород',149*sy,17,false,opening)
 type('Коснись звезды',y+69*sy,20,true,opening)
 type('С Новым годом, котёнок',101*sy,28,true,end);type('Наша звезда',131*sy,18,false,end)
}

const motion=matchMedia('(prefers-reduced-motion: reduce)')
let at=0,clock=0,playing=false,raf,now=0,paused=false,dead=false
function tick(time){
 if(dead||paused||document.hidden||document.querySelector('#fork:not([hidden])'))return
 let dt=now?Math.max(0,Math.min(.1,(time-now)/1000)):0
 now=time;clock+=dt
 const previous=at
 if(playing)at=motion.matches?18:Math.min(18,at+dt)
 if(previous<13.15&&at>=13.15)cue(1,800)
 render(at,motion.matches?0:clock)
 if(previous<18&&at===18)done()
 if(!motion.matches)raf=requestAnimationFrame(tick)
}
function resume(){
 cancelAnimationFrame(raf);now=0;tick(performance.now())
}
function fit(){
 if(dead||!cv.clientWidth||!cv.clientHeight)return
 resize();resume()
}
const sizes=new ResizeObserver(fit)
sizes.observe(cv)
const layers=new MutationObserver(records=>{
 if(records.some(r=>r.target.id==='fork'))resume()
})
layers.observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']})
document.addEventListener('visibilitychange',resume)
motion.addEventListener('change',resume)
fit()
return {
 play(){playing=true;at=0;cue(.78,2400);resume()},
 pause(value){paused=value;resume()},
 destroy(){
  dead=true;cancelAnimationFrame(raf);sizes.disconnect();layers.disconnect()
  motion.removeEventListener('change',resume)
  document.removeEventListener('visibilitychange',resume)
  loom.width=loom.height=halo.width=halo.height=cv.width=cv.height=1
 }
}
}
