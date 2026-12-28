import {mkdir,writeFile,access} from 'node:fs/promises';
const dir=new URL('../audio/breath/',import.meta.url);await mkdir(dir,{recursive:true});
const cues={in:'Breathe in.',hold:'Hold gently.',out:'Breathe out.'};
for(const provider of ['naomy','cartesia']){
 const key=provider==='naomy'?process.env.ELEVENLABS_API_KEY:process.env.CARTESIA_API_KEY;
 if(!key||(provider==='cartesia'&&!process.env.CARTESIA_VOICE_ID))continue;
 for(const [phase,text] of Object.entries(cues)){
  const file=new URL(provider+'-'+phase+'.mp3',dir);try{await access(file);continue}catch{}
  const eleven=provider==='naomy';const url=eleven?'https://api.elevenlabs.io/v1/text-to-speech/2oKmj8Mq72d27JWiLtSX?output_format=mp3_44100_128':'https://api.cartesia.ai/tts/bytes';
  const headers=eleven?{'xi-api-key':key,'Content-Type':'application/json'}:{'X-API-Key':key,'Cartesia-Version':'2025-04-16','Content-Type':'application/json'};
  const body=eleven?{text,model_id:'eleven_multilingual_v2',voice_settings:{stability:0.7,similarity_boost:0.75}}:{model_id:'sonic-3',transcript:text,voice:{mode:'id',id:process.env.CARTESIA_VOICE_ID},output_format:{container:'mp3',sample_rate:44100,bit_rate:128000},language:'en'};
  const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(body)});if(!res.ok)throw Error(provider+' '+phase+' HTTP '+res.status);const buf=Buffer.from(await res.arrayBuffer());if(buf.length<200||!res.headers.get('content-type')?.includes('audio'))throw Error('Invalid audio');await writeFile(file,buf);console.log('Saved '+provider+' '+phase);
 }
}
