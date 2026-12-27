(function(){
'use strict';
const $=id=>document.getElementById(id);
const money=v=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',minimumFractionDigits:2}).format(Number(v)||0);
const termLabel=v=>({Term1:'First Term',Term2:'Second Term',Term3:'Third Term'}[v]||v);
const safe=v=>typeof esc==='function'?esc(v==null?'':String(v)):String(v==null?'':v);

function adminAllowed(){return !!(typeof S!=='undefined'&&S.user&&typeof hasRole==='function'&&hasRole('admin'));}
function addAdminPanel(){
 if(!adminAllowed()||!$('main')||!$('sidebar'))return;
 const side=$('sidebar'),main=$('main');
 if(!side.querySelector('[data-tab="boardingHouseFees"]')){
  side.insertAdjacentHTML('beforeend','<div class="group gtmc-sidebar-group" data-section-index="boarding-fees"><button type="button" class="gtmc-sidebar-section gtmc-sidebar-direct" data-tab="boardingHouseFees" onclick="setNav(this.dataset.tab)"><span class="gtmc-section-icon">🏠</span><span>Boarding House Fees Management</span></button></div>');
  if(typeof gtmcDecorateNav_==='function')gtmcDecorateNav_();
 }
 if(!main.querySelector('[data-panel="boardingHouseFees"]')){
  main.insertAdjacentHTML('beforeend',`
   <div class="panel" data-panel="boardingHouseFees" id="gtmcBoardingHouseFeesPanel">
    <div class="page-head"><h1>Boarding House Fees Management</h1><p>Manage optional boarding fees independently for each academic session and term. These amounts never form part of the official school bill.</p></div>
    <div class="card">
     <div class="grid cols-2">
      <div><label for="bhfYear">Academic Session</label><input id="bhfYear" value="2026/2027" placeholder="e.g. 2026/2027"></div>
      <div><label for="bhfTerm">Term</label><select id="bhfTerm"><option value="Term1">First Term</option><option value="Term2">Second Term</option><option value="Term3">Third Term</option></select></div>
     </div>
     <div class="sub" style="margin:12px 0">Enter separate optional amounts for Junior and Senior boarding students. Boarding House Wear and Church Wear are combined into one charge.</div>
     <div class="card" style="margin:12px 0;border:1px solid #d6e3f1">
      <h2 style="margin:0 0 8px">JUNIOR BOARDING — JSS1 TO SS2</h2><p class="sub" style="margin:0 0 12px">Applies to JSS1, JSS2, JSS3, SS1 and SS2.</p>
      <div class="grid cols-2"><div><label for="bhfJuniorFee">Boarding House Fee (₦)</label><input id="bhfJuniorFee" type="number" min="0" step=".01" placeholder="Enter amount"></div><div><label for="bhfJuniorWear">Combined Boarding House Wear + Church Wear (₦)</label><input id="bhfJuniorWear" type="number" min="0" step=".01" placeholder="Enter one combined amount"></div></div>
     </div>
     <div class="card" style="margin:12px 0;border:1px solid #d6e3f1">
      <h2 style="margin:0 0 8px">SENIOR BOARDING — SS3 ONLY</h2><p class="sub" style="margin:0 0 12px">Applies to SS3 only.</p>
      <div class="grid cols-2"><div><label for="bhfSeniorFee">Boarding House Fee (₦)</label><input id="bhfSeniorFee" type="number" min="0" step=".01" placeholder="Enter amount"></div><div><label for="bhfSeniorWear">Combined Boarding House Wear + Church Wear (₦)</label><input id="bhfSeniorWear" type="number" min="0" step=".01" placeholder="Enter one combined amount"></div></div>
     </div>
     <div class="row" style="gap:9px;flex-wrap:wrap;margin-top:16px">
      <button class="ok" id="bhfSave">Save Fees</button>
      <button class="blue" id="bhfPublish">Publish Fees</button>
      <button class="sec" id="bhfUnpublish">Unpublish Fees</button>
      <span id="bhfStatus" class="portal-note" style="margin:0">Choose a session and term to load saved fees.</span>
     </div>
    </div>
    <div class="card"><h2>Saved Boarding Fees</h2><p class="sub">Records are kept separately for each session and term. Only published records appear in parent and student portals.</p><div id="bhfRecords"><div class="empty">Loading saved records…</div></div></div>
   </div>`);
  $('bhfYear').addEventListener('change',loadSelected);
  $('bhfTerm').addEventListener('change',loadSelected);
  $('bhfSave').addEventListener('click',saveFees);
  $('bhfPublish').addEventListener('click',()=>setPublication(true));
  $('bhfUnpublish').addEventListener('click',()=>setPublication(false));
  loadRecords();
  loadSelected();
 }
}
async function loadSelected(){
 const status=$('bhfStatus');if(!status)return;
 const year=$('bhfYear').value.trim(),term=$('bhfTerm').value;
 if(!year){status.textContent='Enter an academic session.';return;}
 status.textContent='Loading saved fees…';
 try{
  const rows=await api('adminGetBoardingHouseFees',{academicYear:year,term});
  const r=rows[0];
  const legacyWear=r?((Number(r.boardingHouseWear)||0)+(Number(r.churchWear)||0)):'';
  $('bhfJuniorFee').value=r&&r.juniorBoardingHouseFee!==''?r.juniorBoardingHouseFee:(r&&r.boardingHouseFee!==''?r.boardingHouseFee:'');
  $('bhfJuniorWear').value=r&&r.juniorCombinedWear!==''?r.juniorCombinedWear:legacyWear;
  $('bhfSeniorFee').value=r&&r.seniorBoardingHouseFee!==''?r.seniorBoardingHouseFee:(r&&r.boardingHouseFee!==''?r.boardingHouseFee:'');
  $('bhfSeniorWear').value=r&&r.seniorCombinedWear!==''?r.seniorCombinedWear:legacyWear;
  status.textContent=r?(r.published?'Published to parent and student portals.':'Saved but not published.'):'No fees saved for this session and term.';
 }catch(e){status.textContent=e.message||'Unable to load boarding fees.';}
}
async function saveFees(){
 const year=$('bhfYear').value.trim(),term=$('bhfTerm').value;
 if(!year)return toast('Enter an academic session.','err');
 const payload={academicYear:year,term,juniorBoardingHouseFee:$('bhfJuniorFee').value,juniorCombinedWear:$('bhfJuniorWear').value,seniorBoardingHouseFee:$('bhfSeniorFee').value,seniorCombinedWear:$('bhfSeniorWear').value};
 try{const r=await api('adminSaveBoardingHouseFees',payload);toast('Boarding fees saved. '+(r.published?'The published values have been updated.':'The fees are not published yet.'),'ok');await loadSelected();await loadRecords();}
 catch(e){toast(e.message||'Unable to save boarding fees.','err');}
}
async function setPublication(published){
 const year=$('bhfYear').value.trim(),term=$('bhfTerm').value;
 if(!year)return toast('Enter an academic session.','err');
 try{await api('adminSetBoardingHouseFeesPublication',{academicYear:year,term,published});toast(published?'Boarding fees published.':'Boarding fees unpublished.','ok');await loadSelected();await loadRecords();}
 catch(e){toast(e.message||'Unable to update publication status.','err');}
}
async function loadRecords(){
 const box=$('bhfRecords');if(!box)return;box.innerHTML='<div class="empty">Loading…</div>';
 try{
  const rows=await api('adminGetBoardingHouseFees',{});
  box.innerHTML=rows.length?'<div class="table-wrap"><table><thead><tr><th>Academic Session</th><th>Term</th><th>Junior Boarding Fee</th><th>Junior Combined Wear</th><th>Senior Boarding Fee</th><th>Senior Combined Wear</th><th>Status</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+safe(r.academicYear)+'</td><td>'+safe(termLabel(r.term))+'</td><td>'+(r.juniorBoardingHouseFee===''?'—':money(r.juniorBoardingHouseFee))+'</td><td>'+(r.juniorCombinedWear===''?'—':money(r.juniorCombinedWear))+'</td><td>'+(r.seniorBoardingHouseFee===''?'—':money(r.seniorBoardingHouseFee))+'</td><td>'+(r.seniorCombinedWear===''?'—':money(r.seniorCombinedWear))+'</td><td><strong style="color:'+(r.published?'#15803d':'#b45309')+'">'+(r.published?'Published':'Unpublished')+'</strong></td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No boarding fees have been saved yet.</div>';
 }catch(e){box.textContent=e.message||'Unable to load saved records.';}
}
async function loadPublishedFees(year,term,targetId,className){
 const box=$(targetId);if(!box)return;
 if(!year||!term){box.innerHTML='<div class="sub">Select an academic session and term to view published optional boarding fees.</div>';return;}
 box.innerHTML='<div class="sub">Loading published boarding fees…</div>';
 try{
  const d=await api('parentGetPublishedBoardingHouseFees',{academicYear:year,term,className:className||''});
  if(!d.published){box.innerHTML='<div class="sub">Boarding house fees have not been published for '+safe(termLabel(term))+' · '+safe(year)+'. Please contact the school for information.</div>';return;}
  const rows=Array.isArray(d.fees)?d.fees:[];
  const feeRow=rows.find(x=>/boarding house fee/i.test(String(x.category||'')));
  const wearRow=rows.find(x=>/boarding house wear|church wear/i.test(String(x.category||'')));
  const fee=d.boardingHouseFee!==undefined?d.boardingHouseFee:(feeRow?feeRow.amount:null);
  const wear=d.combinedWear!==undefined?d.combinedWear:(wearRow?wearRow.amount:null);
  const shown=v=>v===null||v===undefined||v===''?'—':money(v);
  const total=(Number(fee)||0)+(Number(wear)||0);
  const hasFee=fee!==null&&fee!==undefined&&fee!=='';
  const hasWear=wear!==null&&wear!==undefined&&wear!=='';
  box.innerHTML='<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:stretch">'+
   '<div style="border:1px solid #9bc7ef;border-radius:12px;background:linear-gradient(145deg,#eaf4ff,#f8fbff);padding:14px"><h3 style="margin:0 0 12px;color:#0756a8;font-size:15px"><span aria-hidden="true">🛏️</span> OLD BOARDING STUDENT</h3><div style="display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #e5edf5"><span>Boarding House Fee</span><strong>'+shown(fee)+'</strong></div><div style="display:flex;justify-content:space-between;gap:8px;padding-top:12px;font-weight:800"><span>Total</span><strong>'+shown(hasFee?Number(fee):null)+'</strong></div></div>'+
   '<div style="border:1px solid #c5b5ed;border-radius:12px;background:linear-gradient(145deg,#f2edff,#fff8e9);padding:14px"><h3 style="margin:0 0 12px;color:#55419a;font-size:15px"><span aria-hidden="true">✨</span> NEW BOARDING STUDENT</h3><div style="display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #e5edf5"><span>Boarding House Fee</span><strong>'+shown(fee)+'</strong></div><div style="display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #e5edf5"><span>Boarding House Wear + Church Wear</span><strong>'+shown(wear)+'</strong></div><div style="display:flex;justify-content:space-between;gap:8px;padding-top:12px;font-weight:900;color:#0756a8;font-size:16px"><span>Total</span><strong>'+shown(hasFee||hasWear?total:null)+'</strong></div></div></div><style>@media(max-width:560px){#gtmcParentBoardingFeesRows>div{grid-template-columns:1fr!important}}</style>';
 }catch(e){box.innerHTML='<div class="sub">Published boarding fees could not be loaded: '+safe(e.message)+'</div>';}
}
function parentCardMarkup(){return '<section class="card" id="gtmcParentBoardingFees" style="margin:0 0 20px;border:1px solid #b8d8f5;border-radius:16px;overflow:hidden;background:linear-gradient(135deg,#eaf4ff 0%,#f4f0ff 52%,#fff7e8 100%);padding:0;box-shadow:0 5px 18px rgba(7,86,168,.10)"><div style="padding:17px 18px;background:linear-gradient(110deg,#0756a8,#2869c7 58%,#6553b8);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div style="display:flex;align-items:center;gap:11px"><span style="width:42px;height:42px;border-radius:12px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:24px">🏠</span><div><h2 style="margin:0;color:#fff">Optional Boarding House Fees</h2><div style="font-size:12px;opacity:.9;margin-top:3px">Boarding information and charges</div></div></div><span style="background:#fff;color:#0756a8;border-radius:20px;padding:6px 12px;font-size:11px;font-weight:800;letter-spacing:.5px">OPTIONAL</span></div><div style="padding:16px 18px"><p style="margin:0 0 12px;color:#344b68;font-size:13px;font-weight:600">For information only · No selection required.</p><div id="gtmcParentBoardingFeesRows" class="sub" style="color:#253b58">Choose an academic session and term to view published fees.</div><p style="margin:13px 0 0;padding:11px 12px;border-radius:10px;background:rgba(255,255,255,.72);color:#42536a;font-size:12px;font-weight:700">Interested parents should contact the school. No application or payment can be made through this card.</p></div></section>';}
function installParentCard(){
 const feesPanel=document.querySelector('[data-panel="fees"]');
 if(!feesPanel||$('gtmcParentBoardingFees'))return;
 const bus=$('pBusRouteCard');
 if(bus)bus.insertAdjacentHTML('beforebegin',parentCardMarkup());
 else feesPanel.insertAdjacentHTML('afterbegin',parentCardMarkup());
}
async function refreshParentCard(){
 installParentCard();
 const year=$('pFeeYear')&&$('pFeeYear').value.trim(),term=$('pFeeTerm')&&$('pFeeTerm').value;
 const idx=$('pWard')?$('pWard').value:'',ward=window.__WARDS&&idx!==''?window.__WARDS[Number(idx)]:null;
 await loadPublishedFees(year,term,'gtmcParentBoardingFeesRows',ward&&ward.className||'');
}
function installStudentCard(){
 const panel=document.querySelector('[data-panel="results"]');
 if(!panel||$('gtmcStudentBoardingFees'))return;
 const html='<section class="card" id="gtmcStudentBoardingFees" style="margin-top:18px;border:1px solid #d6e3f1;border-left:5px solid #0756a8;border-radius:14px;background:#f8fbff;padding:18px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0;color:#0756a8">Optional Boarding House Fees</h2><span class="badge">OPTIONAL</span></div><p class="sub" style="margin:8px 0 12px">For information only · No selection required.</p><div id="gtmcStudentBoardingFeesRows" class="sub">Loading published fees…</div><p class="sub" style="margin-top:12px;font-weight:700">Interested parents should contact the school. No selection or payment is available here.</p></section>';
 const result=$('studentBox');if(result)result.insertAdjacentHTML('afterend',html);else panel.insertAdjacentHTML('beforeend',html);
}
function refreshStudentCard(){installStudentCard();loadPublishedFees($('studentYear')&&$('studentYear').value.trim(),$('studentTerm')&&$('studentTerm').value,'gtmcStudentBoardingFeesRows',typeof S!=='undefined'&&S.user?S.user.class:'');}
const oldParentFees=window.parentLoadFees;
if(typeof oldParentFees==='function')window.parentLoadFees=async function(){const idx=$('pWard')?$('pWard').value:'',ward=window.__WARDS&&idx!==''?window.__WARDS[Number(idx)]:null;window.__GTMC_BOARDING_CLASS=ward&&ward.className||'';const r=await oldParentFees.apply(this,arguments);await refreshParentCard();return r;};
const oldRenderStudent=window.renderStudent;
if(typeof oldRenderStudent==='function')window.renderStudent=function(){const r=oldRenderStudent.apply(this,arguments);refreshStudentCard();const y=$('studentYear'),t=$('studentTerm');if(y)y.addEventListener('change',refreshStudentCard);if(t)t.addEventListener('change',refreshStudentCard);return r;};
const oldRenderAdmin=window.renderAdmin;
if(typeof oldRenderAdmin==='function')window.renderAdmin=async function(){const r=await oldRenderAdmin.apply(this,arguments);addAdminPanel();return r;};
const oldSetNav=window.setNav;
if(typeof oldSetNav==='function')window.setNav=function(tab){if(tab==='boardingHouseFees')addAdminPanel();const r=oldSetNav.apply(this,arguments);if(tab==='boardingHouseFees'){loadSelected();loadRecords();}return r;};
const oldBoot=window.boot;
if(typeof oldBoot==='function')window.boot=async function(){const r=await oldBoot.apply(this,arguments);if(adminAllowed())addAdminPanel();return r;};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{if(adminAllowed())addAdminPanel();},700));
else setTimeout(()=>{if(adminAllowed())addAdminPanel();},700);
window.GTMC_REFRESH_BOARDING_HOUSE_FEES=refreshParentCard;
})();