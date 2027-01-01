// Two independent filtered noise bands share a slowly changing tide.
export function shoreline(){
 const ctx=new (window.AudioContext||window.webkitAudioContext)()
 const master=ctx.createGain()
 master.gain.value=0
 master.connect(ctx.destination)
 for(const [freq,period,volume,pan] of [[610,9.8,.29,-.38],[1280,6.5,.13,.42]]){
  const buffer=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),panner=ctx.createStereoPanner()
  src.buffer=buffer;src.loop=true;filter.frequency.value=freq;filter.Q.value=-4;gain.gain.value=volume;panner.pan.value=pan
  src.connect(filter).connect(gain).connect(panner).connect(master)
  const swell=ctx.createOscillator(),amount=ctx.createGain()
  swell.frequency.value=1/period;amount.gain.value=volume*.8;swell.connect(amount).connect(gain.gain)
  const foam=ctx.createGain();foam.gain.value=freq*.49;swell.connect(foam).connect(filter.frequency)
  src.start();swell.start()
 }
 let timer
 return {async toggle(on){clearTimeout(timer);if(on)await ctx.resume()
 master.gain.setTargetAtTime(on?.56:0,ctx.currentTime,on?.45:.09)
 if(!on)timer=setTimeout(()=>ctx.suspend(),600)},close(){clearTimeout(timer);ctx.close()}}
}
