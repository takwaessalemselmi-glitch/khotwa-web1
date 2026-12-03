const API="http://localhost:3001";
async function api(path,method="GET",body){
  const r=await fetch(API+path,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw new Error("غلطة "+r.status);
  return r.json();
}
const fail=e=>{
  if(e)console.error(e);
  const net=!e||/fetch|network|load failed/i.test(e.message||"");
  document.querySelector("main").insertAdjacentHTML("afterbegin",net?`<p class="card err">ما نجمناش نوصلو للـAPI. شغّل <code>npm run api</code> في terminal، وبعد عاود حمّل الصفحة.</p>`:`<p class="card err">صارت غلطة في الصفحة (${esc(e.message)}). حلّ الـconsole (F12) باش تشوف التفاصيل.</p>`);
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LV={bac:"الباك",prepa:"التحضيرية",licence:"الإجازة"};
const daysLeft=iso=>Math.ceil((new Date(iso+"T23:59:59")-new Date())/864e5);
const pct=(lists,progs)=>{const t=lists.reduce((a,c)=>a+c.steps.length,0),d=progs.reduce((a,p)=>a+p.done.length,0);return t?Math.min(100,Math.round(100*d/t)):0};
const CATN={etranger:"القراية في الخارج",ingenieur:"من الإجازة للهندسة",securite:"مناظرات الأمن"};
const bd=s=>`<bdi>${s}</bdi>`;
const left=d=>d===0?"اليوم":d===1?"غدوة":"باقي "+(d===2?"يومين":d+" "+(d<=10?"أيام":"يوم"));
const readMin=t=>{const m=Math.max(1,Math.round(t.body.join(" ").split(/\s+/).length/180));return m===1?"دقيقة وحدة":m===2?"دقيقتين":m+" دقايق"};
