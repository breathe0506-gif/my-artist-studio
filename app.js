const KEY='myArtistStudio.v2';
const blank={taste:[],identity:{},projects:[],sns:{},metrics:[],journal:[]};
let db=load();
const SUPABASE_URL='https://vzlmpmgqiauanmumggjc.supabase.co';
const SUPABASE_KEY='sb_publishable_xFKV6smFp2y0DcZcsQihcA_kt2ngL_G';
const cloudClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY);
let cloudUser=null;
let cloudBusy=false;
let cloudTimer=null;
function load(){try{return {...structuredClone(blank),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return structuredClone(blank)}}
function persist(){localStorage.setItem(KEY,JSON.stringify(db));render();scheduleCloudSave()}
function setCloudStatus(message){const el=document.getElementById('cloud-status');if(el)el.textContent=message}
function scheduleCloudSave(){if(!cloudUser||!cloudClient)return;clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>saveCloud(false),900)}
function mergeRecords(a=[],b=[]){const seen=new Set(),out=[];for(const item of [...a,...b]){const key=JSON.stringify(item);if(!seen.has(key)){seen.add(key);out.push(item)}}return out}
function mergeData(local,remote){const merged={...structuredClone(blank),...remote,...local};for(const k of ['taste','metrics','journal'])merged[k]=mergeRecords(local[k]||[],remote[k]||[]);const localSns=local.sns||{},remoteSns=remote.sns||{};merged.sns={...remoteSns,...Object.fromEntries(Object.entries(localSns).filter(([_,v])=>v!==''&&v!=null))};return merged}
async function saveCloud(showMessage=true){if(!cloudClient||!cloudUser||cloudBusy)return;cloudBusy=true;try{const {error}=await cloudClient.from('studio_data').upsert({user_id:cloudUser.id,payload:db,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;if(showMessage)setCloudStatus('동기화 완료! 이 계정의 클라우드에 기록을 저장했어.')}catch(e){setCloudStatus('클라우드 저장 실패: '+(e.message||'연결 상태를 확인해 줘.'))}finally{cloudBusy=false}}
async function syncCloud(){if(!cloudUser){setCloudStatus('먼저 이메일로 로그인해 줘.');return}if(cloudBusy){setCloudStatus('동기화 중이야. 잠시만 기다려 줘.');return}cloudBusy=true;setCloudStatus('클라우드 기록을 확인하는 중…');try{const {data,error}=await cloudClient.from('studio_data').select('payload').eq('user_id',cloudUser.id).maybeSingle();if(error)throw error;const remote=data?.payload;if(remote&&typeof remote==='object'){db=mergeData(db,remote);localStorage.setItem(KEY,JSON.stringify(db));render();}await cloudClient.from('studio_data').upsert({user_id:cloudUser.id,payload:db,updated_at:new Date().toISOString()},{onConflict:'user_id'}).throwOnError();setCloudStatus('동기화 완료! 현재 기기와 클라우드의 기록을 합쳐 저장했어.')}catch(e){setCloudStatus('동기화 실패: '+(e.message||'잠시 후 다시 시도해 줘.'))}finally{cloudBusy=false}}
async function refreshCloudSession(){if(!cloudClient){setCloudStatus('연결 라이브러리를 불러오지 못했어. 인터넷 연결을 확인해 줘.');return}const {data}=await cloudClient.auth.getSession();cloudUser=data.session?.user||null;if(cloudUser){setCloudStatus('로그인됨: '+cloudUser.email+' · 동기화 버튼을 눌러줘.');refreshVault()}else{setCloudStatus('로그인하지 않았어. 현재 기록은 이 기기에 저장돼.')}}
function val(id){return document.getElementById(id).value.trim()}
function set(id,v=''){document.getElementById(id).value=v||''}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function card(title,meta,body,actions=''){return `<article class="item"><strong>${esc(title||'제목 없음')}</strong><div class="muted">${esc(meta||'')}</div><p>${esc(body||'')}</p>${actions}</article>`}
function render(){
 document.getElementById('taste-count').textContent=db.taste.length+'개';
 document.getElementById('taste-list').innerHTML=db.taste.map((x,i)=>card(x.title,`${x.artist} · ${x.category}`,`매력: ${x.appeal}\n분석: ${x.analysis}\n적용: ${x.apply}`,`<div class="actions"><button class="subtle" onclick="removeItem('taste',${i})">삭제</button></div>`)).join('')||'<p class="hint">아직 기록이 없어.</p>';
  document.getElementById('metric-list').innerHTML=db.metrics.map((x,i)=>card(x.title,x.date,`노출 ${x.impressions} · 반응 ${x.engagement}\n배운 점: ${x.learning}`,`<button class="subtle" onclick="removeItem('metrics',${i})">삭제</button>`)).join('');
 document.getElementById('journal-list').innerHTML=db.journal.map((x,i)=>card(x.date,'성장 기록',`시도: ${x.action}\n결과: ${x.result}\n다음: ${x.next}`,`<button class="subtle" onclick="removeItem('journal',${i})">삭제</button>`)).join('');
}
window.removeItem=(k,i)=>{if(confirm('이 기록을 삭제할까?')){db[k].splice(i,1);persist()}};
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('hidden',x.id!==b.dataset.tab))}));
document.getElementById('save-taste').onclick=()=>{let x={title:val('t-title'),artist:val('t-artist'),url:val('t-url'),category:val('t-category'),appeal:val('t-appeal'),analysis:val('t-analysis'),apply:val('t-apply')};if(!x.title&&!x.appeal&&!x.analysis){alert('작품 제목이나 분석 내용을 하나 이상 입력해 줘.');return}db.taste.unshift(x);persist();['t-title','t-artist','t-url','t-appeal','t-analysis','t-apply'].forEach(id=>set(id,''))};
document.getElementById('save-sns').onclick=()=>{db.sns={audience:val('s-audience'),promise:val('s-promise'),plan:val('s-plan')};persist();alert('브랜딩 방향을 저장했어.')};
document.getElementById('save-metric').onclick=()=>{db.metrics.unshift({title:val('m-title'),date:val('m-date'),impressions:val('m-impressions'),engagement:val('m-engagement'),learning:val('m-learning')});persist();['m-title','m-date','m-impressions','m-engagement','m-learning'].forEach(id=>set(id,''))};
document.getElementById('save-journal').onclick=()=>{db.journal.unshift({date:new Date().toLocaleDateString('ko-KR'),action:val('j-action'),result:val('j-result'),next:val('j-next')});persist();['j-action','j-result','j-next'].forEach(id=>set(id,''))};
function exportData(){let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-artist-studio-backup.json';a.click();URL.revokeObjectURL(a.href)}
document.getElementById('export').onclick=exportData;
document.getElementById('import-file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());if(!x||typeof x!=='object')throw 0;db={...structuredClone(blank),...x};persist();alert('백업을 가져왔어.')}catch{alert('올바른 백업 파일이 아니야.')}e.target.value=''};
function feedback(){return `My Artist Studio 기록에 대한 피드백을 부탁해.\n칭찬만 하지 말고 근거와 한계를 구분해서 솔직하고 구체적으로 평가해 줘. 모호한 부분은 추측이라고 밝혀 줘.\n\n[취향 연구]\n${JSON.stringify(db.taste,null,2)}\n[SNS 브랜딩]\n${JSON.stringify({profile:db.sns,metrics:db.metrics},null,2)}\n[성장 기록]\n${JSON.stringify(db.journal,null,2)}\n\n가장 중요한 반복 패턴 3개, 약점 또는 모순 3개, 다음에 실행할 구체적인 실험 1개를 제안해 줘.`}
async function copyFeedback(){try{await navigator.clipboard.writeText(feedback());document.getElementById('copy-status').textContent='피드백 요청문을 복사했어. ChatGPT에 붙여넣으면 돼.'}catch{let t=document.createElement('textarea');t.value=feedback();document.body.append(t);t.select();document.execCommand('copy');t.remove();document.getElementById('copy-status').textContent='복사를 시도했어. ChatGPT에 붙여넣어 확인해 줘.'}}
document.getElementById('copy-all').onclick=copyFeedback;
document.getElementById('open-chat').onclick=async()=>{await copyFeedback();window.open('https://chatgpt.com/','_blank','noopener')};
document.getElementById('clear-all').onclick=()=>{if(confirm('이 기기에 저장된 모든 기록을 삭제할까? 먼저 백업하는 걸 권장해.')){db=structuredClone(blank);persist()}};
['s-audience','s-promise','s-plan'].forEach((id,i)=>set(id,db.sns[['audience','promise','plan'][i]]));
const emailInput=document.getElementById('cloud-email');
const passwordInput=document.getElementById('cloud-password');
document.getElementById('cloud-signup').onclick=async()=>{if(!cloudClient)return setCloudStatus('Supabase 연결을 불러오지 못했어.');const email=emailInput.value.trim(),password=passwordInput.value;if(!email||!password)return setCloudStatus('이메일과 비밀번호를 입력해 줘.');if(password.length<6)return setCloudStatus('비밀번호는 6자 이상 입력해 줘.');setCloudStatus('회원가입 처리 중…');const {data,error}=await cloudClient.auth.signUp({email,password});if(error)return setCloudStatus('회원가입 실패: '+error.message);cloudUser=data.user;if(data.session){setCloudStatus('회원가입 및 로그인 완료! 기록 동기화를 눌러줘.')}else{setCloudStatus('가입 요청 완료! 이메일 인증 링크를 확인한 뒤 로그인해 줘.')}};
document.getElementById('cloud-login').onclick=async()=>{if(!cloudClient)return setCloudStatus('Supabase 연결을 불러오지 못했어.');const email=emailInput.value.trim(),password=passwordInput.value;if(!email||!password)return setCloudStatus('이메일과 비밀번호를 입력해 줘.');setCloudStatus('로그인 중…');const {data,error}=await cloudClient.auth.signInWithPassword({email,password});if(error)return setCloudStatus('로그인 실패: '+error.message);cloudUser=data.user;setCloudStatus('로그인 성공! 기존 기록을 확인하고 있어…');await syncCloud();await refreshVault()};
document.getElementById('cloud-logout').onclick=async()=>{if(!cloudClient)return;const {error}=await cloudClient.auth.signOut();if(error)return setCloudStatus('로그아웃 실패: '+error.message);cloudUser=null;setCloudStatus('로그아웃했어. 이 기기의 로컬 기록은 그대로 남아 있어.')};
document.getElementById('cloud-sync').onclick=syncCloud;
if(cloudClient){cloudClient.auth.onAuthStateChange((_event,session)=>{cloudUser=session?.user||null;if(cloudUser){setCloudStatus('로그인됨: '+cloudUser.email+' · 동기화할 준비가 됐어.');refreshVault()}else{vaultItems=[];const list=document.getElementById('vault-list');if(list)list.innerHTML='';setVaultStatus('이미지 보관함을 사용하려면 이메일로 로그인해 줘.')}});refreshCloudSession()}
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});


