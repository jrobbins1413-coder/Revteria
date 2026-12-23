// Calls your own server functions. The app password is kept only in this browser.
const KEY='app-password';
export async function api(path,body,ask){
  const send=()=>fetch(path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-app-password':localStorage.getItem(KEY)||''},body:body&&JSON.stringify(body)});
  let r=await send();
  if(r.status===401&&ask){localStorage.setItem(KEY,window.prompt('App password')||'');r=await send();}
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||'Request failed ('+r.status+')');
  return j;
}
