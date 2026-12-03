const Auth={
  get me(){try{return JSON.parse(localStorage.getItem("khotwa_user"))}catch{return null}},
  set(u){u?localStorage.setItem("khotwa_user",JSON.stringify(u)):localStorage.removeItem("khotwa_user")},
  async sync(){
    const m=this.me;if(!m)return null;
    try{this.set(await api("/users/"+m.id))}catch(e){if(String(e).includes("404"))this.set(null)}
    return this.me;
  },
  async signup(d){
    const login=d.pseudo.toLowerCase();
    if((await api("/users?login="+login)).length)throw new Error("اسم المستخدم هذا مأخوذ. اختار آخر.");
    const r=()=>Math.random().toString(36).slice(2,6).toUpperCase();
    const u=await api("/users","POST",{fg:null,mbti:null,test:null,read:[],choices:[],profile:null,...d,login,code:"KH-"+r()+"-"+r(),created:new Date().toISOString().slice(0,10)});
    this.set(u);return u.code;
  },
  async login(pseudo,pw){
    const l=await api("/users?login="+pseudo.toLowerCase()+"&pw="+encodeURIComponent(pw));
    if(!l.length)throw new Error("اسم المستخدم ولا كلمة السر غالطين.");
    this.set(l[0]);
  },
  async update(p){const u=await api("/users/"+this.me.id,"PATCH",p);this.set(u);return u},
  logout(){this.set(null)},
  async remove(){
    const id=this.me.id;
    for(const c of["progress","favorites"])for(const x of await api("/"+c+"?userId="+id))await api("/"+c+"/"+x.id,"DELETE");
    await api("/users/"+id,"DELETE");this.set(null);
  }
};
