const LBL={MG:"المعدل العام",AR:"عربية",PH:"فلسفة",HG:"تاريخ وجغرافيا",F:"فرنسية",Ang:"إنجليزية",M:"رياضيات",SP:"علوم فيزيائية",SVT:"علوم الحياة والأرض",Ec:"اقتصاد",Ge:"تصرف",TE:"تكنولوجيا",ALGO:"خوارزميات",STI:"STI",SB:"علوم بيولوجية",SPS:"الاختصاص الرياضي",EP:"تربية بدنية"};
const loadRef=async()=>{const[secs,regs]=await Promise.all([api("/sections"),api("/regions")]);return{secs,regs}};
/* Bac : ولاية + شعبة + أعداد  ->  السكور FG */
function bacForm(box,{secs,regs},init={},withRegion=true){
  box.innerHTML=(withRegion?`<label for="b-reg">الولاية (ولاية المعهد اللي نجحت منو)</label><select id="b-reg"><option value="">اختار الولاية</option>${regs.map(r=>`<option value="${r.id}">${r.nom}</option>`).join("")}</select>`:"")+
   `<label for="b-sec">الشعبة</label><select id="b-sec">${secs.map(s=>`<option value="${s.id}">${s.nom}</option>`).join("")}</select><div id="b-in" class="f2" style="margin-top:6px"></div><p class="muted">كل الأعداد من 20. نستعملو المعدل العام (MG) وأعداد المواد باش نحسبو السكور FG ونقارنوه بالشعب.</p><p style="margin-top:10px"><button type="button" class="btn sec" id="b-calc">احسب السكور FG</button></p><div id="b-out" aria-live="polite"></div>`;
  const cur=()=>secs.find(s=>s.id===$("#b-sec").value);
  const draw=()=>{const sc=cur();$("#b-in").innerHTML=sc.subjects.map(k=>`<div><label for="g-${k}">${LBL[k]}${sc.fg[k]?` <span class="muted">(معامل ${sc.fg[k]})</span>`:""}</label><input type="number" id="g-${k}" min="0" max="20" step="0.01" value="${init.section===sc.id&&init.grades&&init.grades[k]!=null?init.grades[k]:""}"></div>`).join("")};
  if(withRegion)$("#b-reg").value=init.region||"";
  $("#b-sec").value=init.section||secs[0].id;$("#b-sec").onchange=draw;draw();
  const read=()=>{
    const bad=m=>({ok:false,error:m}),region=withRegion?$("#b-reg").value:"";
    if(withRegion&&!region)return bad("اختار الولاية متاعك.");
    const sc=cur(),grades={};
    for(const k of sc.subjects){const v=parseFloat($("#g-"+k).value);if(!(v>=0&&v<=20))return bad("أدخل عدد بين 0 و20 في "+LBL[k]+".");grades[k]=v}
    const fg=fgOf(sc,grades);
    return{ok:true,profile:{region,section:sc.id,grades,fg},fg:{fg,section:sc.nom}};
  };
  $("#b-calc").onclick=()=>{const r=read();$("#b-out").innerHTML=r.ok?`<p class="big" style="margin-top:12px">${r.fg.fg}</p><p class="muted">السكور FG متاعك. النتيجة تقريبية، تأكد منها في دليل التوجيه الجامعي.</p>`:`<p class="alert">${r.error}</p>`};
  return{read};
}
/* Prépa : الشعبة (MP / PC / PT) + الترتيب */
function prepaForm(box,init={}){
  box.innerHTML=`<label for="p-fil">الشعبة التحضيرية</label><select id="p-fil">${Object.entries(PREP).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><label for="p-rank">الترتيب متاعك في المناظرة الوطنية (Rang)</label><input type="number" id="p-rank" min="1" max="5000" step="1" placeholder="مثال : 120" value="${init.rank||""}">`;
  $("#p-fil").value=init.prepa||"MP";
  return{read(){const rank=parseInt($("#p-rank").value,10);if(!(rank>=1&&rank<=5000))return{ok:false,error:"اكتب ترتيبك (رقم صحيح من 1 لـ5000)."};return{ok:true,profile:{prepa:$("#p-fil").value,rank}}}};
}
