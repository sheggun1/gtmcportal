/**
 * GTMC INTEGRATED PAYMENT NOTIFICATIONS + E-LIBRARY ADD-ON
 * Add beside Code.gs, run setupSheets() once, then deploy a new web-app version.
 * Uses the current FeePayments / FeeReceipts schema; legacy ledger rows are preserved and migrated.
 */
var __gtmcIntegratedSetupOriginal=setupSheets;
setupSheets=function(){
 META_SCHEMA.PaymentNotifications={headers:['id','parent_email','parent_name','student_id','student_name','class','academic_year','term','fee_category','payment_date','payment_time','amount','sender_name','reference','note','status','reply','replied_by','replied_at','created_at','updated_at','ledger_payment_id','receipt_file_id','receipt_file_name','receipt_mime_type','receipt_size']};
 META_SCHEMA.LibraryResources={headers:['id','title','author','subject','class','category','url','description','active','created_at','created_by','updated_at','updated_by']};
 var ss=openSS(),legacy=null,legacyName='',old=ss.getSheetByName('FeePayments');
 if(old){var h=old.getRange(1,1,1,old.getLastColumn()).getValues()[0].map(String);if(h.indexOf('notification_id')>=0&&h.indexOf('payment_id')<0){legacy=old.getDataRange().getValues();legacyName='FeePayments_Legacy';var n=1;while(ss.getSheetByName(legacyName))legacyName='FeePayments_Legacy_'+n++;old.setName(legacyName);}}
 var result=__gtmcIntegratedSetupOriginal();
 if(legacy&&legacy.length>1){
  var sh=getSheet('FeePayments'),rc=getSheet('FeeReceipts'),lh=sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String),rh=rc.getRange(1,1,1,rc.getLastColumn()).getValues()[0].map(String),li={},ri={},seen=sh.getDataRange().getValues(),seenR=rc.getDataRange().getValues(),count=0;
  lh.forEach(function(k,i){li[k]=i;});rh.forEach(function(k,i){ri[k]=i;});
  for(var i=1;i<legacy.length;i++){var x=legacy[i];if(!x[0]||!x[2])continue;var id=String(x[0]),no='GTMC-LEGACY-'+id.replace(/[^A-Za-z0-9]/g,'').slice(-18),cat=String(x[7]||'Other');if(cat==='Boarding')cat='Boarding Fees';if(cat==='Transport')cat='Bus Fees';var rev=x[15]===true||String(x[15]).toLowerCase()==='true',v=new Array(lh.length).fill('');
   v[li.payment_id]=id;v[li.receipt_no]=no;v[li.student_id]=x[2];v[li.student_name]=x[3];v[li.class]=x[4];v[li.academic_year]=x[5];v[li.term]=x[6];v[li.amount]=Number(x[8]||0);v[li.allocated_category]=cat;v[li.payment_method]='Bank Transfer';v[li.reference]=x[12]||'';v[li.note]='Migrated legacy ledger record; notification '+String(x[1]||'');v[li.status]=rev?'reversed':'posted';v[li.recorded_at]=x[14]||new Date();v[li.recorded_by]=x[13]||'legacy-migration';v[li.reversed_at]=rev?(x[14]||new Date()):'';v[li.reversed_by]=rev?'legacy-migration':'';v[li.reversal_reason]=rev?(x[16]||'Legacy voided payment'):'';
   if(!seen.slice(1).some(function(z){return String(z[li.payment_id])===id;}))sh.appendRow(v);
   var rv=new Array(rh.length).fill('');rv[ri.receipt_no]=no;rv[ri.payment_id]=id;rv[ri.student_id]=x[2];rv[ri.student_name]=x[3];rv[ri.class]=x[4];rv[ri.academic_year]=x[5];rv[ri.term]=x[6];rv[ri.amount]=Number(x[8]||0);rv[ri.allocated_category]=cat;rv[ri.payment_method]='Bank Transfer';rv[ri.reference]=x[12]||'';rv[ri.issued_at]=x[14]||new Date();rv[ri.issued_by]=x[13]||'legacy-migration';rv[ri.status]=rev?'reversed':'issued';if(!seenR.slice(1).some(function(z){return String(z[ri.payment_id])===id;}))rc.appendRow(rv);count++;
  }
  logAudit('system','migrateLegacyFeePayments',{source:legacyName,migrated:count});
 }
 return result;
};
function gtmcAddonFeatureEnabled_(k){var raw=PropertiesService.getScriptProperties().getProperty('GTMC_FEATURE_FLAGS'),o={};if(raw)try{o=JSON.parse(raw)||{};}catch(e){}return !Object.prototype.hasOwnProperty.call(o,k)||o[k]!==false;}
function gtmcPayRows_(){var sh=getSheet('PaymentNotifications');ensureHeaders(sh,['id','parent_email','parent_name','student_id','student_name','class','academic_year','term','fee_category','payment_date','payment_time','amount','sender_name','reference','note','status','reply','replied_by','replied_at','created_at','updated_at','ledger_payment_id','receipt_file_id','receipt_file_name','receipt_mime_type','receipt_size'],[],'PaymentNotifications');return sheetToObjects(sh);}
function gtmcPayPublic_(r){return {id:String(r.id||''),studentId:String(r.student_id||''),studentName:String(r.student_name||''),className:String(r.class||''),academicYear:String(r.academic_year||''),term:String(r.term||''),feeCategory:String(r.fee_category||''),paymentDate:String(r.payment_date||''),paymentTime:String(r.payment_time||''),amount:Number(r.amount||0),senderName:String(r.sender_name||''),reference:String(r.reference||''),note:String(r.note||''),hasReceipt:!!String(r.receipt_file_id||''),receiptFileName:String(r.receipt_file_name||''),receiptMimeType:String(r.receipt_mime_type||''),receiptSize:Number(r.receipt_size||0),status:String(r.status||'Pending Verification'),reply:String(r.reply||''),repliedBy:String(r.replied_by||''),repliedAt:r.replied_at||'',createdAt:r.created_at||''};}
function gtmcPayFind_(id){gtmcPayRows_();var s=getSheet('PaymentNotifications'),d=s.getDataRange().getValues(),h=d[0].map(String),ix=h.indexOf('id');for(var i=1;i<d.length;i++)if(String(d[i][ix])===String(id))return {sheet:s,row:i+1,headers:h,values:d[i]};return null;}
function gtmcFeeCategory_(v){var s=String(v||'').trim();return ({Boarding:'Boarding Fees',Transport:'Bus Fees'})[s]||s;}
function gtmcPaymentReceiptFolder_(){
 var props=PropertiesService.getScriptProperties(),id=props.getProperty('GTMC_PAYMENT_RECEIPT_FOLDER_ID'),folder=null;
 if(id)try{folder=DriveApp.getFolderById(id);folder.getName();}catch(e){folder=null;}
 if(!folder){folder=DriveApp.createFolder('GTMC Parent Payment Receipts');props.setProperty('GTMC_PAYMENT_RECEIPT_FOLDER_ID',folder.getId());}
 return folder;
}
function gtmcPaymentReceiptMime_(mime,name){
 var m=String(mime||'').toLowerCase(),n=String(name||'').toLowerCase();
 if(m==='application/pdf'||n.slice(-4)==='.pdf')return 'application/pdf';
 if(m==='image/jpeg'||m==='image/jpg'||n.slice(-4)==='.jpg'||n.slice(-5)==='.jpeg')return 'image/jpeg';
 if(m==='image/png'||n.slice(-4)==='.png')return 'image/png';
 throw new Error('Receipt must be a PDF, JPG, JPEG or PNG file.');
}
function gtmcParentSubmitPay_(p,t){
 if(!gtmcAddonFeatureEnabled_('parentPayments'))throw new Error('Parent payment notifications are disabled.');
 var u=requireRole(t,['parent']),sid=String(p.studentId||'').trim(),cn=String(p.className||'').trim(),year=String(p.academicYear||'').trim(),term=String(p.term||'').trim();
 if(!sid||!cn||!year||TERMS.indexOf(term)<0)throw new Error('Student, class, academic year and valid term are required.');
 portalAssertLinkedParent_(u,cn,sid);var st=gtmcStudent_(sid,cn),cat=gtmcFeeCategory_(p.feeCategory);
 if(['School Fees','Boarding Fees','Bus Fees','Other'].indexOf(cat)<0)throw new Error('Select a valid fee category.');
 var date=String(p.paymentDate||''),time=String(p.paymentTime||''),sender=String(p.senderName||'').trim(),amount=Number(p.amount);
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)||! /^\\d{2}:\\d{2}$/.test(time)||!sender||!isFinite(amount)||amount<=0)throw new Error('Enter a valid date, time, amount and sender name.');
 var ref=String(p.reference||'').trim().slice(0,120),note=String(p.note||'').trim().slice(0,500),receiptId='',receiptName='',receiptMime='',receiptSize=0;
 var encoded=String(p.receiptBase64||'').trim(),originalName=String(p.receiptFileName||'').trim().slice(0,160),mime=String(p.receiptMimeType||'').trim();
 if(encoded){
  receiptMime=gtmcPaymentReceiptMime_(mime,originalName);
  if(!originalName)throw new Error('Receipt filename is missing.');
  if(encoded.length>5600000)throw new Error('Receipt is too large. Maximum file size is 4 MB.');
  var bytes=Utilities.base64Decode(encoded),max=4*1024*1024;
  if(bytes.length>max)throw new Error('Receipt is too large. Maximum file size is 4 MB.');
  receiptSize=bytes.length;receiptName=originalName.replace(/[\\\\/:*?"<>|]/g,'_');
 }
 var lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
  if(ref&&gtmcPayRows_().some(function(x){return String(x.reference||'').toLowerCase()===ref.toLowerCase();}))throw new Error('This payment reference has already been submitted.');
  if(ref&&sheetToObjects(getSheet('FeePayments')).some(function(x){return String(x.reference||'').toLowerCase()===ref.toLowerCase()&&String(x.status||'posted')==='posted';}))throw new Error('This reference already appears in the school payment ledger. Contact the Bursar.');
  if(encoded){var blob=Utilities.newBlob(bytes,receiptMime,receiptName),file=gtmcPaymentReceiptFolder_().createFile(blob);receiptId=file.getId();}
  var id='PAYN'+Date.now()+Utilities.getUuid().slice(0,6).toUpperCase(),now=new Date(),sh=getSheet('PaymentNotifications'),headers=sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String),row=new Array(headers.length).fill('');
  var values={id:id,parent_email:u.email,parent_name:u.name||'',student_id:sid,student_name:st.name,class:cn,academic_year:year,term:term,fee_category:cat,payment_date:date,payment_time:time,amount:amount,sender_name:sender,reference:ref,note:note,status:'Pending Verification',reply:'',replied_by:'',replied_at:'',created_at:now,updated_at:now,ledger_payment_id:'',receipt_file_id:receiptId,receipt_file_name:receiptName,receipt_mime_type:receiptMime,receipt_size:receiptSize};
  headers.forEach(function(k,i){if(Object.prototype.hasOwnProperty.call(values,k))row[i]=values[k];});sh.appendRow(row);
  logAudit(u.email,'parentSubmitPaymentNotification',{id:id,studentId:sid,amount:amount,hasReceipt:!!receiptId});return {id:id,status:'Pending Verification',hasReceipt:!!receiptId};
 }catch(e){if(receiptId)try{DriveApp.getFileById(receiptId).setTrashed(true);}catch(ignore){}throw e;}finally{lock.releaseLock();}
}
function gtmcParentGetPay_(p,t){if(!gtmcAddonFeatureEnabled_('parentPayments'))throw new Error('Parent payment notifications are disabled.');var u=requireRole(t,['parent']),sid=String(p.studentId||'').trim(),cn=String(p.className||'').trim();if(!sid||!cn)throw new Error('Student and class required.');portalAssertLinkedParent_(u,cn,sid);return gtmcPayRows_().filter(function(r){return String(r.parent_email).toLowerCase()===String(u.email).toLowerCase()&&String(r.student_id)===sid&&String(r.class)===cn;}).sort(function(a,b){return new Date(b.created_at||0)-new Date(a.created_at||0);}).map(gtmcPayPublic_);}
function gtmcStaffGetPay_(p,t){
 if(!gtmcAddonFeatureEnabled_('staffPayments'))throw new Error('Staff payment notifications are disabled.');
 requireRole(t,['admin','bursar']);var rows=gtmcPayRows_();
 if(p.status)rows=rows.filter(function(r){return String(r.status)===String(p.status);});
 if(p.className)rows=rows.filter(function(r){return String(r.class)===String(p.className);});
 if(p.academicYear)rows=rows.filter(function(r){return String(r.academic_year)===String(p.academicYear);});
 if(p.term)rows=rows.filter(function(r){return String(r.term)===String(p.term);});
 if(p.dateFrom)rows=rows.filter(function(r){return String(r.payment_date||'')>=String(p.dateFrom);});
 if(p.dateTo)rows=rows.filter(function(r){return String(r.payment_date||'')<=String(p.dateTo);});
 if(p.search){var q=String(p.search).toLowerCase();rows=rows.filter(function(r){return [r.student_name,r.student_id,r.class,r.reference,r.parent_name,r.parent_email,r.id].join(' ').toLowerCase().indexOf(q)>=0;});}
 var sort=String(p.sort||'newest');
 rows.sort(function(a,b){if(sort==='oldest')return new Date(a.payment_date||a.created_at||0)-new Date(b.payment_date||b.created_at||0);if(sort==='class')return String(a.class||'').localeCompare(String(b.class||''))||new Date(b.created_at||0)-new Date(a.created_at||0);if(sort==='amountHigh')return Number(b.amount||0)-Number(a.amount||0);return (String(a.status)==='Pending Verification'?-1:1)-(String(b.status)==='Pending Verification'?-1:1)||new Date(b.payment_date||b.created_at||0)-new Date(a.payment_date||a.created_at||0);});
 return rows.map(function(r){var x=gtmcPayPublic_(r);x.parentName=String(r.parent_name||'');x.parentEmail=String(r.parent_email||'');return x;});
}
function gtmcStaffGetPayReceipt_(p,t){
 if(!gtmcAddonFeatureEnabled_('staffPayments'))throw new Error('Staff payment notifications are disabled.');
 requireRole(t,['admin','bursar']);var f=gtmcPayFind_(String(p.id||''));if(!f)throw new Error('Payment notification not found.');
 var ix={};f.headers.forEach(function(h,i){ix[h]=i;});var fileId=String(f.values[ix.receipt_file_id]||'');if(!fileId)throw new Error('No receipt was attached to this payment.');
 var file=DriveApp.getFileById(fileId),blob=file.getBlob();return {fileName:String(f.values[ix.receipt_file_name]||file.getName()),mimeType:String(f.values[ix.receipt_mime_type]||blob.getContentType()),base64:Utilities.base64Encode(blob.getBytes())};
}
function gtmcStaffReplyPay_(p,t){
 if(!gtmcAddonFeatureEnabled_('staffPayments'))throw new Error('Staff payment notifications are disabled.');
 var u=requireRole(t,['admin','bursar']),id=String(p.id||'').trim(),status=String(p.status||''),reply=String(p.reply||'').trim().slice(0,1000);if(!id||!reply||['Confirmed / Cleared','Rejected / Not Found','More Information Required'].indexOf(status)<0)throw new Error('Notification, valid status and reply are required.');
 var lock=LockService.getScriptLock();lock.waitLock(10000);
 try{var f=gtmcPayFind_(id);if(!f)throw new Error('Payment notification not found.');var ix={};f.headers.forEach(function(h,i){ix[h]=i;});if(String(f.values[ix.status])==='Confirmed / Cleared')throw new Error('This payment has already been cleared.');
  var ledgerId=String(f.values[ix.ledger_payment_id]||'');
  if(status==='Confirmed / Cleared'&&!ledgerId){var ref=String(f.values[ix.reference]||'').trim(),existing=null;if(ref)existing=sheetToObjects(getSheet('FeePayments')).find(function(x){return String(x.reference||'').trim().toLowerCase()===ref.toLowerCase()&&String(x.student_id)===String(f.values[ix.student_id])&&String(x.class)===String(f.values[ix.class])&&Number(x.amount)===Number(f.values[ix.amount])&&String(x.status||'posted')==='posted';});
   if(existing)ledgerId=String(existing.payment_id);else{var r=adminRecordFeePayment({studentId:f.values[ix.student_id],className:f.values[ix.class],academicYear:f.values[ix.academic_year],term:f.values[ix.term],category:gtmcFeeCategory_(f.values[ix.fee_category]),amount:f.values[ix.amount],paymentMethod:'Bank Transfer',reference:ref,note:'Parent payment notification '+id+' · '+String(f.values[ix.note]||'')},t);ledgerId=r.paymentId;}
   f.sheet.getRange(f.row,ix.ledger_payment_id+1).setValue(ledgerId);
  }
  var now=new Date();f.sheet.getRange(f.row,ix.status+1).setValue(status);f.sheet.getRange(f.row,ix.reply+1).setValue(reply);f.sheet.getRange(f.row,ix.replied_by+1).setValue(u.name||u.email);f.sheet.getRange(f.row,ix.replied_at+1).setValue(now);f.sheet.getRange(f.row,ix.updated_at+1).setValue(now);logAudit(u.email,'staffReplyPaymentNotification',{id:id,status:status,ledgerPaymentId:ledgerId});return {success:true,id:id,status:status,ledgerPaymentId:ledgerId};
 }finally{lock.releaseLock();}
}
function gtmcLibraryList_(p,t){if(!gtmcAddonFeatureEnabled_('library'))throw new Error('The e-Library is disabled.');requireRole(t,['admin','principal','vice_principal','vice_principal_admin','vice_principal_academic','bursar','registrar','class_teacher','subject_teacher','student','parent']);return sheetToObjects(getSheet('LibraryResources')).filter(function(r){return r.active===''||r.active===undefined||r.active===true||String(r.active).toLowerCase()==='true';}).map(function(r){return {id:String(r.id||''),title:String(r.title||''),author:String(r.author||''),subject:String(r.subject||''),class:String(r.class||'ALL'),category:String(r.category||'Other'),url:String(r.url||''),description:String(r.description||'')};});}
function gtmcLibrarySave_(p,t){if(!gtmcAddonFeatureEnabled_('library'))throw new Error('The e-Library is disabled.');var u=requireRole(t,['admin']),title=String(p.title||'').trim(),url=String(p.url||'').trim();if(!title||!/^https?:\/\//i.test(url))throw new Error('Enter a title and valid http/https URL.');var sh=getSheet('LibraryResources'),rows=sheetToObjects(sh),id=String(p.id||'').trim()||Utilities.getUuid(),now=new Date(),v=[id,title,String(p.author||''),String(p.subject||''),String(p.className||'ALL'),String(p.category||'Other'),url,String(p.description||''),true,now,u.email,now,u.email],i=rows.findIndex(function(r){return String(r.id)===id;});if(i>=0)sh.getRange(i+2,1,1,v.length).setValues([v]);else sh.appendRow(v);logAudit(u.email,'librarySave',{id:id});return {success:true,id:id,message:'Resource saved.'};}
function gtmcLibraryDelete_(p,t){if(!gtmcAddonFeatureEnabled_('library'))throw new Error('The e-Library is disabled.');var u=requireRole(t,['admin']),id=String(p.id||'').trim(),sh=getSheet('LibraryResources'),d=sh.getDataRange().getValues(),h=d[0].map(String),ii=h.indexOf('id'),ai=h.indexOf('active');if(!id)throw new Error('Resource ID required.');for(var i=1;i<d.length;i++)if(String(d[i][ii])===id){sh.getRange(i+1,ai+1).setValue(false);logAudit(u.email,'libraryDelete',{id:id});return {success:true};}throw new Error('Library resource not found.');}
var __gtmcIntegratedRouteOriginal=route;
route=function(action,p){p=p||{};switch(action){case 'parentSubmitPaymentNotification':return gtmcParentSubmitPay_(p,p.token);case 'parentGetPaymentNotifications':return gtmcParentGetPay_(p,p.token);case 'staffGetPaymentNotifications':return gtmcStaffGetPay_(p,p.token);case 'staffGetPaymentReceipt':return gtmcStaffGetPayReceipt_(p,p.token);case 'staffReplyPaymentNotification':return gtmcStaffReplyPay_(p,p.token);case 'libraryList':return gtmcLibraryList_(p,p.token);case 'librarySave':return gtmcLibrarySave_(p,p.token);case 'libraryDelete':return gtmcLibraryDelete_(p,p.token);case 'adminSetUserStatus':if(!gtmcAddonFeatureEnabled_('userManagement'))throw new Error('User management is disabled.');return adminSetUserActive(p,p.token);default:return __gtmcIntegratedRouteOriginal(action,p);}};
