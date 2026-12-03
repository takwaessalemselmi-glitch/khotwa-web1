(async()=>{
  try{
    await Auth.sync();const me=Auth.me;
    const lists=await api("/checklists");
    const progs=me?await api("/progress?userId="+me.id):[];
    const done=id=>(progs.find(x=>x.checklistId===id)||{done:[]}).done;
    const cur=()=>lists.find(x=>x.id===+location.hash.slice(1))||lists[0];
    const tot=lists.reduce((a,c)=>a+c.steps.length,0),dn=()=>progs.reduce((a,p)=>a+p.done.length,0);
    const renderList=()=>{
      $("#list").innerHTML=lists.map(c=>{
        const n=done(c.id).length,t=c.steps.length,p=t?Math.round(100*n/t):0,ok=t>0&&n===t;
        return `<a href="#${c.id}" class="item${c.id===cur().id?" sel":""}"><div class="it-row"><span class="tile${ok?" ok":""}">${c.icon}</span><div class="it-b"><h3>${c.title}</h3><p class="clamp">${c.subtitle}</p></div></div><div class="pr"><span>${ok?"الملف جاهز بالكامل ✅":"تقدّم تحضير الوثائق"}</span><b>${n} / ${t} ${c.unit||"وثائق"}</b></div><div class="pbar${ok?" done":""}"><i style="width:${p}%"></i></div></a>`;
      }).join("");
      $("#overall").innerHTML=me?`✅ الإنجاز العام : <strong>${dn()} / ${tot}</strong>`:`<a class="link" href="inscription.html">سجّل باش تتبّع تقدّمك</a>`;
    };
    const renderPane=()=>{
      const c=cur(),d=done(c.id);
      $("#pane").innerHTML=`<div class="ph"><span class="chip green">${c.icon} ملف إداري</span><span class="chip">الجاهزية : ${d.length} من ${c.steps.length}</span></div><h2>${c.heading}</h2><p class="sm">${c.intro}</p><h4 class="cl">الوثائق اللي لازمك تحضّرها (علّم اللي حضّرتها) :</h4>`+
        c.steps.map((s,i)=>`<label class="docrow${d.includes(i)?" checked":""}"><input type="checkbox" class="cbx" data-c="${c.id}" data-i="${i}"${d.includes(i)?" checked":""}${me?"":" disabled"}><span>${s}</span></label>`).join("")+
        (me?"":`<div class="note">سجّل باش تعلّم على وثائقك وتتحفظ. <a class="link" href="inscription.html">اعمل حسابك</a></div>`)+
        ((c.infos||[]).length?`<div class="g2" style="margin-top:20px">${c.infos.map(x=>`<div class="ibox"><h4>${x.label}</h4><p>${x.text}</p></div>`).join("")}</div>`:"")+
        `<div class="cf" style="margin-top:24px"><span class="muted">المصدر الرسمي للإجراءات${c.verified?" · تم التثبّت منو بتاريخ "+bd(c.verified):""} :</span><a class="srcbtn" href="${c.src}" target="_blank" rel="noopener">${c.srcLabel||"المصدر الرسمي"}</a></div>`;
    };
    const draw=()=>{renderList();renderPane()};
    $("#pane").onchange=async e=>{
      const t=e.target;if(!t.dataset.c)return;
      const cid=+t.dataset.c,i=+t.dataset.i;
      try{
        let p=progs.find(x=>x.checklistId===cid);
        const c0=p?p.done:[],nd=t.checked?[...c0,i]:c0.filter(x=>x!==i);
        if(p){await api("/progress/"+p.id,"PATCH",{done:nd});p.done=nd}
        else progs.push(await api("/progress","POST",{userId:me.id,checklistId:cid,done:nd}));
        draw();
      }catch(x){fail(x);draw()}
    };
    window.onhashchange=()=>{draw();if(innerWidth<1024)$("#pane").scrollIntoView({behavior:"smooth",block:"start"})};
    draw();
  }catch(e){fail(e)}
})();
