const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');
const root=document.documentElement,body=document.body,play=document.querySelector('#play'),orb=document.querySelector('#orb');
let W,H,dpr,mouse={x:.67,y:.42},playing=false,t=0,accent='#a5ff3f',audio,osc,gain;
function resize(){dpr=Math.min(devicePixelRatio,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
addEventListener('pointermove',e=>{mouse.x=e.clientX/W;mouse.y=e.clientY/H});
function hex(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function draw(){t+=playing?.018:.006;ctx.clearRect(0,0,W,H);ctx.lineWidth=1;
  for(let j=0;j<16;j++){ctx.beginPath();const base=H*(.18+j*.048);for(let x=0;x<=W;x+=12){const dx=x/W-mouse.x,amp=(playing?30:13)*(1+Math.exp(-dx*dx*10)*mouse.y);const y=base+Math.sin(x*.012+t*3+j*.43)*amp+Math.cos(x*.004-t+j)*9;ctx.lineTo(x,y)}ctx.strokeStyle=hex(accent,.04+j*.006);ctx.stroke()}
  const gx=W*mouse.x,gy=H*mouse.y,g=ctx.createRadialGradient(gx,gy,0,gx,gy,280);g.addColorStop(0,hex(accent,playing?.16:.08));g.addColorStop(1,hex(accent,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  requestAnimationFrame(draw)}draw();
function startAudio(){audio??=new (window.AudioContext||window.webkitAudioContext)();if(osc)return;osc=audio.createOscillator();gain=audio.createGain();osc.type='sine';osc.frequency.value=55;gain.gain.value=.018;osc.connect(gain).connect(audio.destination);osc.start()}
function toggle(){playing=!playing;body.classList.toggle('playing',playing);document.querySelector('.play-label').textContent=playing?'暂停声场':'启动声场';document.querySelector('.play-icon').textContent=playing?'Ⅱ':'▶';if(playing){startAudio();audio.resume();gain.gain.setTargetAtTime(.025,audio.currentTime,.15)}else if(gain){gain.gain.setTargetAtTime(0,audio.currentTime,.1)}}
play.onclick=orb.onclick=toggle;
const bars=[...document.querySelectorAll('.meter span')];setInterval(()=>{bars.forEach((b,i)=>b.style.height=`${playing?18+Math.random()*78:8+Math.sin(t*4+i)*5}%`);document.querySelector('#latency').textContent=10+Math.floor(Math.random()*7)},130);
document.querySelectorAll('.mood').forEach(btn=>btn.onclick=()=>{document.querySelector('.mood.active').classList.remove('active');btn.classList.add('active');accent=btn.dataset.color;root.style.setProperty('--acid',accent);orb.querySelector('span').textContent=btn.dataset.bpm;if(osc)osc.frequency.setTargetAtTime(45+Number(btn.dataset.bpm)/4,audio.currentTime,.1)});
document.querySelector('#randomize').onclick=()=>{const moods=[...document.querySelectorAll('.mood')];moods[Math.floor(Math.random()*moods.length)].click();document.querySelector('#key').textContent=['F MINOR','C DORIAN','A PHRYGIAN','E MAJOR'][Math.floor(Math.random()*4)]};
setInterval(()=>document.querySelector('#clock').textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false}),1000);
