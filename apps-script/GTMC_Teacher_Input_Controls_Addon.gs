/**
 * GTMC TEACHER INPUT CONTROL + BROADCAST ADD-ON
 * Include this file in the existing Apps Script project alongside Code.gs.
 * Settings are stored in Script Properties; existing Sheets and records are preserved.
 */
(function(){
  var KEY='GTMC_TEACHER_INPUT_CONTROL_V1';
  var TEACHER_ROLES=['class_teacher','subject_teacher'];
  var WRITE_ACTIONS={
    addStudent:1,addStudentsBulk:1,deleteStudent:1,copyStudentFromClass:1,saveScore:1,submitScores:1,
    saveDomainScore:1,saveDomainAssessment:1,submitDomains:1,saveTeacherRemark:1,savePrincipalRemark:1,
    saveAttendance:1,saveStudentAttendance:1,teacherSaveAttendance:1,teacherSubmitAttendance:1,
    saveAffective:1,savePsychomotor:1,teacherSaveRemark:1
  };
  function read_(){
    var raw=PropertiesService.getScriptProperties().getProperty(KEY),v={};
    if(raw)try{v=JSON.parse(raw)||{};}catch(e){}
    if(!v||typeof v!=='object')v={};
    v.globalClosed=v.globalClosed===true;
    v.globalCloseAt=String(v.globalCloseAt||'');
    v.overrides=v.overrides&&typeof v.overrides==='object'?v.overrides:{};
    return v;
  }
  function cleanDate_(v){
    if(!v)return '';
    var d=new Date(v);
    if(!isFinite(d.getTime()))throw new Error('Enter a valid closing date and time.');
    return d.toISOString();
  }
  function isTeacher_(u){return TEACHER_ROLES.some(function(r){return roleList_(u).indexOf(r)!==-1;});}
  function effective_(settings,email){
    var key=String(email||'').trim().toLowerCase(),o=settings.overrides[key]||null,now=Date.now();
    var globalScheduled=settings.globalCloseAt&&new Date(settings.globalCloseAt).getTime()<=now;
    var globalClosed=settings.globalClosed||!!globalScheduled;
    if(o){
      var individualAt=o.closeAt?new Date(o.closeAt).getTime():NaN;
      if(o.mode==='closed'&&isFinite(individualAt)&&individualAt>now)
        return {closed:false,source:'individual scheduled close',closeAt:o.closeAt};
      if(o.mode==='closed')return {closed:true,source:'individual',closeAt:o.closeAt||''};
      if(o.mode==='open'&&isFinite(individualAt)&&individualAt>now)
        return {closed:false,source:'individual temporary open',closeAt:o.closeAt};
      if(o.mode==='open'&&(!isFinite(individualAt)||individualAt>now))
        return {closed:false,source:'individual',closeAt:o.closeAt||''};
    }
    return {closed:globalClosed,source:settings.globalClosed?'school-wide':(globalScheduled?'scheduled':'open'),closeAt:settings.globalCloseAt||''};
  }
  function assertOpen_(user,action){
    if(!user||!isTeacher_(user)||action==='teacherGetInputAccess'||action==='logout')return;
    var state=effective_(read_(),user.email);
    if(!state.closed)return;
    if(state.source==='school-wide'||state.source==='scheduled')
      throw new Error('Teacher access is currently closed by the school administrator. '+(state.closeAt?'Scheduled closing: '+state.closeAt+'. ':'')+'Please contact the school administrator.');
    if(WRITE_ACTIONS[action])
      throw new Error('Teacher data entry is currently closed by the school administrator. You can still view records. Contact the administrator if you need access.');
  }
  function getTeacherInputAccess_(token){
    var user=verifyToken(token);
    if(!isTeacher_(user))throw new Error('This access check is for teacher accounts only.');
    var state=effective_(read_(),user.email);
    var schoolWide=!!state.closed&&(state.source==='school-wide'||state.source==='scheduled');
    return {closed:schoolWide,dataEntryClosed:!!state.closed,source:state.source||'open',closeAt:state.closeAt||'',message:'Teacher access is currently closed by the school administrator. Please contact the school administrator.'};
  }
  function admin_(token){return requireRole(token,['admin']);}
  function listTeachers_(){
    var rows=sheetToObjects(getSheet('Users'));
    return rows.filter(function(u){
      var roles=String(u.role||'').split(',').map(function(x){return x.trim();});
      return u.active!==false&&String(u.active).toLowerCase()!=='false'&&TEACHER_ROLES.some(function(r){return roles.indexOf(r)!==-1;});
    }).map(function(u){return {email:String(u.email||'').toLowerCase(),name:String(u.name||u.email||''),role:String(u.role||''),className:String(u.class_teacher_class||u.class||'')};});
  }
  function saveControl_(p,token){
    var a=admin_(token),s=read_(),mode=String(p.mode||'');
    if(mode==='global'){
      s.globalClosed=p.closed===true;
      s.globalCloseAt=cleanDate_(p.closeAt);
      // A school-wide command truly applies to everyone; teachers can be reopened/closed individually afterward.
      s.overrides={};
    }else if(mode==='teacher'){
      var email=String(p.email||'').trim().toLowerCase();
      if(!email||email.indexOf('@')<1)throw new Error('Select a valid teacher account.');
      var teacher=listTeachers_().some(function(t){return t.email===email;});
      if(!teacher)throw new Error('Teacher account not found or inactive.');
      var status=String(p.status||'inherit');
      if(['open','closed','inherit'].indexOf(status)===-1)throw new Error('Invalid teacher input status.');
      if(status==='inherit')delete s.overrides[email];
      else s.overrides[email]={mode:status,closeAt:cleanDate_(p.closeAt)};
    }else throw new Error('Unknown teacher input control mode.');
    PropertiesService.getScriptProperties().setProperty(KEY,JSON.stringify(s));
    if(typeof logAudit==='function')logAudit(a.email,'adminSaveTeacherInputControl',{mode:mode,closed:s.globalClosed,teacher:p.email||'',status:p.status||'',closeAt:p.closeAt||''});
    return {settings:s,teachers:listTeachers_()};
  }
  function sendBroadcast_(p,token){
    var a=admin_(token),title=String(p.title||'School notification').trim(),message=String(p.message||'').trim(),link=String(p.link||'').trim();
    if(!message)throw new Error('Enter a notification message.');
    if(title.length>120||message.length>3000||link.length>500)throw new Error('Notification is too long.');
    var id=createNotification_('', 'all', title, message, 'broadcast', link, a.email);
    if(typeof logAudit==='function')logAudit(a.email,'adminSendBroadcast',{id:id,title:title});
    return {success:true,id:id};
  }
  var originalRoute=route;
  route=function(action,p){
    p=p||{};
    if(action==='teacherGetInputAccess')return getTeacherInputAccess_(p.token);
    if(p.token){
      var u=verifyToken(p.token);
      assertOpen_(u,action);
    }
    if(action==='adminGetTeacherInputControl'){
      admin_(p.token);
      var s=read_();
      return {settings:s,teachers:listTeachers_()};
    }
    if(action==='adminSaveTeacherInputControl')return saveControl_(p,p.token);
    if(action==='adminSendBroadcast')return sendBroadcast_(p,p.token);
    return originalRoute(action,p);
  };
  var originalGetNotifications=getMyNotifications;
  getMyNotifications=function(p,token){
    var rows=originalGetNotifications(p,token),u=verifyToken(token);
    var all=sheetToObjects(getSheet('Notifications')).filter(function(r){
      return !String(r.recipient_email||'').trim()&&String(r.audience||'').toLowerCase()==='all';
    });
    var seen={};rows.concat(all).forEach(function(r){seen[String(r.id)]=r;});
    return Object.keys(seen).map(function(k){return seen[k];}).sort(function(a,b){return new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime();}).slice(0,Math.min(Number(p&&p.limit)||100,250));
  };
  var originalMarkRead=markNotificationRead;
  markNotificationRead=function(p,token){
    var u=verifyToken(token),rows=sheetToObjects(getSheet('Notifications')),r=rows.filter(function(x){return String(x.id)===String(p.id||'');})[0];
    if(r&&!String(r.recipient_email||'').trim()&&String(r.audience||'').toLowerCase()==='all'){
      var sh=getSheet('Notifications'),data=sh.getDataRange().getValues(),headers=data[0]||[],idx=headers.indexOf('read_at');
      for(var i=1;i<data.length;i++)if(String(data[i][0])===String(p.id)){if(idx>=0)sh.getRange(i+1,idx+1).setValue(new Date());return {success:true,id:String(p.id)};}
    }
    return originalMarkRead(p,token);
  };
})();
