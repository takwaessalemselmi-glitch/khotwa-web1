const $=s=>document.querySelector(s);
const IC={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 news:'<path d="M5 4h12a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H6a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 arrow:'<path d="M19 12H5m6-6-6 6 6 6"/>',
 chevL:'<path d="m15 6-6 6 6 6"/>',chevR:'<path d="m9 6 6 6-6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const ic=(n,c="ic")=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1Q14.5 9.5 23 12Q14.5 14.5 12 23Q9.5 14.5 1 12Q9.5 9.5 12 1Z"/></svg>';
function confirmBox({icon="🚪",title,text,yes,no="إلغاء",danger=true}){
  return new Promise(res=>{
    const m=document.createElement("div");m.className="modal";
    m.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="m-ic">${icon}</div><h3>${title}</h3><p class="muted">${text}</p><div class="m-btns"><button class="btn ${danger?"red":""}" data-v="1">${yes}</button><button class="btn sec" data-v="0">${no}</button></div></div>`;
    const key=e=>{if(e.key==="Escape")close(false)};
    const close=v=>{document.removeEventListener("keydown",key);m.remove();res(v)};
    m.onclick=e=>{if(e.target===m)return close(false);const b=e.target.closest("[data-v]");if(b)close(b.dataset.v==="1")};
    document.addEventListener("keydown",key);document.body.append(m);m.querySelector('[data-v="0"]').focus();
  });
}
(()=>{
  if(document.body.classList.contains("auth"))return;
  const h0=location.pathname.split("/").pop()||"index.html",here=h0==="domaine.html"?"niveau.html":h0,me=Auth.me,main=$("main"),b=document.body;
  const L=[["index.html","الرئيسية","home"],["niveau.html","المستوى","compass"],["papiers.html","الأوراق","folder","nb-docs"],["actualites.html","الأخبار","news","nb-news"],["astuces.html","النصائح","bulb","nb-tips"],["dashboard.html","حسابي","user"]];
  const nav=L.map(([f,t,i,id])=>`<a href="${f}"${f===here?' class="active" aria-current="page"':""}><span class="nl">${ic(i)}<span>${t}</span></span>${id?`<span class="nb hidden" id="${id}"></span>`:""}</a>`).join("");
  const user=me?`<div class="sb-user"><div class="su-row"><span class="avatar">🎓</span><div><p class="su-name">${esc(me.prenom)} ${esc(me.nom)}</p><p class="su-sub">${LV[me.level]} • تونس</p></div></div></div>`
   :`<div class="sb-user"><p class="su-name">ما عندكش حساب؟</p><p class="su-sub">اعمل حساب باش تحفظ تقدّمك ونتائجك.</p><a class="btn full" href="inscription.html">سجّل توا</a></div>`;
  const shell=document.createElement("div");shell.className="app";
  shell.innerHTML=`<div class="backdrop hidden" id="bd"></div>
  <aside class="sidebar" id="sb"><div class="sb-top"><div style="display:flex;justify-content:space-between;align-items:flex-start"><a class="brand" href="index.html" aria-label="خطوة، الصفحة الرئيسية"><span class="lg">${STAR}</span><span><b>خطوة</b><small>منصة الطالب التونسي</small></span></a><button class="iconbtn sb-close" id="sbc" aria-label="سكّر القائمة">${ic("x")}</button></div><nav class="navl" aria-label="القائمة الرئيسية">${nav}</nav></div>${user}</aside>
  <div class="workspace"><header class="topbar"><div class="tb-l"><button class="iconbtn burger" id="burger" aria-label="حلّ القائمة">${ic("menu")}</button><div><h2>${b.dataset.title||""}</h2><p class="sub tb-sub">${b.dataset.sub||""}</p></div></div>
  <div class="tb-r"><form class="gsearch" id="gs" role="search">${ic("search")}<input type="search" id="gq" placeholder="لوّج على عرض ولا منحة…" aria-label="لوّج على عرض ولا منحة"></form>
  <div class="bellw${me?"":" hidden"}"><button class="iconbtn" id="bell" aria-label="الإشعارات">${ic("bell")}<span class="bdot hidden" id="bdot"></span></button>
  <div class="notif hidden" id="nd"><div class="nh"><span>الإشعارات والتنبيهات</span><button id="mr">علّم الكل كمقروء</button></div><div id="nl"><p class="muted">نحضّر في التنبيهات…</p></div></div></div></div></header></div>`;
  b.prepend(shell);
  const ws=shell.querySelector(".workspace");ws.append(main);
  const f=document.createElement("footer");f.textContent="خطوة، مشروع ويب 2026/2027. المعلومات المعروضة أمثلة، لازم تتأكد منها في المواقع الرسمية.";ws.append(f);
  const sb=$("#sb"),bk=$("#bd"),side=o=>{sb.classList.toggle("open",o);bk.classList.toggle("hidden",!o)};
  $("#burger").onclick=()=>side(true);$("#sbc").onclick=()=>side(false);bk.onclick=()=>side(false);
  $("#gs").onsubmit=e=>{e.preventDefault();location.href="actualites.html?q="+encodeURIComponent($("#gq").value.trim())};
  const nd=$("#nd");$("#bell").onclick=e=>{e.stopPropagation();nd.classList.toggle("hidden")};
  document.addEventListener("click",e=>{if(!nd.contains(e.target))nd.classList.add("hidden")});
  (async()=>{
    try{
      const [news,ck,tips]=await Promise.all([api("/news"),api("/checklists"),api("/tips")]);
      const open=news.filter(n=>daysLeft(n.deadline)>=0).sort((a,c)=>a.deadline.localeCompare(c.deadline));
      if(open.some(n=>daysLeft(n.deadline)<=7)){const x=$("#nb-news");x.textContent="عاجل";x.className="nb red"}
      if(!me)return;
      const items=open.slice(0,4),key=items.map(n=>n.id).join(",");
      $("#nl").innerHTML=items.map(n=>{const d=daysLeft(n.deadline);return `<div class="ni${d<=7?" red":""}"><i></i><div><b>${n.title}</b><span>آخر أجل : ${bd(n.deadline)} (${left(d)})</span></div></div>`}).join("")||`<p class="muted">ما فماش آجال قريبة.</p>`;
      if(items.length&&localStorage.getItem("khotwa_seen")!==key)$("#bdot").classList.remove("hidden");
      $("#mr").onclick=()=>{localStorage.setItem("khotwa_seen",key);$("#bdot").classList.add("hidden")};
      if(me){
        const pr=await api("/progress?userId="+me.id),tot=ck.reduce((a,c)=>a+c.steps.length,0),dn=pr.reduce((a,p)=>a+p.done.length,0);
        const set=(id,t)=>{const x=$(id);x.textContent=t;x.classList.remove("hidden")};
        set("#nb-docs",dn+"/"+tot);set("#nb-tips",((Auth.me&&Auth.me.read)||[]).length+"/"+tips.length);
      }
    }catch(e){console.warn("layout:",e)}
  })();
})();
