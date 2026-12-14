/* GTMC Parent + Staff Payment Notifications */
(function(){
  function q(id){return document.getElementById(id);}
  function h(v){return typeof esc==='function'?esc(v==null?'':String(v)):String(v==null?'':v);}
  function badge(s){var c=s==='Confirmed / Cleared'?'ok':s==='Rejected / Not Found'?'err':s==='More Information Required'?'warn':'info';return '<span class="badge '+c+'">'+h(s||'Pending Verification')+'</span>';}
  function addNav(id,label){var side=q('sidebar');if(!side||side.querySelector('[data-tab="'+id+'"]'))return;side.insertAdjacentHTML('beforeend','<div class="nav-item" data-tab="'+id+'" onclick="setNav(\''+id+'\')"><span class="dot"></span><span>'+label+'</span></div>');}
  function hasPanel(id){return !!document.querySelector('[data-panel="'+id+'"]');}
  function selectedWard(){var idx=Number(q('payWard')?q('payWard').value:(q('pWard')?q('pWard').value:0));return (window.__WARDS||[])[idx];}
  function readReceipt(file){return new Promise(function(resolve,reject){var reader=new FileReader();reader.onload=function(){var data=String(reader.result||'').split(',');resolve(data.length>1?data[1]:'');};reader.onerror=function(){reject(new Error('Could not read the selected receipt.'));};reader.readAsDataURL(file);});}
  function installParent(){
    if(!q('main')||hasPanel('parentPayments'))return;
    q('main').insertAdjacentHTML('beforeend',
      '<div class="panel" data-panel="parentPayments">'+
      '<div class="page-head"><h1>Payment Notifications</h1><p>Notify the school about a payment and follow the verification response from the Bursar or Admin.</p></div>'+
      '<div class="card"><h2>Submit a Payment Notification</h2><p class="sub">Attach your bank transaction receipt for faster verification. A submitted payment is not confirmed until the school verifies it.</p>'+
      '<div class="grid cols-3">'+
      '<div><label>Student / Ward</label><select id="payWard"></select></div>'+
      '<div><label>Academic Year</label><input id="payYear" value="2026/2027"></div>'+
      '<div><label>Term</label><select id="payTerm"><option>Term1</option><option>Term2</option><option>Term3</option></select></div>'+
      '<div><label>Fee Category</label><select id="payCategory"><option>School Fees</option><option>Boarding Fees</option><option>Bus Fees</option><option>Other</option></select></div>'+
      '<div><label>Payment Date</label><input id="payDate" type="date"></div>'+
      '<div><label>Payment Time</label><input id="payTime" type="time"></div>'+
      '<div><label>Amount Paid (₦)</label><input id="payAmount" type="number" min="1" step="0.01" placeholder="e.g. 50000"></div>'+
      '<div><label>Sender\'s Name</label><input id="paySender" placeholder="Name shown by the bank / sender"></div>'+
      '<div><label>Transaction Reference (optional)</label><input id="payReference" placeholder="Bank transfer reference"></div>'+
      '<div style="grid-column:1/-1"><label>Transaction Receipt (PDF, JPG or PNG · max 4 MB)</label><input id="payReceipt" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"><small class="sub">Attach the transfer receipt or transaction confirmation. Upload is optional.</small></div></div>'+
      '<div style="margin-top:12px"><label>Additional Information (optional)</label><textarea id="payNote" rows="2" placeholder="Bank name or any useful detail"></textarea></div>'+
      '<div class="row" style="margin-top:14px"><button class="ok" onclick="submitParentPaymentNotification()">Submit Payment Notification</button><button class="sec" onclick="loadParentPaymentNotifications()">Refresh My Notifications</button></div>'+
      '<div id="paySubmitStatus" class="portal-note" style="margin-top:12px">Select your ward and enter the payment details.</div></div>'+
      '<div class="card"><div class="row" style="justify-content:space-between"><div><h2>My Payment History</h2><p class="sub">Your submitted payments, attached receipts and the school\'s replies.</p></div><button class="sec sm" onclick="loadParentPaymentNotifications()">Refresh</button></div><div id="parentPaymentRows"><div class="empty">Loading payment notifications…</div></div></div></div>');
    addNav('parentPayments','Payment Notifications');
    var sel=q('payWard'),src=q('pWard');
    if(sel&&window.__WARDS){sel.innerHTML=window.__WARDS.map(function(w,i){return '<option value="'+i+'">'+h(w.studentName)+' · '+h(w.className)+'</option>';}).join('');if(src)sel.value=src.value;sel.addEventListener('change',loadParentPaymentNotifications);}
    var now=new Date();
    if(q('payDate'))q('payDate').value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    if(q('payTime'))q('payTime').value=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    loadParentPaymentNotifications();
    if(window.__gtmcPaymentPoll)clearInterval(window.__gtmcPaymentPoll);
    window.__gtmcPaymentPoll=setInterval(function(){var p=document.querySelector('[data-panel="parentPayments"]');if(p&&p.classList.contains('active'))loadParentPaymentNotifications();},30000);
  }
  window.submitParentPaymentNotification=async function(){
    var w=selectedWard(),amount=Number(q('payAmount').value),file=q('payReceipt')&&q('payReceipt').files[0];
    if(!w)return toast('No linked ward is available. Contact the school administrator.','err');
    if(!q('payYear').value.trim()||!q('payDate').value||!q('payTime').value||!q('paySender').value.trim()||!Number.isFinite(amount)||amount<=0)return toast('Complete academic year, payment date, time, amount and sender name.','err');
    if(file&&file.size>4*1024*1024)return toast('Receipt must not exceed 4 MB.','err');
    if(file&&!/^(application\/pdf|image\/(jpeg|png))$/i.test(file.type)&&!(/\.(pdf|jpe?g|png)$/i.test(file.name)))return toast('Only PDF, JPG, JPEG or PNG receipts are accepted.','err');
    var btn=document.querySelector('[data-panel="parentPayments"] button.ok');if(btn){btn.disabled=true;btn.textContent='Submitting…';}
    try{
      var receiptBase64=file?await readReceipt(file):'';
      var r=await api('parentSubmitPaymentNotification',{studentId:w.studentId,className:w.className,academicYear:q('payYear').value.trim(),term:q('payTerm').value,feeCategory:q('payCategory').value,paymentDate:q('payDate').value,paymentTime:q('payTime').value,amount:amount,senderName:q('paySender').value.trim(),reference:q('payReference').value.trim(),note:q('payNote').value.trim(),receiptBase64:receiptBase64,receiptFileName:file?file.name:'',receiptMimeType:file?file.type:''});
      q('paySubmitStatus').textContent='Submitted successfully. Reference: '+r.id+'. Status: Pending Verification.'+(r.hasReceipt?' Receipt attached.':'');
      q('payAmount').value='';q('payReference').value='';q('payNote').value='';if(q('payReceipt'))q('payReceipt').value='';
      await loadParentPaymentNotifications();toast('Payment notification submitted.','ok');
    }catch(e){q('paySubmitStatus').textContent=e.message;toast(e.message,'err');}
    finally{if(btn){btn.disabled=false;btn.textContent='Submit Payment Notification';}}
  };
  window.loadParentPaymentNotifications=async function(){
    var box=q('parentPaymentRows');if(!box)return;var w=selectedWard();
    if(!w){box.innerHTML='<div class="empty">No linked ward selected.</div>';return;}
    box.innerHTML='<div class="empty">Refreshing your payment history…</div>';
    try{
      var rows=await api('parentGetPaymentNotifications',{studentId:w.studentId,className:w.className});
      if(!rows.length){box.innerHTML='<div class="empty">No payment notifications submitted for this ward yet.</div>';return;}
      box.innerHTML='<div class="table-wrap"><table><thead><tr><th>Date submitted</th><th>Payment date/time</th><th>Category</th><th>Amount</th><th>Receipt</th><th>Status</th><th>School reply</th></tr></thead><tbody>'+
      rows.map(function(r){return '<tr><td>'+h(r.createdAt?new Date(r.createdAt).toLocaleString():'—')+'<br><small>'+h(r.id)+'</small></td><td>'+h(r.paymentDate)+' '+h(r.paymentTime)+'</td><td>'+h(r.feeCategory)+'</td><td><strong>₦'+Number(r.amount||0).toLocaleString()+'</strong></td><td>'+(r.hasReceipt?'<span class="badge ok">Receipt attached</span>':'<span class="sub">Not attached</span>')+'</td><td>'+badge(r.status)+'</td><td>'+h(r.reply||'Awaiting school response')+(r.repliedBy?'<br><small>By '+h(r.repliedBy)+' · '+h(r.repliedAt?new Date(r.repliedAt).toLocaleString():'')+'</small>':'')+'</td></tr>';}).join('')+
      '</tbody></table></div>';
    }catch(e){box.innerHTML='<div class="empty">'+h(e.message)+'</div>';}
  };
  function installStaff(){
    if(!q('main')||hasPanel('staffPayments'))return;
    q('main').insertAdjacentHTML('beforeend',
      '<div class="panel" data-panel="staffPayments"><div class="page-head"><h1>Payment Notifications & Register</h1><p>One shared register for Admin and Bursar. Filter, review receipts and verify parent-reported payments.</p></div>'+
      '<div class="card"><div class="grid cols-4">'+
      '<div><label>Status</label><select id="staffPayFilter" onchange="loadStaffPaymentNotifications()"><option value="">All statuses</option><option>Pending Verification</option><option>Confirmed / Cleared</option><option>Rejected / Not Found</option><option>More Information Required</option></select></div>'+
      '<div><label>Class / Arm</label><select id="staffPayClass" onchange="loadStaffPaymentNotifications()"><option value="">All classes</option></select></div>'+
      '<div><label>Academic Year</label><input id="staffPayYear" placeholder="e.g. 2026/2027"></div>'+
      '<div><label>Term</label><select id="staffPayTerm"><option value="">All terms</option><option>Term1</option><option>Term2</option><option>Term3</option></select></div>'+
      '<div><label>Payment date from</label><input id="staffPayFrom" type="date"></div>'+
      '<div><label>Payment date to</label><input id="staffPayTo" type="date"></div>'+
      '<div><label>Sort records</label><select id="staffPaySort"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="class">Class / Arm</option><option value="amountHigh">Highest amount</option></select></div>'+
      '<div><label>Search student / reference</label><input id="staffPaySearch" placeholder="Name, ID or reference"></div>'+
      '</div><div class="row" style="margin-top:12px"><button class="blue" onclick="loadStaffPaymentNotifications()">Apply Filters</button><button class="sec" onclick="resetStaffPaymentFilters()">Clear Filters</button></div></div>'+
      '<div id="staffPaymentSummary" class="grid cols-3" style="margin-bottom:12px"></div><div id="staffPaymentRows"><div class="empty">Loading payment notifications…</div></div></div>');
    addNav('staffPayments','Payment Notifications');
    if(typeof loadClasses==='function')loadClasses().then(function(cs){if(q('staffPayClass'))q('staffPayClass').innerHTML='<option value="">All classes / arms</option>'+(cs||[]).map(function(c){var v=typeof c==='string'?c:(c.class||c.className||'');return v?'<option value="'+h(v)+'">'+h(v)+'</option>':'';}).join('');}).catch(function(){});
    ['staffPayYear','staffPayTerm','staffPayFrom','staffPayTo','staffPaySort'].forEach(function(id){if(q(id))q(id).addEventListener('change',loadStaffPaymentNotifications);});
    if(q('staffPaySearch'))q('staffPaySearch').addEventListener('keydown',function(e){if(e.key==='Enter')loadStaffPaymentNotifications();});
    loadStaffPaymentNotifications();
  }
  window.resetStaffPaymentFilters=function(){['staffPayFilter','staffPayClass','staffPayYear','staffPayTerm','staffPayFrom','staffPayTo','staffPaySearch'].forEach(function(id){if(q(id))q(id).value='';});if(q('staffPaySort'))q('staffPaySort').value='newest';loadStaffPaymentNotifications();};
  window.loadStaffPaymentNotifications=async function(){
    var box=q('staffPaymentRows');if(!box)return;box.innerHTML='<div class="empty">Loading shared payment register…</div>';
    try{
      var params={status:q('staffPayFilter')?q('staffPayFilter').value:'',className:q('staffPayClass')?q('staffPayClass').value:'',academicYear:q('staffPayYear')?q('staffPayYear').value.trim():'',term:q('staffPayTerm')?q('staffPayTerm').value:'',dateFrom:q('staffPayFrom')?q('staffPayFrom').value:'',dateTo:q('staffPayTo')?q('staffPayTo').value:'',search:q('staffPaySearch')?q('staffPaySearch').value.trim():'',sort:q('staffPaySort')?q('staffPaySort').value:'newest'};
      var rows=await api('staffGetPaymentNotifications',params);
      var pending=rows.filter(function(r){return r.status==='Pending Verification';}).length,cleared=rows.filter(function(r){return r.status==='Confirmed / Cleared';}).length,total=rows.filter(function(r){return r.status==='Confirmed / Cleared';}).reduce(function(n,r){return n+Number(r.amount||0);},0);
      if(q('staffPaymentSummary'))q('staffPaymentSummary').innerHTML='<div class="card"><small class="sub">Matching notifications</small><h2>'+rows.length+'</h2></div><div class="card"><small class="sub">Awaiting verification</small><h2>'+pending+'</h2></div><div class="card"><small class="sub">Cleared amount in view</small><h2>₦'+total.toLocaleString()+'</h2><small class="sub">'+cleared+' cleared records</small></div>';
      if(!rows.length){box.innerHTML='<div class="card empty">No payment notifications match these filters.</div>';return;}
      var groups={};rows.forEach(function(r){var day=String(r.paymentDate||'Date not supplied');(groups[day]=groups[day]||[]).push(r);});
      box.innerHTML=Object.keys(groups).sort(function(a,b){return params.sort==='oldest'?a.localeCompare(b):b.localeCompare(a);}).map(function(day){
        return '<section style="margin-bottom:18px"><div class="row" style="justify-content:space-between;margin:8px 2px"><h2>'+h(day)+'</h2><span class="badge info">'+groups[day].length+' payment(s)</span></div>'+
        groups[day].map(function(r){
          var id=h(r.id);
          return '<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2>'+h(r.studentName)+' · '+h(r.className)+'</h2><p class="sub">'+h(r.parentName)+' ('+h(r.parentEmail)+') · Submitted '+h(r.createdAt?new Date(r.createdAt).toLocaleString():'')+'</p></div>'+badge(r.status)+'</div>'+
          '<div class="grid cols-4" style="margin:12px 0"><div><small class="sub">Amount</small><strong>₦'+Number(r.amount||0).toLocaleString()+'</strong></div><div><small class="sub">Fee category</small><strong>'+h(r.feeCategory)+'</strong></div><div><small class="sub">Payment date/time</small><strong>'+h(r.paymentDate)+' '+h(r.paymentTime)+'</strong></div><div><small class="sub">Sender name</small><strong>'+h(r.senderName)+'</strong></div><div><small class="sub">Academic period</small><strong>'+h(r.term)+' · '+h(r.academicYear)+'</strong></div><div><small class="sub">Transaction reference</small><strong>'+h(r.reference||'Not supplied')+'</strong></div><div><small class="sub">Parent note</small><strong>'+h(r.note||'—')+'</strong></div><div><small class="sub">Notification ID</small><strong>'+id+'</strong></div></div>'+
          (r.hasReceipt?'<div class="portal-note"><strong>Receipt attached:</strong> '+h(r.receiptFileName||'Transaction receipt')+' <button class="sec sm" onclick="viewStaffPaymentReceipt(\''+id+'\')">View / Download Receipt</button></div>':'<div class="portal-note">No transaction receipt was attached.</div>')+
          (r.reply?'<div class="portal-note"><strong>Previous reply:</strong> '+h(r.reply)+(r.repliedBy?' · '+h(r.repliedBy)+' · '+h(r.repliedAt?new Date(r.repliedAt).toLocaleString():''):'')+'</div>':'')+
          (r.status==='Confirmed / Cleared'?'':'<div class="grid cols-2"><div><label>Response</label><select id="pstat_'+id+'"><option>Confirmed / Cleared</option><option>Rejected / Not Found</option><option>More Information Required</option></select></div><div><label>Reply to parent (required)</label><textarea id="preply_'+id+'" rows="2">'+h(r.reply||'')+'</textarea></div></div><div class="row" style="margin-top:12px"><button class="ok" onclick="replyStaffPaymentNotification(\''+id+'\')">Save Reply / Process</button></div>')+
          '<p class="sub" style="margin-top:8px">Only Confirmed / Cleared payments are posted to the fee ledger and reduce the outstanding balance.</p></div>';
        }).join('')+'</section>';
      }).join('');
    }catch(e){box.innerHTML='<div class="empty">'+h(e.message)+'</div>';}
  };
  window.viewStaffPaymentReceipt=async function(id){
    try{var r=await api('staffGetPaymentReceipt',{id:id}),raw=atob(r.base64),bytes=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);var blob=new Blob([bytes],{type:r.mimeType||'application/octet-stream'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.download=r.fileName||'payment-receipt';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},60000);}
    catch(e){toast(e.message||'Could not open receipt.','err');}
  };
  window.replyStaffPaymentNotification=async function(id){
    var status=q('pstat_'+id)?q('pstat_'+id).value:'',reply=q('preply_'+id)?q('preply_'+id).value.trim():'';
    if(!status||!reply)return toast('Select a status and enter a reply.','err');
    if(status==='Confirmed / Cleared'&&!confirm('Confirm that this payment has been verified against the school bank/payment records? This will add it to the payment ledger and reduce the outstanding balance.'))return;
    try{await api('staffReplyPaymentNotification',{id:id,status:status,reply:reply});toast('Parent response saved.','ok');await loadStaffPaymentNotifications();}
    catch(e){toast(e.message,'err');}
  };
  window.GTMC_INSTALL_STAFF_PAYMENT_NOTIFICATIONS=installStaff;
  var prevParent=window.renderParent;
  if(typeof prevParent==='function')window.renderParent=async function(){await prevParent.apply(this,arguments);installParent();};
  var prevAdmin=window.renderAdmin;
  if(typeof prevAdmin==='function')window.renderAdmin=function(){prevAdmin.apply(this,arguments);installStaff();};
  var prevBoot=window.boot;
  if(typeof prevBoot==='function')window.boot=async function(){var result=await prevBoot.apply(this,arguments);if(typeof hasRole==='function'&&hasRole('bursar'))installStaff();return result;};
  if(S.token && S.user && typeof hasRole==='function')setTimeout(function(){if(hasRole('parent'))installParent();else if(hasRole('admin')||hasRole('bursar'))installStaff();},700);
})();
