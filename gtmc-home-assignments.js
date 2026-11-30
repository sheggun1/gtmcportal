(function(){
'use strict';
const $=id=>document.getElementById(id), esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roles=()=>window.S&&S.user?String(S.user.role||'').split(',').map(x=>x.trim()):[];
const isAdmin=()=>roles().includes('admin')||(window.hasRole&&window.hasRole('admin')), isParent=()=>roles().includes('parent')||(window.hasRole&&window.hasRole('parent')), isStudent=()=>roles().includes('student')||(window.hasRole&&window.hasRole('student')), isTeacher=()=>roles().some(x=>['class_teacher','subject_teacher'].includes(x))||(window.hasRole&&(window.hasRole('class_teacher')||window.hasRole('subject_teacher')));
let tickerTimer=null;
function youtubeEmbed(url){try{const u=new URL(url);let id='';if(u.hostname.includes('youtu.be'))id=u.pathname.split('/').filter(Boolean)[0]||'';else id=u.searchParams.get('v')||((u.pathname.match(/\/embed\/([^/]+)/)||[])[1])||'';return /^[\w-]{11}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id+'?rel=0':'';}catch(e){return '';}}
function mountHome(){
 if($('gtmcPublicHome'))return;
 const login=$('loginView');if(!login)return;
 const home=document.createElement('div');home.id='gtmcPublicHome';
 home.innerHTML='<header class="gh-nav"><div class="gh-brand"><img src="/school-crest.png" alt="" onerror="this.style.display=\'none\'"><div><b>GREATER TOMORROW MODEL COLLEGE</b><small>ADO-EKITI · JESUS, OUR TEACHER</small></div></div><button id="ghLogin" type="button">Portal Sign In</button></header><section class="gh-hero"><div class="gh-copy"><span class="gh-kicker">LEARNING · PROGRESS · EXCELLENCE</span><h1 id="ghHeadline">Welcome to Greater Tomorrow Model College</h1><p id="ghDescription">A school community committed to learning, progress and excellence.</p><button id="ghEnter" type="button">Access School Portal</button></div><div class="gh-hero-mark"><img src="/school-crest.png" alt="School crest" onerror="this.style.display=\'none\'"></div></section><section class="gh-features"><div><span>01</span><h2>Academic Progress</h2><p>Secure access to results, assessments and school records.</p></div><div><span>02</span><h2>Connected Community</h2><p>Dedicated access for parents, students and school staff.</p></div><div><span>03</span><h2>Learning Support</h2><p>Assignments, learning resources and important school updates.</p></div></section><section class="gh-video"><div><span class="gh-kicker">GETTING STARTED</span><h2>Explore the GTMC Portal</h2><p>Watch the school’s introduction or portal tutorial.</p></div><div id="ghVideoFrame" class="gh-video-frame"><div class="gh-video-placeholder"><strong>YouTube video placeholder</strong><span>The school administrator can add the homepage YouTube link from the portal settings.</span></div></div></section><footer class="gh-footer">© <span id="ghYear"></span> Greater Tomorrow Model College · Ado-Ekiti</footer>';
 document.body.insertBefore(home,login);login.style.display='none';
 const style=document.createElement('style');style.id='gtmcPublicHomeCss';style.textContent='#gtmcPublicHome{position:fixed;inset:0;z-index:80;overflow:auto;background:#f5f8fc;color:#17324d;font-family:inherit}.gh-nav{height:76px;background:#fff;border-bottom:1px solid #dce6f1;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(18px,6vw,84px)}.gh-brand{display:flex;align-items:center;gap:12px}.gh-brand img{width:48px;height:48px;object-fit:contain}.gh-brand b{display:block;font-size:13px;color:#083f78}.gh-brand small{font-size:10px;letter-spacing:.12em;color:#66788c}.gh-nav button,.gh-copy button{background:#0756a8;color:white;border:0;border-radius:8px;padding:12px 19px;font-weight:800}.gh-hero{min-height:390px;padding:65px clamp(20px,8vw,120px);display:flex;align-items:center;justify-content:space-between;gap:30px;background:linear-gradient(115deg,#071d3c,#0756a8);color:#fff}.gh-copy{max-width:650px}.gh-kicker{font-size:11px;letter-spacing:.18em;font-weight:800;color:#e6bd5d}.gh-copy h1{font-size:clamp(34px,5vw,58px);line-height:1.08;margin:16px 0}.gh-copy p{font-size:16px;color:#dce9f8;max-width:600px;margin-bottom:24px}.gh-hero-mark img{width:clamp(130px,18vw,220px);height:220px;object-fit:contain;background:#fff;border-radius:28px;padding:18px;box-shadow:0 18px 50px #001a3a66}.gh-features{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:42px clamp(20px,8vw,120px)}.gh-features>div{background:#fff;padding:23px;border:1px solid #dce6f1;border-radius:14px}.gh-features span{color:#c28b1d;font-weight:900}.gh-features h2{font-size:17px;color:#073f78;margin:10px 0}.gh-features p{color:#65788e;font-size:13px}.gh-video{display:grid;grid-template-columns:1fr 1.3fr;gap:28px;align-items:center;padding:35px clamp(20px,8vw,120px) 55px;background:#eaf1f9}.gh-video h2{font-size:26px;color:#073f78;margin:8px 0}.gh-video-frame{aspect-ratio:16/9;background:#0b1f46;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px #001b3a22}.gh-video-frame iframe{width:100%;height:100%;border:0}.gh-video-placeholder{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:20px;gap:10px}.gh-video-placeholder strong{font-size:20px}.gh-video-placeholder span{font-size:13px;color:#cbd9eb;max-width:360px}.gh-footer{text-align:center;padding:22px;color:#6b7d91;font-size:12px}@media(max-width:700px){.gh-hero{min-height:340px;padding:42px 22px}.gh-hero-mark{display:none}.gh-features{grid-template-columns:1fr;padding:24px 18px}.gh-video{grid-template-columns:1fr;padding:28px 18px}.gh-nav{padding:0 14px}.gh-brand b{font-size:11px}.gh-brand img{width:38px;height:38px}}';
 document.head.appendChild(style);
 $('ghLogin').onclick=showLogin; $('ghEnter').onclick=showLogin; $('ghYear').textContent=new Date().getFullYear();
}
function showLogin(){const h=$('gtmcPublicHome');if(h)h.style.display='none';if($('loginView'))$('loginView').style.display='flex';tickerMount();loadTicker();}
function showHome(){if($('gtmcPublicHome'))$('gtmcPublicHome').style.display='none';if($('loginView'))$('loginView').style.display='flex';if($('appView'))$('appView').style.display='none';tickerMount();loadTicker();}
async function loadHomeSettings(){try{const d=await api('getHomepageSettings');if($('ghHeadline'))$('ghHeadline').textContent=d.headline||'Welcome to Greater Tomorrow Model College';if($('ghDescription'))$('ghDescription').textContent=d.description||'';const embed=youtubeEmbed(d.youtubeUrl||'');if($('ghVideoFrame'))$('ghVideoFrame').innerHTML=embed?'<iframe src="'+embed+'" title="GTMC homepage video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>':'<div class="gh-video-placeholder"><strong>YouTube video placeholder</strong><span>The school administrator can add the homepage YouTube link from the portal settings.</span></div>';}catch(e){}}
function tickerMount(){
 const app=$('appView'),login=$('loginView');if(!app||!login)return;
 let bar=$('gtmcTickerBar');if(!bar){bar=document.createElement('div');bar.id='gtmcTickerBar';bar.innerHTML='<div class="gtmc-ticker-label">SCHOOL UPDATE</div><div class="gtmc-ticker-window"><div class="gtmc-ticker-track" id="gtmcTickerTrack"><span>Welcome to GTMC Portal</span></div></div>';}
 const signedIn=!!(window.S&&S.token&&S.user);
 if(signedIn){if(bar.parentNode!==app||bar!==app.firstElementChild)app.insertBefore(bar,app.firstChild);}
 else if(bar.parentNode!==login.parentNode||bar.nextElementSibling!==login){login.parentNode.insertBefore(bar,login);}
 if(!$('gtmcTickerCss')){const st=document.createElement('style');st.id='gtmcTickerCss';st.textContent='#gtmcTickerBar{height:39px;min-height:39px;width:100%;display:flex;align-items:center;background:#071f42;color:#fff;overflow:hidden;position:relative;z-index:45;border-bottom:2px solid #d9ad43;flex:none}.gtmc-ticker-label{background:#d9ad43;color:#102a4c;font-weight:900;font-size:10px;letter-spacing:.1em;padding:0 14px;height:100%;display:flex;align-items:center;white-space:nowrap;z-index:1}.gtmc-ticker-window{overflow:hidden;flex:1;white-space:nowrap}.gtmc-ticker-track{display:inline-flex;align-items:center;gap:65px;min-width:max-content;animation:gtmcTickerMove 28s linear infinite;padding-left:0}.gtmc-ticker-track span{font-size:12px;font-weight:700;padding:0 24px}.gtmc-ticker-track:hover{animation-play-state:paused}@keyframes gtmcTickerMove{from{transform:translateX(-100%)}to{transform:translateX(100vw)}}@media(prefers-reduced-motion:reduce){.gtmc-ticker-track{animation:none;transform:none}}';document.head.appendChild(st);}
}
async function loadTicker(){tickerMount();try{const list=await api('getTickerAnnouncements');const track=$('gtmcTickerTrack');if(!track)return;const active=(list||[]).filter(x=>x.message);track.innerHTML=(active.length?active.map(x=>'<span><b>'+esc(x.title||'Announcement')+':</b> '+esc(x.message)+'</span>'):[ '<span>Welcome to GTMC Portal</span>' ]).join('');}catch(e){}}
function addNav(panel,label,group){
 const side=$('sidebar');if(!side||side.querySelector('[data-tab="'+panel+'"]'))return;
 let g=side.querySelector('.group:last-child');if(!g){g=document.createElement('div');g.className='group';side.appendChild(g);}
 const item=document.createElement('div');item.className='nav-item';item.dataset.tab=panel;item.innerHTML='<span class="dot"></span><span>'+label+'</span>';item.onclick=()=>window.setNav(panel);g.appendChild(item);
}
function addTickerAdmin(){
 if(!isAdmin()||$('gtmcTickerAdmin'))return;const main=$('main');if(!main)return;
 const p=document.createElement('section');p.id='gtmcTickerAdmin';p.className='panel';p.dataset.panel='gtmcTickerAdmin';
 p.innerHTML='<div class="page-head"><h1>Scrolling Announcements</h1><p>Publish a continuous top-of-screen announcement for parents, staff, students or everyone.</p></div><div class="card"><div class="grid cols-3"><div><label>Audience</label><select id="gtAudience"><option value="parent">Parents only</option><option value="staff">Staff only</option><option value="student">Students only</option><option value="all">Everyone</option><option value="public">Public homepage</option></select></div><div><label>Short title</label><input id="gtTitle" maxlength="120" placeholder="e.g. Important notice"></div><div><label>Announcement</label><input id="gtMessage" maxlength="1200" placeholder="Type the scrolling announcement"></div></div><div class="row" style="margin-top:12px"><button id="gtSend">Publish announcement</button><button class="sec" id="gtRefresh">Refresh list</button></div><div id="gtStatus" class="portal-note"></div><div id="gtRows"></div></div></section>';
 main.appendChild(p);addNav('gtmcTickerAdmin','Scrolling Announcements','Communication');
 $('gtSend').onclick=async()=>{try{await api('adminSaveTickerAnnouncement',{audience:$('gtAudience').value,title:$('gtTitle').value,message:$('gtMessage').value});$('gtStatus').textContent='Announcement published.';$('gtMessage').value='';await adminTickerList();await loadTicker();}catch(e){$('gtStatus').textContent=e.message;}};
 $('gtRefresh').onclick=adminTickerList;adminTickerList();
}
async function adminTickerList(){const box=$('gtRows');if(!box)return;try{const rows=await api('adminListTickerAnnouncements');box.innerHTML=rows.length?rows.map(x=>'<div class="ann-card"><div class="row" style="justify-content:space-between"><b>'+esc(x.title)+' · '+esc(x.audience)+'</b><button class="danger sm" data-id="'+esc(x.id)+'">Remove</button></div><div class="msg">'+esc(x.message)+'</div></div>').join(''):'<div class="empty">No scrolling announcements yet.</div>';box.querySelectorAll('button[data-id]').forEach(b=>b.onclick=async()=>{await api('adminDeleteTickerAnnouncement',{id:b.dataset.id});adminTickerList();loadTicker();});}catch(e){box.textContent=e.message;}}
function addHomeAdmin(){
 if(!isAdmin()||$('gtmcHomeAdmin'))return;const main=$('main');if(!main)return;
 const p=document.createElement('section');p.id='gtmcHomeAdmin';p.className='panel';p.dataset.panel='gtmcHomeAdmin';
 p.innerHTML='<div class="page-head"><h1>Login Page Tutorial Link</h1><p>Add a small YouTube tutorial link to the original school login page.</p></div><div class="card"><div><label>YouTube tutorial link</label><input id="ghAdminYoutube" type="url" placeholder="Paste the YouTube link here, e.g. https://youtu.be/XXXXXXXXXXX"></div><div class="row" style="margin-top:14px"><button id="ghSaveHome">Save tutorial link</button><button class="sec" id="ghLoadHome">Reload</button></div><div id="ghAdminStatus" class="portal-note">The login page will show a small placeholder until a link is saved.</div></div>';
 main.appendChild(p);addNav('gtmcHomeAdmin','Login Tutorial Link','Settings');
 let saved={headline:'Welcome to Greater Tomorrow Model College',description:'A school community committed to learning, progress and excellence.'};
 async function load(){try{const d=await api('getHomepageSettings');saved={headline:d.headline||saved.headline,description:d.description||saved.description};$('ghAdminYoutube').value=d.youtubeUrl||'';$('ghAdminStatus').textContent='Current tutorial link loaded.';}catch(e){$('ghAdminStatus').textContent=e.message;}}
 $('ghLoadHome').onclick=load;$('ghSaveHome').onclick=async()=>{try{await api('adminSaveHomepageSettings',{headline:saved.headline,description:saved.description,youtubeUrl:$('ghAdminYoutube').value});$('ghAdminStatus').textContent='Login page tutorial link saved.';mountLoginTutorial();}catch(e){$('ghAdminStatus').textContent=e.message;}};load();
}
function mountLoginTutorial(){
 const box=$('gtmcLoginTutorial');if(!box)return;
 box.textContent='Portal tutorial link will appear here';
 api('getHomepageSettings').then(d=>{
  const url=String(d&&d.youtubeUrl||'').trim();
  if(url&&youtubeEmbed(url)){box.innerHTML='<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" style="color:#0756a8;text-decoration:underline;font-weight:700">Watch portal tutorial</a>'; }
 }).catch(()=>{});
}
function assignmentPanel(role){
 const main=$('main');if(!main||$('gtmcAssignmentsPanel'))return;
 const teacher=role==='teacher', parent=role==='parent';
 const p=document.createElement('section');p.id='gtmcAssignmentsPanel';p.className='panel';p.dataset.panel='gtmcAssignments';
 p.innerHTML='<div class="page-head"><h1>Assignments</h1><p>'+(teacher?'Create assignments and send them to every student in a selected class and arm.':'Assignments sent to your class or linked ward.')+'</p></div>'+(teacher?'<div class="card"><h2>New assignment</h2><div class="grid cols-2"><div><label>Class / Arm</label><select id="gaClass"></select></div><div><label>Assignment title</label><input id="gaTitle" maxlength="160" placeholder="Assignment title"></div><div><label>Due date (optional)</label><input id="gaDue" type="date"></div><div><label>Attachment (optional, max 5 MB)</label><input id="gaFile" type="file"></div></div><div style="margin-top:12px"><label>Instructions / Assignment text</label><textarea id="gaInstructions" rows="7" maxlength="10000" placeholder="Paste or type the assignment here…"></textarea></div><div class="row" style="margin-top:12px"><button id="gaSend">Send to selected class / arm</button><span id="gaStatus" class="sub"></span></div></div>':'')+'<div class="card"><div class="row" style="justify-content:space-between"><h2>'+(teacher?'Assignments you have sent':'Received assignments')+'</h2><button class="sec sm" id="gaRefresh">Refresh</button></div><div id="gaRows"><div class="empty">Loading assignments…</div></div></div>';
 main.appendChild(p);addNav('gtmcAssignments','Assignments','Academics');
 async function load(){const box=$('gaRows');box.innerHTML='<div class="empty">Loading…</div>';try{const rows=await api('getMyAssignments');box.innerHTML=rows.length?rows.map(x=>'<article class="ann-card"><div class="row" style="justify-content:space-between"><b>'+esc(x.title)+'</b><span class="badge info">'+esc(x.className)+'</span></div><div class="sub">By '+esc(x.createdByName)+' · '+(x.dueDate?'Due '+esc(x.dueDate):'No due date')+' · '+esc(new Date(x.createdAt).toLocaleString())+'</div><div class="msg">'+esc(x.instructions).replace(/\n/g,'<br>')+'</div>'+(x.attachmentUrl?'<p><a href="'+esc(x.attachmentUrl)+'" target="_blank" rel="noopener">Open attachment: '+esc(x.attachmentName||'Download file')+'</a></p>':'')+'</article>').join(''):'<div class="empty">No assignments found.</div>';}catch(e){box.textContent=e.message;}}
 $('gaRefresh').onclick=load;
 if(teacher){
  const select=$('gaClass');
  (async()=>{
   try{
    const cls=await loadClasses();
    const raw=roles().includes('admin')?cls:(roles().includes('class_teacher')&&!roles().includes('subject_teacher')?[String(S.user.class_teacher_class||'').trim()]:String(S.user.class||'').split(/[,;\\n]/).map(x=>x.trim()).concat(String(S.user.class_teacher_class||'').trim()).filter(Boolean));
    const allowed=roles().includes('admin')?cls:cls.filter(c=>raw.map(x=>String(x).toLowerCase()).includes(String(c).toLowerCase()));
    select.innerHTML=allowed.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
    if(!allowed.length)$('gaStatus').textContent='No class/arm is assigned to this account. Contact the administrator.';
   }catch(e){$('gaStatus').textContent=e.message;}
  })();
  $('gaSend').onclick=async()=>{const btn=$('gaSend');btn.disabled=true;try{let file={};const f=$('gaFile').files[0];if(f){if(f.size>5*1024*1024)throw new Error('File must be 5 MB or smaller.');file=await new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve({fileName:f.name,fileMime:f.type||'application/octet-stream',fileBase64:String(rd.result).split(',')[1]});rd.onerror=()=>reject(new Error('Could not read attachment.'));rd.readAsDataURL(f);});}await api('teacherCreateAssignment',Object.assign({className:select.value,title:$('gaTitle').value,instructions:$('gaInstructions').value,dueDate:$('gaDue').value},file));$('gaStatus').textContent='Assignment sent to '+select.value+'.';$('gaTitle').value='';$('gaInstructions').value='';$('gaFile').value='';await load();}catch(e){$('gaStatus').textContent=e.message;}finally{btn.disabled=false;}};
 }
 load();
}
function installPanels(){
 if(isAdmin()){addTickerAdmin();addHomeAdmin();}
 if(isTeacher()||isAdmin())assignmentPanel('teacher');
 else if(isParent())assignmentPanel('parent');
 else if(isStudent())assignmentPanel('student');
}
window.GTMC_INSTALL_ASSIGNMENT_PANELS=installPanels;
const oldBoot=window.boot;if(typeof oldBoot==='function')window.boot=async function(){tickerMount();const r=await oldBoot.apply(this,arguments);installPanels();loadTicker();return r;};
const oldLogout=window.logout;if(typeof oldLogout==='function')window.logout=async function(){const r=await oldLogout.apply(this,arguments);showHome();return r;};
const oldRenderAdmin=window.renderAdmin;if(typeof oldRenderAdmin==='function')window.renderAdmin=async function(){const r=await oldRenderAdmin.apply(this,arguments);installPanels();return r;};
const oldRenderCT=window.renderClassTeacher;if(typeof oldRenderCT==='function')window.renderClassTeacher=async function(){const r=await oldRenderCT.apply(this,arguments);installPanels();return r;};
const oldRenderST=window.renderSubjectTeacher;if(typeof oldRenderST==='function')window.renderSubjectTeacher=async function(){const r=await oldRenderST.apply(this,arguments);installPanels();return r;};
const oldRenderParent=window.renderParent;if(typeof oldRenderParent==='function')window.renderParent=async function(){const r=await oldRenderParent.apply(this,arguments);installPanels();return r;};
const oldRenderStudent=window.renderStudent;if(typeof oldRenderStudent==='function')window.renderStudent=async function(){const r=await oldRenderStudent.apply(this,arguments);installPanels();return r;};
mountLoginTutorial();
if(window.S&&S.token&&S.user){tickerMount();installPanels();loadTicker();setInterval(loadTicker,60000);}
})();
