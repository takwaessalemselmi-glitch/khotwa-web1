(async()=>{
  try{
    await Auth.sync();
    const tips=await api("/tips");
    const read=()=>new Set((Auth.me&&Auth.me.read)||[]);
    const cur=()=>tips.find(x=>x.id===+location.hash.slice(1))||tips[0];
    const lead=t=>t.body.find(l=>!l.startsWith("## "))||"";
    const renderList=()=>{
      $("#list").innerHTML=tips.map(t=>`<a href="#${t.id}" class="item${t.id===cur().id?" sel":""}"><div class="it-row"><span class="tile">${t.emoji}</span><div class="it-b"><div class="ct" style="margin:0"><span class="chip">${t.cat}</span>${read().has(t.id)?'<span class="chip green">✓ مقروء</span>':'<span class="chip grey">غير مقروء</span>'}</div><h3>${t.title}</h3><p class="clamp">${lead(t)}</p></div></div></a>`).join("");
      $("#progress").innerHTML=`✅ المقروءة : <strong>${read().size} من ${tips.length}</strong>`;
    };
    const renderPane=()=>{
      const t=cur(),r=read().has(t.id);
      $("#pane").innerHTML=`<div class="ph"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="chip">${t.cat}</span><span class="dl-t">${ic("clock")} قراءة : ${readMin(t)}</span></div><span style="font-size:34px">${t.emoji}</span></div><h2>${t.title}</h2><div class="reader" style="margin-top:20px">${t.body.map(l=>l.startsWith("## ")?`<h4>${l.slice(3)}</h4>`:`<p>${l}</p>`).join("")}</div><div class="pf"><p class="muted">كمّلت قراية المقال؟ علّمو كمقروء.</p><button class="btn${r?" ok":""}" id="tg">${r?"✓ النصيحة مقرية":"علّمها كمقروءة"}</button></div><p class="muted" id="tgm" style="margin-top:10px"></p>`;
      $("#tg").onclick=async()=>{
        if(!Auth.me){$("#tgm").innerHTML=`سجّل باش تحتفظ بقائمة النصائح اللي قريتها. <a class="link" href="inscription.html">اعمل حسابك</a>`;return}
        try{const s=read();r?s.delete(t.id):s.add(t.id);await Auth.update({read:[...s]});draw()}catch(x){fail(x)}
      };
    };
    const draw=()=>{renderList();renderPane()};
    window.onhashchange=()=>{draw();if(innerWidth<1024)$("#pane").scrollIntoView({behavior:"smooth",block:"start"})};
    draw();
  }catch(e){fail(e)}
})();
