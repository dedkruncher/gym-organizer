import { useEffect, useMemo, useState } from 'react';
import { Dumbbell, CalendarDays, Newspaper, Lightbulb, Plus, ChevronLeft, ChevronRight, Trophy, X, Check, Flame, Activity, BookOpen, Clock3, Trash2, Pencil, Play, Target, HeartPulse, Footprints, RefreshCw, ExternalLink, Timer, CheckCircle2 } from 'lucide-react';
import { HealthConnect } from 'capacitor-health-connect';

type Exercise={id:string;name:string;muscle:string;sets:number;reps:string;weight:number;record:number;unit:string};
type Program={id:string;name:string;days:string;exercises:Exercise[]};
type Mark='done'|'missed';
type Tab='programs'|'exercises'|'calendar'|'tips'|'news'|'health';
type FeedItem={title:string;link:string;pubDate:string;description:string;author?:string};
const uid=()=>Math.random().toString(36).slice(2,10);
const initialExercises:Exercise[]=[
{id:'e1',name:'Жим лёжа',muscle:'Грудь',sets:4,reps:'8–10',weight:60,record:80,unit:'кг'},
{id:'e2',name:'Приседания со штангой',muscle:'Ноги',sets:4,reps:'8–10',weight:70,record:100,unit:'кг'},
{id:'e3',name:'Тяга верхнего блока',muscle:'Спина',sets:3,reps:'10–12',weight:45,record:55,unit:'кг'},
{id:'e4',name:'Жим гантелей сидя',muscle:'Плечи',sets:3,reps:'10–12',weight:16,record:20,unit:'кг'},
{id:'e5',name:'Сгибание рук на бицепс',muscle:'Бицепс',sets:3,reps:'12',weight:12,record:16,unit:'кг'}];
const starter:Program[]=[{id:'p1',name:'Тренировка A — верх тела',days:'Понедельник',exercises:initialExercises.slice(0,3)},{id:'p2',name:'Тренировка B — низ и плечи',days:'Четверг',exercises:initialExercises.slice(1,2).concat(initialExercises.slice(3))}];
const read=<T,>(key:string,fallback:T):T=>{try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch{return fallback}};
const fmt=(n:number)=>new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}).format(new Date(n));
const localKey=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const durationLabel=(seconds:number)=>`${Math.floor(seconds/3600).toString().padStart(2,'0')}:${Math.floor(seconds%3600/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
export default function App(){
 const [tab,setTab]=useState<Tab>('programs');
 const [programs,setPrograms]=useState<Program[]>(()=>read('gym-programs',starter));
 const [library,setLibrary]=useState<Exercise[]>(()=>read('gym-exercises',initialExercises));
 const [marks,setMarks]=useState<Record<string,Mark>>(()=>read('gym-marks',{}));
 const [modal,setModal]=useState<'program'|'exercise'|'assign'|null>(null);
 const [editing,setEditing]=useState<string|null>(null);
 const [programName,setProgramName]=useState('');
 const [selectedIds,setSelectedIds]=useState<string[]>([]);
 const [exName,setExName]=useState('');
 const [muscle,setMuscle]=useState('Грудь');
 const [sets,setSets]=useState('3');
 const [reps,setReps]=useState('10');
 const [weight,setWeight]=useState('20');
 const [record,setRecord]=useState('20');
 const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
 const [newsMode,setNewsMode]=useState<'news'|'research'>('news');
 const [activeProgram,setActiveProgram]=useState('p1');
 const [feedItems,setFeedItems]=useState<FeedItem[]>([]);
 const [feedLoading,setFeedLoading]=useState(false);
 const [feedError,setFeedError]=useState('');
 const [healthLoading,setHealthLoading]=useState(false);
 const [healthStatus,setHealthStatus]=useState('Не подключено');
 const [healthError,setHealthError]=useState('');
 const [healthData,setHealthData]=useState<{steps:number;calories:number;heart:number;resting:number;weight:number|null;sleepMinutes:number;updated:string}|null>(null);
 const [workoutOpen,setWorkoutOpen]=useState(false);
 const [workoutStartedAt,setWorkoutStartedAt]=useState<number|null>(null);
 const [elapsedSeconds,setElapsedSeconds]=useState(0);
 const [workoutIndex,setWorkoutIndex]=useState(0);
 const [sessionLog,setSessionLog]=useState<{date:string;minutes:number;program:string}[]>(()=>read('gym-session-log',[]));
 useEffect(()=>localStorage.setItem('gym-programs',JSON.stringify(programs)),[programs]);
 useEffect(()=>localStorage.setItem('gym-exercises',JSON.stringify(library)),[library]);
 useEffect(()=>localStorage.setItem('gym-marks',JSON.stringify(marks)),[marks]);
 useEffect(()=>localStorage.setItem('gym-session-log',JSON.stringify(sessionLog)),[sessionLog]);
 useEffect(()=>{if(!workoutOpen||!workoutStartedAt)return;const tick=()=>setElapsedSeconds(Math.floor((Date.now()-workoutStartedAt)/1000));tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer)},[workoutOpen,workoutStartedAt]);
 const today=localKey(new Date());
 const done=Object.values(marks).filter(x=>x==='done').length;
 const missed=Object.values(marks).filter(x=>x==='missed').length;
 const active=programs.find(p=>p.id===activeProgram)||programs[0];
 const openProgram=()=>{setEditing(null);setProgramName('');setSelectedIds([]);setModal('program')};
 const saveProgram=()=>{if(!programName.trim())return;const id=uid();setPrograms(v=>[...v,{id,name:programName.trim(),days:'По плану',exercises:library.filter(e=>selectedIds.includes(e.id))}]);setActiveProgram(id);setProgramName('');setSelectedIds([]);setModal(null)};
 const saveAssign=()=>{setPrograms(v=>v.map(p=>p.id===activeProgram?{...p,exercises:[...p.exercises,...library.filter(e=>selectedIds.includes(e.id)&&!p.exercises.some(x=>x.id===e.id))]}:p));setSelectedIds([]);setModal(null)};
 const openExercise=(e?:Exercise)=>{setEditing(e?.id||null);setExName(e?.name||'');setMuscle(e?.muscle||'Грудь');setSets(String(e?.sets||3));setReps(e?.reps||'10');setWeight(String(e?.weight||20));setRecord(String(e?.record||20));setModal('exercise')};
 const saveExercise=()=>{if(!exName.trim())return;const item:Exercise={id:editing||uid(),name:exName.trim(),muscle,sets:Math.max(1,Number(sets)||1),reps:reps||'10',weight:Math.max(0,Number(weight)||0),record:Math.max(Number(weight)||0,Number(record)||0),unit:'кг'};setLibrary(v=>editing?v.map(x=>x.id===editing?item:x):[item,...v]);setPrograms(v=>v.map(p=>({...p,exercises:p.exercises.map(x=>x.id===editing?item:x)})));setModal(null)};
 const changeWeight=(id:string,value:number)=>setLibrary(v=>v.map(x=>x.id===id?{...x,weight:value,record:Math.max(x.record,value)}:x));
 const markDay=(date:string,status:Mark|undefined)=>setMarks(v=>({...v,[date]:status}));
 const loadFeed=async()=>{
  setFeedLoading(true);setFeedError('');
  const query=newsMode==='news'?'силовые тренировки фитнес спорт when:7d':'strength training exercise science research when:30d';
  const rss='https://news.google.com/rss/search?q='+encodeURIComponent(query)+(newsMode==='news'?'&hl=ru&gl=RU&ceid=RU:ru':'&hl=en-US&gl=US&ceid=US:en');
  const clean=(value:string)=>value.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,360);
  try{
   let items:FeedItem[]=[];
   try{
    const response=await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rss),{cache:'no-store'});
    if(!response.ok)throw new Error('rss2json unavailable');
    const payload=await response.json();
    if(payload.status==='ok'&&Array.isArray(payload.items))items=payload.items.map((item:any)=>({title:String(item.title||'Без заголовка'),link:String(item.link||''),pubDate:String(item.pubDate||''),description:clean(String(item.description||'')),author:String(item.author||'')}));
   }catch{}
   if(!items.length){
    const response=await fetch('https://api.allorigins.win/raw?url='+encodeURIComponent(rss),{cache:'no-store'});
    if(!response.ok)throw new Error('RSS proxy unavailable');
    const xml=new DOMParser().parseFromString(await response.text(),'text/xml');
    if(xml.querySelector('parsererror'))throw new Error('Invalid RSS');
    items=Array.from(xml.querySelectorAll('item')).map(node=>({title:node.querySelector('title')?.textContent||'Без заголовка',link:node.querySelector('link')?.textContent||'',pubDate:node.querySelector('pubDate')?.textContent||'',description:clean(node.querySelector('description')?.textContent||''),author:node.querySelector('source')?.textContent||'Google News RSS'}));
   }
   if(!items.length)throw new Error('Источники пока не вернули публикации.');
   setFeedItems(items.slice(0,20));
  }catch(error){setFeedError(error instanceof Error?error.message:'Ошибка загрузки ленты.');setFeedItems([])}
  finally{setFeedLoading(false)}
 };
 useEffect(()=>{if(tab==='news')void loadFeed()},[tab,newsMode]);
 const connectHealth=async()=>{
  setHealthLoading(true);setHealthError('');
  try{
   const availability=await HealthConnect.checkAvailability();
   if(availability.availability!=='Available'){
    setHealthStatus(availability.availability==='NotInstalled'?'Health Connect не установлен':'Health Connect недоступен на устройстве');
    setHealthError('Установи или включи Health Connect. В Samsung Health также включи синхронизацию с Health Connect.');
    return;
   }
   setHealthStatus('Запрос разрешений…');
   const permission=await HealthConnect.requestHealthPermissions({read:['Steps','HeartRateSeries','ActiveCaloriesBurned','Weight','RestingHeartRate','SleepSession'] as any,write:[]});
   if(!permission.hasAllPermissions){setHealthStatus('Разрешения выданы частично');setHealthError('Разреши доступ к нужным показателям в окне Health Connect и попробуй обновить данные.');}
   else{setHealthStatus('Подключено через Health Connect');await refreshHealth();}
  }catch(error){setHealthStatus('Не подключено');setHealthError(error instanceof Error?error.message:'Не удалось подключиться к Health Connect.')}
  finally{setHealthLoading(false)}
 };
 const refreshHealth=async()=>{
  setHealthLoading(true);setHealthError('');
  try{
   const availability=await HealthConnect.checkAvailability();
   if(availability.availability!=='Available'){setHealthStatus('Health Connect недоступен');setHealthError('Проверь, установлен ли Health Connect на телефоне.');return}
   const permissions=await HealthConnect.checkHealthPermissions({read:['Steps','HeartRateSeries','ActiveCaloriesBurned','Weight','RestingHeartRate'],write:[]});
   if(!permissions.hasAllPermissions){setHealthStatus('Нужно выдать разрешения');setHealthError('Нажми «Подключить Samsung Health», чтобы выдать разрешения.');return}
   const start=new Date();start.setHours(0,0,0,0);const end=new Date();
   const range={type:'between' as const,startTime:start,endTime:end};
   const [steps,calories,heart,resting,weights,sleep]=await Promise.all([
    HealthConnect.readRecords({type:'Steps',timeRangeFilter:range,pageSize:1000}),
    HealthConnect.readRecords({type:'ActiveCaloriesBurned',timeRangeFilter:range,pageSize:1000}),
    HealthConnect.readRecords({type:'HeartRateSeries',timeRangeFilter:range,pageSize:1000}),
    HealthConnect.readRecords({type:'RestingHeartRate',timeRangeFilter:range,pageSize:1000}),
    HealthConnect.readRecords({type:'Weight',timeRangeFilter:{type:'before',time:end},pageSize:1,ascendingOrder:false}),
    HealthConnect.readRecords({type:'SleepSession' as any,timeRangeFilter:{type:'between',startTime:new Date(Date.now()-36*60*60*1000),endTime:end},pageSize:100}).catch(()=>({records:[]}))
   ]);
   const stepCount=steps.records.reduce((sum:any,r:any)=>sum+(r.count||0),0);
   const kcal=calories.records.reduce((sum:any,r:any)=>sum+(r.energy?.unit==='calories'?r.energy.value/1000:r.energy?.unit==='kilojoules'?r.energy.value/4.184:r.energy?.value||0),0);
   const samples=heart.records.flatMap((r:any)=>r.samples||[]);
   const latestWeight=weights.records[0] as any;
   const weightKg=latestWeight?.weight?.unit==='gram'?latestWeight.weight.value/1000:latestWeight?.weight?.unit==='pound'?latestWeight.weight.value*0.453592:latestWeight?.weight?.value??null;
   const sleepMinutes=sleep.records.reduce((sum:number,r:any)=>sum+Math.max(0,(new Date(r.endTime).getTime()-new Date(r.startTime).getTime())/60000),0);
    setHealthData({steps:stepCount,calories:Math.round(kcal),heart:samples.length?Math.round(samples.reduce((sum:number,x:any)=>sum+x.beatsPerMinute,0)/samples.length):0,resting:(resting.records[0] as any)?.beatsPerMinute||0,weight:weightKg,sleepMinutes:Math.round(sleepMinutes),updated:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});
   setHealthStatus('Подключено через Health Connect');
  }catch(error){setHealthError(error instanceof Error?error.message:'Не удалось прочитать данные. Проверь разрешения.')}
  finally{setHealthLoading(false)}
 };
  const startWorkout=(program:Program)=>{if(!program.exercises.length){setActiveProgram(program.id);setTab('exercises');return}setActiveProgram(program.id);setWorkoutIndex(0);setElapsedSeconds(0);setWorkoutStartedAt(Date.now());setWorkoutOpen(true)};
 const finishWorkout=()=>{const minutes=Math.max(1,Math.round(elapsedSeconds/60));setSessionLog(v=>[...v,{date:localKey(new Date()),minutes,program:active?.name||'Тренировка'}]);markDay(localKey(new Date()),'done');setWorkoutOpen(false);setWorkoutStartedAt(null);setElapsedSeconds(0);setWorkoutIndex(0)};
 const completeExercise=()=>{if(!active)return;if(workoutIndex<active.exercises.length-1)setWorkoutIndex(v=>v+1);else finishWorkout()};
 const workoutMinutesToday=sessionLog.filter(x=>x.date===today).reduce((sum,x)=>sum+x.minutes,0);
 const monthDays=useMemo(()=>{const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1).getDay(),offset=(first+6)%7,total=new Date(y,m+1,0).getDate();return [...Array(offset).fill(null),...Array.from({length:total},(_,i)=>i+1)]},[month]);
 const nav:[Tab,string,any][]=[['programs','Планы',Dumbbell],['exercises','Упражнения',Activity],['calendar','Календарь',CalendarDays],['tips','Советы',Lightbulb],['news','Лента',Newspaper],['health','Здоровье',HeartPulse]];
 return <div className="app-shell">
  <header className="topbar"><div className="brand"><div className="brand-icon"><img src="./gym.svg" alt=""/></div><div><b>GYM <span>ORGANIZER</span></b><small>ТВОЙ ПРОГРЕСС — ТВОИ ПРАВИЛА</small></div></div><div className="avatar">GO</div></header>
  <main>
   {tab==='programs'&&<section>
    <div className="eyebrow">ТРЕНИРОВОЧНЫЙ ПЛАН</div><h1>Твои программы<span className="lime">.</span></h1><p className="sub">Собери план и следи за прогрессом на каждой тренировке.</p>
    <div className="hero-stats"><div><Flame/><b>{done}</b><small>ТРЕНИРОВОК</small></div><div><Target/><b>{programs.length}</b><small>ПРОГРАММ</small></div><div><Trophy/><b>{library.length}</b><small>УПРАЖНЕНИЙ</small></div></div><button className="primary wide home-start" onClick={()=>active&&startWorkout(active)} disabled={!active}><Play size={18} fill="currentColor"/> Начать тренировку{active?' · '+active.name:''}</button>
    <div className="section-head"><h2>Мои программы</h2><button className="icon-btn" onClick={openProgram}><Plus size={19}/></button></div>
    {programs.length===0&&<div className="empty">Пока нет программ. Создай первую тренировку.</div>}
    {programs.map(p=><article className={'program-card '+(activeProgram===p.id?'selected':'')} key={p.id} onClick={()=>setActiveProgram(p.id)}><div className="card-top"><span className="tag">ПРОГРАММА</span><button className="tiny" onClick={e=>{e.stopPropagation();setPrograms(v=>v.filter(x=>x.id!==p.id))}}><Trash2 size={15}/></button></div><h3>{p.name}</h3><p>{p.days} · {p.exercises.length} упражнений</p><div className="exercise-preview">{p.exercises.slice(0,3).map(e=><span key={e.id}>{e.name}</span>)}</div><button className="start-btn" onClick={e=>{e.stopPropagation();startWorkout(p)}}><Play size={15} fill="currentColor"/> Начать тренировку</button></article>)}
    <button className="outline-wide" onClick={openProgram}><Plus size={17}/> Добавить новую программу</button>
    {active&&<div className="hint"><b>Выбрано:</b> {active.name}.<button className="assign-btn" onClick={()=>{setSelectedIds([]);setModal('assign')}}><Plus size={14}/> Добавить упражнения в эту программу</button></div>}
   </section>}
   {tab==='exercises'&&<section><div className="eyebrow">БАЗА ДВИЖЕНИЙ</div><h1>Упражнения<span className="lime">.</span></h1><p className="sub">Записывай рабочие веса и личные рекорды.</p><button className="primary wide" onClick={()=>openExercise()}><Plus size={17}/> Добавить упражнение</button>
    <div className="exercise-list">{library.map(e=><article className="exercise-card" key={e.id}><div className="exercise-head"><div><span className="tag">{e.muscle.toUpperCase()}</span><h3>{e.name}</h3><small>{e.sets} подхода · {e.reps} повторений</small></div><button className="tiny" onClick={()=>openExercise(e)}><Pencil size={16}/></button></div><div className="weight-row"><label>Рабочий вес <b>{e.weight} кг</b></label><div className="weight-controls"><button onClick={()=>changeWeight(e.id,Math.max(0,e.weight-2.5))}>−</button><input aria-label="Рабочий вес" type="number" value={e.weight} onChange={ev=>changeWeight(e.id,Math.max(0,Number(ev.target.value)||0))}/><button onClick={()=>changeWeight(e.id,e.weight+2.5)}>+</button></div><div className="record"><Trophy size={15}/> Рекорд: <b>{e.record} кг</b></div></div></article>)}</div>
   </section>}
   {tab==='calendar'&&<section><div className="eyebrow">ДИСЦИПЛИНА РЕШАЕТ</div><h1>Календарь<span className="lime">.</span></h1><p className="sub">Отмечай каждый шаг — даже день отдыха.</p><div className="calendar-summary"><div><b>{done}</b><small>ПОСЕЩЕНИЙ</small></div><div><b>{missed}</b><small>ПРОПУСКОВ</small></div><div><b>{done+missed}</b><small>ОТМЕТОК</small></div></div><div className="calendar-card"><div className="month-head"><button className="icon-btn" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}><ChevronLeft/></button><b>{fmt(month)}</b><button className="icon-btn" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}><ChevronRight/></button></div><div className="calendar-grid">{['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].map(d=><span className="weekday" key={d}>{d}</span>)}{monthDays.map((d,i)=>{const key=d?localKey(new Date(month.getFullYear(),month.getMonth(),d)):'blank'+i;const status=d?marks[key]:undefined;return <button key={key} disabled={!d} className={'day '+(status||'')+(key===today?' today':'')} onClick={()=>{if(d){const date=key;const current=marks[date];markDay(date,current==='done'?'missed':current==='missed'?undefined:'done')}}} ><span className="day-number">{d||''}</span>{status==='done'&&<Check size={12}/>}{status==='missed'&&<X size={12}/>}</button>})}</div><div className="legend"><span><i className="dot done-dot"/> Был в зале</span><span><i className="dot miss-dot"/> Пропустил</span><span><i className="dot"/> Не отмечено</span></div></div><div className="hint">Нажми на дату, чтобы отметить посещение. Повторное нажатие переключит отметку на пропуск; ещё одно нажатие снимет её.</div></section>}
   {tab==='tips'&&<section><div className="eyebrow">ИДЕИ ДЛЯ ТРЕНИРОВОК</div><h1>Рекомендации<span className="lime">.</span></h1><p className="sub">Подборка упражнений и подсказок по технике.</p><div className="feature-card"><span className="tag">БАЗОВОЕ УПРАЖНЕНИЕ</span><h2>Приседания со штангой</h2><p>Развивают квадрицепсы, ягодичные мышцы и мышцы корпуса.</p><ul><li>Стопы примерно на ширине плеч.</li><li>Сохраняй устойчивое положение корпуса.</li><li>Опускайся подконтрольно, без боли.</li></ul><span className="muscle-chip">Ноги · Ягодицы · Кор</span></div><div className="tip-grid"><article><Target/><b>Прогрессия нагрузки</b><p>Увеличивай вес постепенно, когда уверенно выполняешь заданные повторения с хорошей техникой.</p></article><article><Clock3/><b>Отдых между подходами</b><p>Для тяжёлых базовых движений часто требуется больше отдыха, чем для изолирующих упражнений.</p></article><article><Activity/><b>Разминка</b><p>Начинай с лёгкой общей разминки и разминочных подходов перед рабочим весом.</p></article><article><BookOpen/><b>Техника важнее веса</b><p>Не гонись за рекордом ценой контроля движения и безопасности.</p></article></div></section>}
   {tab==='news'&&<section><div className="eyebrow">СПОРТ И НАУКА · RSS</div><h1>Лента<span className="lime">.</span></h1><p className="sub">Свежие публикации из открытых RSS-источников. Нажми на материал, чтобы открыть оригинал.</p><div className="segmented"><button className={newsMode==='news'?'active':''} onClick={()=>setNewsMode('news')}>Новости</button><button className={newsMode==='research'?'active':''} onClick={()=>setNewsMode('research')}>Исследования</button></div><button className="outline-wide refresh-feed" onClick={()=>void loadFeed()} disabled={feedLoading}><RefreshCw size={15} className={feedLoading?'spin':''}/>{feedLoading?'Обновляем…':'Обновить ленту'}</button>{feedLoading&&<div className="empty">Загружаем свежие публикации…</div>}{feedError&&<div className="hint error-hint">{feedError} Проверь подключение к интернету и попробуй ещё раз.</div>}{!feedLoading&&!feedError&&feedItems.map((item,i)=><article className="media-card" key={item.link||i}><div className="media-top"><span className="tag">{newsMode==='news'?'НОВОСТЬ':'ИССЛЕДОВАНИЕ'}</span><span>{item.pubDate?new Date(item.pubDate).toLocaleDateString('ru-RU'):''}</span></div><h3>{item.title}</h3>{item.description&&<p>{item.description}</p>}<small>{item.author||'Google News RSS'}</small>{item.link&&<a className="article-link" href={item.link} target="_blank" rel="noreferrer">Читать источник <ExternalLink size={13}/></a>}</article>)}{!feedLoading&&!feedError&&!feedItems.length&&<div className="empty">Пока нет публикаций. Нажми «Обновить ленту».</div>}<p className="disclaimer">Заголовки и ссылки загружаются из RSS. Полный текст и доступность публикаций зависят от сайта-источника.</p></section>}
   {tab==='health'&&<section><div className="eyebrow">СИНХРОНИЗАЦИЯ АКТИВНОСТИ</div><h1>Samsung Health<span className="lime">.</span></h1><p className="sub">Данные Samsung Health через Android Health Connect. Доступ открывается только после твоего разрешения.</p><div className="health-connect-card"><div className="health-brand"><div className="health-logo"><HeartPulse size={22}/></div><div><b>Samsung Health</b><small>{healthStatus}</small></div><span className={'status-dot '+(healthData?'connected':'')}/></div><p>В Samsung Health включи подключение к Health Connect и разреши GYM Organizer читать выбранные показатели.</p><button className="primary wide" onClick={()=>void connectHealth()} disabled={healthLoading}><HeartPulse size={17}/>{healthLoading?'Подключаем…':'Подключить Samsung Health'}</button><button className="outline-wide" onClick={()=>void refreshHealth()} disabled={healthLoading}><RefreshCw size={15}/>{healthLoading?'Загрузка…':'Обновить показатели'}</button>{healthError&&<div className="hint error-hint">{healthError}</div>}</div><div className="section-head"><h2>Сегодня</h2><span className="health-updated">{healthData?'Обновлено в '+healthData.updated:'Нет синхронизации'}</span></div><div className="health-grid"><article className="health-metric"><Footprints/><b>{healthData?healthData.steps.toLocaleString('ru-RU'):'—'}</b><small>ШАГОВ</small></article><article className="health-metric"><Flame/><b>{healthData?healthData.calories.toLocaleString('ru-RU'):'—'}</b><small>АКТИВНЫЕ ККАЛ</small></article><article className="health-metric"><HeartPulse/><b>{healthData?.heart?healthData.heart+' уд/мин':'—'}</b><small>СРЕДНИЙ ПУЛЬС</small></article><article className="health-metric"><Activity/><b>{healthData?.resting?healthData.resting+' уд/мин':'—'}</b><small>ПУЛЬС ПОКОЯ</small></article><article className="health-metric"><Clock3/><b>{healthData?.sleepMinutes?Math.floor(healthData.sleepMinutes/60)+' ч '+healthData.sleepMinutes%60+' мин':'—'}</b><small>СОН ЗА ПОСЛЕДНЮЮ НОЧЬ</small></article><article className="health-metric"><Timer/><b>{Math.floor(workoutMinutesToday/60)} ч {workoutMinutesToday%60} мин</b><small>ТРЕНИРОВКИ В GYM ORGANIZER СЕГОДНЯ</small></article></div><article className="health-metric weight-metric"><Target/><div><b>{healthData?.weight?healthData.weight.toFixed(1)+' кг':'—'}</b><small>ПОСЛЕДНИЙ ЗАПИСАННЫЙ ВЕС</small></div></article><div className="hint health-note">Сон загружается из записей SleepSession, которые Samsung Health передаёт в Health Connect. Время тренировок учитывает занятия, завершённые в GYM Organizer; это не автоматическая история тренировок Samsung Health.</div><button className="text-action" onClick={()=>HealthConnect.openHealthConnectSetting().catch(()=>setHealthError('Не удалось открыть настройки Health Connect.'))}>Открыть настройки Health Connect <ExternalLink size={13}/></button></section>}
  </main>
  <nav className="bottom-nav">{nav.map(([id,label,Icon])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={20}/><span>{label}</span></button>)}</nav>
  {workoutOpen&&active&&<div className="workout-backdrop"><div className="workout-modal"><div className="workout-modal-head"><div><span className="eyebrow">ТРЕНИРОВКА В ПРОЦЕССЕ</span><h2>{active.name}</h2></div><button className="icon-btn" onClick={finishWorkout}><X/></button></div><div className="workout-live-stats"><div><Timer/><b>{durationLabel(elapsedSeconds)}</b><small>ВРЕМЯ</small></div><div><HeartPulse/><b>{healthData?.heart?healthData.heart+' уд/мин':'—'}</b><small>СРЕДНИЙ ПУЛЬС ИЗ HEALTH</small></div><div><Flame/><b>{healthData?healthData.calories+' ккал':'—'}</b><small>АКТИВНОСТЬ ЗА ДЕНЬ</small></div></div><div className="workout-progress"><span>Упражнение {Math.min(workoutIndex+1,active.exercises.length)} из {active.exercises.length}</span><div><i style={{width:((workoutIndex+1)/Math.max(active.exercises.length,1)*100)+'%'}}/></div></div><div className="workout-exercises">{active.exercises.map((exercise,index)=><article key={exercise.id} className={'workout-exercise '+(index===workoutIndex?'current':'')+(index<workoutIndex?' completed':'')}><div className="workout-exercise-title"><span className="workout-index">{index<workoutIndex?<CheckCircle2 size={17}/>:String(index+1).padStart(2,'0')}</span><b>{exercise.name}</b></div>{index===workoutIndex&&<div className="workout-exercise-details"><div><small>ПОДХОДЫ</small><b>{exercise.sets}</b></div><div><small>ПОВТОРЕНИЯ</small><b>{exercise.reps}</b></div><div><small>РАБОЧИЙ ВЕС</small><b>{exercise.weight} кг</b></div><button className="primary wide" onClick={completeExercise}><CheckCircle2 size={17}/>{index===active.exercises.length-1?'Завершить тренировку':'Упражнение выполнено'}</button></div>}</article>)}</div><button className="outline-wide finish-workout" onClick={finishWorkout}>Закончить тренировку</button></div></div>}
  {modal&&<div className="modal-backdrop" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><h2>{modal==='program'?'Новая программа':editing?'Изменить упражнение':'Новое упражнение'}</h2><button className="icon-btn" onClick={()=>setModal(null)}><X/></button></div>{modal==='program'?<><label>Название программы</label><input className="field" placeholder="Например, Верх тела" value={programName} onChange={e=>setProgramName(e.target.value)}/><label>Упражнения в программе</label><div className="pick-list">{library.map(ex=><label className="pick-item" key={ex.id}><input type="checkbox" checked={selectedIds.includes(ex.id)} onChange={ev=>setSelectedIds(v=>ev.target.checked?[...v,ex.id]:v.filter(id=>id!==ex.id))}/><span><b>{ex.name}</b><small>{ex.sets} подхода · {ex.reps} повторений</small></span></label>)}</div><button className="primary wide" onClick={saveProgram} disabled={!programName.trim()}>Создать программу</button></>:modal==='assign'?<><p className="sub">Выбери упражнения для программы «{active?.name}».</p><div className="pick-list">{library.filter(ex=>!active?.exercises.some(x=>x.id===ex.id)).map(ex=><label className="pick-item" key={ex.id}><input type="checkbox" checked={selectedIds.includes(ex.id)} onChange={ev=>setSelectedIds(v=>ev.target.checked?[...v,ex.id]:v.filter(id=>id!==ex.id))}/><span><b>{ex.name}</b><small>{ex.sets} подхода · {ex.reps} повторений</small></span></label>)}</div><button className="primary wide" onClick={saveAssign} disabled={!selectedIds.length}>Добавить выбранные</button></>:<><label>Название упражнения</label><input className="field" placeholder="Например, Жим лёжа" value={exName} onChange={e=>setExName(e.target.value)}/><label>Группа мышц</label><select className="field" value={muscle} onChange={e=>setMuscle(e.target.value)}>{['Грудь','Спина','Ноги','Плечи','Бицепс','Трицепс','Пресс','Предплечья','Всё тело'].map(x=><option key={x}>{x}</option>)}</select><div className="form-row"><div><label>Подходы</label><input className="field" type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></div><div><label>Повторения</label><input className="field" value={reps} onChange={e=>setReps(e.target.value)}/></div></div><div className="form-row"><div><label>Рабочий вес (кг)</label><input className="field" type="number" min="0" step=".5" value={weight} onChange={e=>setWeight(e.target.value)}/></div><div><label>Рекорд (кг)</label><input className="field" type="number" min="0" step=".5" value={record} onChange={e=>setRecord(e.target.value)}/></div></div><button className="primary wide" onClick={saveExercise} disabled={!exName.trim()}>{editing?'Сохранить изменения':'Добавить упражнение'}</button></>}</div></div>}
 </div>
}