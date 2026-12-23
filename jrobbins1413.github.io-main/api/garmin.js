// Garmin slot. Add GARMIN_PERSONAL_API_KEY in Vercel when you are ready.
export default async function handler(req,res){
  const {APP_PASSWORD,GARMIN_PERSONAL_API_KEY:key}=process.env;
  if(!APP_PASSWORD||req.headers['x-app-password']!==APP_PASSWORD)return res.status(401).json({error:'Wrong or missing app password.'});
  if(!key)return res.status(200).json({connected:false});
  const r=await fetch('https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token',{method:'POST',headers:{Authorization:'ApiKey '+key}});
  if(!r.ok)return res.status(200).json({connected:false});
  // NEXT STEP: use the access token from this response to call the data endpoints in
  // https://developer.garmin.com/gc-developer-program/personal/swagger-docs
  // then return data:{sleep,recovery,strain,hrv,restingHr,steps,sleepTime}
  res.status(200).json({connected:true});
}
