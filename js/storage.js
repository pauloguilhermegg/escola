const Store={
 key:'ponteDoSaberDB',
 init(){if(!localStorage.getItem(this.key)){localStorage.setItem(this.key,JSON.stringify(structuredClone(SEED_DATA))) }},
 get(){this.init();return JSON.parse(localStorage.getItem(this.key))},
 set(db){localStorage.setItem(this.key,JSON.stringify(db))},
 reset(){localStorage.setItem(this.key,JSON.stringify(structuredClone(SEED_DATA)))},
 session(){return JSON.parse(localStorage.getItem('ponteSession')||'null')},
 setSession(user){localStorage.setItem('ponteSession',JSON.stringify({id:user.id,name:user.name,email:user.email,role:user.role}))},
 logout(){localStorage.removeItem('ponteSession')}
};
Store.init();
