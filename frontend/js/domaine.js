(async()=>{
  const box=$("#dom");
  try{
    await Auth.sync();const me=Auth.me,q=new URLSearchParams(location.search);
    const d=q.get("d"),lvl=me?me.level:(q.get("l")==="prepa"?"prepa":"bac"),bac=lvl==="bac";
    const [info]=await api(`/domaines?level=${lvl}&code=${encodeURIComponent(d||"")}`);
    if(!info){box.innerHTML=`<div class="card"><p class="muted">الاختصاص هذا ما لقيناهش. <a class="link" href="niveau.html">رجوع</a></p></div>`;return}
    const [all,secs,regs]=await Promise.all([api(bac?"/formations?domain="+encodeURIComponent(d):"/prepaSpecs"),bac?api("/sections"):[],bac?api("/regions"):[]]);
    const items=bac?all:all.filter(x=>x.domains.includes(d)),max=MAXC[lvl];
    const secNom=id=>(secs.find(s=>s.id===id)||{}).nom||id;
    const draw=()=>{
      const u=Auth.me,prof=u&&u.level===lvl&&u.profile,ch=(u&&u.choices)||[];
      const rows=items.map(x=>({x,s:prof?(bac?bacStatus(x,u,secs,regs):prepaStatus(x,u)):null}));
      if(prof)rows.sort((a,b)=>ORD[a.s.k]-ORD[b.s.k]||((b.s.diff!=null?b.s.diff:b.s.last-b.s.rank)-(a.s.diff!=null?a.s.diff:a.s.last-a.s.rank)));
      else rows.sort((a,b)=>(bac?fTitle(a.x):sTitle(a.x)).localeCompare(bac?fTitle(b.x):sTitle(b.x)));
      const cnt={};rows.forEach(r=>{if(r.s)cnt[r.s.k]=(cnt[r.s.k]||0)+1});
      const cards=rows.map(({x,s})=>{
        const id=x.id,i=ch.indexOf(id);
        const btn=!u?`<a class="link" href="inscription.html">سجّل باش تعرف حظوظك</a>`:(!prof||s.k==="na"||s.k==="miss")?"":i>=0?`<span class="chip green">✓ في رغباتك (#${i+1})</span>`:ch.length>=max?`<span class="muted">رغباتك كاملة (${max}/${max})</span>`:`<button class="btn sec addc" data-id="${id}">زيدها لرغباتي</button>`;
        if(bac){
          const p=prof?u.profile:null;
          return `<article class="card fc"><div class="ct"><span class="chip">${x.inst}</span>${s?stChip(s):""}</div><h3 class="t">${x.nom}</h3>`+
            (s&&s.T!=null?`<div class="nums">${bacNums(s)}</div>`:"")+
            (s&&s.k==="na"?`<p class="muted">الشعبة هاذي ما تقبلش باك ${secNom(p.section)}.</p>`:"")+
            (s&&s.k==="miss"?`<p class="muted">ناقصة أعداد في ملفك. كمّلها من <a class="link" href="dashboard.html#profil">حسابي</a>.</p>`:"")+
            (u&&!prof?`<p class="muted">كمّل معطياتك الدراسية من <a class="link" href="dashboard.html#profil">حسابي</a> باش تشوف حظوظك.</p>`:"")+
            (!u?`<p class="muted">آخر موجه 2025 حسب الشعبة :</p><div class="sc-list">${Object.entries(x.by).map(([sid,v])=>`<span class="chip">${secNom(sid)} : ${v.score}</span>`).join("")}</div>`:"")+
            `<div class="cf"><span class="muted">${x.geo?"فيها زيادة 7% كان الشعبة في ولايتك":"ما فيهاش زيادة 7%"} · المعادلة : ${prof&&x.by[p.section]?x.by[p.section].t:"FG + ..."}</span>${btn}</div></article>`;
        }
        return `<article class="card fc"><div class="ct"><span class="chip">${x.school}</span>${s?stChip(s):""}</div><h3 class="t">${sTitle(x)}</h3><p class="muted">${x.loc}</p>`+
          (s&&s.rank!=null?`<div class="nums">${prepaNums(s)}</div>`:"")+
          (s&&s.k==="na"?`<p class="muted">ما فماش مقاعد لشعبة ${PREP[u.profile.prepa]} في الاختصاص هذا.</p>`:"")+
          (u&&!prof?`<p class="muted">كمّل ترتيبك من <a class="link" href="dashboard.html#profil">حسابي</a> باش تشوف حظوظك.</p>`:"")+
          (!u?`<div class="sc-list">${Object.entries(x.by).map(([k,v])=>`<span class="chip">${k} : آخر مقبول #${v.last}${v.est?" (تقديري)":""} · ${v.places} مقعد</span>`).join("")}</div>`:"")+
          `<div class="cf"><span class="muted">${Object.keys(x.by).join(" / ")}</span>${btn}</div></article>`;
      }).join("");
      box.innerHTML=`<p><a class="btn sec" href="niveau.html">→ رجوع للنتائج</a></p>
        <section class="card"><div class="ct"><span class="chip">${LV[lvl]}</span></div><h2>${info.nom}</h2><p class="sm" style="margin-top:8px">${info.desc}</p><p class="muted"><strong>المهن :</strong> ${info.metiers}</p>${prof&&rows.length?`<div class="sumrow">${Object.entries(cnt).sort((a,b)=>ORD[a[0]]-ORD[b[0]]).map(([k,n])=>`<span class="chip ${ST[k][1]}">${ST[k][0]} : ${n}</span>`).join("")}</div>`:""}</section>
        ${rows.length?`<div class="g2">${cards}</div>`:`<div class="card"><p class="muted">ما عندناش معطيات للاختصاص هذا في الدليل اللي عندنا توّا.</p></div>`}
        <div class="note"><strong>كيفاش نحسبو حظوظك؟</strong> ${bac?"نحسبو السكور T متاعك (FG + مواد الشعبة) ونقارنوه بسكور آخر موجه في 2025 : مضمون (+8 نقاط وأكثر)، ممكن برشا (من +2 لـ+8)، مش مضمون (من -4 لـ+2)، صعيب (أقل من -4). الزيادة 7% (التنفيل الجغرافي) تتحسب كان الشعبة موجودة في ولايتك."
          :"نقارنو ترتيبك بترتيب آخر مقبول : مضمون (أقل من 80% منو)، ممكن برشا (لين 100%)، مش مضمون (لين 115%)، صعيب (أكثر)."} الأرقام تتبدّل كل عام حسب العرض والطلب، يعني النتيجة تقديرية موش وعد.</div>`;
    };
    box.onclick=async e=>{const b=e.target.closest(".addc");if(!b)return;const u=Auth.me;await Auth.update({choices:[...(u.choices||[]),b.dataset.id]});draw()};
    draw();
  }catch(e){fail(e)}
})();
