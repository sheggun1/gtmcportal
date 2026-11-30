(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let pollTimer=null,lastSeen={};
function injectStyles(){
 if($('gtmcBroadcastStyles'))return;
 const s=document.createElement('style');s.id='gtmcBroadcastStyles';s.textContent=
 '#gtmcBroadcastToast{position:fixed;right:18px;bottom:18px;z-index:10050;width:min(390px,calc(100vw - 28px));background:#fff;border:1px solid #d5dfeb;border-left:5px solid #0756a8;border-radius:13px;box-shadow:0 14px 45px rgba(8,28,62,.22);padding:16px 18px;color:#18324a;display:none}#gtmcBroadcastToast.show{display:block;animation:gtmcToastIn .22s ease-out}#gtmcBroadcastToast h3{font-size:15px;margin:0 28px 7px 0}#gtmcBroadcastToast p{font-size:13px;line-height:1.55;white-space:pre-wrap;margin:0 0 10px}#gtmcBroadcastToast button{font-size:12px;padding:7px 11px;border-radius:7px}#gtmcBroadcastToast .gtmc-toast-close{position:absolute;right:10px;top:8px;border:0;background:transparent;font-size:21px;color:#687b94;padding:2px 7px}@keyframes gtmcToastIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}';
 document.head.appendChild(s);
}
function showToast(n){
 if(!n||!n.id||lastSeen[n.id])return;lastSeen[n.id]=true;
 let box=$('gtmcBroadcastToast');if(!box){box=document.createElement('aside');box.id='gtmcBroadcastToast';box.setAttribute('role','status');document.body.appendChild(box);}
 box.innerHTML='<button class="gtmc-toast-close" aria-label="Dismiss">×</button><h3>'+esc(n.title||'School notification')+'</h3><p>'+esc(n.message||'')+'</p>'+(n.link?'<a href="'+esc(n.link)+'" target="_blank" rel="noopener noreferrer">Open details</a>':'')+'<div style="text-align:right;margin-top:10px"><button type="button" class="sec">Dismiss</button></div>';
 const dismiss=()=>{box.classList.remove('show');if(typeof api==='function')api('markNotificationRead',{id:n.id}).catch(()=>{});};
 box.querySelectorAll('button').forEach(b=>b.addEventListener('click',dismiss));box.classList.add('show');
}
async function poll(){
 if(typeof api!=='function'||typeof S==='undefined'||!S||!S.token)return;
 try{const rows=await api('getMyNotifications',{limit:30});(rows||[]).filter(n=>!n.read_at&&(String(n.audience||'').toLowerCase()==='all'||String(n.type||'')==='broadcast')).reverse().forEach(showToast);}catch(e){/* Notification polling must never block portal use. */}
}
function addAdminPanel(){
 if(!window.hasRole||!hasRole('admin')||!$('main')||$('gtmcTeacherInputPanel'))return;
 const p=document.createElement('section');p.className='panel';p.dataset.panel='teacherInputControls';p.id='gtmcTeacherInputPanel';
 p.innerHTML='<div class="page-head"><h1>Teacher Input Control</h1><p>Open or close teacher data entry across the school or for individual teachers. Administrators can continue managing records.</p></div><div class="card"><h2>School-wide control</h2><div class="grid cols-3"><div><label>School-wide status</label><select id="ticGlobal"><option value="open">Open for all teachers</option><option value="closed">Close all teachers now</option></select></div><div><label>Automatic closing date and time (optional)</label><input id="ticGlobalAt" type="datetime-local"></div><div class="row" style="align-items:end"><button class="ok" id="ticSaveGlobal">Save school-wide control</button></div></div><p class="sub">A school-wide action applies to every teacher and clears older individual overrides. You can then set exceptions for selected teachers. Leave the date blank for an immediate manual open/close; set a future date while Open to schedule an automatic school-wide closure.</p><div id="ticGlobalStatus" class="portal-note"></div></div><div class="card"><h2>Individual teacher control</h2><div class="grid cols-3"><div><label>Teacher</label><select id="ticTeacher"><option value="">Select teacher</option></select></div><div><label>Teacher status</label><select id="ticTeacherStatus"><option value="inherit">Follow school-wide setting</option><option value="open">Open this teacher</option><option value="closed">Close this teacher</option></select></div><div><label>Automatic closing date and time (optional)</label><input id="ticTeacherAt" type="datetime-local"></div></div><div class="row" style="margin-top:12px"><button class="ok" id="ticSaveTeacher">Save teacher control</button><button class="sec" id="ticRefresh">Refresh</button></div><div id="ticTeacherStatusText" class="portal-note"></div><div id="ticTeacherTable"></div></div><div class="card"><h2>Send floating notification</h2><p class="sub">The message will appear on the portal for all users, including teachers, students and parents.</p><div class="grid cols-2"><div><label>Notification title</label><input id="ticNoticeTitle" maxlength="120" value="School notification"></div><div><label>Optional link</label><input id="ticNoticeLink" maxlength="500" placeholder="https://…"></div><div style="grid-column:1/-1"><label>Message</label><textarea id="ticNoticeMessage" rows="3" maxlength="3000" placeholder="Type the message for all portal users"></textarea></div></div><div class="row"><button class="ok" id="ticSend">Send to all users</button><span id="ticNoticeStatus" class="sub"></span></div></div>';
 $('main').appendChild(p);const group=document.createElement('div');group.className='group';group.innerHTML='<div class="group-title">Administration</div><div class="nav-item" data-tab="teacherInputControls"><span class="dot"></span><span>Teacher Input Control</span></div>';group.querySelector('.nav-item').addEventListener('click',()=>window.setNav('teacherInputControls'));$('sidebar').appendChild(group);
 $('ticSaveGlobal').onclick=saveGlobal;$('ticSaveTeacher').onclick=saveTeacher;$('ticRefresh').onclick=loadControls;$('ticSend').onclick=sendBroadcast;
 loadControls();
}
function toLocal(v){if(!v)return '';const d=new Date(v);if(!isFinite(d.getTime()))return '';return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
function toIso(v){if(!v)return '';const d=new Date(v);if(!isFinite(d.getTime()))throw new Error('Enter a valid closing date and time.');return d.toISOString();}
async function loadControls(){
 try{const d=await api('adminGetTeacherInputControl');window.__GTMC_TIC=d;
 $('ticGlobal').value=d.settings.globalClosed?'closed':'open';$('ticGlobalAt').value=toLocal(d.settings.globalCloseAt);
 const sel=$('ticTeacher');sel.innerHTML='<option value="">Select teacher</option>'+(d.teachers||[]).map(t=>'<option value="'+esc(t.email)+'">'+esc(t.name)+' · '+esc(t.email)+' ('+esc(t.role)+')</option>').join('');
 const overrides=d.settings.overrides||{};$('ticTeacherTable').innerHTML=(d.teachers||[]).map(t=>{const o=overrides[t.email]||null;return '<div style="padding:9px 0;border-bottom:1px solid #e5ebf2"><strong>'+esc(t.name)+'</strong> <small>'+esc(t.email)+'</small><span style="float:right">'+(o?(o.mode==='closed'?'Individually closed':'Individually open'):'Follows school-wide')+(o&&o.closeAt?' · until '+esc(new Date(o.closeAt).toLocaleString()):'')+'</span></div>';}).join('')||'<p class="sub">No active teacher accounts found.</p>';
 $('ticGlobalStatus').textContent='Current school-wide setting: '+(d.settings.globalClosed?'Closed':'Open')+(d.settings.globalCloseAt?' · scheduled time '+new Date(d.settings.globalCloseAt).toLocaleString():'');
 }catch(e){$('ticGlobalStatus').textContent='Could not load controls: '+e.message;}
}
async function saveGlobal(){const closed=$('ticGlobal').value==='closed',v=$('ticGlobalAt').value;try{await api('adminSaveTeacherInputControl',{mode:'global',closed:closed,closeAt:toIso(v)});$('ticGlobalStatus').textContent='School-wide teacher input control saved.';await loadControls();}catch(e){$('ticGlobalStatus').textContent=e.message;}}
async function saveTeacher(){const email=$('ticTeacher').value;if(!email)return $('ticTeacherStatusText').textContent='Select a teacher first.';try{await api('adminSaveTeacherInputControl',{mode:'teacher',email:email,status:$('ticTeacherStatus').value,closeAt:toIso($('ticTeacherAt').value)});$('ticTeacherStatusText').textContent='Individual teacher setting saved.';await loadControls();}catch(e){$('ticTeacherStatusText').textContent=e.message;}}
async function sendBroadcast(){const b=$('ticSend');b.disabled=true;try{await api('adminSendBroadcast',{title:$('ticNoticeTitle').value,message:$('ticNoticeMessage').value,link:$('ticNoticeLink').value});$('ticNoticeStatus').textContent='Notification sent to all users.';$('ticNoticeMessage').value='';}catch(e){$('ticNoticeStatus').textContent=e.message;}finally{b.disabled=false;}}
const oldAdmin=window.renderAdmin;if(typeof oldAdmin==='function')window.renderAdmin=async function(){await oldAdmin.apply(this,arguments);addAdminPanel();};
function start(){injectStyles();if(window.S&&S.user&&hasRole&&hasRole('admin'))addAdminPanel();if(pollTimer)clearInterval(pollTimer);poll();pollTimer=setInterval(poll,45000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.addEventListener('load',start);
})();
