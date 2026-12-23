export default async function handler(req,res){
  const {APP_PASSWORD,GEMINI_API_KEY,GEMINI_MODEL='gemini-3.5-flash-lite'}=process.env;
  if(!APP_PASSWORD||req.headers['x-app-password']!==APP_PASSWORD)return res.status(401).json({error:'Wrong or missing app password.'});
  if(req.method!=='POST')return res.status(405).json({error:'Use POST.'});
  const {prompt}=req.body||{};
  const modelsToTry=[GEMINI_MODEL,'gemini-3.5-flash-lite','gemini-3.1-flash-lite'].filter((m,i,a)=>a.indexOf(m)===i);
  let lastError='The AI reply could not be read. Try again.';
  for(const model of modelsToTry){
    try{
      const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':GEMINI_API_KEY},signal:AbortSignal.timeout(25000),body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',thinkingConfig:{thinkingLevel:'LOW'}}})});
      const j=await r.json();
      if(r.status===503){lastError='Gemini: '+(j.error?.message||r.status);continue;}
      if(!r.ok)return res.status(502).json({error:'Gemini: '+(j.error?.message||r.status)});
      const text=j.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text||'').join('');
      return res.status(200).json(JSON.parse(text));
    }catch(err){
      lastError=err.name==='TimeoutError'?'The AI took too long to reply. Try again.':'The AI reply could not be read. Try again.';
    }
  }
  return res.status(502).json({error:lastError});
}
