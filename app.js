const KEY='myArtistStudio.v2';
const blank={taste:[],identity:{},projects:[],sns:{},metrics:[],journal:[]};
let db=load();
function load(){try{return {...structuredClone(blank),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return structuredClone(blank)}}
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function val(id){return document.getElementById(id).value.trim()}
function set(id,v=''){document.getElementById(id).value=v||''}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function card(title,meta,body,actions=''){return `<article class="item"><strong>${esc(title||'제목 없음')}</strong><div class="muted">${esc(meta||'')}</div><p>${esc(body||'')}</p>${actions}</article>`}
function render(){
 document.getElementById('taste-count').textContent=db.taste.length+'개';
 document.getElementById('taste-list').innerHTML=db.taste.map((x,i)=>card(x.title,`${x.artist} · ${x.category}`,`매력: ${x.appeal}\n분석: ${x.analysis}\n적용: ${x.apply}`,`<div class="actions"><button class="subtle" onclick="removeItem('taste',${i})">삭제</button></div>`)).join('')||'<p class="hint">아직 기록이 없어.</p>';
 document.getElementById('project-list').innerHTML=db.projects.map((x,i)=>card(x.title,x.subject,`상황: ${x.scene}\n첫인상: ${x.hook}\n연출: ${x.direction}\n메모: ${x.notes}`,`<button class="subtle" onclick="removeItem('projects',${i})">삭제</button>`)).join('')||'<p class="hint">아직 기획이 없어.</p>';
 document.getElementById('metric-list').innerHTML=db.metrics.map((x,i)=>card(x.title,x.date,`노출 ${x.impressions} · 반응 ${x.engagement}\n배운 점: ${x.learning}`,`<button class="subtle" onclick="removeItem('metrics',${i})">삭제</button>`)).join('');
 document.getElementById('journal-list').innerHTML=db.journal.map((x,i)=>card(x.date,'성장 기록',`시도: ${x.action}\n결과: ${x.result}\n다음: ${x.next}`,`<button class="subtle" onclick="removeItem('journal',${i})">삭제</button>`)).join('');
}
window.removeItem=(k,i)=>{if(confirm('이 기록을 삭제할까?')){db[k].splice(i,1);persist()}};
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('hidden',x.id!==b.dataset.tab))}));
document.getElementById('save-taste').onclick=()=>{let x={title:val('t-title'),artist:val('t-artist'),url:val('t-url'),category:val('t-category'),appeal:val('t-appeal'),analysis:val('t-analysis'),apply:val('t-apply')};if(!x.title&&!x.appeal&&!x.analysis){alert('작품 제목이나 분석 내용을 하나 이상 입력해 줘.');return}db.taste.unshift(x);persist();['t-title','t-artist','t-url','t-appeal','t-analysis','t-apply'].forEach(id=>set(id,''))};
const identityIds=['i-feeling','i-traits','i-avoid','i-statement'];
document.getElementById('save-identity').onclick=()=>{identityIds.forEach((id,i)=>db.identity[['feeling','traits','avoid','statement'][i]]=val(id));persist();alert('작가 정체성을 저장했어.')};
document.getElementById('save-project').onclick=()=>{db.projects.unshift({title:val('p-title'),subject:val('p-subject'),scene:val('p-scene'),hook:val('p-hook'),direction:val('p-direction'),notes:val('p-notes')});persist();['p-title','p-subject','p-scene','p-hook','p-direction','p-notes'].forEach(id=>set(id,''))};
document.getElementById('save-sns').onclick=()=>{db.sns={audience:val('s-audience'),promise:val('s-promise'),plan:val('s-plan')};persist();alert('브랜딩 방향을 저장했어.')};
document.getElementById('save-metric').onclick=()=>{db.metrics.unshift({title:val('m-title'),date:val('m-date'),impressions:val('m-impressions'),engagement:val('m-engagement'),learning:val('m-learning')});persist();['m-title','m-date','m-impressions','m-engagement','m-learning'].forEach(id=>set(id,''))};
document.getElementById('save-journal').onclick=()=>{db.journal.unshift({date:new Date().toLocaleDateString('ko-KR'),action:val('j-action'),result:val('j-result'),next:val('j-next')});persist();['j-action','j-result','j-next'].forEach(id=>set(id,''))};
function exportData(){let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-artist-studio-backup.json';a.click();URL.revokeObjectURL(a.href)}
document.getElementById('export').onclick=exportData;
document.getElementById('import-file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!x||typeof x!=='object')throw 0;db={...structuredClone(blank),...x};persist();alert('백업을 가져왔어.')}catch{alert('올바른 백업 파일이 아니야.')}e.target.value=''};
function feedback(){return `My Artist Studio 기록에 대한 피드백을 부탁해.\n칭찬만 하지 말고 근거와 한계를 구분해서 솔직하고 구체적으로 평가해 줘. 모호한 부분은 추측이라고 밝혀 줘.\n\n[취향 연구]\n${JSON.stringify(db.taste,null,2)}\n[작가 정체성]\n${JSON.stringify(db.identity,null,2)}\n[작품 기획]\n${JSON.stringify(db.projects,null,2)}\n[SNS 브랜딩]\n${JSON.stringify({profile:db.sns,metrics:db.metrics},null,2)}\n[성장 기록]\n${JSON.stringify(db.journal,null,2)}\n\n가장 중요한 반복 패턴 3개, 약점 또는 모순 3개, 다음에 실행할 구체적인 실험 1개를 제안해 줘.`}
async function copyFeedback(){try{await navigator.clipboard.writeText(feedback());document.getElementById('copy-status').textContent='피드백 요청문을 복사했어. ChatGPT에 붙여넣으면 돼.'}catch{let t=document.createElement('textarea');t.value=feedback();document.body.append(t);t.select();document.execCommand('copy');t.remove();document.getElementById('copy-status').textContent='복사를 시도했어. ChatGPT에 붙여넣어 확인해 줘.'}}
document.getElementById('copy-all').onclick=copyFeedback;
document.getElementById('open-chat').onclick=async()=>{await copyFeedback();window.open('https://chatgpt.com/','_blank','noopener')};
document.getElementById('clear-all').onclick=()=>{if(confirm('이 기기에 저장된 모든 기록을 삭제할까? 먼저 백업하는 걸 권장해.')){db=structuredClone(blank);persist()}};
identityIds.forEach((id,i)=>set(id,db.identity[['feeling','traits','avoid','statement'][i]]));
['s-audience','s-promise','s-plan'].forEach((id,i)=>set(id,db.sns[['audience','promise','plan'][i]]));
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
