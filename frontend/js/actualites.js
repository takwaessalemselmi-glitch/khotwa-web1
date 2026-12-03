const CATS={etranger:{t:"القراية في الخارج",c:"green",d:"منح دولية وفرص للقراية خارج تونس."},ingenieur:{t:"من الإجازة للهندسة",c:"",d:"مناظرات خاصة بطلبة الإجازة الكبار (18 سنة وأكثر) اللي يحبو يدخلو لمدرسة مهندسين."},securite:{t:"مناظرات الأمن",c:"amber",d:"الشرطة (Chorta)، الحرس الوطني، الديوانة ومناظرات عمومية أخرى."}};
(async()=>{
  try{
    await Auth.sync();const me=Auth.me;
    const [news,f0]=await Promise.all([api("/news"),me?api("/favorites?userId="+me.id):[]]);
    const h=location.hash.slice(1);let favs=f0,cat=(h in CATS||h==="urgent")?h:"all";
    $("#q").value=new URLSearchParams(location.search).get("q")||"";
    $("#mine-w").classList.toggle("hidden",!me);$("#mine").checked=!!me;
    const render=()=>{
      const q=$("#q").value.toLowerCase(),open=$("#open").checked,mine=me&&$("#mine").checked;
      document.querySelectorAll(".pill-b").forEach(b=>b.setAttribute("aria-pressed",b.dataset.cat===cat));
      $("#desc").textContent=cat in CATS?CATS[cat].d:cat==="urgent"?"العروض اللي آخر أجل متاعها في الأسبوع الجاي.":"كل الفرص والآجال في بلاصة وحدة : منح، مناظرات وفرص.";
      let list=news.filter(n=>(cat in CATS?n.cat===cat:true)&&(!open||daysLeft(n.deadline)>=0)&&(!mine||n.levels.includes(me.level))&&(n.title+n.org+n.summary).toLowerCase().includes(q));
      if(cat==="urgent")list=list.filter(n=>{const d=daysLeft(n.deadline);return d>=0&&d<=7});
      list.sort((a,b)=>a.deadline.localeCompare(b.deadline));
      $("#list").innerHTML=list.map(n=>{
        const d=daysLeft(n.deadline),f=favs.some(x=>x.newsId===n.id),u=d>=0&&d<=7,k=CATS[n.cat];
        return `<article class="card${u?" urgent":""}" style="display:flex;flex-direction:column;justify-content:space-between"><div><div class="ct"><span class="chip ${k.c}">${u?"عاجل · ":""}${k.t}</span><span class="dl-t ${d<0?"closed":u?"urgent":""}">${ic("clock")} ${d<0?"تسكّرت":"آخر أجل : "+bd(n.deadline)+" ("+left(d)+")"}</span></div><h3 class="t">${n.title}</h3><p class="muted">${n.org}</p><p class="sm" style="margin-top:8px">${n.summary}</p><p class="sm"><strong>اللي لازم تحضّرو :</strong> ${n.docs.join("، ")}</p></div><div class="cf"><span class="muted">تم التثبّت منو بتاريخ ${bd(n.verified)} · <a class="link" href="${n.src}">المصدر الرسمي</a></span>${d>=0?`<button class="btn sec fav" data-id="${n.id}">${f?"شيلو من الروزنامة":"حطّو في الروزنامة"}</button>`:""}</div></article>`;
      }).join("")||`<div class="card c12" style="grid-column:1/-1"><p class="muted">ما فماش عروض بالفلاتر هاذم. ${me?"شيل العلامة من «على قد مستواي» ولا ":""}بدّل البحث.</p></div>`;
    };
    document.querySelectorAll(".pill-b").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;history.replaceState(null,"","#"+cat);render()});
    $("#q").oninput=render;$("#open").onchange=render;$("#mine").onchange=render;
    $("#list").onclick=async e=>{
      const b=e.target.closest(".fav");if(!b)return;
      if(!me){$("#msg").innerHTML=`سجّل باش تحفظ الآجال متاعك. <a class="link" href="inscription.html">اعمل حسابك</a>`;return}
      try{
        const id=+b.dataset.id,f=favs.find(x=>x.newsId===id);
        if(f){await api("/favorites/"+f.id,"DELETE");favs=favs.filter(x=>x!==f)}else favs.push(await api("/favorites","POST",{userId:me.id,newsId:id}));
        $("#msg").textContent="الروزنامة تبدّلت.";render();
      }catch(x){fail(x)}
    };
    render();
  }catch(e){fail(e)}
})();
