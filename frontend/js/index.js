(async()=>{
  try{
    const me=await Auth.sync();
    $("#greet").textContent=me?"مرحبا، "+me.prenom+" 👋":"مرحبا بيك 👋";
    $("#levels-sec").classList.toggle("hidden",!!me);
    $("#extra").classList.toggle("hidden",!me);
    if(me){$("#cta span").textContent="كمّل مسارك";}
    const qz=await api("/quizzes/mbti");
    if(me){
      const [news,tips]=await Promise.all([api("/news"),api("/tips")]);
      const open=news.filter(n=>daysLeft(n.deadline)>=0&&n.levels.includes(me.level)).sort((a,b)=>a.deadline.localeCompare(b.deadline));
      const n=open[0];
      $("#urgent").innerHTML=n?(()=>{const d=daysLeft(n.deadline),u=d<=7;return `<div class="card${u?" urgent":""}" style="height:100%;display:flex;flex-direction:column;justify-content:space-between"><div><div class="ct"><span class="chip ${u?"red":"amber"}">${u?"عاجل":"أقرب أجل"} · ${CATN[n.cat]}</span><span class="dl-t">${ic("clock")} ${left(d)}</span></div><h3 class="t">${n.title}</h3><p class="sm">${n.summary}</p><p class="muted">آخر أجل : ${bd(n.deadline)}</p></div><div class="cf"><a class="link" href="actualites.html#${n.cat}">تفاصيل الخبر ←</a><a class="link" href="papiers.html">حضّر أوراقك</a></div></div>`})()
        :`<div class="card"><p class="muted">ما فماش آجال قريبة لمستواك.</p></div>`;
      const wk=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,1))/6048e5),tp=tips[wk%tips.length];
      const first=tp.body.find(l=>!l.startsWith("## "))||"",lead=first.length>140?first.slice(0,140)+"…":first;
      $("#tipc").innerHTML=`<div class="card" style="height:100%;display:flex;flex-direction:column;justify-content:space-between"><div><div class="ct"><span class="chip amber">💡 نصيحة الأسبوع</span><span style="font-size:26px">${tp.emoji}</span></div><h3 class="t">${tp.title}</h3><p class="sm">${lead}</p></div><div class="cf"><a class="btn sec" href="astuces.html#${tp.id}">اقرا المقال كامل ${ic("arrow")}</a><span class="muted">قراءة : ${readMin(tp)}</span></div></div>`;
    }
    const box=$("#qs");
    const show=async t=>{
      const d=await api("/mbtiTypes/"+t);
      box.innerHTML=`<p class="big">${t}</p><h3 class="t">${d.name}</h3><div class="res-resp"><p>الناس اللي كيفك في الشخصية ينجحو برشا في المهن هاذوما : ${d.jobs}.</p></div>`+
        (Auth.me?"":`<p class="muted">سجّل باش النتيجة تتحفظ. <a class="link" href="inscription.html">اعمل حسابك</a></p>`)+
        `<p style="margin-top:14px"><button class="btn sec" id="redo">عاود الاختبار</button></p><p class="muted" style="margin-top:10px">الاختبار هذا يعطيك فكرة على شخصيتك، موش حكم نهائي.</p>`;
      $("#redo").onclick=start;
    };
    const start=()=>runQuiz(box,qz.questions,async ans=>{
      const c={};ans.forEach(a=>c[a]=(c[a]||0)+1);
      const t=["E|I","S|N","T|F","J|P"].map(p=>{const[a,b]=p.split("|");return (c[b]||0)>(c[a]||0)?b:a}).join("");
      if(Auth.me)await Auth.update({mbti:{type:t,date:new Date().toISOString().slice(0,10)}});
      show(t);
    });
    Auth.me&&Auth.me.mbti?show(Auth.me.mbti.type):start();
  }catch(e){fail(e)}
})();
