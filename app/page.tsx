"use client";
import {useEffect,useMemo,useState} from "react";
import type {CSSProperties} from "react";

type Subject={id:string,name:string,color:string};
type Homework={id:string,subjectId:string,title:string,details:string,due:string,done:boolean};
const palette=["#2459e0","#8a62d8","#e28a45","#239b83","#d65b83","#6684a8"];
export default function Page(){
 const [subjects,setSubjects]=useState<Subject[]>([]);
 const [homework,setHomework]=useState<Homework[]>([]);
 const [tab,setTab]=useState<"homework"|"subjects">("homework");
 const [subjectName,setSubjectName]=useState("");
 const [subjectId,setSubjectId]=useState("");
 const [title,setTitle]=useState("");
 const [details,setDetails]=useState("");
 const [due,setDue]=useState("");
 const [showForm,setShowForm]=useState(false);
 const [search,setSearch]=useState("");
 const [ready,setReady]=useState(false);
 useEffect(()=>{try{const s=localStorage.getItem("unidiary-subjects");const h=localStorage.getItem("unidiary-homework");if(s)setSubjects(JSON.parse(s));if(h)setHomework(JSON.parse(h));}catch{}setReady(true)},[]);
 function saveSubjects(next:Subject[]){setSubjects(next);localStorage.setItem("unidiary-subjects",JSON.stringify(next));}
 function saveHomework(next:Homework[]){setHomework(next);localStorage.setItem("unidiary-homework",JSON.stringify(next));}
 function addSubject(){if(!subjectName.trim())return;saveSubjects([...subjects,{id:crypto.randomUUID(),name:subjectName.trim(),color:palette[subjects.length%palette.length]}]);setSubjectName("");setShowForm(false);}
 function addHomework(){if(!title.trim()||!subjectId)return;saveHomework([{id:crypto.randomUUID(),subjectId,title:title.trim(),details:details.trim(),due,done:false},...homework]);setTitle("");setDetails("");setDue("");setShowForm(false);}
 function toggle(id:string){saveHomework(homework.map(x=>x.id===id?{...x,done:!x.done}:x));}
 function removeHomework(id:string){saveHomework(homework.filter(x=>x.id!==id));}
 function removeSubject(id:string){saveSubjects(subjects.filter(x=>x.id!==id));saveHomework(homework.filter(x=>x.subjectId!==id));}
 const filtered=useMemo(()=>homework.filter(x=>(x.title+" "+x.details+" "+(subjects.find(s=>s.id===x.subjectId)?.name||"")).toLowerCase().includes(search.toLowerCase())),[homework,subjects,search]);
 const pending=homework.filter(x=>!x.done).length;
 return <main className="shell"><aside className="sidebar"><div className="brand"><div className="brandmark">У</div><div><b>УниДневник</b><small>ПРЕДМЕТЫ И ДЗ</small></div></div><div className="side-label">МОЙ ДНЕВНИК</div><nav><button className={tab==="homework"?"navitem selected":"navitem"} onClick={()=>{setTab("homework");setShowForm(false)}}><span>✓</span>Домашние задания<i>{pending}</i></button><button className={tab==="subjects"?"navitem selected":"navitem"} onClick={()=>{setTab("subjects");setShowForm(false)}}><span>▦</span>Предметы<i>{subjects.length}</i></button></nav><div className="side-bottom"><div className="sync-dot"/> Данные хранятся на этом устройстве</div></aside>
 <section className="main"><header className="topbar"><div className="mobilebrand">УниДневник</div><span className="top-note">ТОЛЬКО ПРЕДМЕТЫ И ДОМАШКА</span></header><div className="content">
 <section className="hero"><div><div className="eyebrow">ТВОЙ УЧЕБНЫЙ ПЛАН</div><h1>Меньше хаоса.<br/><em>Больше порядка.</em></h1><p>Добавляй предметы, записывай домашние задания и отмечай выполненное.</p></div><div className="hero-art"><div className="art-card"><span>НА СЕГОДНЯ</span><b>{pending} заданий осталось</b><div className="art-lines"><i/><i/><i/></div><div className="art-sticker">✓</div></div></div></section>
 <div className="section-head"><div><div className="eyebrow">МОЯ УЧЁБА</div><h2>{tab==="homework"?"Домашние задания":"Мои предметы"}</h2></div><button className="add-btn" onClick={()=>setShowForm(v=>!v)}>{showForm?"× Закрыть":tab==="homework"?"+ Добавить ДЗ":"+ Добавить предмет"}</button></div>
 {showForm&&<section className="form-card"><div className="form-title">{tab==="homework"?"Новое домашнее задание":"Новый предмет"}</div>{tab==="subjects"?<><input value={subjectName} onChange={e=>setSubjectName(e.target.value)} placeholder="Название предмета"/><div className="form-bottom"><span/><button className="save-btn" onClick={addSubject} disabled={!subjectName.trim()}>Добавить предмет</button></div></>:<><select value={subjectId} onChange={e=>setSubjectId(e.target.value)}><option value="">Выбери предмет</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Что нужно сделать?"/><textarea value={details} onChange={e=>setDetails(e.target.value)} placeholder="Подробности: страницы, номера, требования…" rows={3}/><div className="form-bottom"><input type="date" value={due} onChange={e=>setDue(e.target.value)}/><button className="save-btn" onClick={addHomework} disabled={!title.trim()||!subjectId}>Сохранить ДЗ</button></div>{subjects.length===0&&<p className="hint">Сначала добавь хотя бы один предмет.</p>}</>}</section>}
 {tab==="homework"?<><div className="tools"><div className="search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Найти задание или предмет…"/></div><span className="count">{pending} осталось</span></div>{!ready?<div className="empty-state">Загружаем…</div>:filtered.length?<div className="entries">{filtered.map(x=>{const s=subjects.find(y=>y.id===x.subjectId);return <article className={x.done?"entry homework done":"entry homework"} key={x.id}><button className={x.done?"task-check checked":"task-check"} onClick={()=>toggle(x.id)}>{x.done?"✓":""}</button><div className="entry-body"><div className="subject-tag" style={{"--tag":s?.color||"#2459e0"} as CSSProperties}>{s?.name||"Предмет удалён"}</div><div className="entry-title">{x.title}</div>{x.details&&<p>{x.details}</p>}{x.due&&<small>Сдать до: {new Date(x.due+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"long"})}</small>}</div><button className="delete" title="Удалить задание" onClick={()=>removeHomework(x.id)}>×</button></article>})}</div>:<div className="empty-state"><div className="empty-icon">✓</div><b>{search?"Ничего не найдено":"Домашних заданий пока нет"}</b><p>{search?"Попробуй другой запрос.":"Добавь предмет, а затем запиши первое задание."}</p>{!search&&<button className="add-btn" onClick={()=>setTab("subjects")}>＋ Добавить предмет</button>}</div>}</>:<>{!ready?<div className="empty-state">Загружаем…</div>:subjects.length?<div className="subject-grid">{subjects.map(s=><article className="subject-card" key={s.id}><div className="subject-color" style={{background:s.color}}/><div className="subject-card-body"><b>{s.name}</b><span>{homework.filter(x=>x.subjectId===s.id&&!x.done).length} заданий осталось</span></div><button className="delete" title="Удалить предмет" onClick={()=>removeSubject(s.id)}>×</button></article>)}</div>:<div className="empty-state"><div className="empty-icon">▦</div><b>Добавь первый предмет</b><p>Например: История России, педагогика или философия.</p></div>}</>}
 <footer>УниДневник <span>·</span> Просто предметы и домашние задания</footer></div></section></main>;
}
