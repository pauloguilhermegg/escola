const Progress={
 key:'ponteProgress',
 get(){return JSON.parse(localStorage.getItem(this.key)||'{}')},
 save(id,correct){const p=this.get();p[id]={done:true,correct,at:new Date().toISOString()};localStorage.setItem(this.key,JSON.stringify(p))},
 total(){const p=this.get();return Object.values(p).filter(x=>x&&x.done).length},
 pct(totalExercises){const t=this.total();return totalExercises?Math.round(t/totalExercises*100):0},
 forSubject(db,subjectId){const ex=db.exercises.filter(e=>e.subjectId===subjectId);if(!ex.length)return{done:0,pct:0};const p=this.get();const done=ex.filter(e=>p[e.id]?.done).length;return{done,total:ex.length,pct:Math.round(done/ex.length*100)}}
};
const Favorites={
 key:'ponteFavorites',
 get(){return JSON.parse(localStorage.getItem(this.key)||'[]')},
 toggle(contentId){let f=this.get();if(f.includes(contentId))f=f.filter(x=>x!==contentId);else f.push(contentId);localStorage.setItem(this.key,JSON.stringify(f));return!f.includes(contentId)?'removido':'salvo'},
 has(contentId){return this.get().includes(contentId)}
};
const Answer={
 submit(exerciseId,selectedIndex,correctIndex){const ok=selectedIndex===correctIndex;Progress.save(exerciseId,ok);return ok}
};
