const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),motion=document.querySelector('#motion')
ctx.setTransform(2,0,0,2,700,700)
const pi=Math.PI,rad=pi/180,R=240,tilt=12*rad
let angle=13,clock=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,last=0
const sites=[[-74,41],[-43,-23],[-1,52],[3,6],[37,-1],[28,-26],[78,19],[31,30],[55,55],[-17,15],[-58,-6]]
function project(lon,lat){
 const a=(lon-angle)*rad,b=lat*rad,z=Math.cos(a)*Math.cos(b),y=Math.sin(b)
 return [R*Math.sin(a)*Math.cos(b),R*(Math.sin(tilt)*z-Math.cos(tilt)*y),Math.cos(tilt)*z+Math.sin(tilt)*y]
}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fillStyle=color;ctx.fill()}
function orbit(rx,ry,rot,alpha){ctx.beginPath();ctx.ellipse(0,0,rx,ry,rot,0,2*pi);ctx.strokeStyle='rgba(121,100,221,'+alpha+')';ctx.lineWidth=.8;ctx.stroke()}
function render(){
 ctx.clearRect(-350,-350,700,700)
 orbit(266,266,0,.2);ctx.setLineDash([1.5,5]);orbit(282,282,0,.33);ctx.setLineDash([])
 for(let i=0;i<152;i++){
 let a=i*2.4,d=250+72*(.5+.5*Math.sin(i*17))
 dot(d*Math.cos(a),d*Math.sin(a),i%15===0?2.8:.95,'#9178ea66')}
 const rotations=[-.48,.56,-1.32]
 rotations.forEach(a=>orbit(319,134,a,.32))
 let g=ctx.createRadialGradient(-89,-95,10,-35,-47,300)
 ;['#ffffff','#f7f6ff','#e7e5ff','#c7c2fc','#a69af8'].forEach((c,i)=>g.addColorStop([0,.46,.75,.92,1][i],c))
 ctx.shadowBlur=82;ctx.shadowColor='#8169eb60';ctx.shadowOffsetY=23;dot(0,0,R,g);ctx.shadowBlur=ctx.shadowOffsetY=0
 ctx.save();ctx.clip()
 ctx.beginPath()
 for(let i=-180;i<180;i+=15){
 for(let axis=0;axis<2;axis++){
 let was=false
 if(axis&&Math.abs(i)>=90)continue
 for(let j=axis?-180:-90;j<=(axis?180:90);j+=2){
 let [x,y,z]=axis?project(j,i):project(i,j)
 if(z>0&&was)ctx.lineTo(x,y);else ctx.moveTo(x,y)
 was=z>0
 }
 }}
 ctx.strokeStyle='#887add26';ctx.lineWidth=.55;ctx.stroke()
 let colors=['#6750dd','#735de5','#8874f0','#9d8cf6','#b1a3ff']
 for(let i=0;i<land.length;i+=2){
 let [x,y,z]=project(land[i],land[i+1]);if(z<0)continue
 let c=Math.min(4,Math.max(0,Math.floor(1.25+(1-z)*2.6-(x+y)/240+Math.sin(i)*.58)))
 dot(x,y,1.19*(.55+.45*Math.sqrt(z)),colors[c])
 }
 ctx.restore();orbit(R,R,0,.28)
 rotations.forEach((a,i)=>{
 ctx.beginPath();ctx.ellipse(0,0,319,134,a,0,pi);ctx.strokeStyle='#a491f899';ctx.lineWidth=.85;ctx.stroke()
 let t=(clock*.17+i*1.98)%(2*pi),x=319*Math.cos(t),y=134*Math.sin(t)
 if(t<pi||Math.hypot(x,y)>R)dot(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),3.4,'#8772eb')
 })
 let nodes=sites.map(p=>project(...p))
 ;[[0,2],[0,3],[1,3],[2,3],[2,7],[3,4],[4,6],[3,5],[7,6],[2,8],[3,9],[4,5],[10,9],[7,4],[1,5],[6,8]].forEach(([i,j],n)=>{
 let [x,y,z]=nodes[i],[a,b,c]=nodes[j];if(z<0||c<0)return
 let h=(x+a)/2+(b-y)*.16,k=(y+b)/2-Math.hypot(a-x,b-y)*.42
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(h,k,a,b);ctx.lineWidth=1.15;ctx.strokeStyle='#6541e9a8';ctx.stroke()
 let t=(clock*.24+n*.37)%1,u=1-t
 dot(x*u*u+2*h*t*u+a*t*t,y*u*u+2*k*t*u+b*t*t,1.85,'#fff')
 })
 nodes.forEach(([x,y,z],i)=>{if(z<=0)return
 dot(x,y,12+Math.sin(clock*2+i)*2,'#6044ff30');dot(x,y,7,'#fff');dot(x,y,5,'#5935ed')})
}
function loop(time){if(time-last>40){if(playing&&!drag){let dt=Math.min(60,time-last)/1000;clock+=dt;angle+=Math.cos(clock*.16)*dt*1.8;render()}last=time}requestAnimationFrame(loop)}
canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag){angle=drag[1]-(e.clientX-drag[0])*.32;render()}}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?10:-10;render()}}
function update(){motion.title=playing?'Pause animation':'Play animation';motion.setAttribute('aria-label',motion.title);motion.querySelector('path').setAttribute('d',playing?'M7 5v10m6-10v10':'M6 4l9 6-9 6Z')}
motion.onclick=()=>{playing=!playing;update()}
update();render();requestAnimationFrame(loop)
