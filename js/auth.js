const Auth={
 login(email,password){const db=Store.get();const u=db.users.find(x=>x.email.toLowerCase()===email.toLowerCase()&&x.password===password);if(!u)return null;Store.setSession(u);return u},
 signup(data){const db=Store.get();if(db.users.find(x=>x.email.toLowerCase()===data.email.toLowerCase()))return{error:'Este e-mail já está em uso.'};const user={id:'u'+Date.now(),...data,role:'aluno'};db.users.push(user);Store.set(db);Store.setSession(user);return user},
 current(){return Store.session()},
 requireRole(role){const s=this.current();if(!s){location.href='login.html';return null}if(s.role!==role){location.href=s.role==='aluno'?'aluno.html':s.role==='professor'?'professor.html':'admin.html';return null}return s},
 redirectFor(role){location.href=role==='aluno'?'aluno.html':role==='professor'?'professor.html':'admin.html'},
 logout(){Store.logout();location.href='../index.html'}
};
