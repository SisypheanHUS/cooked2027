const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),today=()=>ymd(new Date());
const nf=n=>Number(n||0).toLocaleString('vi-VN'),dm=s=>s?s.slice(8)+'/'+s.slice(5,7):'',num=s=>+String(s).replace(/\D/g,'')||0;
const S={goals:{},ideas:{},log:{},journal:{}},ready={},ST=['Ý tưởng','Đang thử','Giữ lại','Đã bỏ'];
const months=Array.from({length:12},(_,i)=>'2027-'+pad(i+1)),mName=m=>'Tháng '+(+m.slice(5))+'/2027';
let tag="",nDays=10,month=months.includes(today().slice(0,7))?today().slice(0,7):months[0],all=false,ed=null,undo=null,tt;
const opts=(a,v)=>a.map(([k,t])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(t)}</option>`).join('');
const list=k=>Object.entries(S[k]).map(([id,d])=>({id,...d}));
$('month').innerHTML=opts(months.map(m=>[m,mName(m)]),month);

function toast(m,u){undo=u||null;$('tMsg').textContent=m;$('tUndo').hidden=!u;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,u?8000:5000)}
function save(k,id,data){ // data null = delete; Store sends it and retries
  if(!ready[k]){toast('Chưa tải xong dữ liệu, chưa lưu.');return false}
  if(data)S[k][id]=data;else delete S[k][id];
  draw();Store.push({k,id,data});return true}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const prog=g=>{const s=g.steps||[];return g.done?1:s.length?s.filter(x=>x.done).length/s.length:0};
const steps=g=>`<ul class="steps">${(g.steps||[]).map((s,i)=>`<li><label><input type="checkbox" id="s-${esc(g.id)}-${i}" data-g="${esc(g.id)}" data-i="${i}"${s.done?' checked':''}><span class="${s.done?'ok':''}">${esc(s.t)}</span></label></li>`).join('')}</ul>`;
const due=g=>g.due?`<p class="${!g.done&&g.due<today()?'late':'soft'}">${!g.done&&g.due<today()?'Quá hạn ':'Hạn '}${esc(dm(g.due))}</p>`:'';
const btn=(a,id,t,c='')=>`<button id="b-${a}-${esc(id)}" data-a="${a}" data-id="${esc(id)}" class="${c}">${t}</button>`;
function pot(p,i,on){const h=84*p;return `<svg viewBox="0 0 240 180" role="img" aria-label="${on?Math.round(p*100)+'% xong':'Lò trống'}"><defs><clipPath id="c${i}"><path d="M52 62H188V128Q188 146 170 146H70Q52 146 52 128Z"/></clipPath></defs>
<path d="M22 166H218V176H22Z" fill="#3a0c08"/>${on?`<path d="M84 166Q76 154 88 146Q92 158 98 148Q104 158 110 146Q116 158 122 146Q128 158 134 146Q140 158 146 148Q150 158 154 146Q164 154 156 166Z" fill="#ffd23f"/>
<path d="M30 78H56V92H30Q22 85 30 78ZM184 78H210Q218 85 210 92H184Z" fill="#3a0c08"/><g clip-path="url(#c${i})"><path d="M52 62H188V146H52Z" fill="#f4ece9"/><path d="M52 ${146-h}H188V146H52Z" fill="#ffd23f"/><path d="M160 62H188V146H160Z" fill="#3a0c08" opacity=".16"/></g>
<path d="M44 62Q48 38 120 36Q192 38 196 62Z" fill="#d8cbc7"/><path d="M160 41Q193 46 196 62H168Z" fill="#3a0c08" opacity=".16"/><path d="M108 36V26H132V36Z" fill="#3a0c08"/><text x="120" y="112" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="26" fill="#3a0c08">${Math.round(p*100)}%</text>`:'<ellipse cx="120" cy="160" rx="62" ry="8" fill="none" stroke="#ffb3a6" stroke-width="3"/>'}</svg>`}
function draw(){
  const f=document.activeElement?.id,m=month,gs=list('goals').filter(g=>g.month===m).sort((a,b)=>(!!a.done-!!b.done)||(a.order||0)-(b.order||0));
  const on=gs.filter(g=>g.cooking&&!g.done).slice(0,3),rest=gs.filter(g=>!on.includes(g)),dn=gs.filter(g=>g.done).length;
  if(ready.goals){const left=Math.max(0,Math.round((new Date(2027,11,31)-new Date(new Date().setHours(0,0,0,0)))/864e5));
  $('sum').textContent=`${mName(m)}: xong ${dn}/${gs.length} việc. Còn ${left} ngày là hết năm. Bếp có 3 lò, nấu xong món này mới bắc món khác.`;
  $('stove').innerHTML=[0,1,2].map(i=>{const g=on[i];return g?`<article class="pot">${pot(prog(g),i,1)}<h3>${esc(g.title)}</h3><div class="soft">${g.due?'Hạn '+esc(dm(g.due)):'Chưa đặt hạn'}</div>${steps(g)}<div class="acts">${btn('done',g.id,'Xong việc')}${btn('off',g.id,'Nhấc xuống')}${btn('editGoal',g.id,'Sửa')}</div></article>`:`<article class="pot">${pot(0,i,0)}<h3>Lò trống</h3><div class="soft">Chọn một phiếu bên dưới và bấm “Bắc lên bếp”.</div></article>`}).join('');
  $('rail').innerHTML=rest.map(g=>`<article class="tick${g.done?' done':''}"><h3>${esc(g.title)}</h3>${g.optional?'<p class="soft">Không bắt buộc</p>':''}${due(g)}${g.note?`<p class="soft">${esc(g.note)}</p>`:''}${g.done?'':steps(g)}<div class="acts">${g.done?btn('undone',g.id,'Làm lại'):btn('cook',g.id,'Bắc lên bếp','main')}${btn('editGoal',g.id,'Sửa')}</div></article>`).join('')||`<p class="empty">${gs.length?'Mọi phiếu đều đang trên bếp.':mName(m)+' chưa có việc nào. Bấm “Thêm việc” để bắt đầu.'}</p>`}
  drawDiary();
  const lg=list('log').sort((a,b)=>b.date.localeCompare(a.date)||(b.at||0)-(a.at||0)),ml=lg.filter(l=>l.date.startsWith(m)),sum=(a,k)=>a.reduce((t,l)=>t+(+l[k]||0),0);
  const mi=sum(ml,'min'),cash=sum(ml,'vnd');
  if(ready.log){$('figs').innerHTML=[[nf(cash)+' đ','tiền về trong tháng'],[nf(Math.round(mi/6)/10)+' giờ','đã bỏ ra'],[mi?nf(Math.round(cash/mi*60))+' đ':'0 đ','mỗi giờ']].map(x=>`<div><b>${x[0]}</b>${x[1]}</div>`).join('');
  const n=new Date(2027,+m.slice(5),0).getDate(),per=Array.from({length:n},(_,i)=>{const d=ml.filter(l=>l.date===m+'-'+pad(i+1));return[sum(d,'min'),sum(d,'vnd'),d.length]}),mx=Math.max(60,...per.map(p=>p[0]));
  $('days').innerHTML=per.map((p,i)=>`<i class="${p[1]?'cash':p[2]?'on':''}" style="height:${p[2]?Math.max(8,p[0]/mx*100):0}%" title="Ngày ${i+1}: ${nf(p[0])} phút, ${nf(p[1])} đ"></i>`).join('');$('last').textContent='Ngày '+n;
  const sh=all?ml:ml.slice(0,8);$('more').hidden=ml.length<=8;$('more').textContent=all?'Thu gọn':'Xem tất cả';
  $('log').innerHTML=sh.map(l=>`<li><div><strong>${esc(l.text)}</strong><br>${esc(dm(l.date))} · ${nf(l.min)} phút · ${nf(l.vnd)} đ${S.ideas[l.idea]?' · '+esc(S.ideas[l.idea].title):''}</div>${btn('editLog',l.id,'Sửa')}</li>`).join('')||'<li><div>Chưa ghi ngày nào. 15 phút cũng tính.</div></li>'}
  if(ready.ideas){const is=list('ideas').sort((a,b)=>ST.indexOf(a.status)-ST.indexOf(b.status)||(a.order||0)-(b.order||0));
  if(f!=='lIdea'){const v=$('lIdea').value;$('lIdea').innerHTML=opts([['','Không gắn'],...is.filter(i=>i.status!=='Đã bỏ').map(i=>[i.id,i.title])],v)}
  $('ideas').innerHTML=is.map(i=>{const l=lg.filter(x=>x.idea===i.id);return `<article class="idea"><h3>${esc(i.title)}</h3><select id="st-${esc(i.id)}" data-st="${esc(i.id)}" aria-label="Trạng thái">${opts(ST.map(s=>[s,s]),i.status)}</select>${i.note?`<p>${esc(i.note)}</p>`:''}${i.test?`<p><strong>Phép thử:</strong> ${esc(i.test)}</p>`:''}${i.stop?`<p><strong>Bỏ nếu:</strong> ${esc(i.stop)}</p>`:''}<p class="soft">Đã bỏ ra ${nf(Math.round(sum(l,'min')/6)/10)} giờ, thu ${nf(sum(l,'vnd'))} đ</p><div class="acts">${btn('editIdea',i.id,'Sửa')}</div></article>`}).join('')||'<p class="empty">Chưa có ý tưởng nào. Ghi ra một cái, kèm phép thử rẻ nhất.</p>'}
  if(f&&document.activeElement?.id!==f)$(f)?.focus({preventScroll:true});
}
const wd=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'],dt=s=>new Date(+s.slice(0,4),s.slice(5,7)-1,+s.slice(8));
const tags=s=>[...new Set(s.split(',').map(t=>t.trim().replace(/^#/,'').toLowerCase()).filter(Boolean))];
function drawDiary(){
  if(!ready.journal||!ready.log)return;
  const js=list('journal'),ls=list('log'),has=new Set([...js,...ls].map(x=>x.date)),q=$('jq').value.trim().toLowerCase(),d=new Date();let run=0;
  if(!has.has(ymd(d)))d.setDate(d.getDate()-1);while(has.has(ymd(d))){run++;d.setDate(d.getDate()-1)}
  const ys=[];for(const y=new Date(2027,0,1);y.getFullYear()===2027;y.setDate(y.getDate()+1))ys.push(ymd(y));
  const n=ys.filter(y=>has.has(y)).length;$('jSum').textContent=n?`Đã ghi ${n} ngày trong năm 2027${run?', đang liền mạch '+run+' ngày':''}.`:'Chuyện gì cũng ghi được, một dòng là đủ.';
  $('year').innerHTML=ys.map((y,i)=>`<i class="${has.has(y)?'on':''}${y===today()?' now':''}"${i?'':` style="grid-row:${(dt(y).getDay()+6)%7+1}"`} title="${dm(y)}"></i>`).join('');
  const all=[...new Set(js.flatMap(j=>j.tags||[]))].sort();if(!all.includes(tag))tag='';
  $('jTagBar').innerHTML=all.map(t=>`<button class="tag" id="b-tag-${esc(t)}" data-a="tag" data-id="${esc(t)}" aria-pressed="${t===tag}">${esc(t)}</button>`).join('');
  const hit=(...a)=>!q||a.join(' ').toLowerCase().includes(q),J=js.filter(j=>(!tag||(j.tags||[]).includes(tag))&&hit(j.title,j.text,(j.tags||[]).join(' '))),G=tag?[]:ls.filter(l=>hit(l.text));
  const ds=[...new Set([...J,...G].map(x=>x.date))].sort().reverse();
  $('posts').innerHTML=ds.slice(0,nDays).map(x=>`<section class="day"><h3>${wd[dt(x).getDay()]}, ${esc(dm(x))}${x.startsWith('2027')?'':'/'+esc(x.slice(0,4))}</h3>${J.filter(j=>j.date===x).sort((a,b)=>(b.at||0)-(a.at||0)).map(j=>`<article class="post">${j.title?`<h3>${esc(j.title)}</h3>`:''}<p>${esc(j.text)}</p><div class="acts">${btn('editPost',j.id,'Sửa')}<span class="soft">${esc((j.tags||[]).join(', '))}</span></div></article>`).join('')}${G.filter(l=>l.date===x).map(l=>`<div class="earn"><strong>Kiếm tiền:</strong> ${esc(l.text)} (${nf(l.min)} phút, ${nf(l.vnd)} đ)</div>`).join('')}</section>`).join('')||`<p class="empty">${q||tag?'Không tìm thấy bài nào.':'Chưa có bài nào.'}</p>`;
  $('jMore').hidden=ds.length<=nDays}
const F={journal:j=>`<label>Nội dung<textarea id="eText" rows="8" required>${esc(j.text)}</textarea></label><label>Tiêu đề<input id="eTitle" maxlength="200" value="${esc(j.title)}"></label><label>Tag, cách nhau bằng dấu phẩy<input id="eTags" value="${esc((j.tags||[]).join(', '))}"></label><label>Ngày<input id="eDue" type="date" required value="${esc(j.date)}"></label>`,
goals:g=>`<label>Việc<input id="eTitle" required maxlength="200" value="${esc(g.title)}"></label><label>Các bước, mỗi dòng một bước<textarea id="eSteps" rows="5">${esc((g.steps||[]).map(s=>s.t).join('\n'))}</textarea></label><div class="pair"><label>Tháng<select id="eMonth">${opts(months.map(m=>[m,mName(m)]),g.month||month)}</select></label><label>Hạn<input id="eDue" type="date" value="${esc(g.due)}"></label></div><label>Ghi chú<textarea id="eNote">${esc(g.note)}</textarea></label>`,
ideas:i=>`<label>Ý tưởng<input id="eTitle" required maxlength="200" value="${esc(i.title)}"></label><label>Ghi chú<textarea id="eNote">${esc(i.note)}</textarea></label><label>Phép thử rẻ nhất<textarea id="eTest">${esc(i.test)}</textarea></label><label>Bỏ nếu<input id="eStop" value="${esc(i.stop)}"></label>`,
log:l=>`<label>Đã làm gì<input id="eTitle" required maxlength="300" value="${esc(l.text)}"></label><div class="pair"><label>Số phút<input id="eMin" type="number" min="0" max="1440" value="${esc(l.min)}"></label><label>Tiền về (đồng)<input id="eVnd" inputmode="numeric" value="${esc(l.vnd)}"></label></div><label>Ngày<input id="eDue" type="date" required value="${esc(l.date)}"></label><label>Thuộc ý tưởng<select id="eIdea">${opts([['','Không gắn'],...list('ideas').map(i=>[i.id,i.title])],l.idea||'')}</select></label>`};
const names={goals:'việc',ideas:'ý tưởng',log:'ghi chép',journal:'nhật ký'};
function open(k,id){if(id&&!S[k][id])return;ed={k,id};$('dTitle').textContent=(id?'Sửa ':'Thêm ')+names[k];$('dBody').innerHTML=F[k](id?S[k][id]:{});$('dDel').style.visibility=id?'':'hidden';if(!$('dlg').open)$('dlg').showModal()}
const patch=(id,o)=>S.goals[id]&&save('goals',id,{...S.goals[id],...o});
const A={newGoal:()=>open('goals'),newIdea:()=>open('ideas'),editGoal:i=>open('goals',i),editIdea:i=>open('ideas',i),editLog:i=>open('log',i),
cook:i=>{if(list('goals').filter(g=>g.month===month&&g.cooking&&!g.done).length>=3)toast('Đủ 3 lò rồi. Nấu xong hoặc nhấc bớt một món xuống trước.');else patch(i,{cooking:true})},
off:i=>patch(i,{cooking:false}),done:i=>{const g=S.goals[i];if(patch(i,{done:true,cooking:false}))toast('Xong: '+g.title,()=>save('goals',i,g))},undone:i=>patch(i,{done:false}),
editPost:i=>open('journal',i),tag:t=>{tag=tag===t?'':t;nDays=10;draw()},jmore:()=>{nDays+=20;draw()},
more:()=>{all=!all;draw()},close:()=>$('dlg').close(),out:()=>{Store.forget();location.reload()},
del:()=>{const{k,id}=ed,o=S[k][id];if(save(k,id,null)){$('dlg').close();toast('Đã xóa.',()=>save(k,id,o))}},
undo:()=>{const u=undo;$('toast').hidden=true;undo=null;u?.()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.g){const g=S.goals[t.dataset.g];if(!patch(t.dataset.g,{steps:g.steps.map((s,i)=>i==t.dataset.i?{...s,done:t.checked}:s)}))t.checked=!t.checked}
else if(t.dataset.st)save('ideas',t.dataset.st,{...S.ideas[t.dataset.st],status:t.value});else if(t.id==='month'){month=t.value;all=false;draw()}});
$('dlg').addEventListener('close',()=>ed=null);
$('dForm').addEventListener('submit',e=>{e.preventDefault();const{k,id}=ed,o=id?S[k][id]:{},v=i=>$(i).value.trim();let d;if(!v(k==='journal'?'eText':'eTitle'))return;
if(k==='goals'){const was=[...(o.steps||[])];d={...o,title:v('eTitle'),month:v('eMonth'),due:v('eDue'),note:v('eNote'),order:o.order??Date.now(),steps:v('eSteps').split('\n').map(s=>s.trim()).filter(Boolean).map(t=>{const j=was.findIndex(s=>s.t===t);return{t,done:j>=0?!!was.splice(j,1)[0].done:false}})};if(id&&d.month!==o.month)d.cooking=false}
else if(k==='ideas')d={...o,title:v('eTitle'),note:v('eNote'),test:v('eTest'),stop:v('eStop'),status:o.status||ST[0],order:o.order??Date.now()};
else if(k==='journal')d={...o,text:v('eText'),title:v('eTitle'),tags:tags(v('eTags')),date:v('eDue')};
else d={...o,text:v('eTitle'),min:num(v('eMin')),vnd:num(v('eVnd')),date:v('eDue'),idea:v('eIdea')};
if(save(k,id||nid(),d))$('dlg').close()});
$('logForm').addEventListener('submit',e=>{e.preventDefault();const t=$('lText').value.trim();if(!t)return;const date=$('lDate').value||today();
if(save('log',nid(),{text:t,min:num($('lMin').value),vnd:num($('lVnd').value),idea:$('lIdea').value,date,at:Date.now()})){e.target.reset();toast('Đã ghi ngày '+dm(date)+'.')}});
const draft=(v)=>{try{if(v===undefined)return localStorage.getItem('cooked2027-draft')||'';v?localStorage.setItem('cooked2027-draft',v):localStorage.removeItem('cooked2027-draft')}catch{return''}};
$('jText').value=draft();$('jText').addEventListener('input',e=>draft(e.target.value));
$('jq').addEventListener('input',()=>{nDays=10;drawDiary()});
$('jForm').addEventListener('submit',e=>{e.preventDefault();const text=$('jText').value.trim();if(!text)return;const date=$('jDate').value||today();
if(save('journal',nid(),{text,title:$('jTitle').value.trim(),tags:tags($('jTags').value),date,at:Date.now()})){e.target.reset();draft('');toast('Đã đăng vào ngày '+dm(date)+'.')}});
const gate=m=>{$('gate').hidden=false;$('main').hidden=$('nav').hidden=true;$('sum').textContent='Bếp đang khóa.';$('stove').innerHTML='';$('gMsg').textContent=m||''};
const why=e=>e.status===401?'Token sai hoặc đã hết hạn.':e.status===404||e.status===403?'Token chưa có quyền vào repo cooked2027-data.':'Không kết nối được GitHub. Kiểm tra mạng rồi thử lại.';
Store.listen(d=>{Object.assign(S,d);for(const k in d)ready[k]=true;$('gate').hidden=true;$('main').hidden=$('nav').hidden=false;draw()},
  s=>{$('sync').textContent={saved:'Đã lưu lên GitHub.',saving:'Đang lưu…',offline:'Chưa gửi được, đang giữ trên máy này và sẽ thử lại.',auth:'Token không còn dùng được. Thay đổi vẫn giữ trên máy này, hãy ngắt kết nối rồi dán token mới.'}[s];if(s==='auth'||s==='offline')toast($('sync').textContent)});
$('gForm').addEventListener('submit',async e=>{e.preventDefault();$('gMsg').textContent='Đang mở…';try{await Store.open($('gToken').value.trim());$('gToken').value=''}catch(x){gate(why(x))}});
document.addEventListener('visibilitychange',()=>document.hidden?Store.flush():Store.refresh());
if(Store.connected)Store.open().catch(x=>gate(why(x)));else gate();
