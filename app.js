const $=(selector,scope=document)=>scope.querySelector(selector);
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
const canvas=$('#scene');
const ctx=canvas.getContext('2d',{alpha:true});
const root=document.documentElement;
const body=document.body;
const prefersReducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

const state={width:0,height:0,dpr:1,time:0,playing:false,accent:'#a5ff3f',pointer:{x:.67,y:.42,targetX:.67,targetY:.42},audio:null,analyser:null,nodes:[],particles:[]};

function hexToRgba(hex,alpha){const value=parseInt(hex.slice(1),16);return `rgba(${value>>16},${value>>8&255},${value&255},${alpha})`}
function resize(){state.dpr=Math.min(devicePixelRatio||1,2);state.width=innerWidth;state.height=innerHeight;canvas.width=state.width*state.dpr;canvas.height=state.height*state.dpr;ctx.setTransform(state.dpr,0,0,state.dpr,0,0);createParticles()}
function createParticles(){const count=Math.min(90,Math.max(34,Math.floor(state.width/18)));state.particles=Array.from({length:count},(_,index)=>({x:(index*97%count)/count,y:(index*53%count)/count,size:.4+(index%5)*.24,depth:.2+(index%7)/8,phase:index*.73}))}

function drawGrid(){const horizon=state.height*.56;ctx.save();ctx.strokeStyle=hexToRgba(state.accent,.045);ctx.lineWidth=1;for(let row=0;row<14;row++){const p=row/13;const y=horizon+(state.height-horizon)*p*p;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(state.width,y);ctx.stroke()}for(let column=-10;column<=10;column++){ctx.beginPath();ctx.moveTo(state.width*.5+column*14,horizon);ctx.lineTo(state.width*.5+column*state.width*.12,state.height);ctx.stroke()}ctx.restore()}
function drawParticles(){ctx.save();for(const particle of state.particles){const drift=Math.sin(state.time*.35+particle.phase)*12*particle.depth;const x=particle.x*state.width+drift;const y=(particle.y*state.height+state.time*5*particle.depth)%state.height;ctx.fillStyle=hexToRgba(state.accent,.08+particle.depth*.16);ctx.shadowColor=state.accent;ctx.shadowBlur=particle.depth*8;ctx.fillRect(x,y,particle.size,particle.size)}ctx.restore()}
function drawField(){const pointerX=state.width*state.pointer.x;const pointerY=state.height*state.pointer.y;for(let layer=0;layer<18;layer++){ctx.beginPath();const base=state.height*(.16+layer*.043);for(let x=-12;x<=state.width+12;x+=12){const distance=x/state.width-state.pointer.x;const focus=Math.exp(-distance*distance*10);const amplitude=(state.playing?31:12)*(1+focus*state.pointer.y);const depth=layer/18;const y=base+Math.sin(x*.011+state.time*3+layer*.44)*amplitude+Math.cos(x*.004-state.time+layer)*8+focus*Math.sin(state.time*2+layer)*15;ctx.lineTo(x,y)}ctx.strokeStyle=hexToRgba(state.accent,.028+layer*.0055);ctx.lineWidth=.7+layer*.035;ctx.stroke()}const glow=ctx.createRadialGradient(pointerX,pointerY,0,pointerX,pointerY,state.playing?330:240);glow.addColorStop(0,hexToRgba(state.accent,state.playing?.17:.07));glow.addColorStop(.35,hexToRgba(state.accent,state.playing?.05:.02));glow.addColorStop(1,hexToRgba(state.accent,0));ctx.fillStyle=glow;ctx.fillRect(0,0,state.width,state.height)}
function render(){state.time+=prefersReducedMotion?0:state.playing?.018:.005;state.pointer.x+=(state.pointer.targetX-state.pointer.x)*.07;state.pointer.y+=(state.pointer.targetY-state.pointer.y)*.07;ctx.clearRect(0,0,state.width,state.height);drawParticles();drawGrid();drawField();requestAnimationFrame(render)}

function createAudio(){if(state.audio)return;const AudioContext=window.AudioContext||window.webkitAudioContext;state.audio=new AudioContext();const master=state.audio.createGain();const filter=state.audio.createBiquadFilter();const analyser=state.audio.createAnalyser();master.gain.value=0;filter.type='lowpass';filter.frequency.value=420;filter.Q.value=6;analyser.fftSize=64;filter.connect(analyser).connect(master).connect(state.audio.destination);[55,82.5].forEach((frequency,index)=>{const oscillator=state.audio.createOscillator();const gain=state.audio.createGain();oscillator.type=index?'triangle':'sine';oscillator.frequency.value=frequency;gain.gain.value=index?.06:.13;oscillator.connect(gain).connect(filter);oscillator.start();state.nodes.push({oscillator,gain})});state.master=master;state.filter=filter;state.analyser=analyser;state.frequencyData=new Uint8Array(analyser.frequencyBinCount)}
function setPlaying(next){state.playing=next;body.classList.toggle('playing',next);$('.play-label').textContent=next?'暂停声场':'启动声场';$('.play-icon').textContent=next?'Ⅱ':'▶';$('#orb').setAttribute('aria-pressed',String(next));if(next){createAudio();state.audio.resume();state.master.gain.setTargetAtTime(.12,state.audio.currentTime,.18)}else if(state.master){state.master.gain.setTargetAtTime(0,state.audio.currentTime,.1)}}
function applyMood(button){$('.mood.active')?.classList.remove('active');button.classList.add('active');state.accent=button.dataset.color;root.style.setProperty('--acid',state.accent);$('#orb span').textContent=button.dataset.bpm;$('#key').textContent=button.dataset.key;if(state.audio){const bpm=Number(button.dataset.bpm);state.nodes[0].oscillator.frequency.setTargetAtTime(40+bpm/5,state.audio.currentTime,.15);state.nodes[1].oscillator.frequency.setTargetAtTime(60+bpm/3,state.audio.currentTime,.15);state.filter.frequency.setTargetAtTime(220+bpm*2.2,state.audio.currentTime,.15)}}

addEventListener('resize',resize);
addEventListener('pointermove',event=>{state.pointer.targetX=event.clientX/state.width;state.pointer.targetY=event.clientY/state.height;root.style.setProperty('--mx',`${event.clientX}px`);root.style.setProperty('--my',`${event.clientY}px`);$('#coordinates').textContent=`X ${String(Math.round(state.pointer.targetX*100)).padStart(3,'0')} / Y ${String(Math.round(state.pointer.targetY*100)).padStart(3,'0')}`;const cursor=$('.cursor');cursor.style.left=`${event.clientX}px`;cursor.style.top=`${event.clientY}px`});
$('#play').addEventListener('click',()=>setPlaying(!state.playing));
$('#orb').addEventListener('click',()=>setPlaying(!state.playing));
$$('.mood').forEach(button=>button.addEventListener('click',()=>applyMood(button)));
$('#randomize').addEventListener('click',()=>{const moods=$$('.mood');applyMood(moods[Math.floor(Math.random()*moods.length)])});
setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false});$('#latency').textContent=10+Math.floor(Math.random()*7)},1000);

const bars=$$('.meter span');
function updateMeter(){let levels=null;if(state.playing&&state.analyser){state.analyser.getByteFrequencyData(state.frequencyData);levels=state.frequencyData}bars.forEach((bar,index)=>{const audioLevel=levels?levels[index%levels.length]/255:0;const idle=8+Math.sin(state.time*4+index)*4;bar.style.height=`${state.playing?Math.max(14,audioLevel*92):idle}%`});setTimeout(updateMeter,120)}

resize();updateMeter();render();
