const DIRECT = false; // build-static enables explicitly in a deployment
const pending = new WeakMap();
const TRACK = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_id"];
const PRIVATE_DERIVED = new Set(["resumo_cenario","leituras_diagnostico"]);
export function directIntakeEnabled() { return DIRECT; }
export function addLeadHoneypot(form) {
  if (!DIRECT || form.querySelector('[name="_hirayama_check"]')) return;
  const bait=document.createElement("input");
  bait.name="_hirayama_check";
  bait.type="text";
  bait.hidden=true;
  bait.tabIndex=-1;
  bait.autocomplete="off";
  bait.setAttribute("aria-hidden","true");
  form.append(bait);
}
export function prepareLead(data, formId, location) {
  const fields=Object.create(null);
  for(const [key,value] of data.entries()) {
    if (key.startsWith("_") || PRIVATE_DERIVED.has(key) || typeof value!=="string") continue;
    if (!Object.hasOwn(fields,key)) fields[key]=value;
    else if (Array.isArray(fields[key])) fields[key].push(value);
    else fields[key]=[fields[key],value];
  }
  fields.pagina=location.pathname.slice(0,300);
  for(const k of TRACK) {
    const value=new URLSearchParams(location.search).get(k);
    if(value) fields[k]=value.slice(0,300);
  }
  return {formId,fields,honeypot:String(data.get("_hirayama_check")??"")};
}
export function createDirectSender({fetchImpl=globalThis.fetch,createId=()=>crypto.randomUUID(),location=globalThis.location,state=pending}={}) {
  return async function submit(form,data,formId) {
    const payload=prepareLead(data,formId,location);
    const signature=JSON.stringify(payload);
    let entry=state.get(form);
    if(!entry||entry.signature!==signature){
      entry={signature,id:createId()};
      state.set(form,entry);
    }
    const response=await fetchImpl("/api/hirayama-lead",{
      method:"POST", headers:{Accept:"application/json","Content-Type":"application/json"},
      body:JSON.stringify({...payload,submissionId:entry.id})
    });
    if(response.status===429){
      const raw=response.headers.get("retry-after")||"";
      const retry=/^\d{1,3}$/.test(raw)?Math.min(300,Math.max(1,Number(raw))):10;
      throw new Error("HIRAYAMA_RATE_LIMIT:"+retry);
    }
    if(!response.ok||!(await response.json()).accepted) throw new Error("Lead storage not confirmed");
    state.delete(form);
  };
}
const directSend=createDirectSender();
export async function submitQuote(form,data,formId){
  if(DIRECT) return directSend(form,data,formId);
  const response=await fetch(form.action,{method:"POST",body:data,headers:{Accept:"application/json"}});
  if(!response.ok) throw new Error("Form service request failed");
}
export function quoteErrorMessage(error) {
  const match=String(error?.message??"").match(/^HIRAYAMA_RATE_LIMIT:(\d+)$/);
  return match ? "Muitos envios em pouco tempo. Aguarde "+match[1]+" segundos e tente de novo."
    : "Não foi possível enviar o formulário agora. Tente novamente ou fale pelo WhatsApp.";
}
