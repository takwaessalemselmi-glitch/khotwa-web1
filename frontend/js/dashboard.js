(async()=>{
  const root=$("#app");
  try{
    await Auth.sync();const me=Auth.me;
    if(!me){
      root.innerHTML=`<section class="card center" style="max-width:560px;margin:40px auto;padding:48px"><div style="font-size:48px">🔒</div><h2 style="margin:12px 0 8px">حسابك فارغ</h2><p class="sm">اعمل حسابك باش تحفظ السكور FG، نتائج الاختبارات، رغباتك، تقدّمك في الأوراق والآجال متاعك، وتدير معلوماتك. ما تحتاجش إيميل ولا شبكة اجتماعية: اسم مستخدم وكلمة سر يكفيو.</p><p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px"><a class="btn" href="inscription.html">اعمل حسابك</a><a class="btn sec" href="inscription.html#connexion">عندي حساب</a></p></section>`;
      return;
    }
    const L=me.level,study=L!=="licence";
    const [news,favs,lists,progs,tips]=await Promise.all([api("/news"),api("/favorites?userId="+me.id),api("/checklists"),api("/progress?userId="+me.id),api("/tips")]);
    const refs=L==="bac"?await loadRef():null;
    const mb=me.mbti?await api("/mbtiTypes/"+me.mbti.type):null;
    const mine=news.filter(n=>favs.some(f=>f.newsId===n.id)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
    const t=me.test&&me.test.kind===L?me.test:null,p=pct(lists,progs),pr=me.profile;
    const tt={bac:"الشعب اللي تلائمني",prepa:"نوع المهندس اللي يلائمني"}[L];
    const where=L==="bac"&&pr?" • "+((refs.regs.find(r=>r.id===pr.region)||{}).nom||""):L==="prepa"&&pr?" • "+pr.prepa:"";
    const tiles=[[(me.read||[]).length+"/"+tips.length,"نصائح مقروءة"],[p+"%","أوراق جاهزة"],
      L==="bac"?[me.fg?me.fg.fg:"—","السكور FG"]:L==="prepa"?[pr?"#"+pr.rank:"—","ترتيبي"]:[mine.filter(n=>daysLeft(n.deadline)>=0).length,"آجال محفوظة"],[me.mbti?me.mbti.type:"—","شخصيتي MBTI"]];
    root.innerHTML=`<div class="g12"><div class="c5 stack">
      <section class="card center"><div class="av-xl">🎓</div><h3 class="t">${esc(me.prenom)} ${esc(me.nom)}</h3><p class="sub">@${esc(me.pseudo)} • ${LV[L]}${where}</p><p class="muted">${esc(me.age)} سنة</p><div class="tiles">${tiles.map(([v,l])=>`<div class="tile3"><b>${v}</b><span>${l}</span></div>`).join("")}</div></section>
      <section class="card"><h3 class="t">الروزنامة متاعي</h3><div class="cal-head"><button class="iconbtn" id="prev" aria-label="الشهر اللي فات">${ic("chevR")}</button><strong id="mois"></strong><button class="iconbtn" id="next" aria-label="الشهر الجاي">${ic("chevL")}</button></div><div id="cal" class="cal"></div><h4 style="margin:18px 0 6px;font-size:15px">الآجال متاعي</h4><ul id="favs" class="dl"></ul></section>
    </div><div class="c7 stack">
      <section class="card"><h3 class="t">نتائجي</h3>`+
      `<div class="rrow"><h4>📊 ${tt||"مساري"}</h4>${tt?(t?topHtml(t.top,L):`<p class="muted">مازال ما عملتش الاختبار.</p><a class="btn" style="margin-top:10px" href="niveau.html">اعمل الاختبار</a>`):`<p class="muted">شوف المناظرات اللي تلائم مستواك.</p><a class="btn" style="margin-top:10px" href="actualites.html">شوف الأخبار</a>`}</div>
      <div class="rrow"><h4>🧠 شخصيتي MBTI</h4>${mb?`<p class="big" style="font-size:34px">${me.mbti.type}</p><p><strong>${mb.name}</strong> : مهن ممكنة، ${mb.jobs}.</p>`:`<p class="muted">مازال ما عملتش الاختبار.</p><a class="btn" style="margin-top:10px" href="index.html#test">اعمل الاختبار</a>`}</div></section>`+
      (study?`<section class="card" id="chs"></section><section class="card" id="prof"><details${pr?"":" open"}><summary><h3 class="t" style="display:inline">معطياتي الدراسية</h3></summary><div id="pf" style="margin-top:14px"></div><p style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn" id="psave">سجّل معطياتي</button><span id="pok" class="ok-msg"></span></p></details></section>`:"")+
      `<section class="card"><h3 class="t">معلوماتي والإعدادات</h3><div class="f2"><div><label for="i-nom">اللقب</label><input type="text" id="i-nom" value="${esc(me.nom)}"></div><div><label for="i-prenom">الإسم</label><input type="text" id="i-prenom" value="${esc(me.prenom)}"></div><div><label for="i-age">العمر</label><input type="number" id="i-age" value="${esc(me.age)}"></div></div><p style="margin-top:18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn" id="save">سجّل التبديلات</button><span id="ok" class="ok-msg"></span></p></section>
      <button class="btn out" id="out">اخرج من الحساب</button><p class="center"><button class="btn lnk" id="del">امسح حسابي</button></p>
    </div></div>`;
    if(study){
      const form=L==="bac"?bacForm($("#pf"),refs,pr||{},true):prepaForm($("#pf"),pr||{});
      $("#psave").onclick=async()=>{
        const r=form.read();if(!r.ok){$("#pok").className="err";$("#pok").textContent=r.error;return}
        await Auth.update(L==="bac"?{profile:r.profile,fg:r.fg}:{profile:r.profile});location.reload();
      };
      if(pr)renderChoices($("#chs"),me).catch(fail);
      else $("#chs").innerHTML=`<h3 class="t">رغباتي</h3><p class="muted">كمّل معطياتك الدراسية الأول (الأسفل) باش تنجم تختار رغباتك وتشوف حظوظك.</p>`;
      if(location.hash==="#profil"){$("#prof details").open=true;$("#prof").scrollIntoView()}
    }
    $("#favs").innerHTML=mine.map(n=>{const d=daysLeft(n.deadline);return `<li><strong>${bd(n.deadline)}</strong> ${n.title} <span class="dl-t ${d<0?"closed":d<=7?"urgent":""}">${d<0?"تسكّرت":left(d)}</span></li>`}).join("")||`<li class="muted">ما عندك حتى أجل. <a class="link" href="actualites.html">شوف الأخبار</a></li>`;
    const nx=mine.find(f=>daysLeft(f.deadline)>=0);
    let d=nx?new Date(nx.deadline+"T00:00:00"):new Date();d=new Date(d.getFullYear(),d.getMonth(),1);
    const cal=()=>{
      const y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),now=new Date();
      $("#mois").textContent=d.toLocaleDateString("ar-TN",{month:"long",year:"numeric"});
      let h=["ن","ث","ر","خ","ج","س","ح"].map(x=>`<b>${x}</b>`).join("")+"<i></i>".repeat(first);
      for(let i=1;i<=n;i++){
        const iso=`${y}-${String(m+1).padStart(2,"0")}-${String(i).padStart(2,"0")}`,e=mine.find(f=>f.deadline===iso),td=now.getFullYear()===y&&now.getMonth()===m&&now.getDate()===i?" today":"";
        h+=e?`<span class="mark${td}" title="${e.title}">${i}</span>`:`<span class="${td.trim()}">${i}</span>`;
      }
      $("#cal").innerHTML=h;
    };
    $("#prev").onclick=()=>{d=new Date(d.getFullYear(),d.getMonth()-1,1);cal()};
    $("#next").onclick=()=>{d=new Date(d.getFullYear(),d.getMonth()+1,1);cal()};
    cal();
    $("#save").onclick=async()=>{
      const age=+$("#i-age").value,nom=$("#i-nom").value.trim(),prenom=$("#i-prenom").value.trim();
      if(!nom||!prenom||!(age>=14&&age<=60)){$("#ok").className="err";$("#ok").textContent="تأكد من اللقب والإسم والعمر.";return}
      await Auth.update({nom,prenom,age});location.reload();
    };
    $("#out").onclick=async()=>{if(await confirmBox({title:"تحب تخرج من حسابك؟",text:"ما تخافش، حسابك ومعلوماتك باقيين محفوظين.",yes:"إي، اخرج"})){Auth.logout();location.href="index.html"}};
    $("#del").onclick=async()=>{if(await confirmBox({icon:"🗑️",title:"تحب تمسح حسابك؟",text:"باش تتمسح كل معلوماتك نهائيا (النتائج، الرغبات، الأوراق والآجال).",yes:"إي، امسح"})){await Auth.remove();location.href="index.html"}};
  }catch(e){fail(e)}
})();
