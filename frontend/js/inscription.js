const show=w=>{
  $("#f-inscription").classList.toggle("hidden",w!=="inscription");
  $("#f-connexion").classList.toggle("hidden",w!=="connexion");
  $("#done").classList.add("hidden");
  document.querySelectorAll(".seg button").forEach(b=>b.setAttribute("aria-selected",b.dataset.w===w));
};
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>show(b.dataset.w));
show(location.hash==="#connexion"?"connexion":"inscription");
let refs=null,form=null;
const lv=()=>$("#s-lvl").value;
async function drawLv(){
  const box=$("#lv-box");box.innerHTML="";form=null;
  if(lv()==="bac"){
    box.innerHTML='<div class="ibox"><h4 style="font-size:15px;margin-bottom:4px">معطياتك الدراسية</h4><p class="muted" style="margin-bottom:6px">الولاية ضرورية للزيادة 7% في بعض الشعب. وبالأعداد نحسبو السكور FG.</p><div id="lv-in"></div></div>';
    refs=refs||await loadRef();form=bacForm($("#lv-in"),refs,{},true);
  }else if(lv()==="prepa"){
    box.innerHTML='<div class="ibox"><h4 style="font-size:15px;margin-bottom:4px">معطياتك التحضيرية</h4><div id="lv-in"></div></div>';
    form=prepaForm($("#lv-in"));
  }
}
$("#s-lvl").onchange=()=>drawLv().catch(fail);drawLv().catch(fail);
const msg=x=>x instanceof TypeError?"الـAPI ما يجاوبش. شغّل npm run api.":x.message;
$("#f-inscription").onsubmit=async e=>{
  e.preventDefault();
  const err=$("#s-err"),v=id=>$("#"+id).value.trim(),pseudo=v("s-pseudo"),pw=$("#s-pw").value,age=+v("s-age");
  err.textContent="";
  if(!v("s-nom")||!v("s-prenom"))return err.textContent="اكتب اللقب والإسم.";
  if(!(age>=14&&age<=60))return err.textContent="اكتب عمر صحيح (من 14 لـ60 سنة).";
  let extra={};
  if(form){const r=form.read();if(!r.ok)return err.textContent=r.error;extra={profile:r.profile};if(r.fg)extra.fg=r.fg}
  if(!/^[A-Za-z0-9_]{3,20}$/.test(pseudo))return err.textContent="اسم المستخدم لازم يكون من 3 لـ20 حرف لاتيني، رقم ولا _.";
  if(pw.length<6)return err.textContent="كلمة السر لازم تكون 6 حروف على الأقل.";
  if(pw!==$("#s-pw2").value)return err.textContent="كلمتين السر مختلفين.";
  try{
    $("#code").textContent=await Auth.signup({nom:v("s-nom"),prenom:v("s-prenom"),age,level:lv(),pseudo,pw,...extra});
    $("#f-inscription").classList.add("hidden");$("#done").classList.remove("hidden");
  }catch(x){err.textContent=msg(x)}
};
$("#f-connexion").onsubmit=async e=>{
  e.preventDefault();
  try{await Auth.login($("#c-pseudo").value.trim(),$("#c-pw").value);location.href="dashboard.html"}
  catch(x){$("#c-err").textContent=msg(x)}
};
