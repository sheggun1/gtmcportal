/**
 * GTMC HOMEPAGE, AUDIENCE TICKER AND CLASS/ARM ASSIGNMENTS
 * Add this file to the existing Apps Script project alongside Code.gs.
 * Creates only new tabs/folders; does not alter existing school records.
 */
(function(){
  var HOME_KEY='GTMC_HOMEPAGE_SETTINGS_V1';
  var TICKER_SHEET='GTMC_Ticker';
  var ASSIGN_SHEET='GTMC_Assignments';
  function sheet_(name,headers){
    var ss=openSS(),sh=ss.getSheetByName(name);
    if(!sh){sh=ss.insertSheet(name);sh.appendRow(headers);}
    else if(sh.getLastRow()===0)sh.appendRow(headers);
    return sh;
  }
  function rows_(name,headers){return sheetToObjects(sheet_(name,headers));}
  function admin_(token){return requireRole(token,['admin']);}
  function cleanText_(v,max){var s=String(v||'').trim();if(s.length>max)throw new Error('Text exceeds '+max+' characters.');return s;}
  function homeSettings_(){var v={youtubeUrl:'',headline:'Welcome to Greater Tomorrow Model College',description:'A school community committed to learning, progress and excellence.'};try{v=Object.assign(v,JSON.parse(PropertiesService.getScriptProperties().getProperty(HOME_KEY)||'{}'));}catch(e){}return v;}
  function saveHome_(p,token){
    var u=admin_(token),url=cleanText_(p.youtubeUrl,500);
    if(url&&!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(url))throw new Error('Enter a valid YouTube video or youtu.be link.');
    var v={youtubeUrl:url,headline:cleanText_(p.headline||'Welcome to Greater Tomorrow Model College',140),description:cleanText_(p.description||'',500)};
    PropertiesService.getScriptProperties().setProperty(HOME_KEY,JSON.stringify(v));
    if(typeof logAudit==='function')logAudit(u.email,'adminSaveHomepageSettings',{youtubeUrl:!!url});
    return v;
  }
  function tickerHeaders_(){return ['id','audience','title','message','active','created_at','created_by'];}
  function tickerList_(p,token,adminAll){
    var user=token?verifyToken(token):null,all=rows_(TICKER_SHEET,tickerHeaders_());
    if(adminAll){admin_(token);return all.sort(function(a,b){return new Date(b.created_at||0)-new Date(a.created_at||0);});}
    if(!user)return all.filter(function(r){return String(r.audience)==='public'&&r.active!==false;});
    var roles=roleList_(user),isParent=roles.indexOf('parent')!==-1,isStudent=roles.indexOf('student')!==-1;
    var audience=isParent?'parent':(isStudent?'student':'staff');
    return all.filter(function(r){return (r.active===true||String(r.active).toLowerCase()==='true')&&(r.audience==='all'||r.audience===audience);}).sort(function(a,b){return new Date(a.created_at||0)-new Date(b.created_at||0);});
  }
  function saveTicker_(p,token){
    var u=admin_(token),aud=String(p.audience||'staff');
    if(['parent','staff','student','all','public'].indexOf(aud)<0)throw new Error('Select a valid audience.');
    var title=cleanText_(p.title||'School announcement',120),message=cleanText_(p.message,1200);
    if(!message)throw new Error('Enter an announcement message.');
    var sh=sheet_(TICKER_SHEET,tickerHeaders_()),id=Utilities.getUuid();
    sh.appendRow([id,aud,title,message,true,new Date(),u.email]);
    if(typeof logAudit==='function')logAudit(u.email,'adminSaveTickerAnnouncement',{id:id,audience:aud});
    return {success:true,id:id};
  }
  function deleteTicker_(p,token){
    var u=admin_(token),id=String(p.id||''),sh=sheet_(TICKER_SHEET,tickerHeaders_()),v=sh.getDataRange().getValues();
    for(var i=1;i<v.length;i++)if(String(v[i][0])===id){sh.getRange(i+1,5).setValue(false);if(typeof logAudit==='function')logAudit(u.email,'adminDeleteTickerAnnouncement',{id:id});return {success:true};}
    throw new Error('Announcement not found.');
  }
  function assignmentHeaders_(){return ['id','title','instructions','class_name','base_class','arm','due_date','attachment_name','attachment_url','created_by','created_by_name','created_at','active'];}
  function assignmentSheet_(){return sheet_(ASSIGN_SHEET,assignmentHeaders_());}
  function publicAssignment_(r){return {id:String(r.id||''),title:String(r.title||''),instructions:String(r.instructions||''),className:String(r.class_name||''),baseClass:String(r.base_class||''),arm:String(r.arm||''),dueDate:r.due_date||'',attachmentName:String(r.attachment_name||''),attachmentUrl:String(r.attachment_url||''),createdByName:String(r.created_by_name||''),createdAt:r.created_at||''};}
  function createAssignment_(p,token){
    var u=requireRole(token,['admin','class_teacher','subject_teacher']);
    var cn=String(p.className||'').trim();
    if(!cn||CLASSES.indexOf(cn)<0)throw new Error('Choose a valid class and arm.');
    if(!hasRole_(u,'admin'))assertTeacherClassSubjectAccess_(u,cn,'');
    var title=cleanText_(p.title,160),instructions=cleanText_(p.instructions,10000);
    if(!title||!instructions)throw new Error('Assignment title and instructions are required.');
    var due=String(p.dueDate||'').trim();if(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due))throw new Error('Invalid due date.');
    var fileUrl='',fileName='';
    if(p.fileBase64){
      fileName=cleanText_(p.fileName||'assignment-file',180);
      var mime=cleanText_(p.fileMime||'application/octet-stream',120);
      var b64=String(p.fileBase64).replace(/^data:[^,]*;base64,/,'');
      if(b64.length>7200000)throw new Error('Attachment is too large. Maximum upload is 5 MB.');
      var folderName='GTMC Assignments',it=DriveApp.getFoldersByName(folderName),folder=it.hasNext()?it.next():DriveApp.createFolder(folderName);
      var blob=Utilities.newBlob(Utilities.base64Decode(b64),mime,fileName),file=folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
      fileUrl=file.getUrl();
    }
    var base=cn.replace(/[A-D]$/,''),arm=cn.length>base.length?cn.slice(-1):'';
    var id=Utilities.getUuid(),sh=assignmentSheet_();
    sh.appendRow([id,title,instructions,cn,base,arm,due,fileName,fileUrl,u.email,u.name||u.email,new Date(),true]);
    if(typeof logAudit==='function')logAudit(u.email,'teacherCreateAssignment',{id:id,className:cn,hasAttachment:!!fileUrl});
    return {success:true,id:id,className:cn,attachmentUrl:fileUrl};
  }
  function getAssignments_(p,token){
    var u=verifyToken(token),roles=roleList_(u),all=rows_(ASSIGN_SHEET,assignmentHeaders_()).filter(function(r){return r.active===true||String(r.active).toLowerCase()==='true';});
    var out=[];
    if(roles.indexOf('admin')!==-1)out=all;
    else if(roles.indexOf('parent')!==-1){
      var links=sheetToObjects(getSheet('ParentLinks')).filter(function(l){return String(l.parent_email).toLowerCase()===String(u.email).toLowerCase()&&l.active===true;});
      var allowed={};links.forEach(function(l){allowed[String(l.class)]=true;});
      out=all.filter(function(r){return !!allowed[String(r.class_name)];});
    }else if(roles.indexOf('student')!==-1){
      var cls=String(u.class||'').trim(),sid=String(u.email||'').trim();
      out=all.filter(function(r){return String(r.class_name)===cls;});
      if(!cls||!sid)throw new Error('Student class information is missing from this account.');
    }else if(roles.indexOf('class_teacher')!==-1||roles.indexOf('subject_teacher')!==-1){
      out=all.filter(function(r){return String(r.created_by).toLowerCase()===String(u.email).toLowerCase();});
    }else throw new Error('Your account cannot view assignments.');
    return out.sort(function(a,b){return new Date(b.created_at||0)-new Date(a.created_at||0);}).map(publicAssignment_);
  }
  var originalRoute=route;
  route=function(action,p){
    p=p||{};
    if(action==='getHomepageSettings')return homeSettings_();
    if(action==='adminSaveHomepageSettings')return saveHome_(p,p.token);
    if(action==='getTickerAnnouncements')return tickerList_(p,p.token,false);
    if(action==='adminListTickerAnnouncements')return tickerList_(p,p.token,true);
    if(action==='adminSaveTickerAnnouncement')return saveTicker_(p,p.token);
    if(action==='adminDeleteTickerAnnouncement')return deleteTicker_(p,p.token);
    if(action==='teacherCreateAssignment')return createAssignment_(p,p.token);
    if(action==='getMyAssignments')return getAssignments_(p,p.token);
    return originalRoute(action,p);
  };
})();
