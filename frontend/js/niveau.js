(async()=>{
  const box=$("#niv");
  try{
    await Auth.sync();const me=Auth.me;
    const lvl=me?me.level:(new URLSearchParams(location.search).get("l")||"");
    if(!LV[lvl]){
      const d={bac:["🎓","حساب الـFG واختبار من 20 سؤال باش تعرف الشعب اللي تلائمك."],prepa:["📖","اختبار من 10 أسئلة: شنوة نوع المهندس اللي يلائمك؟"],licence:["💼","مناظرات، ماسترات وقراية في الخارج."]};
      box.innerHTML=`<div class="sec-h"><h3>في أي مستوى إنت؟</h3><span class="sub">اختار مستواك باش تكمّل. وكي تعمل حساب، خطوة تحفظ مستواك.</span></div><div class="g3">${Object.entries(LV).map(([k,v])=>`<a class="card lvl" href="niveau.html?l=${k}"><div><span class="tile2">${d[k][0]}</span><h4>${v}</h4><p class="muted">${d[k][1]}</p></div><span class="more">استكشف الدليل ←</span></a>`).join("")}</div>`;
      return;
    }
    box.innerHTML=`<div class="page-h"><div><h2>${me?"مرحبا "+esc(me.prenom)+"، ":""}مسار ${LV[lvl]}</h2><p class="sub">${me?"":'المستوى المختار : '+LV[lvl]+'. <a class="link" href="niveau.html">بدّل</a>'}</p></div></div><div class="g12" id="part"></div>`;
    const part=$("#part"),sec=c=>{const s=document.createElement("section");s.className="card "+c;part.append(s);return s};
    const guestNote=`<p class="muted" style="margin-top:12px">سجّل باش النتيجة تتحفظ وتشوف حظوظك في كل شعبة. <a class="link" href="inscription.html">اعمل حسابك</a></p>`;
    if(lvl==="licence"){
      sec("c12").innerHTML=`<h2>مناظرات وفرص</h2><p class="sm" style="margin-top:6px">هاذي العروض لطلبة الإجازة.</p><p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="actualites.html#ingenieur">من الإجازة للهندسة</a><a class="btn sec" href="actualites.html#etranger">القراية في الخارج</a><a class="btn sec" href="actualites.html#securite">مناظرات الأمن</a></p>`;
      return;
    }
    const sb=sec("c5"),p=me&&me.profile;
    if(lvl==="bac"){
      if(p){
        const {secs,regs}=await loadRef();
        sb.innerHTML=`<h2>معطياتي الدراسية</h2><p class="big" style="margin:10px 0">${me.fg?me.fg.fg:p.fg}</p><p class="muted">السكور FG</p><p class="sm" style="margin-top:10px">الشعبة : <strong>${(secs.find(s=>s.id===p.section)||{}).nom||""}</strong><br>الولاية : <strong>${(regs.find(r=>r.id===p.region)||{}).nom||""}</strong></p><p style="margin-top:14px"><a class="btn sec" href="dashboard.html#profil">عدّل أعدادي</a></p>`;
      }else if(me){
        sb.innerHTML=`<h2>كمّل معطياتك</h2><p class="sm" style="margin-top:6px">باش نحسبو السكور ونعرّفوك بحظوظك، لازم تدخل الولاية، الشعبة والأعداد.</p><p style="margin-top:14px"><a class="btn" href="dashboard.html#profil">كمّل معطياتي</a></p>`;
      }else{
        sb.innerHTML=`<h2 style="margin-bottom:6px">احسب السكور FG متاعك</h2><div id="fgb"></div>`;
        bacForm($("#fgb"),await loadRef(),{},false);$("#fgb").insertAdjacentHTML("beforeend",guestNote);
      }
    }else{
      if(p)sb.innerHTML=`<h2>معطياتي الدراسية</h2><p class="big" style="margin:10px 0">#${p.rank}</p><p class="muted">ترتيبي في المناظرة</p><p class="sm" style="margin-top:10px">الشعبة : <strong>${PREP[p.prepa]}</strong></p><p style="margin-top:14px"><a class="btn sec" href="dashboard.html#profil">عدّل ترتيبي</a></p>`;
      else if(me)sb.innerHTML=`<h2>كمّل معطياتك</h2><p class="sm" style="margin-top:6px">أدخل شعبتك (MP / PC / PT) وترتيبك باش نعرّفوك بحظوظك.</p><p style="margin-top:14px"><a class="btn" href="dashboard.html#profil">كمّل معطياتي</a></p>`;
      else sb.innerHTML=`<h2>مسار التحضيرية</h2><p class="sm" style="margin-top:6px">اعمل الاختبار باش تعرف نوع المهندس اللي يلائمك. وكي تسجّل بشعبتك (MP / PC / PT) وترتيبك، نعرّفوك بحظوظك في ENIT وSUP'COM وENSI وEPT.</p><p style="margin-top:14px"><a class="btn" href="inscription.html">اعمل حسابك</a></p>`;
    }
    const tb=sec("c7"),q=await api("/quizzes/"+lvl);
    const res=t=>{
      tb.innerHTML=`<h2>${q.title}</h2><p class="muted" style="margin:4px 0 18px">اختبار بتاريخ ${bd(t.date)} · اضغط على اختصاص باش تشوف التفاصيل وحظوظك.</p>${topHtml(t.top,lvl)}<p style="margin-top:18px"><button class="btn sec" id="rt">عاود الاختبار</button></p>`+(me?"":guestNote);
      $("#rt").onclick=run;
    };
    const run=()=>{
      tb.innerHTML=`<h2 style="margin-bottom:16px">${q.title}</h2><div id="tq"></div>`;
      runQuiz($("#tq"),q.questions,async ans=>{
        const t={kind:lvl,top:rank(ans,q.domains),date:new Date().toISOString().slice(0,10)};
        if(me)await Auth.update({test:t});
        res(t);
      });
    };
    const s=me&&me.test;s&&s.kind===lvl?res(s):run();
  }catch(e){fail(e)}
})();
