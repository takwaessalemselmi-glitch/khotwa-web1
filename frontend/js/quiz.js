function runQuiz(box,qs,done){
  const ans=[];let i=0;
  (function show(){
    if(i>=qs.length)return done(ans);
    const q=qs[i];
    box.innerHTML=`<div class="q-head"><span class="chip">سؤال ${i+1} من ${qs.length}</span></div><div class="pbar"><i style="width:${100*i/qs.length}%"></i></div><h3 class="q-t">${q[0]}</h3>`+
      q.slice(1).map((o,k)=>`<button type="button" class="qopt" data-k="${k}"><span>${o.split("|")[0]}</span>${ic("chevL")}</button>`).join("")+
      (i?`<p><button type="button" class="link" id="back">السؤال اللي قبل</button></p>`:"");
    box.querySelectorAll(".qopt").forEach(b=>b.onclick=()=>{ans[i]=q[+b.dataset.k+1].split("|")[1];i++;show()});
    const bk=box.querySelector("#back");if(bk)bk.onclick=()=>{i--;show()};
  })();
}
function rank(ans,dom,n=3){
  const t={};ans.forEach(a=>a.split("+").forEach(c=>t[c]=(t[c]||0)+1));
  return Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([c,v])=>({c,n:dom[c],s:Math.min(100,Math.round(100*v/ans.length))}));
}
const topHtml=(top,l)=>top.map((x,i)=>{const inner=`<div class="rk-h"><span>${x.n}</span><b>${x.s}%</b></div><div class="pbar"><i style="width:${x.s}%"></i></div>`;return x.c?`<a class="rk lnk${i?"":" first"}" href="domaine.html?d=${x.c}&l=${l}">${inner}<span class="more">شوف التفاصيل وحظوظك ←</span></a>`:`<div class="rk${i?"":" first"}">${inner}</div>`}).join("");