// Private image vault: files are stored under the authenticated user's ID.
const VAULT_BUCKET='artist-private';
let vaultItems=[];
function setVaultStatus(message){const el=document.getElementById('vault-status');if(el)el.textContent=message}
async function refreshVault(){
 const list=document.getElementById('vault-list');
 if(!cloudClient||!cloudUser){setVaultStatus('먼저 이메일로 로그인해 줘.');if(list)list.innerHTML='';return}
 setVaultStatus('비공개 이미지 목록을 불러오는 중…');
 try{
  const {data,error}=await cloudClient.storage.from(VAULT_BUCKET).list(cloudUser.id,{limit:100,sortBy:{column:'created_at',order:'desc'}});
  if(error)throw error;
  const files=(data||[]).filter(x=>x.name&&!x.name.startsWith('.'));
  vaultItems=[];
  for(const file of files){
   const path=cloudUser.id+'/'+file.name;
   const signed=await cloudClient.storage.from(VAULT_BUCKET).createSignedUrl(path,1800);
   if(!signed.error&&signed.data?.signedUrl)vaultItems.push({name:file.name,path,url:signed.data.signedUrl});
  }
  if(!vaultItems.length){list.innerHTML='<p class="hint">아직 저장된 이미지가 없어.</p>';setVaultStatus('비공개 이미지 보관함이 준비됐어.');return}
  list.innerHTML=vaultItems.map((item,i)=>`<article class="item"><strong>${esc(item.name)}</strong><div class="actions"><button class="subtle" onclick="copyVaultUrl(${i})">30분 링크 복사</button><button class="danger" onclick="deleteVaultImage(${i})">삭제</button></div><img src="${esc(item.url)}" alt="저장된 이미지" loading="lazy" style="display:block;max-width:100%;max-height:320px;object-fit:contain;margin-top:10px;border-radius:10px"></article>`).join('');
  setVaultStatus(`이미지 ${vaultItems.length}개를 불러왔어. 표시된 임시 링크는 30분 후 만료돼.`);
 }catch(e){setVaultStatus('이미지 목록을 불러오지 못했어: '+(e.message||'권한 또는 연결을 확인해 줘.'))}
}
window.copyVaultUrl=async i=>{const item=vaultItems[i];if(!item)return;try{await navigator.clipboard.writeText(item.url);setVaultStatus('30분짜리 임시 링크를 복사했어. 이 링크는 유효시간 동안 다른 사람도 열 수 있어.')}catch{setVaultStatus('복사에 실패했어. 목록을 새로고침한 뒤 다시 시도해 줘.')}};
window.deleteVaultImage=async i=>{const item=vaultItems[i];if(!item||!cloudUser)return;if(!confirm('이 이미지를 비공개 저장소에서 삭제할까?'))return;setVaultStatus('이미지를 삭제하는 중…');try{const {error}=await cloudClient.storage.from(VAULT_BUCKET).remove([item.path]);if(error)throw error;await refreshVault()}catch(e){setVaultStatus('삭제 실패: '+(e.message||'잠시 후 다시 시도해 줘.'))}};
document.getElementById('vault-upload').onclick=async()=>{
 const input=document.getElementById('vault-file');const file=input.files?.[0];
 if(!cloudClient||!cloudUser){setVaultStatus('먼저 이메일로 로그인해 줘.');return}
 if(!file){setVaultStatus('먼저 업로드할 이미지를 선택해 줘.');return}
 if(!file.type.startsWith('image/')){setVaultStatus('이미지 파일만 업로드할 수 있어.');return}
 if(file.size>25*1024*1024){
 setVaultStatus('파일 크기는 25MB 이하로 선택해 줘.');
 return
}
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'image';
 const path=cloudUser.id+'/'+crypto.randomUUID()+'-'+safeName;
 setVaultStatus('이미지를 비공개 저장소에 업로드하는 중…');
 try{const {error}=await cloudClient.storage.from(VAULT_BUCKET).upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;input.value='';await refreshVault();setVaultStatus('업로드 완료! 목록에서 30분 링크를 복사할 수 있어.')}catch(e){setVaultStatus('업로드 실패: '+(e.message||'저장소 권한과 로그인 상태를 확인해 줘.'))}
};
document.getElementById('vault-refresh').onclick=refreshVault;
