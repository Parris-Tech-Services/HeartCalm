// Render a single finite media track so Android can play it without JS timers.
// No silent keep-alive: only the user's selected audible cues are rendered.
export const RATE=24000;
export const VOICES=['naomy','kaia','mick'];
export const PHRASES=['in','hold','out'];
export function voicePath(voice,phase,variant=0){
 if(!VOICES.includes(voice)||!PHRASES.includes(phase)||![0,1].includes(variant))throw Error('Unknown voice cue');
 return './audio/breath/'+voice+'-'+phase+(voice==='naomy'&&variant===0?'':'-'+variant)+'.mp3';
}
export function cueVariant(mode,cycle){
 if(mode==='classic')return 0;
 if(mode==='sparse')return cycle%2===0?Math.floor(cycle/2)%2:null;
 if(mode==='minimal')return cycle%3===0?Math.floor(cycle/3)%2:null;
 return cycle%2;
}
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
export function phaseAt(phases,elapsed){
 const cycle=phases.reduce((n,p)=>n+p[1],0);
 const t=Math.max(0,elapsed)%cycle;let start=0;
 for(let i=0;i<phases.length;i++){const [type,duration]=phases[i];if(t<start+duration)return {type,index:i,left:duration-(t-start),serial:Math.floor(Math.max(0,elapsed)/cycle)*phases.length+i};start+=duration;}
 return {type:phases[0][0],index:0,left:phases[0][1],serial:0};
}
export function renderTrack(phases,total,settings,voices={},rate=RATE){
 if(!Number.isFinite(total)||total<=0||total>1800)throw Error('Invalid session length');
 const count=Math.round(total*rate), buffer=new ArrayBuffer(44+count*2),v=new DataView(buffer);
 const tag=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));};
 tag(0,'RIFF');v.setUint32(4,36+count*2,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,count*2,true);
 const sound=settings.chime&&settings.soundStyle!=='silent', sv=clamp(settings.soundVolume/100)*.12, vv=settings.voice?clamp(settings.voiceVolume/100)*.7:0;
 let pos=0,phase=0;
 while(pos<count){
  const cycle=Math.floor(phase/phases.length),variant=cueVariant(settings.voiceMode,cycle);
  const [type,secs]=phases[phase++%phases.length],len=Math.min(count-pos,Math.round(secs*rate)),style=settings.soundStyle;
  const bank=voices[type],clip=variant===null?null:Array.isArray(bank)?bank[variant]:bank;
  if(len<=0)throw Error('Invalid phase');
  let noise=0,angle=0;const dur=style==='chime'?Math.min(1.1,secs):secs;
  for(let i=0;i<len;i++){
   const t=i/rate;let sample=0;
   if(sound&&sv&&t<dur&&(type!=='hold'||style==='original')){
    const env=Math.min(1,t/.35,(dur-t)/.35),progress=t/dur;
    if(style==='air'||style==='ocean'){
     const lo=style==='ocean'?180:350,hi=style==='ocean'?450:950;
     const freq=type==='in'?lo+(hi-lo)*progress:hi-(hi-lo)*progress;
     const a=1-Math.exp(-2*Math.PI*freq/rate);noise+=a*((Math.random()*2-1)-noise);sample=noise*sv*env*1.6;
    }else{
     const lo=style==='original'?320:174,hi=style==='original'?480:232;
     const freq=style==='chime'||type==='hold'?lo:type==='in'?lo+(hi-lo)*progress:hi-(hi-lo)*progress;
     angle+=2*Math.PI*freq/rate;sample=Math.sin(angle)*sv*env;
    }
   }
   if(vv&&clip&&i<clip.length)sample+=clip[i]*vv*Math.min(1,(len-i)/Math.max(1,rate*.03));
   const endFade=Math.min(1,(count-pos-i)/Math.max(1,rate*.03));
   v.setInt16(44+(pos+i)*2,Math.round(Math.max(-1,Math.min(1,sample*endFade))*32767),true);
  }
  pos+=len;
 }
 return buffer;
}
export async function loadVoiceClips(voice='naomy'){
 const Context=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
 if(!Context)throw Error('Audio decoding unavailable');
 const ctx=new Context(1,1,RATE);
 const pairs=await Promise.all(PHRASES.map(async p=>{
  const variants=await Promise.all([0,1].map(async i=>{
   const res=await fetch(voicePath(voice,p,i));if(!res.ok)throw Error('Missing voice clip');
   const clip=await ctx.decodeAudioData(await res.arrayBuffer());
   return clip.getChannelData(0);
  }));return [p,variants];
 }));
 return Object.fromEntries(pairs);
}
