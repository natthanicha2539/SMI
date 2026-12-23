(() => {
  const STORE='smi-premium-demo-v1';
  const seed={apps:[{id:'69810009',school:'โรงเรียนบ้านตัวอย่าง 40',province:'ลพบุรี',premium:5120},{id:'69810010',school:'โรงเรียนมัธยมตัวอย่าง 39',province:'ลพบุรี',premium:97440},{id:'69810011',school:'โรงเรียนชุมชนตัวอย่าง 38',province:'ลพบุรี',premium:5120},{id:'69810012',school:'โรงเรียนอนุบาลตัวอย่าง 37',province:'ลพบุรี',premium:5120}],requests:[{id:'REQ-0001',appId:'69810009',amount:1600,date:'2026-12-20',time:'09:15:00',note:'ชำระงวดที่ 1',statementId:'STM-0001',matchType:'auto'},{id:'REQ-0002',appId:'69810009',amount:3520,date:'2026-12-20',time:'10:30:00',note:'ชำระงวดที่ 2',statementId:null},{id:'REQ-0003',appId:'69810010',amount:97440,date:'2026-12-20',time:'11:00:00',note:'',statementId:null}],statements:[{id:'STM-0001',bank:'BBL',account:'123-4-56789-0',ref:'BBL-20261220-001',date:'2026-12-20',time:'09:15:00',amount:1600,detail:'รับโอน',requestId:'REQ-0001',matchType:'auto',reason:''},{id:'STM-0002',bank:'BBL',account:'123-4-56789-0',ref:'BBL-20261220-002',date:'2026-12-20',time:'10:30:01',amount:3520,detail:'เวลาแตกต่าง 1 วินาที',requestId:null},{id:'STM-0003',bank:'KTB',account:'987-6-54321-0',ref:'KTB-20261220-001',date:'2026-12-20',time:'11:00:00',amount:97000,detail:'ยอดเงินไม่ตรง',requestId:null}],imports:[],audit:[]};
  const demoAppDetails={
    '69810009':{coverNoteNo:'RQCNSMI6910010001',approvedDate:'2026-09-25',approvedTime:'09:15:30',coverageStart:'2026-10-01',coverageEnd:'2027-09-30',plan:'แผน 30 AZ · Dead only',insuredTotal:32,studentCount:32,teacherCount:0},
    '69810010':{coverNoteNo:'RQCNSMI6910010002',approvedDate:'2026-09-26',approvedTime:'10:42:15',coverageStart:'2026-10-01',coverageEnd:'2027-09-30',plan:'แผน 30 AZ · Dead only',insuredTotal:609,studentCount:590,teacherCount:19},
    '69810011':{coverNoteNo:'RQCNSMI6910010003',approvedDate:'2026-09-27',approvedTime:'13:05:08',coverageStart:'2026-10-01',coverageEnd:'2027-09-30',plan:'แผน 30 AZ · Dead only',insuredTotal:32,studentCount:32,teacherCount:0},
    '69810012':{coverNoteNo:'RQCNSMI6910010004',approvedDate:'2026-09-28',approvedTime:'15:18:42',coverageStart:'2026-10-01',coverageEnd:'2027-09-30',plan:'แผน 30 AZ · Dead only',insuredTotal:32,studentCount:30,teacherCount:2},
  };
  const clone=x=>JSON.parse(JSON.stringify(x)); let db;try{db=JSON.parse(localStorage.getItem(STORE))||clone(seed)}catch{db=clone(seed)};
  const oldAppIds={'APP-2569-0001':'69810009','APP-2569-0002':'69810010','APP-2569-0003':'69810011','APP-2569-0004':'69810012'};
  let migrated=false;for(let a of db.apps){if(oldAppIds[a.id]){a.id=oldAppIds[a.id];migrated=true}}for(let r of db.requests){if(oldAppIds[r.appId]){r.appId=oldAppIds[r.appId];migrated=true}}
  const oldDemoUntouched=db.apps.length===4&&db.requests.length===3&&db.statements.length===3&&!db.imports?.length&&!db.audit?.length&&db.apps[0].id==='69810009'&&db.apps[0].premium===100000&&db.requests[0].amount===30000&&db.requests[1].amount===50000&&db.statements[0].amount===30000&&db.statements[1].amount===50000;
  if(oldDemoUntouched){db.apps[0].premium=5120;db.requests[0].amount=1600;db.requests[1].amount=3520;db.statements[0].amount=1600;db.statements[1].amount=3520;migrated=true}
  if(migrated)localStorage.setItem(STORE,JSON.stringify(db));
  let selectedApp=null,editingRequestId=null,preview=[],previewName='',view='monitor',selectedRequestId=null,selectedStatementId=null,matchTab='pending',monitorTab='unrecorded',monitorLimit=50;
  let monitorFrom='',monitorTo='',monitorQuery='';
  const paneSort={request:{key:'datetime',dir:'desc'},statement:{key:'datetime',dir:'desc'}};
  let periodMode='30',periodFrom='',periodTo='';const pageSize=50,displayLimits={request:pageSize,statement:pageSize,matched:pageSize};
  let reportMode='all',reportFrom='',reportTo='',reportPendingCustom=false;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>Number(n||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
  const parseMoney=value=>Number(String(value??'').replace(/,/g,'').trim());
  const formatDateTH=value=>{let m=String(value??'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'/'+m[2]+'/'+String(Number(m[1])+543):String(value??'')};
  const parseDateTH=value=>{let m=String(value??'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(!m)return '';let year=Number(m[3]);if(year<2400)return '';year-=543;let month=Number(m[2]),day=Number(m[1]),date=new Date(Date.UTC(year,month-1,day));return date.getUTCFullYear()===year&&date.getUTCMonth()+1===month&&date.getUTCDate()===day?year+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0'):''};
  const thaiMonths=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  let pickerInput=null,pickerYear=0,pickerMonth=0;
  function closeDatePicker(){pickerInput=null;$('#datePicker').hidden=true}
  function setPickedDate(value){if(!pickerInput)return;pickerInput.value=value?formatDateTH(value):'';pickerInput.dispatchEvent(new Event('input',{bubbles:true}));pickerInput.dispatchEvent(new Event('change',{bubbles:true}));closeDatePicker()}
  function renderDatePicker(){
    let selected=pickerInput?parseDateTH(pickerInput.value):'',today=new Date(),todayKey=today.toLocaleDateString('sv-SE');
    let first=(new Date(Date.UTC(pickerYear,pickerMonth,1)).getUTCDay()+6)%7;
    let count=new Date(Date.UTC(pickerYear,pickerMonth+1,0)).getUTCDate();
    let days=Array.from({length:first},()=>'<span></span>').join('');
    for(let day=1;day<=count;day++){let key=pickerYear+'-'+String(pickerMonth+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');days+='<button type="button" data-picker-day="'+day+'" class="'+(key===selected?'selected ':'')+(key===todayKey?'today':'')+'" aria-label="'+formatDateTH(key)+'">'+day+'</button>'}
    $('#datePicker').innerHTML='<div class="date-picker-head"><button type="button" data-picker-prev aria-label="เดือนก่อน"><span class="material-icons" aria-hidden="true">chevron_left</span></button><select class="month" data-picker-month aria-label="เดือน">'+thaiMonths.map((name,i)=>'<option value="'+i+'" '+(i===pickerMonth?'selected':'')+'>'+name+'</option>').join('')+'</select><select data-picker-year aria-label="ปี พ.ศ.">'+Array.from({length:121},(_,i)=>1950+i).map(y=>'<option value="'+y+'" '+(y===pickerYear?'selected':'')+'>'+(y+543)+'</option>').join('')+'</select><button type="button" data-picker-next aria-label="เดือนถัดไป"><span class="material-icons" aria-hidden="true">chevron_right</span></button></div><div class="date-picker-days">'+['จ','อ','พ','พฤ','ศ','ส','อา'].map(d=>'<span>'+d+'</span>').join('')+days+'</div><div class="date-picker-foot"><button type="button" data-picker-today>วันนี้</button><button type="button" data-picker-clear>ล้างวันที่</button></div>';
  }
  function showDatePicker(id){
    let input=$('#'+id);if(!input||input.disabled)return;
    if(pickerInput===input&&!$('#datePicker').hidden){closeDatePicker();return}
    pickerInput=input;let value=parseDateTH(input.value),base=value?new Date(value+'T00:00:00'):new Date();pickerYear=base.getFullYear();pickerMonth=base.getMonth();
    renderDatePicker();let rect=input.getBoundingClientRect(),box=$('#datePicker');box.hidden=false;
    box.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-308))+'px';
    box.style.top=(rect.bottom+350>window.innerHeight?Math.max(8,rect.top-356):rect.bottom+6)+'px';
  }
  function formatMoneyTyping(el){let raw=el.value.replace(/,/g,'').replace(/[^\d.]/g,''),parts=raw.split('.'),whole=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');el.value=whole+(parts.length>1?'.'+parts.slice(1).join('').slice(0,2):'')}
  function finishMoneyTyping(el){let amount=parseMoney(el.value);el.value=Number.isFinite(amount)&&amount>0?money(amount):''}
  const stamp=()=>new Date().toLocaleString('sv-SE').replace(' ','T'); const save=()=>localStorage.setItem(STORE,JSON.stringify(db));
  const next=(prefix,arr)=>prefix+'-'+String(Math.max(0,...arr.map(x=>Number((x.id||'').split('-').at(-1))||0))+1).padStart(4,'0');
  const app=id=>db.apps.find(x=>x.id===id), req=id=>db.requests.find(x=>x.id===id), stm=id=>db.statements.find(x=>x.id===id);
  const appDetails=a=>a?{...(demoAppDetails[a.id]||{}),...a}:null;
  const paid=id=>db.requests.filter(r=>r.appId===id&&r.statementId).reduce((n,r)=>n+Number(stm(r.statementId)?.amount||0),0);
  const appState=a=>{let p=paid(a.id);return p===0?'ยังไม่ชำระ':p<a.premium?'ชำระบางส่วน':p===a.premium?'ชำระครบแล้ว':'ชำระเกิน'};
  const tag=(s,klass)=>'<span class="tag '+(klass||'')+'">'+esc(s)+'</span>';
  const sortItems=(items,sort)=>items.sort((a,b)=>{let result=sort.key==='amount'?Number(a.amount)-Number(b.amount):(a.date+'T'+a.time).localeCompare(b.date+'T'+b.time);return (sort.dir==='asc'?result:-result)||a.id.localeCompare(b.id)});
  function inPeriod(item){if(periodMode==='all')return true;if(periodMode==='custom')return item.date>=periodFrom&&item.date<=periodTo;let end=new Date(),start=new Date(end);start.setDate(start.getDate()-29);let from=start.toLocaleDateString('sv-SE'),to=end.toLocaleDateString('sv-SE');return item.date>=from&&item.date<=to}
  function resetLimits(){for(let key of Object.keys(displayLimits))displayLimits[key]=pageSize;selectedRequestId=null;selectedStatementId=null}
  function openMonitorMatch(side,id){
    periodMode='all';$('#periodMode').value='all';$('#customPeriod').hidden=true;$('#periodMessage').textContent='';
    selectedRequestId=side==='request'?id:null;selectedStatementId=side==='statement'?id:null;
    $('#matchRequestSearch').value=side==='request'?id:'';$('#matchStatementSearch').value=side==='statement'?id:'';
    if(side==='request'){let r=req(id),matches=db.statements.filter(s=>!s.requestId&&s.date===r.date&&Number(s.amount)===Number(r.amount));if(matches.length===1){selectedStatementId=matches[0].id;$('#matchStatementSearch').value=matches[0].id}}
    else{let s=stm(id),matches=db.requests.filter(r=>!r.statementId&&r.date===s.date&&Number(r.amount)===Number(s.amount));if(matches.length===1){selectedRequestId=matches[0].id;$('#matchRequestSearch').value=matches[0].id}}
    matchTab='pending';setView('statement');
  }
  const notify=t=>{let n=$('#toast');n.textContent=t;n.classList.add('show');setTimeout(()=>n.classList.remove('show'),4000)};
  const audit=(id,action,detail)=>{db.audit.unshift({at:stamp(),id,action,detail});save()};
  function setView(v){closeDatePicker();view=v; $$('.view').forEach(e=>e.classList.toggle('active',e.id==='view-'+v));$$('.side-link').forEach(e=>e.classList.toggle('active',e.dataset.view===v));$('#sidebar').classList.remove('open');render();window.scrollTo(0,0)}
  function render(){renderMonitor();renderRequest();renderStatements();renderReport()}
  function renderMonitor(){
    let recordedApps=new Set(db.requests.map(r=>r.appId));
    let approvedInRange=a=>{let date=appDetails(a)?.approvedDate||'';return (!monitorFrom||date>=monitorFrom)&&(!monitorTo||date<=monitorTo)};
    let groups={unrecorded:db.apps.filter(a=>!recordedApps.has(a.id)&&approvedInRange(a)),recorded:db.requests.filter(r=>{let a=app(r.appId);return a&&approvedInRange(a)})};
    $$('[data-monitor-status]').forEach(button=>{let active=button.dataset.monitorStatus===monitorTab;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});
    let q=monitorQuery,rows=groups[monitorTab].filter(x=>{let a=monitorTab==='recorded'?app(x.appId):x,m=appDetails(a);return !q||[x.id,a?.id,a?.school,a?.province,m?.coverNoteNo,x.amount,formatDateTH(m?.approvedDate)].join(' ').toLowerCase().includes(q)});
    rows.sort((x,y)=>{let ax=appDetails(monitorTab==='recorded'?app(x.appId):x),ay=appDetails(monitorTab==='recorded'?app(y.appId):y);return ((ax?.approvedDate||'9999')+'T'+(ax?.approvedTime||'99:99:99')).localeCompare((ay?.approvedDate||'9999')+'T'+(ay?.approvedTime||'99:99:99'))||(monitorTab==='recorded'?(x.date+'T'+x.time).localeCompare(y.date+'T'+y.time):x.id.localeCompare(y.id))});
    $('#monitorListTitle').textContent=monitorTab==='unrecorded'?'รอรับชำระเบี้ย':'บันทึกยอดสำเร็จ';
    $('#monitorListCount').textContent=Math.min(monitorLimit,rows.length)+' / '+rows.length+' รายการ';
    $('#monitorMore').hidden=rows.length<=monitorLimit;
    if(monitorTab==='unrecorded'){
      $('#monitorHead').innerHTML='<tr><th>วันที่อนุมัติ ↑</th><th>App ID</th><th>สถานศึกษา / เลขที่รายการ</th><th class="num">เบี้ยรวม (รวมภาษีอากร) (บาท)</th><th>สถานะ</th><th></th></tr>';
      $('#monitorRows').innerHTML=rows.slice(0,monitorLimit).map(a=>'<tr><td>'+esc(formatDateTH(appDetails(a).approvedDate||'—'))+'<br><small class="helper mono">'+esc(appDetails(a).approvedTime||'—')+'</small></td><td>'+esc(a.id)+'</td><td>'+esc(a.school)+'<br><small class="helper">'+esc(appDetails(a).coverNoteNo||'—')+'</small></td><td class="num">'+money(a.premium)+'</td><td>'+tag('รอรับชำระเบี้ย','amber')+'</td><td><button class="btn small primary" type="button" data-monitor-app="'+esc(a.id)+'">บันทึกรับชำระ</button></td></tr>').join('')||'<tr><td colspan="6" class="empty">ไม่มี App รอรับชำระเบี้ยในช่วงวันที่นี้</td></tr>';
    }else{
      $('#monitorHead').innerHTML='<tr><th>วันที่อนุมัติ ↑</th><th>App ID / สถานศึกษา</th><th>เลขรายการรับชำระ</th><th>วันและเวลารับชำระ</th><th class="num">ยอดรับชำระ (บาท)</th><th>สถานะ</th><th></th></tr>';
      $('#monitorRows').innerHTML=rows.slice(0,monitorLimit).map(r=>{let a=app(r.appId);return '<tr><td>'+esc(formatDateTH(appDetails(a).approvedDate||'—'))+'<br><small class="helper mono">'+esc(appDetails(a).approvedTime||'—')+'</small></td><td>'+esc(r.appId)+'<br><small class="helper">'+esc(a.school)+'</small></td><td>'+esc(r.id)+'</td><td>'+esc(formatDateTH(r.date))+' '+esc(r.time)+'</td><td class="num">'+money(r.amount)+'</td><td>'+tag('บันทึกยอดสำเร็จ','green')+'</td><td><button class="btn small" type="button" data-edit-request="'+esc(r.id)+'">แก้ไข</button></td></tr>'}).join('')||'<tr><td colspan="7" class="empty">ไม่มีรายการที่บันทึกยอดในช่วงวันที่นี้</td></tr>';
    }
  }
  function inReportPeriod(item){if(reportMode==='all')return true;if(reportMode==='custom')return item.date>=reportFrom&&item.date<=reportTo;let end=new Date(),start=new Date(end);start.setDate(start.getDate()-29);return item.date>=start.toLocaleDateString('sv-SE')&&item.date<=end.toLocaleDateString('sv-SE')}
  function renderReport(){
    let requests=db.requests.filter(inReportPeriod),statements=db.statements.filter(inReportPeriod);
    $('#reportCustom').hidden=$('#reportPeriod').value!=='custom';$('#downloadReport').disabled=reportPendingCustom;
    $('#reportSummary').innerHTML='<div><small>App ทั้งหมด</small><strong>'+db.apps.length+'</strong></div><div><small>รายการรับชำระในช่วงวันที่</small><strong>'+requests.length+'</strong></div><div><small>Statement ในช่วงวันที่</small><strong>'+statements.length+'</strong></div>';
  }
  function downloadReport(){
    if(reportPendingCustom)return notify('กรุณากด แสดงข้อมูล เพื่อยืนยันช่วงวันที่');
    try{
      let apps=db.apps.slice().sort((a,b)=>a.id.localeCompare(b.id));
      let requests=db.requests.filter(inReportPeriod).slice().sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
      let statements=db.statements.filter(inReportPeriod).slice().sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
      let sheets=[
        {name:'สรุป App',headers:['App ID','สถานศึกษา','จังหวัด','วันที่อนุมัติ','เวลาอนุมัติ','เลขที่รายการ','ระยะเวลาคุ้มครอง','แผน','จำนวนผู้เอาประกัน (คน)','นักเรียน (คน)','ครู (คน)','เบี้ยรวม (รวมภาษีอากร) (บาท)','รับชำระแล้ว (บาท)','คงเหลือ (บาท)','สถานะ App'],rows:apps.map(item=>{let a=appDetails(item),coverage=a.coverageStart&&a.coverageEnd?formatDateTH(a.coverageStart)+' 00.01 – '+formatDateTH(a.coverageEnd)+' 24.00':'';return [a.id,a.school,a.province,a.approvedDate?formatDateTH(a.approvedDate):'',a.approvedTime||'',a.coverNoteNo||'',coverage,a.plan||'',a.insuredTotal??null,a.studentCount??null,a.teacherCount??null,Number(a.premium),paid(a.id),Number(a.premium)-paid(a.id),appState(a)]})},
        {name:'รายการรับชำระ',headers:['App ID','สถานศึกษา','เลขรายการรับชำระ','วันที่รับชำระ','เวลารับชำระ','ยอดรับชำระ (บาท)','สถานะ','เลขอ้างอิงการชำระ','เลข Statement','ยอดตาม Statement (บาท)','ผลต่าง (บาท)','หมายเหตุ'],rows:requests.map(r=>{let s=stm(r.statementId),difference=s?Number(s.amount)-Number(r.amount):null;return [r.appId,app(r.appId)?.school||'',r.id,formatDateTH(r.date),r.time,Number(r.amount),s?(difference?'จับคู่แล้ว · ยอดต่าง':'กระทบยอดสำเร็จ'):'รอกระทบยอด',s?.ref||'',r.statementId||'',s?Number(s.amount):null,difference,r.note||'']})},
        {name:'Statement',headers:['ธนาคาร','เลขบัญชี','เลขอ้างอิงการชำระ','วันที่รายการ','เวลารายการ','ยอดรับเข้า (บาท)','สถานะ','เลขรายการรับชำระ','App ID','วิธีจับคู่','ผลต่าง (บาท)'],rows:statements.map(s=>{let r=req(s.requestId),difference=r?Number(s.amount)-Number(r.amount):null;return [s.bank,s.account||'',s.ref||s.id,formatDateTH(s.date),s.time,Number(s.amount),r?(difference?'จับคู่แล้ว · ยอดต่าง':'กระทบยอดสำเร็จ'):'รอจับคู่',s.requestId||'',r?.appId||'',s.matchType==='auto'?'อัตโนมัติ':s.matchType==='manual'?'จับคู่เอง':'',difference]})},
      ];
      const blob=window.SMIReportXlsx.buildXlsx(sheets),url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='SMI_Report_'+new Date().toLocaleString('sv-SE').replace(/[ :\-]/g,'').slice(0,12)+'.xlsx';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
      notify('ดาวน์โหลดรายงาน Excel แล้ว');
    }catch(error){notify(error.message||'สร้างไฟล์รายงานไม่สำเร็จ')}
  }
  function renderAppResults(){let q=$('#requestAppId').value.trim().toLowerCase();if(!q){$('#appResults').innerHTML='<div class="helper">พิมพ์ App ID ชื่อสถานศึกษา หรือเลขที่รายการเพื่อค้นหา</div>';return}let list=db.apps.filter(a=>[a.id,a.school,appDetails(a).coverNoteNo].join(' ').toLowerCase().includes(q));$('#appResults').innerHTML='<div class="table-wrap"><table><thead><tr><th>App ID</th><th>สถานศึกษา / เลขที่รายการ</th><th>จังหวัด</th><th class="num">เบี้ยรวม (รวมภาษีอากร) (บาท)</th><th></th></tr></thead><tbody>'+list.map(a=>'<tr><td>'+esc(a.id)+'</td><td>'+esc(a.school)+'<br><small class="helper">'+esc(appDetails(a).coverNoteNo||'')+'</small></td><td>'+esc(a.province)+'</td><td class="num">'+money(a.premium)+'</td><td><button class="btn small" data-app="'+esc(a.id)+'">เลือก</button></td></tr>').join('')+'</tbody></table></div>'+(list.length?'':'<div class="empty">ไม่พบ App ที่ค้นหา</div>')}
  function selectApp(id){selectedApp=id;editingRequestId=null;$('#requestForm').reset();$('#payDate').value=formatDateTH(new Date().toLocaleDateString('sv-SE'));$('#payTime').value=new Date().toTimeString().slice(0,8);$('#requestAppId').value=id;$('#appResults').innerHTML='';$('#requestOutcome').hidden=true;setView('request')}
  function renderRequest(){
    let a=appDetails(app(selectedApp));
    $('#requestAppSummary').className=a?'selected-app':'info';
    if(a){
      let coverage=a.coverageStart&&a.coverageEnd?formatDateTH(a.coverageStart)+' 00.01 – '+formatDateTH(a.coverageEnd)+' 24.00':'—';
      let people=a.insuredTotal==null?'—':Number(a.insuredTotal).toLocaleString('th-TH');
      let peopleDetail=a.studentCount!=null&&a.teacherCount!=null?'<small>นักเรียน '+esc(a.studentCount)+' · ครู '+esc(a.teacherCount)+'</small>':'';
      $('#requestAppSummary').innerHTML='<div class="app-main"><small>รายละเอียดคำขอ CoverNote</small><b>'+esc(a.school)+'</b><span>App ID '+esc(a.id)+' · '+esc(a.province)+' · เลขที่รายการ '+esc(a.coverNoteNo||'—')+'</span></div>'+
        '<div class="app-metrics"><div class="metric metric-premium"><small>เบี้ยรวม (รวมภาษีอากร) (บาท)</small><b>'+money(a.premium)+'</b></div>'+
        '<div class="metric metric-paid"><small>รับชำระแล้ว (ตาม Statement)</small><b>'+money(paid(a.id))+'</b></div>'+
        '<div class="metric metric-remaining"><small>คงเหลือ (บาท)</small><b>'+money(a.premium-paid(a.id))+'</b><small>'+esc(appState(a))+'</small></div></div>'+
        '<div class="app-details"><div><small>ระยะเวลาคุ้มครอง</small><strong>'+esc(coverage)+'</strong></div><div><small>แผน</small><strong>'+esc(a.plan||'—')+'</strong></div><div><small>จำนวนผู้เอาประกัน (คน)</small><strong>'+people+'</strong>'+peopleDetail+'</div></div>';
    }else $('#requestAppSummary').textContent='ค้นหาและเลือก App เพื่อบันทึกรับชำระ';
    $$('#requestForm input, #requestForm button').forEach(el=>el.disabled=!a);
    $('#requestAppId').disabled=!!editingRequestId;
    $('#findApp').disabled=!!editingRequestId;
    $('#requestFormTitle').textContent=editingRequestId?'2. แก้ไขรายการรับชำระ':'2. ระบุยอดรับชำระ';
    $('#requestSubmit').textContent=editingRequestId?'บันทึกการแก้ไข':'บันทึกรับชำระ';
    $('#cancelRequestEdit').hidden=!editingRequestId;
    $('#editReasonField').hidden=!editingRequestId;
    $('#editingBanner').hidden=!editingRequestId;
    if(editingRequestId)$('#editingBanner').textContent=req(editingRequestId)?.statementId?'กำลังแก้ไข '+editingRequestId+' · รายการนี้จับคู่ Statement แล้ว หากเปลี่ยนยอด วันที่ หรือเวลา ระบบจะยกเลิกผลเดิมและตรวจจับคู่อีกครั้ง':'กำลังแก้ไข '+editingRequestId+' · ตรวจสอบข้อมูลเดิมก่อนบันทึก';
    $('#requestHistoryCard').hidden=!a;
    let list=db.requests.filter(r=>r.appId===selectedApp);
    $('#requestHistoryCount').textContent=list.length+' รายการ';
    $('#requestRows').innerHTML=list.map(r=>{let st=stm(r.statementId),different=st&&Number(st.amount)!==Number(r.amount);return '<tr><td class="mono">'+esc(r.id)+'</td><td>'+esc(formatDateTH(r.date))+'</td><td class="mono">'+esc(r.time)+'</td><td class="num">'+money(r.amount)+'</td><td>'+tag(r.statementId?(different?'จับคู่แล้ว · ยอดต่าง':'กระทบยอดสำเร็จ'):'รอกระทบยอด',r.statementId&&!different?'green':'amber')+'</td><td>'+esc(st?.ref||'—')+(st?'<small class="helper">Statement '+esc(st.id)+(different?' · รับจริง '+money(st.amount):'')+'</small>':'')+'</td><td>'+esc(r.note||'—')+'</td><td><button class="btn small" data-edit-request="'+esc(r.id)+'">แก้ไข</button></td></tr>'}).join('')||'<tr><td colspan="8" class="empty">ยังไม่มีรายการรับชำระ</td></tr>';
  }
  function autoMatch(){
    let requestGroups=new Map(),statementGroups=new Map(),key=x=>[x.date,x.time,Number(x.amount)].join('¦');
    for(let r of db.requests)if(!r.statementId){let k=key(r);if(!requestGroups.has(k))requestGroups.set(k,[]);requestGroups.get(k).push(r)}
    for(let s of db.statements)if(!s.requestId){let k=key(s);if(!statementGroups.has(k))statementGroups.set(k,[]);statementGroups.get(k).push(s)}
    let count=0;
    for(let [k,statements] of statementGroups){let requests=requestGroups.get(k);if(statements.length!==1||requests?.length!==1)continue;let s=statements[0],r=requests[0];s.requestId=r.id;s.matchType='auto';s.reason='';r.statementId=s.id;r.matchType='auto';db.audit.unshift({at:stamp(),id:s.id,action:'Auto Matching',detail:s.id+' → '+r.id});count++}
    if(count)save();return count;
  }
  function renderStatements(){
    let pendingRequests=db.requests.filter(r=>!r.statementId&&inPeriod(r)),pendingStatements=db.statements.filter(s=>!s.requestId&&inPeriod(s)),matched=db.statements.filter(s=>s.requestId&&inPeriod(s));
    if(selectedRequestId&&!pendingRequests.some(r=>r.id===selectedRequestId))selectedRequestId=null;
    if(selectedStatementId&&!pendingStatements.some(s=>s.id===selectedStatementId))selectedStatementId=null;
    $('#statementStats').textContent='ในช่วงที่เลือก · รายการรับชำระรอจับคู่ '+pendingRequests.length+' · Statement รอจับคู่ '+pendingStatements.length+' · จับคู่แล้ว '+matched.length;
    $('#pendingCount').textContent='('+pendingStatements.length+')';$('#matchedCount').textContent='('+matched.length+')';
    $('#pendingTab').classList.toggle('active',matchTab==='pending');$('#matchedTab').classList.toggle('active',matchTab==='matched');
    $('#pendingTab').setAttribute('aria-selected',String(matchTab==='pending'));$('#matchedTab').setAttribute('aria-selected',String(matchTab==='matched'));
    $('#pendingPanel').hidden=matchTab!=='pending';$('#matchedPanel').hidden=matchTab!=='matched';
    let rq=$('#matchRequestSearch').value.trim().toLowerCase(),sq=$('#matchStatementSearch').value.trim().toLowerCase(),selected=req(selectedRequestId);
    $('#editSelectedRequest').disabled=!selected;
    let requestList=sortItems(pendingRequests.filter(r=>{let a=app(r.appId);return !rq||[r.id,r.appId,a?.school,r.amount].join(' ').toLowerCase().includes(rq)}),paneSort.request);
    let score=s=>selected?(s.date===selected.date&&Number(s.amount)===Number(selected.amount)?(s.time===selected.time?3:2):0):0;
    let statementList=sortItems(pendingStatements.filter(s=>!sq||[s.id,s.ref,s.bank,s.amount,s.date].join(' ').toLowerCase().includes(sq)),paneSort.statement);
    for(let [pane,sort] of Object.entries(paneSort))for(let key of ['datetime','amount']){let button=$('[data-sort-pane="'+pane+'"][data-sort-key="'+key+'"]');button.textContent=(key==='datetime'?'วันและเวลา':'ยอดเงิน (บาท)')+' '+(sort.key===key?(sort.dir==='asc'?'↑':'↓'):'↕');button.setAttribute('aria-label','เรียง'+(key==='datetime'?'วันและเวลา':'ยอดเงิน')+(sort.key===key?' '+(sort.dir==='asc'?'น้อยไปมาก':'มากไปน้อย'):''))}
    $('#pendingRequestCount').textContent=Math.min(displayLimits.request,requestList.length)+' / '+requestList.length+' รายการ';$('#pendingStatementCount').textContent=Math.min(displayLimits.statement,statementList.length)+' / '+statementList.length+' รายการ';
    $('#requestMore').hidden=requestList.length<=displayLimits.request;$('#statementMore').hidden=statementList.length<=displayLimits.statement;
    $('#pendingRequestRows').innerHTML=requestList.slice(0,displayLimits.request).map(r=>{let a=app(r.appId);return '<tr class="'+(r.id===selectedRequestId?'is-selected':'')+'"><td><button class="pick-row" data-pick-request="'+esc(r.id)+'" aria-pressed="'+(r.id===selectedRequestId)+'">'+esc(r.appId)+'<small>'+esc(a?.school||'')+' · '+esc(r.id)+'</small></button></td><td>'+esc(formatDateTH(r.date))+'<small>'+esc(r.time)+'</small></td><td class="num">'+money(r.amount)+'</td></tr>'}).join('')||'<tr><td colspan="3" class="empty">ไม่มีรายการรับชำระในช่วงที่เลือก</td></tr>';
    $('#pendingStatementRows').innerHTML=statementList.slice(0,displayLimits.statement).map(s=>'<tr class="'+(s.id===selectedStatementId?'is-selected':score(s)>=2?'is-suggested':'')+'"><td><button class="pick-row" data-pick-statement="'+esc(s.id)+'" aria-pressed="'+(s.id===selectedStatementId)+'">'+esc(s.bank)+' · '+esc(s.ref||s.id)+(score(s)>=2?'<small>ยอดและวันที่ตรงกัน</small>':'')+'</button></td><td>'+esc(formatDateTH(s.date))+'<small>'+esc(s.time)+'</small></td><td class="num">'+money(s.amount)+'</td></tr>').join('')||'<tr><td colspan="3" class="empty">ไม่มี Statement ในช่วงที่เลือก</td></tr>';
    let st=stm(selectedStatementId);
    if(!selected||!st){$('#matchReview').innerHTML='<h3>ตรวจสอบคู่รายการ</h3><div class="helper">'+(selected?'เลือกรายการ Statement ทางขวา':st?'เลือกรายการรับชำระทางซ้าย':'เลือกรายการจากทั้งสองฝั่งเพื่อดูยอด วันที่ และเวลา')+'</div>';}
    else{
      let amountSame=Number(selected.amount)===Number(st.amount),dateSame=selected.date===st.date,timeSame=selected.time===st.time,diff=Number(st.amount)-Number(selected.amount);
      let ready=dateSame&&amountSame,status=!dateSame?'วันที่ต้องตรงกัน กรุณาเลือกคู่อื่น':!amountSame?'ยอดเงินต้องเท่ากัน · แก้ไขรายการรับชำระก่อนจับคู่':timeSame?'ยอด วันที่ และเวลาตรงกัน':'ยอดและวันที่ตรงกัน · โปรดตรวจสอบเวลาที่ต่างกัน';
      $('#matchReview').innerHTML='<h3>ตรวจสอบคู่รายการ</h3><span class="helper">'+status+'</span><div class="compare-row"><div class="compare-item '+(amountSame?'':'warn')+'"><span class="helper">ยอดเงิน: รายการรับชำระ / Statement</span><strong>'+money(selected.amount)+' / '+money(st.amount)+'</strong><span class="helper">ผลต่าง '+money(diff)+' บาท</span></div><div class="compare-item '+(dateSame?'':'warn')+'"><span class="helper">วันที่: รายการรับชำระ / Statement</span><strong>'+esc(formatDateTH(selected.date))+' / '+esc(formatDateTH(st.date))+'</strong></div><div class="compare-item '+(timeSame?'':'warn')+'"><span class="helper">เวลา: รายการรับชำระ / Statement</span><strong>'+esc(selected.time)+' / '+esc(st.time)+'</strong></div></div><div class="review-actions"><span class="helper">'+esc(selected.id)+' ↔ '+esc(st.id)+'</span><div class="actions"><button class="btn small" type="button" data-clear-pair>ล้างการเลือก</button> <button class="btn primary" type="button" data-confirm-pair '+(ready?'':'disabled')+'>ยืนยันจับคู่</button></div></div>';
    }
    $('#matchedMore').hidden=matched.length<=displayLimits.matched;
    $('#matchedRows').innerHTML=matched.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time)).slice(0,displayLimits.matched).map(s=>{let r=req(s.requestId),different=r&&Number(r.amount)!==Number(s.amount);return '<tr><td>'+esc(s.bank)+' · '+esc(s.ref||s.id)+'</td><td>'+esc(formatDateTH(s.date))+'<br><span class="helper">'+esc(s.time)+'</span></td><td class="num">'+money(s.amount)+'</td><td>'+esc(r?.id||'—')+'<br><span class="helper">'+esc(r?.appId||'')+(different?' · บันทึกไว้ '+money(r.amount):'')+'</span></td><td>'+tag(s.matchType==='auto'?'อัตโนมัติ':'จับคู่เอง',different?'amber':'green')+(different?' '+tag('ยอดต่าง','amber'):'')+'</td><td><button class="btn small" data-edit-request="'+esc(r?.id||'')+'">แก้ไข</button> <button class="btn small" data-unmatch="'+esc(s.id)+'">ยกเลิกผล</button></td></tr>'}).join('')||'<tr><td colspan="6" class="empty">ยังไม่มีรายการที่จับคู่แล้วในช่วงที่เลือก</td></tr>';
  }
  function confirmSelectedPair(){
    let r=req(selectedRequestId),s=stm(selectedStatementId);
    if(!r||!s||r.statementId||s.requestId)return notify('กรุณาเลือกคู่รายการที่ยังรอจับคู่');
    if(r.date!==s.date)return notify('วันที่ต้องตรงกัน กรุณาเลือกคู่อื่น');
    if(Number(r.amount)!==Number(s.amount))return notify('ยอดเงินต้องเท่ากัน กรุณาแก้ไขรายการรับชำระก่อนจับคู่');
    r.statementId=s.id;r.matchType='manual';s.requestId=r.id;s.matchType='manual';s.reason='';
    audit(s.id,'จับคู่ด้วยตนเอง',s.id+' → '+r.id+(Number(r.amount)!==Number(s.amount)?' · ยอดต่าง '+money(Number(s.amount)-Number(r.amount))+' บาท':''));save();selectedRequestId=null;selectedStatementId=null;render();notify('จับคู่ Statement สำเร็จ'+(Number(r.amount)!==Number(s.amount)?' · ยอดต่าง':''));
  }
  function dialog(title,body,buttons){$('#dialogTitle').textContent=title;$('#dialogContent').innerHTML=body;$('#dialogFoot').innerHTML='';buttons.forEach(b=>{let el=document.createElement('button');el.className='btn '+(b.type||'');el.textContent=b.label;el.addEventListener('click',b.click);$('#dialogFoot').append(el)});$('#dialogBackdrop').classList.add('show')}
  const close=()=>{$('#dialogBackdrop').classList.remove('show')};
  function unmatch(id){let s=stm(id),r=req(s?.requestId);if(!s||!r)return;dialog('ยกเลิกผลการกระทบยอด','<div class="info">'+esc(s.id)+' ↔ '+esc(r.id)+'<br>เมื่อยกเลิก รายการรับชำระและ Statement จะกลับไปรอกระทบยอด และยอดรับชำระของ App จะคำนวณใหม่</div><div class="field"><label>เหตุผลในการยกเลิก <span class="req">*</span></label><textarea id="cancelReason" placeholder="ระบุเหตุผล"></textarea></div>',[{label:'กลับ',click:close},{label:'ยืนยันยกเลิกผล',type:'danger',click:()=>{let reason=$('#cancelReason').value.trim();if(!reason)return notify('กรุณาระบุเหตุผล');if(!confirm('ยืนยันยกเลิกผลการกระทบยอด?'))return;let old=s.requestId;s.requestId=null;s.matchType=null;s.reason='';r.statementId=null;r.matchType=null;audit(s.id,'ยกเลิกผลกระทบยอด',s.id+' ↔ '+old+' · '+reason);save();close();render();notify('ยกเลิกผลและคำนวณยอด App ใหม่แล้ว')}}])}
  function editRequest(id){
    let r=req(id);if(!r)return;
    editingRequestId=r.id;
    selectedApp=r.appId;
    $('#requestAppId').value=r.appId;
    $('#appResults').innerHTML='';
    $('#requestOutcome').hidden=true;
    setView('request');
    $('#payAmount').value=money(r.amount);
    $('#payDate').value=formatDateTH(r.date);
    $('#payTime').value=r.time;
    $('#payNote').value=r.note||'';
    $('#editReason').value='';
    $('#payAmount').focus?.();
  }
  function normalizeTime(v){if(!v)return '';let m=String(v).trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);if(!m)return '';let h=+m[1],min=+m[2],sec=+(m[3]||0);return h<24&&min<60&&sec<60?String(h).padStart(2,'0')+':'+String(min).padStart(2,'0')+':'+String(sec).padStart(2,'0'):''}
  function normalizeDate(v){if(v instanceof Date)return v.toISOString().slice(0,10);let t=String(v??'').trim();if(!t)return '';if(/^\d+(\.\d+)?$/.test(t)){let n=+t;if(n>20000&&n<100000){let d=new Date(Date.UTC(1899,11,30)+Math.floor(n)*86400000);return d.toISOString().slice(0,10)}}let m=t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);if(m){let y=+m[3];if(y>2400)y-=543;return y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}m=t.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);if(m){let y=+m[1];if(y>2400)y-=543;return y+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')}return ''}
  function normClock(v){let t=String(v??'').trim();if(/^0?\.\d+$/.test(t)){let n=Math.round(Number(t)*86400);return normalizeTime([Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':'))}return normalizeTime(t)}
  function parseCSV(text){let rows=[],row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){let c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(c===','&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x!==''))rows.push(row);row=[];cell=''}else cell+=c}row.push(cell);if(row.some(x=>x!==''))rows.push(row);return rows}
  async function unzipXlsx(buf){const data=new DataView(buf),bytes=new Uint8Array(buf),files={};let end=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(data.getUint32(i,true)===0x06054b50){end=i;break}if(end<0)throw Error('ไฟล์ Excel ไม่ถูกต้อง');let count=data.getUint16(end+10,true),pos=data.getUint32(end+16,true);for(let i=0;i<count;i++){if(data.getUint32(pos,true)!==0x02014b50)throw Error('อ่านไฟล์ Excel ไม่ได้');let method=data.getUint16(pos+10,true),size=data.getUint32(pos+20,true),nameLen=data.getUint16(pos+28,true),extra=data.getUint16(pos+30,true),comment=data.getUint16(pos+32,true),offset=data.getUint32(pos+42,true),name=new TextDecoder().decode(bytes.slice(pos+46,pos+46+nameLen));let localName=data.getUint16(offset+26,true),localExtra=data.getUint16(offset+28,true),start=offset+30+localName+localExtra,compressed=bytes.slice(start,start+size);if(name==='xl/sharedStrings.xml'||/^xl\/worksheets\/sheet\d+\.xml$/.test(name)){let out;if(method===0)out=compressed;else if(method===8){let stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));out=new Uint8Array(await new Response(stream).arrayBuffer())}else throw Error('รูปแบบการบีบอัด Excel ไม่รองรับ');files[name]=new TextDecoder().decode(out)}pos+=46+nameLen+extra+comment}return files}
  async function parseXlsx(buf){let files=await unzipXlsx(buf),parser=new DOMParser(),shared=[];if(files['xl/sharedStrings.xml']){let xml=parser.parseFromString(files['xl/sharedStrings.xml'],'application/xml');shared=[...xml.getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join(''))}let sheetName=Object.keys(files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];if(!sheetName)throw Error('ไม่พบ worksheet ในไฟล์');let xml=parser.parseFromString(files[sheetName],'application/xml');if(xml.querySelector('parsererror'))throw Error('ข้อมูล worksheet ไม่ถูกต้อง');return [...xml.getElementsByTagName('row')].map(row=>{let cells={};for(let c of row.getElementsByTagName('c')){let ref=c.getAttribute('r')||'',letters=ref.match(/^[A-Z]+/)?.[0]||'A',idx=0;for(let ch of letters)idx=idx*26+ch.charCodeAt(0)-64;let value=c.getElementsByTagName('v')[0]?.textContent??c.getElementsByTagName('is')[0]?.textContent??'';cells[idx-1]=c.getAttribute('t')==='s'?shared[Number(value)]??'':value}let out=[];for(let i=0;i<=Math.max(-1,...Object.keys(cells).map(Number));i++)out.push(cells[i]??'');return out}).filter(r=>r.some(x=>String(x).trim()))}
  const headers={
    date:['วันที่','วันที่รายการ','date','transaction date','transaction_date'],
    time:['เวลา','เวลารายการ','time','transaction time','transaction_time'],
    dateTime:['วันที่/เวลา','transaction date/time','date/time'],
    amount:['จำนวนเงิน','ยอดเงิน','ยอดรับเข้า','เงินเข้า','เครดิต','credit','credit (thb)','amount','deposit'],
    ref:['เลขอ้างอิง','เลขที่อ้างอิง','reference','reference no','reference number','ref','transaction id'],
    detail:['รายละเอียด','คำอธิบาย','description','detail','รายการ','transaction code/description'],
  };
  function mapRows(rows){
    if(!rows.length)throw Error('ไฟล์ไม่มีข้อมูล');
    let head=rows[0].map(x=>String(x).trim().toLowerCase()),col={};
    for(let [key,names] of Object.entries(headers))col[key]=head.findIndex(h=>names.includes(h));
    if(col.amount<0||((col.date<0||col.time<0)&&col.dateTime<0))throw Error('ต้องมีคอลัมน์วันที่ เวลา และยอดเงินรับเข้า');
    return rows.slice(1).map((row,i)=>{
      let rawDate=col.date>=0?row[col.date]:'',rawTime=col.time>=0?row[col.time]:'';
      if((!rawDate||!rawTime)&&col.dateTime>=0){let combined=String(row[col.dateTime]??'').trim().replace('T',' '),parts=combined.split(/\s+/);rawDate=rawDate||parts[0];rawTime=rawTime||parts[1]}
      let date=normalizeDate(rawDate),time=normClock(rawTime),amount=parseMoney(row[col.amount]),ref=col.ref>=0?String(row[col.ref]??'').trim():'',detail=col.detail>=0?String(row[col.detail]??'').trim():'';
      return {row:i+2,date,time,amount,ref,detail,error:!date?'วันที่ไม่ถูกต้อง':!time?'เวลาไม่ถูกต้อง':!(amount>0)?'ยอดเงินต้องมากกว่า 0':''};
    });
  }
  function dupeKey(s){return [s.bank,s.account||'',s.ref||[s.date,s.time,s.amount].join('|')].join('¦')}
  function renderPreview(){
    if(!preview.length){$('#previewArea').innerHTML='';return}
    let bank=$('#bank').value,account=$('#account').value.trim(),seen=new Set(db.statements.map(dupeKey));
    let rows=preview.map(p=>{let key=dupeKey({...p,bank,account});let dup=!p.error&&seen.has(key);if(!p.error&&!dup)seen.add(key);return {...p,dup}});
    let valid=rows.filter(x=>!x.error&&!x.dup).length,duplicates=rows.filter(x=>x.dup).length,invalid=rows.filter(x=>x.error).length;
    $('#importMessage').textContent=!bank?'เลือกธนาคารก่อนกดนำเข้า':valid===0?'ไม่มีรายการใหม่ที่นำเข้าได้: ตรวจแถวที่ซ้ำหรือข้อมูลไม่ถูกต้องด้านล่าง':'พร้อมนำเข้า '+valid+' รายการ · ระบบจะจับคู่กับรายการรับชำระที่วัน เวลา และยอดเงินตรงกัน';
    $('#previewArea').innerHTML='<div class="info">ตรวจพบ '+rows.length+' รายการ · พร้อมนำเข้า '+valid+' · ซ้ำ '+duplicates+' · ไม่สำเร็จ '+invalid+'</div><div class="table-wrap"><table><thead><tr><th>แถว</th><th>วันที่</th><th>เวลา</th><th>เลขอ้างอิงการชำระ</th><th class="num">ยอดเงิน</th><th>ผลตรวจสอบ</th></tr></thead><tbody>'+rows.slice(0,100).map(x=>'<tr><td>'+x.row+'</td><td>'+esc(x.date?formatDateTH(x.date):'—')+'</td><td>'+esc(x.time||'—')+'</td><td>'+esc(x.ref||'—')+'</td><td class="num">'+(Number.isFinite(x.amount)?money(x.amount):'—')+'</td><td>'+tag(x.error|| (x.dup?'รายการซ้ำ':'พร้อมนำเข้า'),x.error?'red':x.dup?'amber':'green')+'</td></tr>').join('')+'</tbody></table></div><div class="toolbar" style="margin-top:14px"><button class="btn primary" id="commitImport">นำเข้ารายการใหม่ ('+valid+')</button><span class="helper">'+(rows.length>100?'แสดงตัวอย่าง 100 รายการแรก':'')+'</span></div>';
  }
  async function readFile(){
    let file=$('#statementFile').files[0];if(!file)return;
    try{let rows;if(file.name.toLowerCase().endsWith('.csv'))rows=parseCSV(await file.text());else if(file.name.toLowerCase().endsWith('.xlsx'))rows=await parseXlsx(await file.arrayBuffer());else throw Error('รองรับเฉพาะ .xlsx และ .csv');preview=mapRows(rows);if(!preview.length)throw Error('ไฟล์ไม่มีรายการ Statement');previewName=file.name;renderPreview();notify('อ่านไฟล์แล้ว กรุณาตรวจสอบก่อนนำเข้า')}
    catch(e){preview=[];renderPreview();$('#importMessage').textContent=e.message||'อ่านไฟล์ไม่สำเร็จ';notify(e.message||'อ่านไฟล์ไม่สำเร็จ')}
  }
  function commitImport(){
    let bank=$('#bank').value;if(!bank){$('#importMessage').textContent='กรุณาเลือกธนาคารก่อนนำเข้า';return notify('กรุณาเลือกธนาคาร')}
    let account=$('#account').value.trim(),seen=new Set(db.statements.map(dupeKey)),success=0,duplicate=0,failed=0;
    for(let p of preview){if(p.error){failed++;continue}let s={id:next('STM',db.statements),bank,account,ref:p.ref,date:p.date,time:p.time,amount:p.amount,detail:p.detail,requestId:null,matchType:null,reason:''},key=dupeKey(s);if(seen.has(key)){duplicate++;continue}seen.add(key);db.statements.push(s);success++}
    if(!success){$('#importMessage').textContent='ไม่มีรายการใหม่ที่นำเข้าได้ ตรวจแถวซ้ำหรือข้อมูลไม่ถูกต้อง';return notify('ไม่มีรายการใหม่ที่นำเข้าได้')}
    db.imports.unshift({at:stamp(),file:previewName,bank,total:preview.length,success,failed,duplicate});audit(previewName,'นำเข้า Statement','สำเร็จ '+success+' · ไม่สำเร็จ '+failed+' · ซ้ำ '+duplicate);save();let matched=autoMatch();periodMode='all';$('#periodMode').value='all';$('#customPeriod').hidden=true;$('#periodMessage').textContent='';resetLimits();preview=[];$('#statementFile').value='';renderPreview();render();$('#importMessage').textContent='นำเข้า '+success+' รายการ · จับคู่อัตโนมัติ '+matched+' รายการ · รายการที่เหลือรอตรวจสอบ';notify('นำเข้า '+success+' รายการ · จับคู่อัตโนมัติ '+matched+' รายการ')
  }
  $$('.side-link,[data-view]').forEach(e=>e.addEventListener('click',()=>setView(e.dataset.view)));$('#mobileMenu').onclick=()=>$('#sidebar').classList.toggle('open');$('#findApp').onclick=renderAppResults;$('#requestAppId').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();renderAppResults()}};
  document.addEventListener('click',e=>{
    let pickerTrigger=e.target.closest('[data-date-picker-for]');if(pickerTrigger){showDatePicker(pickerTrigger.dataset.datePickerFor);return}
    let pickedDay=e.target.closest('[data-picker-day]');if(pickedDay){let value=pickerYear+'-'+String(pickerMonth+1).padStart(2,'0')+'-'+String(pickedDay.dataset.pickerDay).padStart(2,'0');setPickedDate(value);return}
    if(e.target.closest('[data-picker-prev]')){pickerMonth--;if(pickerMonth<0){pickerMonth=11;pickerYear--}renderDatePicker();return}
    if(e.target.closest('[data-picker-next]')){pickerMonth++;if(pickerMonth>11){pickerMonth=0;pickerYear++}renderDatePicker();return}
    if(e.target.closest('[data-picker-today]')){setPickedDate(new Date().toLocaleDateString('sv-SE'));return}
    if(e.target.closest('[data-picker-clear]')){setPickedDate('');return}
    if(pickerInput&&!e.target.closest('#datePicker'))closeDatePicker();
    let monitorStatusButton=e.target.closest('[data-monitor-status]');if(monitorStatusButton){monitorTab=monitorStatusButton.dataset.monitorStatus;monitorLimit=50;renderMonitor();return}
    if(e.target.closest('#monitorMore')){monitorLimit+=50;renderMonitor()}
    let monitorApp=e.target.closest('[data-monitor-app]');if(monitorApp)selectApp(monitorApp.dataset.monitorApp);
    let monitorRequest=e.target.closest('[data-monitor-request]');if(monitorRequest)openMonitorMatch('request',monitorRequest.dataset.monitorRequest);
    let monitorStatement=e.target.closest('[data-monitor-statement]');if(monitorStatement)openMonitorMatch('statement',monitorStatement.dataset.monitorStatement);
    let a=e.target.closest('[data-app]');if(a){e.preventDefault();selectApp(a.dataset.app)}
    let pickRequest=e.target.closest('[data-pick-request]');if(pickRequest){if(selectedRequestId&&selectedRequestId!==pickRequest.dataset.pickRequest)selectedStatementId=null;selectedRequestId=pickRequest.dataset.pickRequest;if(!selectedStatementId){let r=req(selectedRequestId),candidates=db.statements.filter(s=>!s.requestId&&s.date===r.date&&Number(s.amount)===Number(r.amount));if(candidates.length===1)selectedStatementId=candidates[0].id}matchTab='pending';renderStatements()}
    let pickStatement=e.target.closest('[data-pick-statement]');if(pickStatement){selectedStatementId=pickStatement.dataset.pickStatement;if(!selectedRequestId){let s=stm(selectedStatementId),candidates=db.requests.filter(r=>!r.statementId&&r.date===s.date&&Number(r.amount)===Number(s.amount));if(candidates.length===1)selectedRequestId=candidates[0].id}matchTab='pending';renderStatements()}
    if(e.target.closest('#pendingTab')){matchTab='pending';renderStatements()}
    if(e.target.closest('#matchedTab')){matchTab='matched';renderStatements()}
    let sortButton=e.target.closest('[data-sort-pane][data-sort-key]');if(sortButton){let sort=paneSort[sortButton.dataset.sortPane],key=sortButton.dataset.sortKey;if(sort&&['datetime','amount'].includes(key)){sort.dir=sort.key===key&&sort.dir==='desc'?'asc':'desc';sort.key=key;renderStatements()}}
    if(e.target.closest('#requestMore')){displayLimits.request+=pageSize;renderStatements()}
    if(e.target.closest('#statementMore')){displayLimits.statement+=pageSize;renderStatements()}
    if(e.target.closest('#matchedMore')){displayLimits.matched+=pageSize;renderStatements()}
    if(e.target.closest('[data-clear-pair]')){selectedRequestId=null;selectedStatementId=null;renderStatements()}
    if(e.target.closest('[data-confirm-pair]'))confirmSelectedPair();
    let u=e.target.closest('[data-unmatch]');if(u)unmatch(u.dataset.unmatch);
    let r=e.target.closest('[data-edit-request]');if(r)editRequest(r.dataset.editRequest);
    if(e.target.closest('#editSelectedRequest')&&selectedRequestId)editRequest(selectedRequestId);
    if(e.target.id==='commitImport')commitImport()
  });
  $('#monitorNewRequest').onclick=()=>{selectedApp=null;editingRequestId=null;$('#requestAppId').value='';$('#appResults').innerHTML='';$('#requestOutcome').hidden=true;$('#requestForm').reset();$('#payDate').value=formatDateTH(new Date().toLocaleDateString('sv-SE'));$('#payTime').value=new Date().toTimeString().slice(0,8);setView('request')};
  $('#goStatement').onclick=()=>setView('statement');
  $('#cancelRequestEdit').onclick=()=>{editingRequestId=null;$('#requestForm').reset();$('#payDate').value=formatDateTH(new Date().toLocaleDateString('sv-SE'));$('#payTime').value=new Date().toTimeString().slice(0,8);renderRequest()};
  $('#requestForm').onsubmit=e=>{
    e.preventDefault();
    if(!selectedApp)return notify('กรุณาเลือก App ก่อน');
    let amount=parseMoney($('#payAmount').value),date=parseDateTH($('#payDate').value),time=normalizeTime($('#payTime').value),note=$('#payNote').value.trim();
    if(!(amount>0)||!date||!time)return notify('กรุณากรอกยอดเงิน วันที่ และเวลาให้ถูกต้อง');
    if(editingRequestId){
      let r=req(editingRequestId);if(!r)return notify('ไม่พบรายการรับชำระที่แก้ไข');
      let reason=$('#editReason').value.trim(),before=JSON.stringify({amount:r.amount,date:r.date,time:r.time,note:r.note});
      let paymentChanged=Number(r.amount)!==amount||r.date!==date||r.time!==time;
      let matchedStatement=r.statementId?stm(r.statementId):null;
      if(paymentChanged&&matchedStatement){
        if(!confirm('ยืนยันยกเลิกผลกระทบยอดเดิมและบันทึกการแก้ไข?'))return;
        matchedStatement.requestId=null;matchedStatement.matchType=null;matchedStatement.reason='';
        r.statementId=null;r.matchType=null;
        audit(matchedStatement.id,'ยกเลิกผลกระทบยอดเพื่อแก้ไข',matchedStatement.id+' ↔ '+r.id+(reason?' · '+reason:''));
      }
      Object.assign(r,{amount,date,time,note});
      audit(r.id,'แก้ไขรายการรับชำระ',before+' → '+JSON.stringify({amount,date,time,note})+(reason?' · '+reason:''));
      save();editingRequestId=null;$('#requestForm').reset();$('#payDate').value=formatDateTH(new Date().toLocaleDateString('sv-SE'));$('#payTime').value=new Date().toTimeString().slice(0,8);
      let n=autoMatch();render();$('#requestOutcome').hidden=false;
      $('#requestOutcomeText').textContent='แก้ไขรายการรับชำระแล้ว'+(r.statementId?' · กระทบยอดแล้ว':' · รอกระทบยอด');
      notify('แก้ไขรายการรับชำระแล้ว'+(n?' · จับคู่อัตโนมัติ '+n+' รายการ':''));
      return;
    }
    let r={id:next('REQ',db.requests),appId:selectedApp,amount,date,time,note,statementId:null,matchType:null};
    db.requests.push(r);audit(r.id,'บันทึกรายการรับชำระ',r.appId+' · '+money(amount)+' บาท · '+date+' '+time);save();
    $('#requestForm').reset();$('#payDate').value=formatDateTH(new Date().toLocaleDateString('sv-SE'));$('#payTime').value=new Date().toTimeString().slice(0,8);
    let n=autoMatch();render();$('#requestOutcome').hidden=false;
    $('#requestOutcomeText').textContent=r.statementId?'จับคู่ Statement สำเร็จแล้ว':'บันทึกแล้ว · รอ Statement เพื่อกระทบยอด';
    notify('บันทึกรับชำระแล้ว'+(n?' · จับคู่อัตโนมัติ '+n+' รายการ':' · รอกระทบยอด'));
  };
  $('#matchRequestSearch').oninput=()=>{displayLimits.request=pageSize;renderStatements()};$('#matchStatementSearch').oninput=()=>{displayLimits.statement=pageSize;renderStatements()};
  $('#monitorFilterForm').onsubmit=e=>{e.preventDefault();let rawFrom=$('#monitorFrom').value.trim(),rawTo=$('#monitorTo').value.trim();let from='',to='';if(rawFrom||rawTo){from=parseDateTH(rawFrom);to=parseDateTH(rawTo);if(!from||!to||from>to){$('#monitorDateMessage').textContent='กรุณากรอกวันที่อนุมัติทั้งสองช่องให้ถูกต้อง โดยวันเริ่มต้นไม่เกินวันสิ้นสุด';return}}monitorFrom=from;monitorTo=to;monitorQuery=$('#monitorSearch').value.trim().toLowerCase();monitorLimit=50;$('#monitorDateMessage').textContent='';renderMonitor()};
  $('#monitorClear').onclick=()=>{$('#monitorSearch').value='';$('#monitorFrom').value='';$('#monitorTo').value='';monitorTab='unrecorded';monitorQuery='';monitorFrom='';monitorTo='';monitorLimit=50;$('#monitorDateMessage').textContent='';renderMonitor()};
  $('#periodMode').onchange=()=>{let mode=$('#periodMode').value;$('#customPeriod').hidden=mode!=='custom';$('#periodMessage').textContent=mode==='custom'?'กรอกวันที่เริ่มต้นและสิ้นสุด แล้วกดแสดงรายการ':'';if(mode!=='custom'){periodMode=mode;resetLimits();renderStatements()}};
  $('#applyPeriod').onclick=()=>{let from=parseDateTH($('#periodFrom').value),to=parseDateTH($('#periodTo').value);if(!from||!to||from>to){$('#periodMessage').textContent='กรุณากรอกช่วงวันที่ให้ถูกต้อง (DD/MM/พ.ศ.)';return}periodFrom=from;periodTo=to;periodMode='custom';$('#periodMessage').textContent='';resetLimits();renderStatements()};
  $('#reportPeriod').onchange=()=>{let mode=$('#reportPeriod').value;reportPendingCustom=mode==='custom';if(mode!=='custom')reportMode=mode;$('#reportMessage').textContent=reportPendingCustom?'กรอกวันที่เริ่มต้นและสิ้นสุด แล้วกด แสดงข้อมูล':'';renderReport()};
  for(let id of ['#reportFrom','#reportTo'])$(id).oninput=()=>{reportPendingCustom=true;$('#reportMessage').textContent='กด แสดงข้อมูล เพื่อยืนยันช่วงวันที่';renderReport()};
  $('#reportApply').onclick=()=>{let from=parseDateTH($('#reportFrom').value),to=parseDateTH($('#reportTo').value);if(!from||!to||from>to){reportPendingCustom=true;$('#reportMessage').textContent='กรุณากรอกช่วงวันที่ให้ถูกต้อง (DD/MM/YYYY ปี พ.ศ.)';renderReport();return}reportFrom=from;reportTo=to;reportMode='custom';reportPendingCustom=false;$('#reportMessage').textContent='แสดงรายการตั้งแต่ '+formatDateTH(from)+' ถึง '+formatDateTH(to);renderReport()};
  $('#downloadReport').onclick=downloadReport;
  $('#statementFile').onchange=readFile;$('#bank').onchange=renderPreview;$('#account').oninput=renderPreview;$('#dialogBackdrop').addEventListener('click',e=>{if(e.target.id==='dialogBackdrop')close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDatePicker();close()}});
  document.addEventListener('change',e=>{if(e.target.matches('[data-picker-month]')){pickerMonth=Number(e.target.value);renderDatePicker()}else if(e.target.matches('[data-picker-year]')){pickerYear=Number(e.target.value);renderDatePicker()}});
  document.addEventListener('input',e=>{if(e.target.matches('.money-input'))formatMoneyTyping(e.target)});
  document.addEventListener('focusout',e=>{if(e.target.matches('.money-input'))finishMoneyTyping(e.target)});
  $('#payDate').value=formatDateTH(new Date().toLocaleDateString('sv-SE'));$('#payTime').value=new Date().toTimeString().slice(0,8);setView('monitor');
})();
