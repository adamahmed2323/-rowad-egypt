'use strict';
(()=>{
const API='https://ruwad-egypt-classroom-api.jazzymatch128.chatgpt.site', teacherRoute=location.pathname.includes('/teacher/'), session='rowad-egypt-student-session-v1';
const currentView={generation:0};
const native={home,library,examMenu,lesson,reviews,references,quiz,grade,save};
let student=null,token='',quizEvent=null,graded=false;
function create(tag,txt){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e}
function note(target,text){target.textContent=text}
function isCurrent(g){return currentView.generation===g}
function newView(){return ++currentView.generation}
function readSession(){try{return sessionStorage.getItem(session)||''}catch{return ''}}
function remember(v){try{v?sessionStorage.setItem(session,v):sessionStorage.removeItem(session)}catch{}}
function uid(){return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
async function request(path,{auth='',data}={}){
 const headers={};if(auth)headers.Authorization='Bearer '+auth;if(data!==undefined)headers['Content-Type']='application/json';
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
 try{const res=await fetch(API+path,{method:data===undefined?'GET':'POST',headers,body:data===undefined?undefined:JSON.stringify(data),credentials:'omit',cache:'no-store',signal:ctl.signal});
 const obj=await res.json();if(!res.ok)throw Error(obj.error||'unavailable');return obj}finally{clearTimeout(timer)}
}
const msg=e=>e.message==='class'?'كود المجموعة غير صحيح. راجعه مع المعلم.':e.message==='auth'?'كود الدخول غير صحيح.':e.message==='input'?'راجع الاسم المستعار والكود.':e.message==='capacity'?'وصلت المجموعة إلى الحد الأقصى. تواصل مع المعلم.':'تعذر الاتصال. تأكد من الإنترنت وحاول مرة أخرى.';
function setProfile(code,p){token=code;student=p;done=Object.fromEntries(p.done.map(i=>[i,true]));remember(code);renderNav()}
function reset(){newView();token='';student=null;done={};remember('');quizEvent=null;graded=false;showLogin()}
function renderNav(){
 const n=document.querySelector('nav');n.replaceChildren();
 if(teacherRoute){const a=create('a','رابط الطلاب');a.className='btn';a.href='../students/';n.append(a);return}
 const items=student?[['الرئيسية',home],['كل الدروس',library],['الاختبارات',examMenu],['مراجعات الكتاب',reviews],['المراجع',references],['نتائجي',report],['خروج',reset]]:[['دخول الطلاب',showLogin]];
 for(const [label,fn] of items){const b=create('button',label);b.onclick=()=>fn();n.append(b)}
}
function warn(id,message){const status=document.getElementById(id);if(status)status.textContent=message}
function showLogin(){
 newView();renderNav();put('<section class="hero"><span>الصف الأول الإعدادي · الفصل الدراسي الأول</span><h2>دخول الطلاب</h2><p>ذاكر الدروس وحل تدريبات التربية الإسلامية. استخدم اسمًا مستعارًا، ولا تكتب اسمك الكامل أو بريدك.</p></section><div class="grid"><section class="card"><h3>عندي كود شخصي</h3><form id="sign"><label>كود الدخول الشخصي <input name="code" required maxlength="64" autocapitalize="none" spellcheck="false" type="password" autocomplete="off" dir="ltr"></label><p><button class="primary">دخول</button></p></form></section><section class="card"><h3>أول مرة</h3><form id="join"><label>اسم مستعار <input name="alias" required minlength="2" maxlength="32" autocomplete="off"></label><p><label>كود المجموعة من المعلم <input name="classCode" required maxlength="64" autocapitalize="none" spellcheck="false" type="password" autocomplete="off" dir="ltr"></label></p><button class="primary">إنشاء حساب</button></form></section></div><p id="auth-status" role="status"></p>');
 const g=currentView.generation;
 const bind=(id,handler)=>document.getElementById(id).onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,fields=new FormData(form),buttons=[...document.querySelectorAll('#sign button,#join button')];buttons.forEach(b=>b.disabled=true);warn('auth-status','جارٍ الاتصال…');try{await handler(fields,g)}catch(err){if(isCurrent(g))warn('auth-status',msg(err))}finally{buttons.forEach(b=>b.disabled=false)}};
 bind('sign',async(f,g)=>{const code=String(f.get('code')).trim(),p=await request('/me',{auth:code});if(!isCurrent(g))return;setProfile(code,p);home()});
 bind('join',async(f,g)=>{const p=await request('/register',{data:{alias:String(f.get('alias')).trim(),classCode:String(f.get('classCode')).trim()}});if(!isCurrent(g))return;setProfile(p.code,p);newView();put('<div class="card"><h2>تم إنشاء حسابك</h2><p>احفظ كودك الشخصي. ستستخدمه للدخول من أي جهاز؛ لا تشاركه مع أي شخص.</p><input id="personal" dir="ltr" readonly aria-label="كود الدخول الشخصي"><p><button id="copy" class="primary">انسخ كودك</button> <button id="go">ابدأ المذاكرة</button></p><p id="copy-status" role="status"></p></div>');const out=document.getElementById('personal');out.value=p.code;
 document.getElementById('copy').onclick=async()=>{try{await navigator.clipboard.writeText(out.value);warn('copy-status','تم نسخ الكود.')}catch{out.select();warn('copy-status','حددنا الكود لتنسخه يدويًا.')}};
 document.getElementById('go').onclick=()=>library()});
}
function guarded(fn){return (...args)=>{if(teacherRoute)return showTeacherLogin();if(!student)return showLogin();newView();return fn(...args)}}
home=guarded(()=>{native.home();M.innerHTML=M.innerHTML.replace('63</strong>',lessons.reduce((n,l)=>n+l.q.length,0)+'</strong>');const p=create('p','أهلا، '+student.alias);p.setAttribute('aria-label','الحساب الحالي');M.prepend(p)});
library=guarded(native.library);lesson=guarded(i=>{native.lesson(i);const b=[...M.querySelectorAll('button')].find(x=>x.getAttribute('onclick')?.startsWith('save('));if(b){b.removeAttribute('onclick');b.textContent=done[i]?'تم تسجيل الإنجاز':'أنهيت المذاكرة';b.onclick=async()=>{b.disabled=true;try{await save(i);b.textContent='تم تسجيل الإنجاز'}catch(err){b.textContent='لم يُحفظ؛ أعد المحاولة'}finally{b.disabled=false}}}});
reviews=guarded(native.reviews);references=guarded(native.references);
examMenu=guarded(()=>{native.examMenu();M.innerHTML=M.innerHTML.replaceAll('21 سؤالا</p>','49 سؤالًا</p>').replace('63 سؤالا','147 سؤالًا')});
save=async i=>{if(!student)throw Error('auth');const code=token;await request('/lesson',{auth:code,data:{lesson:i}});if(code===token)done[i]=true};
quiz=guarded((...args)=>{graded=false;quizEvent=uid();native.quiz(...args)});
grade=()=>{
 if(!student||graded)return;graded=true;const code=token,body={eventId:quizEvent,lessons:origin[0],comprehensive:!!origin[1],total:current.length,score:current.reduce((n,q,i)=>{const ch=document.querySelector('#q'+i+' input:checked');return n+Number(!!ch&&q.opts[+ch.value]===q.right)},0)};
 native.grade();const status=create('p','جارٍ حفظ المحاولة…');status.setAttribute('role','status');document.getElementById('result').append(status);
 const send=async()=>{status.textContent='جارٍ حفظ المحاولة…';try{await request('/attempt',{auth:code,data:body});status.textContent='تم حفظ المحاولة في حسابك.'}catch{status.textContent='ظهرت نتيجتك، لكن لم تُحفظ بعد. ';const b=create('button','أعد الحفظ');b.onclick=send;status.append(b)}};send()
};
function longDate(time){return new Date(time).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'})}
function activityTitle(a){const labels=a.lessons.map(i=>lessons[i]?.t).filter(Boolean);return a.comprehensive?(labels.length===21?'اختبار شامل':'اختبار: '+labels.join('، ')):(labels[0]||'تدريب')}
function history(container,p){
 const lessonList=create('p','الدروس المنجزة: '+(p.done.map(i=>lessons[i]?.t).filter(Boolean).join('، ')||'لا يوجد'));
 container.append(lessonList);if(!p.attempts.length)container.append(create('p','لا توجد محاولات مسجلة.'));
 else{const list=create('ul');for(const a of p.attempts){list.append(create('li',activityTitle(a)+' · '+a.score+'/'+a.total+' · '+longDate(a.created_at)))}container.append(list)}
}
async function report(){
 if(!student)return showLogin();const g=newView();put('<h2>نتائجي</h2><p id="profile-status" role="status">جارٍ تحميل تقدمك…</p><section class="card" id="student-history"></section>');const code=token;
 try{const p=await request('/me',{auth:code});if(!isCurrent(g))return;warn('profile-status',p.alias+' · نتائج تدريبية وليست درجات رسمية');const el=document.getElementById('student-history');history(el,p);
 const del=create('button','احذف حسابي ونتائجي');del.onclick=async()=>{if(!confirm('حذف الحساب والنتائج نهائي. هل تريد المتابعة؟'))return;del.disabled=true;try{await request('/me',{auth:code,data:{remove:true}});if(token===code)reset()}catch(err){warn('profile-status',msg(err));del.disabled=false}};el.append(del);
 }catch(err){if(isCurrent(g))warn('profile-status',msg(err))}
}
function showTeacherLogin(){
 const g=newView();renderNav();put('<h2>لوحة المعلم</h2><section class="card"><p>دخول خاص للمعلم. لا تشارك مفتاح المعلم مع الطلاب.</p><form id="teacher-form"><label>مفتاح المعلم <input type="password" maxlength="64" name="secret" required dir="ltr" spellcheck="false" autocapitalize="none" autocomplete="off"></label><p><button class="primary">دخول</button></p></form><p id="teacher-status" role="status"></p></section>');
 document.getElementById('teacher-form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,btn=f.querySelector('button');btn.disabled=true;warn('teacher-status','جارٍ تحميل السجل…');try{const p=await request('/teacher',{auth:String(new FormData(f).get('secret')).trim()});if(isCurrent(g))renderTeacher(p.students)}catch(err){warn('teacher-status',msg(err))}finally{btn.disabled=false}};
}
function renderTeacher(students){
 newView();put('<h2>متابعة الطلاب</h2><p>تقدم تدريبي وليس درجات رسمية. تعرض اللوحة آخر ٢٠ نشاطًا مصححًا لكل حساب.</p><p id="teacher-count"></p><section class="grid" id="teacher-results"></section>');
 note(document.getElementById('teacher-count'),'عدد الحسابات: '+students.length);const wrap=document.getElementById('teacher-results'),b=create('button','قفل لوحة المعلم');b.onclick=showTeacherLogin;M.insertBefore(b,wrap);
 if(!students.length)wrap.append(create('p','ستظهر الحسابات هنا بعد التسجيل.'));
 for(const p of students){const c=create('article');c.className='card';c.append(create('h3',p.alias));history(c,p);wrap.append(c)}
}
if(teacherRoute)showTeacherLogin();
else{showLogin();const code=readSession(),g=currentView.generation;if(code){warn('auth-status','جارٍ استعادة جلستك…');request('/me',{auth:code}).then(p=>{if(isCurrent(g)){setProfile(code,p);home()}}).catch(e=>{if(isCurrent(g)){if(e.message==='auth')remember('');warn('auth-status',msg(e))}})}}
})();
