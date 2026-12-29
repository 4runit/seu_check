{
const PAGES=[['home','메인'],['character','캐릭터'],['achievements','업적'],['items','아이템'],['orchestrions','오케스트리온'],['cards','트리플 트라이어드'],['relics','고대무기'],['quests','필드 퀘스트'],['tribes','우호부족'],['fish','터주 낚시'],['hunt','토벌수첩'],['mentor','무멘토 해금'],['memo','메모']];
const QUESTS=[
['신생 에오르제아',['림사로민사','중부 라노시아','저지 라노시아','동부 라노시아','서부 라노시아','고지 라노시아','외지 라노시아','그리다니아','검은숲장막 : 중부산림','검은숲장막 : 동부산림','검은숲장막 : 남부산림','검은숲장막 : 북부산림','울다하','서부 다날란','중부 다날란','동부 다날란','남부 다날란','북부 다날란','모르도나']],
['창천의 이슈가르드',['이슈가르드','이슈가르드-창천거리','커르다스 중앙고지','커르다스 서부고지','아발라시아 구름바다','아지스 라','이딜샤이어','고지 드라바니아','저지 드라바니아(에테없음)','드라바니아 구름바다']],
['홍련의 해방자',['쿠가네','랄거의 손길','기라바니아 변방지대','기라바니아 산악지대','기라바니아 호반지대','홍옥해','얀사','아짐대초원']],
['칠흑의 반역자',['크리스타리움','율모어','레이크랜드','콜루시아','아므아랭','일메그','라케티카대산림','템페스트']],
['효월의 종언',['라자한','사베네어','갈레말드','올드샬레이안','라비린스','머시기 해','울티마툴레','엘피스']],
['황금의 유산',['툴라이욜라','오르코 파챠','코자말루 카','야크텔 밀림','솔루션 나인','샬로니 황야','헤리티지 파운드','리빙 메모리']]];
/* 우호부족 로고 그림의 순서 */
const TI='amaljaa sylph kobold sahagin ixal vanu gnath moogle kojin ananta namazu pixie qitari dwarf arkasodara omicron loporrit pelupelu mamool yok'.split(' ');
let qn=0;for(const z of QUESTS)z[1]=z[1].map(n=>['q'+(++qn),n]);
const RANK=['','중립','인정','우호','신뢰','경의','명예','서약','맹약'];
/* id, 이름, 단체, 구분, 첫 단계, 끝 단계 */
const TRIBES=[
['신생 에오르제아',[['amaljaa','아말쟈','잿빛 일당','전투',1,4],['sylph','실프','임시 주거지 실프','전투',1,4],['kobold','코볼드','제789땅굴단','전투',1,4],['sahagin','사하긴','노부 일족','전투',1,4],['ixal','이크살','에카틀 비행단','제작',1,7]]],
['창천의 이슈가르드',[['vanu','바누바누','유려한 군두','전투',1,8],['gnath','그나스','끊어진 자들','전투',3,8],['moogle','모그리','모그모그 복원단','제작',1,8]]],
['홍련의 해방자',[['ananta','아난타','아르파 국경경비대','전투',3,8],['kojin','코우진','푸른등 보물찾기단','전투',3,8],['namazu','나마즈오','큰메기 대제전 실행위원회','제작',3,8]]],
['칠흑의 반역자',[['pixie','픽시','꿈나라 요정','전투',3,8],['qitari','키타리','루리 발굴대','채집',3,8],['dwarf','드워프','와츠의 망치 작업장','제작',3,8]]],
['효월의 종언',[['arkasodara','아르카소다라','하마운송','전투',3,8],['omicron','오미크론','라스트 렘넌트','채집',3,8],['loporrit','레포릿','꿈꾸는 체험관','제작',3,8]]],
['황금의 유산',[['pelupelu','펠루펠루','투랄 여행사','전투',3,8],['mamool','마무쟈','고크골마 농원','채집',3,8],['yok','요카후이','지고테 제단 복구단','제작',3,8]]]];
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* '아이템' 한 페이지에 모은 목록. 순서 = 목차 순서, 기록은 목록마다 따로 저장 */
const LOOK=[['mounts','탈것'],['minions','꼬마친구'],['fashions','패션 소품'],['facewear','얼굴 소품'],['hairstyles','헤어스타일']];
const COL=['mounts','minions','hairstyles','orchestrions','cards','fashions','facewear','relics'];
const S={profile:{},banner:{},memo:{},levels:{},route:{},weekly:{},todo:{},quests:{},tribes:{},achievements:{},zodiac:{},steps:{},mats:{},mentor:{},fish:{},hunt:{}},D={};for(const k of COL)S[k]={};
const got={};let db=null,owner=false,dbState='wait',limit=60,open=true,snapDate='';
const F={};for(const k of['achievements','items','mentor','fish','hunt',...COL])F[k]={q:'',st:'all',kind:'',cat:'',buy:'',src:'',sort:''};
/* 왼쪽 분류 메뉴가 있는 목록과 분류가 든 열 */
const CAT={achievements:[4,5],mentor:[4,5],fish:[3,4],hunt:[3,4],cards:[8,9],orchestrions:[8,9],relics:[8,9]};
const tick='<svg viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="3"><path d="M3 8l4 4 6-8"/></svg>';
const canEdit=k=>owner&&db&&got[k]&&got[k]!=='snap';
/* 업적: [id,이름,조건,점수,대분류,소분류,칭호,패치,달성,그림 번호]  수집: [id,이름,패치,보유,구매,길 가격,입수처,그림 번호] 구매: m 장터, g 상점(길), x 재화 교환, o 온라인 스토어. 오케스트리온은 뒤에 분류, '', 입수 설명, 무기는 뒤에 대분류, 소분류 */
const OWN={};
/* 카드: 수집과 같은 열에 [8] 별, [9] 종류, [10] 입수 설명, [11] 숫자(위 오른쪽 아래 왼쪽), [12] 카드 번호.
   터주: [id,이름,패치,확장팩,지역,낚시터,시간,날씨,미끼,직감 물고기,낚아채기,그 밖,그림 번호], 시간은 에오르제아 시간, 날씨의 화살표는 앞 날씨 → 낚을 때 날씨.
   토벌수첩: [번호,몬스터,마리 수,직업,단계,위치,그림 번호,수첩 칸], HUNT는 그 수첩을 모두 마쳤을 때의 업적 번호 */
const HUNT={검술사:728,격투사:729,도끼술사:730,창술사:731,궁술사:732,환술사:733,주술사:734,비술사:735,쌍검사:1051,흑와단:736,쌍사당:737,불멸대:738};
/* 무멘토: [id,이름,여는 방법,레벨,종류,확장팩,확인할 업적 번호들]. 업적 중 하나라도 완료면 자동 체크 */
let AM=null,AMd=null;const ach=id=>{if(AMd!==D.achievements){AMd=D.achievements;AM=new Map((AMd||[]).map(r=>[r[0],r]))}const r=AM.get(id);return !!r&&has('achievements',r)};
const base=(k,r)=>k==='mentor'?r[6].some(ach):k==='fish'?0:k==='hunt'?ach(HUNT[r[3]]):OWN[k]?OWN[k].has(r[0]):k==='achievements'?r[8]:r[3];
const val=(k,id,on)=>{if(on)return 1;const r=D[k]&&D[k].find(r=>r[0]===Number(id));return r&&base(k,r)?-1:0};
const has=(k,r)=>{const v=S[k][r[0]];return v?v>0:!!base(k,r)};
const lvl=t=>{const v=Number(S.tribes[t[0]])||0;return v<t[4]?0:Math.min(v,t[5])};
const qAll=QUESTS.flatMap(z=>z[1]),tAll=TRIBES.flatMap(z=>z[1]);
const steps=t=>t[5]-t[4]+1,done=t=>lvl(t)?lvl(t)-t[4]+1:0,sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const stat=k=>k==='items'?LOOK.every(([k])=>D[k])?LOOK.map(([k])=>stat(k)).reduce((x,y)=>[x[0]+y[0],x[1]+y[1]]):null:k==='quests'?[qAll.filter(q=>S.quests[q[0]]).length,qAll.length]:k==='tribes'?[sum(tAll,done),sum(tAll,steps)]:k==='zodiac'?D[k]?[sum(D[k].books,zdone),D[k].books.length*19]:null:D[k]&&(k!=='mentor'||D.achievements)?[D[k].filter(r=>has(k,r)).length,D[k].length]:null;
const n=x=>x.toLocaleString('ko-KR'),pct=([a,b])=>Math.floor(a/b*1000)/10;
const live=k=>got[k]||k in F;
const page=()=>{const h=location.hash.slice(1);return LOOK.some(l=>l[0]===h)?'items':h==='zodiac'?'relics':PAGES.some(p=>p[0]===h)?h:'home'};
const waitMsg=()=>dbState==='wait'?'저장된 기록을 불러오는 중입니다.':'지금은 이 기록을 불러올 수 없습니다. 잠시 뒤 다시 열어 주세요.';
function home(){
 const rows=PAGES.slice(2).filter(p=>p[0]!=='memo').flatMap(p=>p[0]==='items'?LOOK:[p]).map(([k,l])=>{const s=stat(k),ok=s&&live(k);return `<a href="#${k}"><h3>${l}</h3><b>${ok?n(s[0]):'–'}<small> / ${s?n(s[1]):'–'}${k==='tribes'?' 단계':''}${ok?` (${pct(s)}%)`:''}</small></b><span class="bar"><i style="width:${ok?pct(s):0}%"></i></span></a>`}).join('');
 const nx=`<div class="band"><h2>오늘의 추천</h2>${dailyHtml()}${routeHtml(1)}${todayCards()}</div>`+weekHtml()+ddayHtml();
 return `<div class="band"><h2>현재 진행도</h2><div class="bars">${rows}</div></div>${nx}`}
const row=(k,id,on,main,sub='',pt='',em='',im='')=>`<div class="row${im?' ic':''}"><button class="box" data-k="${k}" data-id="${id}" aria-pressed="${on}" aria-label="${esc(main)}" ${canEdit(k)?'':'disabled'}>${tick}</button>${im}<span><b>${esc(main)}</b>${sub?`<small>${esc(sub)}</small>`:''}${em?`<em>${esc(em)}</em>`:''}</span><span class="pt">${esc(pt)}</span></div>`;
const BUY=[['m','장터 구매 가능'],['g','상점에서 길로 구매'],['x','재화로 교환'],['o','온라인 스토어'],['-','구매 불가']];
const tags=(k,r)=>r[4]?BUY.filter(b=>r[4].includes(b[0])).flatMap(b=>b[0]==='g'?`상점 ${n(r[5])}길`:b[0]==='x'&&cost(k,r)?cost(k,r).map(c=>'교환: '+c):b[1]).map(t=>`<span>${esc(t)}</span>`).join(''):'<span class="no">구매 불가</span>';
const spr=(f,x)=>typeof x==='string'?`<span class="img"${/^https:\/\/(v2\.xivapi\.com|ffxivcollect\.com)\/[\w\-./?=&%]+$/.test(x)?` style="background:url(${x}) center/contain no-repeat"`:''}></span>`:`<span class="img" style="background-image:url(img/${f}-${Math.floor(x/100)}.webp);background-position:${x%10/9*100}% ${Math.floor(x%100/10)/9*100}%"></span>`;
/* 길로 파는 상점: 목록 이름 + 번호로 찾음, [판매 위치, 조건]. 림사 로민사, 그리다니아, 울다하 모두면 3대도시 */
const SHOP={},shop=(k,r)=>SHOP[k+r[0]];
/* 교환 재화: 목록 이름 + 번호로 찾음, ['재화 이름 수량', ...] */
const COST={},cost=(k,r)=>COST[k+r[0]];
const pic=(k,r)=>{const on=has(k,r);return `<div class="row pic${k==='cards'?' tt':''}"><button class="box" data-k="${k}" data-id="${r[0]}" aria-pressed="${on}" aria-label="${esc(r[1])}" ${canEdit(k)?'':'disabled'}>${tick}</button>${k==='orchestrions'?'<span class="img roll"></span>':spr(k,r[7])}<span><b>${esc(r[1])}</b><small>${esc(k==='relics'?r[9]:`${(!shop(k,r)&&r[10])||r[6]||'입수처 정보 없음'} · 패치 ${r[2]}`)}</small>${k==='cards'?`<small>${esc(r[12])} · ${r[8]}${r[9]?' · '+esc(r[9]):''} · <span title="위, 오른쪽, 아래, 왼쪽">${esc(r[11])}</span></small>`:''}${k==='relics'||k==='cards'&&!r[4]?'':`<span class="tags">${tags(k,r)}</span>`}${shop(k,r)?`<small class="shop">상점 위치: ${esc(shop(k,r)[0])}${shop(k,r)[1]?`<br>조건: ${esc(shop(k,r)[1])}`:''}</small>`:''}</span></div>`};
/* 접기: 100%인 묶음만. 상태는 steps 기록에 fold_로 저장해 기기끼리 같게 하고, 방문자는 화면에서만 바뀜 */
const FOLD={},isFold=(id,a,b,def=0)=>a===b&&!!(FOLD[id]??S.steps['fold_'+id]??def);
const foldBtn=(id,a,b,l,def=0)=>id&&a===b?`<button class="fold" data-fold="${id}" aria-expanded="${!isFold(id,a,b,def)}" aria-label="${l} 목록 ${isFold(id,a,b,def)?'펼치기':'접기'}">${isFold(id,a,b,def)?'펼치기 ▼':'접기 ▲'}</button>`:'';
const ALLEX=QUESTS.map(z=>z[0]),bar=(a,b,c='')=>`<div class="bar ${c}"><i style="width:${pct([a,b])}%"></i></div>`;
const exh=(name,a,b,u='',l=name,id='')=>`<div class="exh"><img src="img/ex${ALLEX.indexOf(name)}.webp" alt=""><h3>${l}</h3><span>${a} / ${b}${u} (${pct([a,b])}%)</span>${foldBtn(id,a,b,l)}${bar(a,b)}</div>`;
const opt=(v,l,c)=>`<option value="${esc(v)}"${v===c?' selected':''}>${esc(l)}</option>`;
function head(k,t){const s=stat(k),ok=s&&live(k);return `<div class="top"><h2>${t}</h2><strong>${ok?`${n(s[0])} / ${n(s[1])}${k==='tribes'?' 단계':''}`:''}</strong></div>`}
function shown(k,f=F[k]){const q=f.q.trim().toLowerCase(),[c1,c2]=CAT[k]||[],a=D[k].filter(r=>(!q||(r[1]+' '+(k==='achievements'?r[2]+' '+r[6]:k==='mentor'?r[2]:k==='fish'||k==='hunt'?r.slice(2).join(' '):k==='relics'?r[9]:r[6]+' '+(r[10]||'')+' '+(shop(k,r)||[]).join(' ')+' '+(cost(k,r)||[]).join(' '))).toLowerCase().includes(q))&&(f.st==='all'||(f.st==='done')===has(k,r))&&(!f.kind||r[c1]===f.kind)&&(!f.cat||r[c2]===f.cat)&&(!f.src||r[6].split(', ').includes(f.src))&&(!f.buy||(f.buy==='-'?!r[4]:r[4].includes(f.buy))));return f.sort?a.sort((x,y)=>(parseFloat(x[2])-parseFloat(y[2]))*(f.sort==='new'?-1:1)):a}
/* 아이템: 목차에서 고른 목록만, '전체'면 목록마다 앞의 12개씩 보여 줌 */
const looks=()=>LOOK.filter(([k])=>!F.items.kind||F.items.kind===k);
const cap=a=>F.items.kind?a.length>limit+10?limit:a.length:12;
function looksHtml(){const g=looks().map(([k,t])=>[k,t,shown(k,{...F.items,kind:''})]).filter(x=>x[2].length);
 return `<p class="cnt">${n(sum(g,x=>x[2].length))}개</p>${g.map(([k,t,a])=>{const[x,y]=stat(k);return `<section><div class="exh"><h3>${t}</h3><span>${n(x)} / ${n(y)} (${pct([x,y])}%)</span>${foldBtn(k,x,y,t)}${bar(x,y)}</div>${isFold(k,x,y)?'':`<div class="list">${a.slice(0,cap(a)).map(r=>pic(k,r)).join('')}</div>`}${isFold(k,x,y)||a.length<=cap(a)?'':F.items.kind?'<p><button class="btn" id="more">60개 더 보기</button></p>':`<p><button class="btn" data-c="${k}">${t} ${n(a.length)}개 모두 보기</button></p>`}</section>`}).join('')||'<p class="empty">조건에 맞는 항목이 없습니다. 검색어나 필터를 바꿔 보세요.</p>'}`}
function looksPage(t){if(!stat('items'))return `<div class="band">${head('items',t)}<p class="empty">${D.err?'목록을 불러오지 못했습니다. 새로고침해 주세요.':'목록을 불러오는 중입니다.'}</p></div>`;
 const f=F.items,T=[['','전체',stat('items')],...LOOK.map(([k,l])=>[k,l,stat(k)])];
 return `<div class="band ach"><div class="side" id="side" role="navigation" aria-label="${t} 목차">${T.map(([k,l,c])=>`<button class="big" data-c="${k}"${k===f.kind?' aria-current="true"':''}>${l}<span>${n(c[0])}/${n(c[1])}</span></button>`).join('')}</div><div>${head('items',t)}<div class="tools"><input id="q" type="search" placeholder="이름, 입수처, 재화 검색" aria-label="검색" value="${esc(f.q)}"><select class="pick" id="kind" aria-label="목차">${T.map(([k,l])=>opt(k,k?l:'목차 전체',f.kind)).join('')}</select>${picks(looks().flatMap(([k])=>D[k]),f)}${stSel(f,doneWord('items'))}</div><div id="list">${looksHtml()}</div></div></div>`}
function listHtml(k){if(k==='items')return looksHtml();if(k==='mentor')return mentorHtml();if(k==='fish'||k==='hunt')return groupHtml(k);const a=shown(k);return `<p class="cnt">${n(a.length)}개</p><div class="list">${a.slice(0,limit).map(r=>k==='achievements'?row(k,r[0],has(k,r),r[1],r[2],r[3]+'점',r[6]?'칭호: '+r[6]:'',spr('ach',r[9])):pic(k,r)).join('')}</div>${a.length?'':'<p class="empty">조건에 맞는 항목이 없습니다. 검색어나 필터를 바꿔 보세요.</p>'}${a.length>limit?'<p><button class="btn" id="more">60개 더 보기</button></p>':''}`}
/* 왼쪽 분류 메뉴: 순서는 목록 파일의 순서(업적 체크리스트와 같음) */
function side(k,t){const f=F[k],[c1,c2]=CAT[k],T=new Map;for(const r of D[k]){const d=has(k,r)?1:0;for(const x of['',r[c1],...(r[c2]?[r[c1]+'|'+r[c2]]:[])]){const c=T.get(x)||[0,0];c[0]+=d;c[1]++;T.set(x,c)}}
 const cur=f.kind?f.kind+(f.cat?'|'+f.cat:''):'';
 const btns=[...T].filter(([x])=>!x.includes('|')||open&&x.split('|')[0]===f.kind).map(([x,c])=>{const sub=x.includes('|');const kids=!sub&&x&&[...T.keys()].some(y=>y.startsWith(x+'|'));return `<button class="${sub?'sub':'big'}" data-c="${esc(x)}"${x===cur?' aria-current="true"':''}${kids?` aria-expanded="${open&&x===f.kind}"`:''}>${esc(sub?x.split('|')[1]:x||'전체')}<span>${n(c[0])}/${n(c[1])}${sub?'':`<i aria-hidden="true">${!kids?'':open&&x===f.kind?'▲':'▼'}</i>`}</span></button>`}).join('');return k==='relics'?gearSide(btns):`<div class="side" id="side" role="navigation" aria-label="${t} 분류">${btns}</div>`}
function picks(rows,f,nobuy){const srcs=new Map;for(const r of rows)for(const x of r[6].split(', '))if(x)srcs.set(x,(srcs.get(x)||0)+1);if(f.src&&!srcs.has(f.src))srcs.set(f.src,0);
 return `<select id="src" aria-label="입수처">${opt('','입수처 전체',f.src)}${[...srcs].sort((a,b)=>a[0].localeCompare(b[0],'ko')).map(([x,c])=>opt(x,`${x} (${c})`,f.src)).join('')}</select>${nobuy?'':`<select id="buy" aria-label="구매 방법">${opt('','구매 방법 전체',f.buy)}${BUY.map(b=>opt(b[0],b[1],f.buy)).join('')}</select>`}<select id="sort" aria-label="정렬">${opt('','기본 순서',f.sort)}${opt('new','최신 패치부터',f.sort)}${opt('old','오래된 패치부터',f.sort)}</select>`}
/* 업적은 완료, 모으는 것은 획득이라고 부름 */
const doneWord=k=>k==='items'||COL.includes(k)?'획득':'완료';
const stSel=(f,w)=>`<select id="st" aria-label="상태">${opt('all','전체',f.st)}${opt('todo','미'+w,f.st)}${opt('done',w,f.st)}</select>`;
function listPage(k,t){if(k==='items')return looksPage(t);if(!D[k]||k==='mentor'&&!D.achievements)return `<div class="band">${head(k,t)}<p class="empty">${D.err?'목록을 불러오지 못했습니다. 새로고침해 주세요.':'목록을 불러오는 중입니다.'}</p></div>`;
 const f=F[k];let sel='';
 const cat=CAT[k];if(cat){const[c1,c2]=cat,kinds=[...new Set(D[k].map(r=>r[c1]))],cats=f.kind?[...new Set(D[k].filter(r=>r[c1]===f.kind).map(r=>r[c2]))].filter(Boolean):[];
  sel=`<select class="pick" id="kind" aria-label="대분류">${opt('','모든 분류',f.kind)}${kinds.map(x=>{const a=D[k].filter(r=>r[c1]===x);return opt(x,`${x} (${a.filter(r=>has(k,r)).length}/${a.length})`,f.kind)}).join('')}</select>`+(cats.length?`<select class="pick" id="cat" aria-label="소분류">${opt('','소분류 전체',f.cat)}${cats.map(x=>opt(x,x,f.cat)).join('')}</select>`:'')}
 if(k!=='achievements'&&k!=='relics'&&!['mentor','fish','hunt'].includes(k))sel+=picks(D[k],f,k==='cards');
 return `<div class="band${cat?' ach':''}">${cat?side(k,t):''}<div>${head(k,t)}${k==='relics'?gearPick():k==='mentor'?mentorTop():k==='fish'?FISHTOP:k==='hunt'?HUNTTOP:''}<div class="tools"><input id="q" type="search" placeholder="${k==='achievements'?'업적명, 조건, 칭호 검색':k==='mentor'?'임무, 퀘스트, 지역 검색':k==='fish'?'물고기, 지역, 미끼 검색':k==='hunt'?'몬스터, 지역 검색':k==='relics'?'무기 이름, 종류 검색':'이름, 입수처, 재화 검색'}" aria-label="검색" value="${esc(f.q)}">${sel}${stSel(f,doneWord(k))}</div><div id="list">${listHtml(k)}</div></div></div>`}
/* 무멘토 해금: 종류와 확장팩으로 묶고, 다 마친 묶음은 접어 둠 (검색하거나 상태를 고르면 펼침) */
const MQ=[['던전 및 토벌전 총 1,000회 완료',[746]],['플레이어 추천 총 1,500회 획득',[1035]],["100레벨 방어 역할 퀘스트 '잠이 들어도, 잠에서 깨어나도' 완료",[3499]],["100레벨 회복 역할 퀘스트 '독과 치유의 결전' 완료",[3500]],["100레벨 공격 역할 퀘스트 중 하나 완료: 근거리 '어엿한 사냥꾼', 원거리 물리 '타도! 샬토피트 도적단', 원거리 마법 '제기로 만든 허상'",[3501,3502,3503]]];
const mentorTop=()=>`<p class="cnt" style="margin-top:12px">전투 멘토 자격을 얻고 아래 임무를 모두 한 번씩 완료하면 '무작위 임무: 멘토'가 열립니다. 지난 확장팩 임무는 인원 제한 해제로 완료해도 인정됩니다. 업적으로 확인되는 임무는 자동으로 체크됩니다.</p><section><div class="exh"><h3>전투 멘토 자격</h3><span>${MQ.filter(q=>q[1].some(ach)).length} / ${MQ.length}</span></div><table class="lt lap mq">${MQ.map(q=>`<tr><td><span class="tags"><span${q[1].some(ach)?'':' class="no"'}>${q[1].some(ach)?'완료':'미완료'}</span></span></td><td>${esc(q[0])}</td></tr>`).join('')}</table></section>`;
function mentorHtml(){const f=F.mentor,a=shown('mentor'),M=new Map,plain=!f.q.trim()&&f.st==='all';for(const r of a){const g=r[4]+'|'+r[5];if(!M.has(g))M.set(g,[]);M.get(g).push(r)}
 return `<p class="cnt" style="margin-top:18px">${n(a.length)}개 · 게임 데이터 7.58 기준</p>${[...M].map(([g,L])=>{const[k,x]=g.split('|'),all=D.mentor.filter(r=>r[4]===k&&r[5]===x),d=all.filter(r=>has('mentor',r)).length,m=all.length,id='mt_'+all[0][0],l=x?k+' · '+x:k;
  return `<section><div class="exh">${x?`<img src="img/ex${ALLEX.indexOf(x)}.webp" alt="">`:''}<h3>${k}</h3><span>${d} / ${m} (${pct([d,m])}%)</span>${plain?foldBtn(id,d,m,l,1):''}${bar(d,m)}</div>${plain&&isFold(id,d,m,1)?'':`<div class="list">${L.map(r=>row('mentor',r[0],has('mentor',r),r[1],r[2],r[3]+'레벨')).join('')}</div>`}</section>`}).join('')||'<p class="empty">조건에 맞는 항목이 없습니다. 검색어나 필터를 바꿔 보세요.</p>'}<p class="cnt" style="margin:28px 0 0">처음 목록은 인벤 drea 님의 체크리스트를 참고했고, 대상 임무와 퀘스트는 게임 데이터로 다시 확인했습니다. 해금 조건은 Final Fantasy XIV Online Wiki를 참고했습니다.</p>`}
/* 터주와 토벌수첩: 분류(확장팩과 지역, 직업과 단계)로 묶어 보여 줌. 토벌수첩은 묶음을 한 번에 체크할 수 있음 */
const FISHTOP='<p class="cnt" style="margin-top:12px">시간은 에오르제아 시간, 날씨의 화살표는 앞 날씨에서 바뀔 때입니다. 어부의 직감은 적힌 물고기를 먼저 낚아야 합니다.</p>',HUNTTOP='<p class="cnt" style="margin-top:12px">직업 수첩을 모두 마친 업적이 있으면 자동으로 체크됩니다. 총사령부 수첩은 소속된 곳만 하면 됩니다.</p>';
const fishRow=r=>{const L=[['시간',r[6]],['날씨',r[7]],['미끼',r[8]],['어부의 직감',r[9].join(', ')],['낚아채기',r[10].replace(' 낚아채기','')],['그 밖',r[11]]].filter(x=>x[1]);return row('fish',r[0],has('fish',r),r[1],r[5]+' · 패치 '+r[2],'','',spr('fish',r[12])).replace('</small></span>',()=>`</small>${L.map(([a,b])=>`<small><i>${a}</i> ${esc(b)}</small>`).join('')}</span>`)};
const huntRow=r=>row('hunt',r[0],has('hunt',r),r[1],r[5],r[2]+'마리','',spr('hunt',r[6]));
function groupHtml(k){const a=shown(k),M=new Map,[c1,c2]=CAT[k];for(const r of a.slice(0,limit)){const g=r[c1]+'|'+r[c2];if(!M.has(g))M.set(g,[]);M.get(g).push(r)}
 return `<p class="cnt">${n(a.length)}개</p>${[...M].map(([g,L])=>{const[x,y]=g.split('|'),all=D[k].filter(r=>r[c1]===x&&r[c2]===y),d=all.filter(r=>has(k,r)).length,m=all.length;
  return `<section><div class="exh"><h3>${k==='fish'?y:x+' '+y}</h3>${k==='hunt'&&canEdit(k)&&d<m?`<button class="fold" data-all="${esc(g)}" aria-label="${esc(x+' '+y)} 모두 체크">모두 체크</button>`:''}<span>${d} / ${m} (${pct([d,m])}%)</span>${bar(d,m)}</div><div class="list${k==='fish'?' fi':''}">${L.map(k==='fish'?fishRow:huntRow).join('')}</div></section>`}).join('')||'<p class="empty">조건에 맞는 항목이 없습니다. 검색어나 필터를 바꿔 보세요.</p>'}${a.length>limit?'<p><button class="btn" id="more">60개 더 보기</button></p>':''}${k==='fish'?'<p class="cnt" style="margin:28px 0 0">낚시 조건은 <a href="https://github.com/icykoneko/ff14-fish-tracker-app" target="_blank" rel="noopener">FFX|V Fish Tracker</a>(MIT)의 자료이고, 이름과 낚시터는 게임 데이터로 확인했습니다.</p>':''}`}
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-all]');if(!b||!canEdit('hunt'))return;const[x,y]=b.dataset.all.split('|'),o={},old={};for(const r of D.hunt)if(r[3]===x&&r[4]===y&&!has('hunt',r)){o[r[0]]=1;old[r[0]]=S.hunt[r[0]]||0}saveAll('hunt',o);say(`${x} ${y}: ${Object.keys(o).length}개 체크`,()=>saveAll('hunt',old))});
function questPage(t){return `<div class="band">${head('quests',t)}${got.quests?bar(...stat('quests'),'tot')+QUESTS.map((z,i)=>{const d=z[1].filter(q=>S.quests[q[0]]).length,m=z[1].length;return `<section>${exh(z[0],d,m,'',z[0],'q'+i)}${isFold('q'+i,d,m)?'':`<div class="list">${z[1].map(q=>{const v=S.quests[q[0]];return row('quests',q[0],!!v,q[1],typeof v==='string'?v+' 완료':'')}).join('')}</div>`}</section>`}).join(''):`<p class="empty">${waitMsg()}</p>`}</div>`}
function tribePage(t){return `<div class="band">${head('tribes',t)}${got.tribes?bar(...stat('tribes'),'tot')+routeHtml()+TRIBES.map((z,i)=>`<section>${exh(z[0],sum(z[1],done),sum(z[1],steps),' 단계',z[0],'t'+i)}${isFold('t'+i,sum(z[1],done),sum(z[1],steps))?'':z[1].map(t=>`<div class="tribe"><div class="tname"><i style="background-position:${TI.indexOf(t[0])/19*100}% 0"></i><div><b>${t[1]}</b><span class="kd"><u style="background-position:${['전투','제작','채집'].indexOf(t[3])*50}% 0"></u>${t[3]}</span><small>${t[2]}</small></div></div><div class="steps" data-b="${t[0]}"><i style="width:${done(t)/steps(t)*100}%"></i>${RANK.map((r,i)=>i>=t[4]&&i<=t[5]?`<button data-t="${t[0]}" data-l="${i}" class="${i<=lvl(t)?'on':''}${i===lvl(t)?' now':''}" aria-pressed="${i<=lvl(t)}" ${canEdit('tribes')?'':'disabled'}>${r}</button>`:'').join('')}</div></div>`).join('')}</section>`).join(''):`<p class="empty">${waitMsg()}</p>`}</div>`}
/* 고대무기: 단계별 진행표와 재료. data/gear.json = jobs [이름, 약칭, 역할], series [{n 이름, ex 확장팩, rows 단계, g[단계][직업] = 무기 번호, steps}].
   무기 체크는 무기 목록과 같은 기록(relics)을 씀. steps: 만드는 중 체크, mats: 재료 보유 수 */
/* gv: '' 한눈에, 0~5 시리즈, z 황도 12문서 전체, z1~z9 권별, list 무기 목록, tip 병행 진행법 */
let gv='',unit='all';
const gears=()=>D.gear.series,mine=id=>{const r=byId(id);return !!r&&has('relics',r)};
let ids=null;const byId=id=>(ids||(ids=D.relics&&new Map(D.relics.map(r=>[r[0],r])))||new Map).get(id);
const gcnt=s=>{const a=s.g.flat().filter(Boolean);return [a.filter(mine).length,a.length]};
const inZ=()=>gv[0]==='z',books=()=>D.zodiac?D.zodiac.books:[];
/* [값, 이름, 갯수, 깊이]: 황도 12문서는 고대의 무기에 속함 */
const gearOpts=all=>[['','진행표 한눈에',null,0],['tip','병행 진행법',null,0],...(D.gear?gears().flatMap((s,i)=>[[String(i),s.n,gcnt(s),0],...(i===0&&(all||gv==='0'||inZ())?[['z','황도 12문서',stat('zodiac'),1],...(inZ()?books().map((b,x)=>['z'+(x+1),b[0],[zdone(b),19],2]):[])]:[])]):[]),['list','무기 목록',stat('relics'),0]];
const gearSide=(more='')=>`<div class="side" id="side" role="navigation" aria-label="고대무기 목차">${gearOpts().map(([v,l,c,d])=>`<button class="${['big','sub','sub deep'][d]}" data-g="${v}"${v===gv&&!more?' aria-current="true"':''}${v==='0'?` aria-expanded="${gv==='0'||inZ()}"`:''}>${l}${c?`<span>${n(c[0])}/${n(c[1])}${d?'':`<i aria-hidden="true">${v==='0'?gv==='0'||inZ()?'▲':'▼':''}</i>`}</span>`:''}</button>`).join('')}${more}</div>`;
const gearPick=()=>`<div class="tools pick"><select id="gv" aria-label="고대무기 목차" style="grid-column:1/-1">${gearOpts(true).map(([v,l,,d])=>opt(v,['','\u00a0└ ','\u00a0\u00a0\u00a0└ '][d]+l,gv)).join('')}</select></div>`;
function gridHtml(s,si){const js=D.gear.jobs.map((j,i)=>i).filter(i=>s.g.some(r=>r[i]));
 return `<div class="gw"><table class="gt"><thead><tr><th><span hidden>단계</span></th>${js.map(j=>`<th scope="col" title="${D.gear.jobs[j][0]}"><i style="background-position:${j/20*100}% 0"></i>${D.gear.jobs[j][1]}</th>`).join('')}</tr></thead><tbody>${s.g.map((r,ri)=>`<tr><th scope="row">${s.rows[ri]}</th>${js.map(j=>`<td><button data-w="${si}.${ri}.${j}" aria-pressed="${mine(r[j])}" aria-label="${D.gear.jobs[j][0]} ${s.rows[ri]}" title="${esc((byId(r[j])||[])[1]||'')}" ${canEdit('relics')?'':'disabled'}>${tick}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
/* 칸을 누르면 그 단계까지 채우고, 마지막으로 찬 칸을 다시 누르면 한 단계 내림 */
function forge(w){if(!canEdit('relics'))return;const[a,b,j]=w.split('.').map(Number),s=gears()[a],col=s.g.map(r=>r[j]);let topi=-1;col.forEach((id,i)=>{if(mine(id))topi=i});
 const to=b===topi?b-1:b,o={},old={};col.forEach((id,i)=>{const v=i<=to;if(mine(id)!==v){o[id]=val('relics',id,v);old[id]=S.relics[id]||0}});
 saveAll('relics',o);say(`${D.gear.jobs[j][0]}: ${to<0?'시작 전':s.rows[to]+'까지'}`,()=>saveAll('relics',old))}
const onceDone=(s,t)=>t.m>=0&&s.g.slice(t.m).some(r=>r.some(id=>id&&mine(id)));
const own1=id=>{const v=S.mats[id];return v===undefined?D.gear.own[id]||0:Number(v)||0};
/* 필요 수: 한 개당 수 × 남은 무기 수. 상위 재료가 있으면 그 재료의 부족분 기준 */
function needs(s,t){const left=t.m<0?0:s.g[t.m].filter(id=>id&&!mine(id)).length,c=unit==='one'?Math.min(1,left):left,out={};
 for(const[id,,per,,,,of,fix]of t.mats){const all=fix?onceDone(s,t)?0:fix:per*(of?out[of][1]:c);out[id]=[all,Math.max(0,all-own1(id))]}return out}
const curs=t=>['군표',...new Set(t.mats.map(x=>x[4]))].filter((c,i,a)=>c&&a.indexOf(c)===i&&t.mats.some(x=>x[4]===c)),cost1=(t,N,c)=>sum(t.mats.filter(x=>x[4]===c),x=>N[x[0]][1]*x[5]);
function matsHtml(s,t){if(!t.mats.length)return'';const N=needs(s,t);
 const one=t.mats.filter(x=>x[7]),each=t.mats.filter(x=>!x[7]),def=onceDone(s,t)?1:0,fid=one.length?'one'+one[0][0]:'',lab=t.m<0?'처음 한 번만 필요한 재료':'첫 무기에만 필요한 재료';
 const list=a=>a.length?`<div class="mats">${a.map(([id,name,per,how,c,price,of,fix])=>{const x=D.gear.pic[id];return `<div class="mat${of?' in':''}" data-mat="${id}">${id==='mahatma'?'<span class="img"></span>':spr('mats',x)}<span class="nm"><b>${name}</b><small>${esc(how)}${c?`${how?', ':''}${c} ${n(price)}개`:''}${fix?'':` · 한 개당 ${n(per)}개`}</small>${D.gear.more[id]?`<small>다른 방법: ${esc(D.gear.more[id])}</small>`:''}</span><span class="x"><small>필요</small><span data-v="all">${n(N[id][0])}</span></span><label><small>보유</small><input data-m="${id}" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="0" aria-label="${name} 보유 수" value="${own1(id)||''}" ${canEdit('mats')?'':'disabled'}></label><span><small>남음</small><b data-v="left">${n(N[id][1])}</b></span></div>`}).join('')}</div>`:'';
 return list(each)+`${t.mats.some(x=>x[4])?`<p class="cnt">남은 재료를 교환하는 데 필요한 재화: ${curs(t).map(c=>`${c} <b data-v="cur" data-u="${c}">${n(cost1(t,N,c))}</b>개`).join(', ')}</p>`:''}`+(one.length?`<h4 class="one">${lab} ${one.length}종${foldBtn(fid,1,1,lab,def)}</h4>${isFold(fid,1,1,def)?'':list(one)}`:'')}
function held(e){const id=e.dataset.m,v=Math.min(999999,Number(e.value.replace(/\D/g,''))||0);if(!canEdit('mats'))return;S.mats={...S.mats,[id]:v};put('mats',{[id]:v});
 const s=gears()[gv];if(!s)return;s.steps.forEach((t,i)=>{if(!t.mats.length)return;const N=needs(s,t),box=$('st'+i);for(const x of t.mats){const m=box.querySelector(`[data-mat="${x[0]}"]`);if(!m)continue;m.querySelector('[data-v=all]').textContent=n(N[x[0]][0]);m.querySelector('[data-v=left]').textContent=n(N[x[0]][1])}box.querySelectorAll('[data-v=cur]').forEach(e=>{e.textContent=n(cost1(t,N,e.dataset.u))})})}
const chk=(k,id,l,sub)=>row(k,id,!!S[k][id],l,sub);
const wipe=(k,a,l)=>a.some(id=>S[k][id])&&canEdit(k)?`<button class="btn" data-clear="${k}" data-ids="${a.join()}">${l}</button>`:'';
function clearOut(b){const k=b.dataset.clear;if(!canEdit(k))return;const o={},old={};for(const id of b.dataset.ids.split(','))if(S[k][id]){o[id]=0;old[id]=S[k][id]}saveAll(k,o);say(`체크 ${Object.keys(o).length}개를 비웠습니다.`,()=>saveAll(k,old))}
const CREDIT='<p class="cnt" style="margin:28px 0 0">단계와 재료는 세피르@모그리 님의 고대무기&도구 시트를 참고했고, 이름과 가격은 게임 데이터로 확인했습니다. 팬텀 웨폰은 Final Fantasy XIV Online Wiki를 참고했습니다.</p>';
/* 병행 진행법: 던전 하나를 돌면 함께 체크되는 항목을 목록에서 찾아 모음 */
function laps(){const M=new Map,add=(name,k,id,l)=>{if(!M.has(name))M.set(name,[]);M.get(name).push([k,id,l])};
 for(const c of gears()[0].steps[7].chk)for(const x of c[1])add(x[1],'steps',x[0],'고대의 무기 7단계');
 for(const b of books())for(const d of b[2])add(d[1],'zodiac',d[0],b[0]);
 for(const x of gears()[1].steps[2].chk[0][1])add(x[1],'steps',x[0],'아니마 2단계');
 return [...M].filter(([,a])=>a.length>1&&a.some(x=>x[2]==='고대의 무기 7단계')&&a.some(x=>x[2]!=='고대의 무기 7단계'))}
const tagBtn=(name,[k,id,l])=>`<button class="tg" data-k="${k}" data-id="${id}" aria-pressed="${!!S[k][id]}" ${canEdit(k)?'':'disabled'}><b hidden>${esc(name)}, ${l}</b>${tick}${l}</button>`;
function tipHtml(t){const A=gears()[1].steps[3],sets=Math.min(...A.mats.filter(x=>x[6]).map(x=>Math.floor(own1(x[0])/x[2]))),L=laps();
 const st=(h,p)=>`<section class="step"><h3><b>${h}</b></h3>${p}</section>`,ul=(...a)=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 return head('relics',t)+gearPick()+`<p class="cnt" style="margin-top:12px">시트의 병행 팁에, 게임 데이터에서 겹치는 던전과 퀘스트 조건을 더해 정리한 추천 순서입니다.</p>`+
 st('돌기 전에: 무기 장착 조건',`<table class="lt lap"><tr><td>아트마 (고대의 무기 3단계)</td><td><b>장착 필요.</b> 제니스를 끼고 돌발 임무</td></tr><tr><td>황도 12문서 (4단계)</td><td><b>마지막 우두머리</b> 때 아트마 무기 장착</td></tr><tr><td>빛 모으기 (6·8단계)</td><td><b>마지막 우두머리</b> 때 해당 무기 장착</td></tr><tr><td>조디악 재료 던전 (7단계)</td><td><b>장착 안 해도 됨.</b> 직업 무관</td></tr><tr><td>아니마 1단계 돌발 임무</td><td><b>장착 안 해도 됨.</b> 직업 무관, 금장 필요</td></tr><tr><td>아니마 2단계 던전 10곳</td><td><b>나갈 때</b> 아니마 웨폰 장착</td></tr><tr><td>아니마 7단계 던전 3곳</td><td><b>가지고만 있으면 됨.</b> 같은 직업이어야 함</td></tr><tr><td>아니마 7단계 빛 모으기</td><td><b>마지막 우두머리</b> 때 장착</td></tr><tr><td>아니마 8단계 토벌전 12곳</td><td><b>장착 필요</b></td></tr><tr><td>레지스탕스 2~4단계 기억 덩어리</td><td><b>장착 안 해도 됨.</b> 직업 무관</td></tr></table>`)+
 st('1. 창천 돌발 임무: 아니마 1단계 + 레지스탕스 2단계',`<p>같은 6개 지역에서 재료가 함께 나옵니다. 아니마 "새로운 무기 창조"를 받아 두면 무기를 끼지 않아도, 어떤 직업으로 돌아도 됩니다. 단, 발광성 크리스탈은 금장을 받아야 나오고 확률(약 3번에 1번으로 추정)입니다. 기억 덩어리는 두 지역씩 묶여 20개가 필요하니, 두 지역을 번갈아 돌면서 6종 크리스탈을 함께 노립니다.</p><table class="lt lap"><tr><td>커르다스 서부고지</td><td>얼음 크리스탈, 괴로운 기억</td></tr><tr><td>아발라시아 구름바다</td><td>바람 크리스탈, 괴로운 기억</td></tr><tr><td>고지 드라바니아</td><td>땅 크리스탈, 슬픈 기억</td></tr><tr><td>드라바니아 구름바다</td><td>번개 크리스탈, 슬픈 기억</td></tr><tr><td>저지 드라바니아</td><td>물 크리스탈, 두려운 기억</td></tr><tr><td>아지스 라</td><td>불 크리스탈, 두려운 기억</td></tr></table>`)+
 st('2. 아니마 3단계 재료',`<p>지금 보유 수로는 수수께끼의 재료와 군표 재료를 <b>${sets}</b>개분까지 교환할 수 있습니다. 부족한 재료에는 시학보다 우호부족 화폐나 동맹 휘장을 먼저 쓰면 시학을 다른 단계에 남길 수 있습니다.</p>`)+
 st('3. 창천 던전과 레이드: 아니마 7단계 + 레지스탕스',ul('레벨 60 던전 3곳: 아니마 7단계 조건과 레지스탕스 3단계의 용맹한 기억 덩어리를 함께 얻습니다. 아니마와 같은 직업으로 들어가고, 기억 덩어리를 얻으려면 인원 제한 해제를 쓰지 않습니다.','창천 24인 레이드: 마지막 우두머리 때 아니마 웨폰을 장착하면 빛 32점과 불길한 기억 덩어리(18개, 한 번만)를 함께 얻습니다.','알렉산더: 마찬가지로 장착하면 빛과 초소형 샤프트(1·2층), 초소형 용수철(3·4층)을 함께 얻습니다. 단, 인원 제한 해제로 돌면 레지스탕스 재료는 나오지 않습니다. 각각 30개이고 한 번만 모으면 됩니다.','레지스탕스 재료는 해당 단계의 퀘스트를 받아 둔 동안 모으는 것이므로, 레지스탕스를 그 단계까지 올려 두고 아니마 빛을 모으는 편이 좋습니다.'))+
 st('4. 고대의 무기: 두 번째 무기부터 겹치기',ul('첫 무기는 6단계까지 순서대로 진행합니다. 7단계 퀘스트 4개는 6단계를 마쳐야 처음 열립니다.','첫 무기가 7단계에 들어가면 두 번째 무기를 4단계(황도 12문서)에 맞춥니다. 던전 10곳이 겹칩니다. 우두머리를 잡을 때 두 번째 무기(아트마)를 장착하면 둘 다 인정됩니다.','7단계 던전은 재료만 얻으면 되므로, 6단계나 8단계에 있는 다른 무기로 우두머리를 잡으면 빛도 함께 채웁니다.','6단계 빛 모으기를 아니마 2단계의 레벨 50 던전 6곳과 겹칠 수도 있습니다. 던전 안에서는 직업을 바꿀 수 없으니 두 무기가 같은 직업이어야 합니다. 우두머리는 고대의 무기로 잡고, 나갈 때 아니마 웨폰을 장착합니다.','"수수께끼의 지도" 퀘스트는 알렉산드라이트를 얻기에 좋지만, "엄마의 마음, 아들의 소원"을 받거나 완료할 때는 포기해야 합니다.'))+
 st('5. 한 번에 여러 칸 채우는 던전',`<p>누르면 해당 단계에도 함께 체크됩니다. 황도 12문서는 지금 진행 중인 권만 인정됩니다.</p>${ul('황도 12문서: 마지막 우두머리를 잡을 때 아트마 무기를 장착합니다.','아니마 2단계: 나가기 직전에 아니마 웨폰으로 바꿉니다. 정해진 순서의 던전일 때만 인정됩니다.','고대의 무기 7단계: 장착은 필요 없고, 퀘스트만 재료를 모으는 단계면 됩니다.','황도 12문서와 아니마가 함께 겹치면 두 무기가 같은 직업이어야 합니다.')}<table class="lt lap">${L.map(([d,a])=>`<tr><td>${d}</td><td><span class="tags">${a.map(x=>tagBtn(d,x)).join('')}</span></td></tr>`).join('')}</table>`)}
function gearPage(t){if(!D.gear||!D.relics)return `<div class="band">${head('relics',t)}<p class="empty">${D.err?'목록을 불러오지 못했습니다. 새로고침해 주세요.':'목록을 불러오는 중입니다.'}</p></div>`;
 const tip=canEdit('relics')?'<p class="cnt">칸을 누르면 그 단계까지 한 번에 채워집니다. 마지막으로 찬 칸을 다시 누르면 한 단계 내려갑니다. 무기 목록에도 함께 표시됩니다.</p>':'';
 const top=(s,i)=>exh(ALLEX[s.ex],...gcnt(s),'',s.n,'g'+i),s=gears()[gv];let h;
 if(gv==='tip')h=tipHtml(t);
 else if(!s)h=head('relics',t)+gearPick()+tip+gears().map((s,i)=>`<section>${top(s,i)}${isFold('g'+i,...gcnt(s))?'':gridHtml(s,i)}${s.steps.length?`<p><button class="btn" data-g="${i}">${s.n} 단계와 재료 보기</button></p>`:''}</section>`).join('');
 else h=head('relics',t)+gearPick()+`<section style="margin-top:18px">${top(s,gv)}${tip}${isFold('g'+gv,...gcnt(s))?'':gridHtml(s,gv)}</section>`+(s.steps.length?`<div class="tools"><select id="unit" aria-label="재료 계산 기준">${opt('all','재료: 남은 무기 전부',unit)}${opt('one','재료: 무기 1개',unit)}</select></div>`:'<p class="empty">팬텀 웨폰은 원본 시트에 없어 단계 설명과 재료가 아직 없습니다.</p>')+
  s.steps.map((t,i)=>{const L=D.gear.light[t.light],all=t.chk.flatMap(c=>c[1].map(x=>x[0]));return `<section class="step" id="st${i}"><h3><b>${i}. ${t.t}</b><span>${t.m<0?'':`완성: ${s.rows[t.m]}`}${t.s?`${t.m<0?'':' · '}시작: ${t.s}`:''}</span></h3>${t.q.length?`<ul>${t.q.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:''}${t.book?`${booksHtml()}`:''}${t.eq?`<p class="tip"><b>장착 조건</b> ${t.eq}</p>`:''}${t.tip?`<p class="tip"><b>함께 하기</b> ${t.tip}</p>`:''}${matsHtml(s,t)}${t.chk.map(c=>{const d=c[1].filter(x=>S.steps[x[0]]).length,m=c[1].length,f=c[1][0][0],fa=t.once?m:d,def=t.once&&onceDone(s,t)?1:0;return `<h4>${c[0]} ${d} / ${m}${foldBtn(f,fa,m,c[0],def)}</h4>${isFold(f,fa,m,def)?'':c[2]?`<div class="cuts">${c[2].map((w,i)=>{const a=c[2].slice(0,i).reduce((x,y)=>x+y,0);return `<div class="list" style="--n:${w}">${c[1].slice(a,a+w).map(x=>chk('steps',...x)).join('')}</div>`}).join('')}</div>`:`<div class="list">${c[1].map(x=>chk('steps',...x)).join('')}</div>`}`}).join('')}${all.length&&!t.once?`<p>${wipe('steps',all,'다음 무기를 위해 체크 비우기')}</p>`:''}${L?`<p>${L[0]}</p><table class="lt">${L[1].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>${L[2]&&t.m===5?`<h4>지금까지 모은 빛 확인 문구</h4><table class="lt two2">${L[2].map(r=>`<tr><td>${n(r[0])}</td><td>${r[1]}</td></tr>`).join('')}</table>`:''}`:''}</section>`}).join('');
 return `<div class="band ach">${gearSide()}<div>${h}${CREDIT}</div></div>`}
/* 황도 12문서: zodiac.json = zones [이름, 지도 배율], books [이름, 처치, 던전, 돌발, 의뢰] */
const zids=b=>b.slice(1).flat().map(x=>x[0]),zdone=b=>zids(b).filter(i=>S.zodiac[i]).length;
const ZO=['동부 라노시아','서부 라노시아','고지 라노시아','외지 라노시아','검은장막 숲 중부삼림','검은장막 숲 동부삼림','검은장막 숲 남부삼림','검은장막 숲 북부삼림','서부 다날란','동부 다날란','남부 다날란','북부 다날란','커르다스 중앙고지','모르도나'];
const zrow=(id,main,sub,pin='',c='')=>`<div class="row z"><button class="box" data-k="zodiac" data-id="${id}" aria-pressed="${!!S.zodiac[id]}" aria-label="${esc(main)}" ${canEdit('zodiac')?'':'disabled'}>${tick}</button><span class="pin ${c}" aria-hidden="true">${pin}</span><span><b>${esc(main)}</b><small>${esc(sub)}</small></span></div>`;
const zcnt=(b,i)=>`${b[i].filter(x=>S.zodiac[x[0]]).length} / ${b[i].length}`;
const booksHtml=()=>D.zodiac?`<div class="bars">${books().map((b,i)=>`<a href="#relics" data-book="${i+1}"><h3>${b[0]}</h3><b>${zdone(b)}<small> / 19</small></b><span class="bar"><i style="width:${pct([zdone(b),19])}%"></i></span><small style="grid-column:1/-1">처치 ${zcnt(b,1)} · 던전 ${zcnt(b,2)} · 돌발 ${zcnt(b,3)} · 의뢰 ${zcnt(b,4)}</small></a>`).join('')}</div><p class="zh">${wipe('zodiac',books().flatMap(zids),'다음 무기를 위해 9권 모두 비우기')}</p>`:'';
function zodiacPage(t){if(!D.zodiac)return `<div class="band">${head('relics',t)}<p class="empty">${D.err?'목록을 불러오지 못했습니다. 새로고침해 주세요.':'목록을 불러오는 중입니다.'}</p></div>`;
 const B=D.zodiac.books,Z=D.zodiac.zones,b=B[gv.slice(1)-1];
 const cnt=zcnt;let h;
 if(!b)h=`<p>모르도나 그주사나에게 권당 시학 100개로 바꿉니다. 같은 속성은 앞 권을 끝내야 다음 권을 살 수 있고, 다른 속성끼리는 번갈아 해도 됩니다.</p>${booksHtml()}`;
 else h=`<section style="margin-top:18px"><div class="exh"><h3>${b[0]}</h3><span>${zdone(b)} / 19 (${pct([zdone(b),19])}%)</span>${bar(zdone(b),19)}</div><p class="cnt">처치 ${cnt(b,1)} · 던전 ${cnt(b,2)} · 돌발 ${cnt(b,3)} · 의뢰 ${cnt(b,4)}. 동그란 번호는 처치 대상, 네모난 번호는 돌발 임무입니다. 좌표는 대략적인 위치입니다.</p><div class="zh">${wipe('zodiac',zids(b),'이 권 비우기')}</div></section><section><h3>던전</h3><div class="list">${b[2].map(d=>zrow(d[0],d[1],'마지막 우두머리: '+d[2],'던','l')).join('')}</div></section><div class="zones">`+
  ZO.map(zn=>{const zi=Z.findIndex(z=>z[0]===zn),m=b[1].filter(x=>x[2]===zi),f=b[3].filter(x=>x[2]===zi),l=b[4].filter(x=>x[2]===zn);if(!m.length&&!f.length&&!l.length)return'';
   const at=x=>`left:${(x[3]-1)/41*Z[zi][1]}%;top:${(x[4]-1)/41*Z[zi][1]}%`,ok=x=>S.zodiac[x[0]]?' ok':'';let i=0;const pins=[...m.map(x=>[x,'']),...f.map(x=>[x,'f'])].map(([x,c])=>[x,c,++i]);
   return `<section class="zone"><h3>${zn}</h3><div class="map"><img src="img/map-${zi}.webp" alt="${zn} 지도" loading="lazy" width="900" height="900">${pins.map(([x,c,i])=>`<span class="pin ${c}${ok(x)}" style="${at(x)}" title="${esc(x[1])}">${i}</span>`).join('')}</div><div>${pins.map(([x,c,i])=>zrow(x[0],x[1],c?`돌발 레벨 ${x[5]} (${x[3]}, ${x[4]})${x[6]?' · '+x[6]:''}`:`3마리 처치 · ${x[5]} (${x[3]}, ${x[4]})`,i,c)).join('')}${l.map(x=>zrow(x[0],x[1],`의뢰 레벨 ${x[4]} · ${x[3]}에서 받기`,'의','l')).join('')}</div></section>`}).join('')+'</div>';
 return `<div class="band ach">${gearSide()}<div>${head('relics',t)}${gearPick()}<section style="margin-top:18px">${exh(ALLEX[0],...stat('zodiac'),'','고대의 무기 4단계: 황도 12문서')}</section>${got.zodiac?'':`<p class="cnt">${waitMsg()}</p>`}${h}<p class="cnt" style="margin:28px 0 0">목록과 이름은 게임 데이터, 좌표는 ZodiacBuddy와 FFXIV Teamcraft 자료입니다. 구성은 세피르@모그리 님의 황도 12문서 시트를 참고했습니다.</p></div></div>`}
/* 우호부족 오늘의 추천 루트. 사용자의 114일 계획표 규칙: 하루 12건, 부족당 3건, 가장 적은 일수로 끝나게 배정.
   route 문서: day(한국 날짜), 부족 id = '단계:우호도'(그날 시작 값), n_id = 오늘 누른 칸 수. 단계는 tribes 문서가 기준 */
const RORD='gnath vanu moogle namazu kojin ananta pixie qitari dwarf arkasodara omicron loporrit pelupelu mamool yok'.split(' ');
const CAP=[0,150,360,510,720,990,1320,1730],GAIN={gnath:70,vanu:50,moogle:50},gain=i=>GAIN[i]||60,kst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);
/* s칸 진행: 상한이 차면 다음 칸은 단계 퀘스트 */
function walk(id,r,v,s){let c=0;while(s-->0&&r<8){if(v>=CAP[r]){r++;v=0}else{v=Math.min(CAP[r],v+gain(id));c++}}return{r,v,c}}
function need(id,r,v){let c=0;for(;r<8;r++,v=0)c+=Math.ceil(Math.max(0,CAP[r]-v)/gain(id));return c}
function route(){if(!got.tribes||!got.route)return null;const R=S.route,day=kst(),fresh=R.day===day,A=[];
 for(const id of RORD){const t=tAll.find(t=>t[0]===id),L=Math.max(lvl(t),t[4]);let[r,v]=String(R[id]||'').split(':').map(Number),s=+R['n_'+id]||0;if(!r||!(v>-999)){r=L;v=0;s=0}
  let w=walk(id,r,v,s);if(w.r!==L){if(L===w.r+1&&w.v>=CAP[w.r])s++;else{r=L;v=0;s=0}w=walk(id,r,v,s)}
  if(!fresh){r=w.r;v=w.v;s=0;w={r,v,c:0}}A.push({id,t,r,v,s,w,k:w.c,n:need(id,r,v)})}
 const T=Math.max(Math.ceil(sum(A,a=>a.n)/12),...A.map(a=>Math.ceil(a.n/3)));let left=12-sum(A,a=>a.k);
 const give=(a,to)=>{const x=Math.min(to-a.k,left);if(x>0){a.k+=x;left-=x}};
 for(const a of A)give(a,Math.min(3,a.n-3*(T-1)));for(const a of A)give(a,Math.min(3,a.n));
 for(const a of A){a.g=[];let{r,v}=a,c=0;while(r<8){if(v>=CAP[r]){r++;v=0;a.g.push(RANK[r]+' 승급')}else if(c<a.k){v=Math.min(CAP[r],v+gain(a.id));a.g.push(++c+'건')}else break}}
 return{day,T,A,list:A.filter(a=>a.g.length)}}
function saveRoute(q,id,o){const x={day:q.day};for(const a of q.A){x[a.id]=a.r+':'+a.v;x['n_'+a.id]=a.s}Object.assign(x,o);const old={},t=tAll.find(t=>t[0]===id),L=S.tribes[id]||0;for(const k in x)old[k]=S.route[k]??0;
 const[r,v]=x[id].split(':').map(Number),l=walk(id,r,v,x['n_'+id]).r;saveAll('route',x);if(l!==L)save('tribes',id,l);return()=>{saveAll('route',old);if(l!==L)save('tribes',id,L)}}
let fixOpen=false;
function routeHtml(mini){const q=route();if(!q)return'';const ed=canEdit('route')&&canEdit('tribes'),did=q.list.filter(a=>a.s>=a.g.length).length,tot=q.list.length,all=did===tot;
 if(!q.list.length)return `<section class="step today"><h3><b>${mini?'우호부족':'오늘의 추천 루트'}</b></h3><p>모든 우호부족을 끝까지 올렸습니다.</p></section>`;
 const end=new Date(Date.parse(q.day)+(q.T-1)*864e5).toISOString().slice(0,10),ally=TRIBES.filter((z,i)=>i&&i!==3&&z[1].every(t=>q.A.find(a=>a.id===t[0]).w.r===8)&&z[1].some(t=>q.A.find(a=>a.id===t[0]).r<8));
 return `<section class="step today"><h3><b>${mini?'우호부족':'오늘의 추천 루트'}</b><span>매일 하면 ${end} 완료</span><strong>${did} / ${tot}</strong></h3>`+
 `<div class="rts">`+q.list.map(a=>{const on=a.s>=a.g.length,g=[];for(const x of a.g)if(/승급/.test(x))g.push(`<b>${x}</b>`);else if(typeof g.at(-1)==='number')g[g.length-1]++;else g.push(1);
  return `<div class="rt${on?' on':''}"><button class="box" data-r="${a.id}" aria-pressed="${on}" aria-label="${a.t[1]}" ${ed?'':'disabled'}>${tick}</button><i style="background-position:${TI.indexOf(a.id)/19*100}% 0"></i><span><strong>${a.t[1]}</strong> <em>${g.map(x=>typeof x==='number'?x+'건':x).join(' → ')}</em><small>${RANK[a.w.r]}${a.w.r<8?` ${n(Math.max(0,a.w.v))}/${n(CAP[a.w.r])}`:' 완료'}</small></span></div>`}).join('')+`</div>`+
 ally.map(z=>`<p class="tip"><b>${z[0]}</b>3개 부족을 모두 마쳤습니다. 오늘 연합 퀘스트를 진행하세요.</p>`).join('')+
 (all?`<p class="tip"><b>오늘 끝</b>한국 시간 0시가 지나면 다음 루트로 바뀝니다.</p>`:'')+
 (ed&&!mini?`<p class="fixbar"><button class="fold" data-fix aria-expanded="${fixOpen}">게임 수치와 맞추기 ${fixOpen?'▲':'▼'}</button><span>일부만 했을 경우 체크 없이 여기에 우호도를 기재</span></p>`+(fixOpen?`<p class="cnt">단계는 아래 바에서 바꾸고, 우호도 숫자는 여기에 적으면 추천이 다시 계산됩니다.</p><div class="fix">${q.A.filter(a=>a.w.r<8).map(a=>`<label><b>${a.t[1]}</b><span>${RANK[a.w.r]}</span><input type="number" inputmode="numeric" min="0" max="${CAP[a.w.r]}" data-rep="${a.id}" value="${Math.max(0,a.w.v)}"><span>/ ${n(CAP[a.w.r])}</span></label>`).join('')}</div>`:''):'')+`</section>`}
function routeClick(b){if(b.dataset.fix!==undefined){fixOpen=!fixOpen;render();return true}const id=b.dataset.r;if(!id)return false;if(!canEdit('route')||!canEdit('tribes'))return true;
 const q=route(),a=q.A.find(a=>a.id===id),s=a.s>=a.g.length?0:a.g.length,u=saveRoute(q,id,{['n_'+id]:s});say(`${a.t[1]}: ${s?'오늘 완료':'체크 해제'}`,u);return true}
/* 숫자를 고치면 오늘 한 건수는 유지한 채 시작 값을 거꾸로 맞춤 */
$('view').addEventListener('change',e=>{const id=e.target.dataset.rep;if(!id||!canEdit('route')||!canEdit('tribes'))return;const q=route(),a=q.A.find(a=>a.id===id),v=Math.max(0,Math.min(CAP[a.w.r],Math.round(+e.target.value||0))),c=a.r===a.w.r?a.w.c:0;
 const u=saveRoute(q,id,{[id]:a.w.r+':'+(v-c*gain(id)),['n_'+id]:c});say(`${a.t[1]}: ${RANK[a.w.r]} ${n(v)}`,u)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
/*! 메뉴 아이콘: Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (CC BY 4.0) Copyright 2024 Fonticons, Inc. */
const NAVI={"cards": ["0 0 576 512", "M264.5 5.2c14.9-6.9 32.1-6.9 47 0l218.6 101c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L45.9 149.8C37.4 145.8 32 137.3 32 128s5.4-17.9 13.9-21.8L264.5 5.2zM476.9 209.6l53.2 24.6c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L45.9 277.8C37.4 273.8 32 265.3 32 256s5.4-17.9 13.9-21.8l53.2-24.6 152 70.2c23.4 10.8 50.4 10.8 73.8 0l152-70.2zm-152 198.2l152-70.2 53.2 24.6c8.5 3.9 13.9 12.4 13.9 21.8s-5.4 17.9-13.9 21.8l-218.6 101c-14.9 6.9-32.1 6.9-47 0L45.9 405.8C37.4 401.8 32 393.3 32 384s5.4-17.9 13.9-21.8l53.2-24.6 152 70.2c23.4 10.8 50.4 10.8 73.8 0z"], "fish": ["0 0 576 512", "M180.5 141.5C219.7 108.5 272.6 80 336 80s116.3 28.5 155.5 61.5c39.1 33 66.9 72.4 81 99.8c4.7 9.2 4.7 20.1 0 29.3c-14.1 27.4-41.9 66.8-81 99.8C452.3 403.5 399.4 432 336 432s-116.3-28.5-155.5-61.5c-16.2-13.7-30.5-28.5-42.7-43.1L48.1 379.6c-12.5 7.3-28.4 5.3-38.7-4.9S-3 348.7 4.2 336.1L50 256 4.2 175.9c-7.2-12.6-5-28.4 5.3-38.6s26.1-12.2 38.7-4.9l89.7 52.3c12.2-14.6 26.5-29.4 42.7-43.1zM448 256a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"], "hunt": ["0 0 640 512", "M352 124.5l-51.9-13c-6.5-1.6-11.3-7.1-12-13.8s2.8-13.1 8.7-16.1l40.8-20.4L294.4 28.8c-5.5-4.1-7.8-11.3-5.6-17.9S297.1 0 304 0L416 0l32 0 16 0c30.2 0 58.7 14.2 76.8 38.4l57.6 76.8c6.2 8.3 9.6 18.4 9.6 28.8c0 26.5-21.5 48-48 48l-21.5 0c-17 0-33.3-6.7-45.3-18.7L480 160l-32 0 0 21.5c0 24.8 12.8 47.9 33.8 61.1l106.6 66.6c32.1 20.1 51.6 55.2 51.6 93.1C640 462.9 590.9 512 530.2 512L496 512l-64 0L32.3 512c-3.3 0-6.6-.4-9.6-1.4C13.5 507.8 6 501 2.4 492.1C1 488.7 .2 485.2 0 481.4c-.2-3.7 .3-7.3 1.3-10.7c2.8-9.2 9.6-16.7 18.6-20.4c3-1.2 6.2-2 9.5-2.2L433.3 412c8.3-.7 14.7-7.7 14.7-16.1c0-4.3-1.7-8.4-4.7-11.4l-44.4-44.4c-30-30-46.9-70.7-46.9-113.1l0-45.5 0-57zM512 72.3c0-.1 0-.2 0-.3s0-.2 0-.3l0 .6zm-1.3 7.4L464.3 68.1c-.2 1.3-.3 2.6-.3 3.9c0 13.3 10.7 24 24 24c10.6 0 19.5-6.8 22.7-16.3zM130.9 116.5c16.3-14.5 40.4-16.2 58.5-4.1l130.6 87 0 27.5c0 32.8 8.4 64.8 24 93l-232 0c-6.7 0-12.7-4.2-15-10.4s-.5-13.3 4.6-17.7L171 232.3 18.4 255.8c-7 1.1-13.9-2.6-16.9-9s-1.5-14.1 3.8-18.8L130.9 116.5z"], "home": ["0 0 576 512", "M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z"], "achievements": ["0 0 576 512", "M400 0L176 0c-26.5 0-48.1 21.8-47.1 48.2c.2 5.3 .4 10.6 .7 15.8L24 64C10.7 64 0 74.7 0 88c0 92.6 33.5 157 78.5 200.7c44.3 43.1 98.3 64.8 138.1 75.8c23.4 6.5 39.4 26 39.4 45.6c0 20.9-17 37.9-37.9 37.9L192 448c-17.7 0-32 14.3-32 32s14.3 32 32 32l192 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-26.1 0C337 448 320 431 320 410.1c0-19.6 15.9-39.2 39.4-45.6c39.9-11 93.9-32.7 138.2-75.8C542.5 245 576 180.6 576 88c0-13.3-10.7-24-24-24L446.4 64c.3-5.2 .5-10.4 .7-15.8C448.1 21.8 426.5 0 400 0zM48.9 112l84.4 0c9.1 90.1 29.2 150.3 51.9 190.6c-24.9-11-50.8-26.5-73.2-48.3c-32-31.1-58-76-63-142.3zM464.1 254.3c-22.4 21.8-48.3 37.3-73.2 48.3c22.7-40.3 42.8-100.5 51.9-190.6l84.4 0c-5.1 66.3-31.1 111.2-63 142.3z"], "items": ["0 0 576 512", "M448 238.1l0-78.1 16 0 9.8 19.6c12.5 25.1 42.2 36.4 68.3 26c20.5-8.2 33.9-28 33.9-50.1L576 80c0-19.1-8.4-36.3-21.7-48l5.7 0c8.8 0 16-7.2 16-16s-7.2-16-16-16L480 0 448 0C377.3 0 320 57.3 320 128l-96 0-20.8 0-54.4 0c-30.7 0-57.6 16.3-72.5 40.8C33.2 174.5 0 211.4 0 256l0 56c0 13.3 10.7 24 24 24s24-10.7 24-24l0-56c0-13.4 6.6-25.2 16.7-32.5c1.6 13 6.3 25.4 13.6 36.4l28.2 42.4c8.3 12.4 6.4 28.7-1.2 41.6c-16.5 28-20.6 62.2-10 93.9l17.5 52.4c4.4 13.1 16.6 21.9 30.4 21.9l33.7 0c21.8 0 37.3-21.4 30.4-42.1l-20.8-62.5c-2.1-6.4-.5-13.4 4.3-18.2l12.7-12.7c13.2-13.2 20.6-31.1 20.6-49.7c0-2.3-.1-4.6-.3-6.9l84 24c4.1 1.2 8.2 2.1 12.3 2.8L320 480c0 17.7 14.3 32 32 32l32 0c17.7 0 32-14.3 32-32l0-164.3c19.2-19.2 31.5-45.7 32-75.7c0 0 0 0 0 0l0-1.9zM496 64a16 16 0 1 1 0 32 16 16 0 1 1 0-32z"], "orchestrions": ["0 0 512 512", "M499.1 6.3c8.1 6 12.9 15.6 12.9 25.7l0 72 0 264c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6L448 147 192 223.8 192 432c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6L128 200l0-72c0-14.1 9.3-26.6 22.8-30.7l320-96c9.7-2.9 20.2-1.1 28.3 5z"], "relics": ["0 0 512 512", "M256 0c4.6 0 9.2 1 13.4 2.9L457.7 82.8c22 9.3 38.4 31 38.3 57.2c-.5 99.2-41.3 280.7-213.6 363.2c-16.7 8-36.1 8-52.8 0C57.3 420.7 16.5 239.2 16 140c-.1-26.2 16.3-47.9 38.3-57.2L242.7 2.9C246.8 1 251.4 0 256 0zm0 66.8l0 378.1C394 378 431.1 230.1 432 141.4L256 66.8s0 0 0 0z"], "quests": ["0 0 448 512", "M96 0C43 0 0 43 0 96L0 416c0 53 43 96 96 96l288 0 32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-64c17.7 0 32-14.3 32-32l0-320c0-17.7-14.3-32-32-32L384 0 96 0zm0 384l256 0 0 64L96 448c-17.7 0-32-14.3-32-32s14.3-32 32-32zm32-240c0-8.8 7.2-16 16-16l192 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-192 0c-8.8 0-16-7.2-16-16zm16 48l192 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-192 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z"], "mentor": ["0 0 576 512", "M309 106c11.4-7 19-19.7 19-34c0-22.1-17.9-40-40-40s-40 17.9-40 40c0 14.4 7.6 27 19 34L209.7 220.6c-9.1 18.2-32.7 23.4-48.6 10.7L72 160c5-6.7 8-15 8-24c0-22.1-17.9-40-40-40S0 113.9 0 136s17.9 40 40 40c.2 0 .5 0 .7 0L86.4 427.4c5.5 30.4 32 52.6 63 52.6l277.2 0c30.9 0 57.4-22.1 63-52.6L535.3 176c.2 0 .5 0 .7 0c22.1 0 40-17.9 40-40s-17.9-40-40-40s-40 17.9-40 40c0 9 3 17.3 8 24l-89.1 71.3c-15.9 12.7-39.5 7.5-48.6-10.7L309 106z"], "memo": ["0 0 448 512", "M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l224 0 0-112c0-26.5 21.5-48 48-48l112 0 0-224c0-35.3-28.7-64-64-64L64 32zM448 352l-45.3 0L336 352c-8.8 0-16 7.2-16 16l0 66.7 0 45.3 32-32 64-64 32-32z"], "tribes": ["0 0 512 512", "M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM164.1 325.5C182 346.2 212.6 368 256 368s74-21.8 91.9-42.5c5.8-6.7 15.9-7.4 22.6-1.6s7.4 15.9 1.6 22.6C349.8 372.1 311.1 400 256 400s-93.8-27.9-116.1-53.5c-5.8-6.7-5.1-16.8 1.6-22.6s16.8-5.1 22.6 1.6zM144.4 208a32 32 0 1 1 64 0 32 32 0 1 1 -64 0zm192-32a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"], "character": ["0 0 448 512", "M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512l388.6 0c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304l-91.4 0z"]};
/* 메인의 카드 (일본 서버, 한국과 일본은 같은 시각). data/events.json = fl 전장 {base 순서의 첫날, order 8일 순환, check 이 날부터는 순서가 바뀔 수 있음}, ev 디데이 [이름, 시작, 끝, 링크, 그림 글자] */
const FL=[['제압전','외곽 유적지대'],['쟁탈전','봉인된 바위섬'],['쇄빙전','영광의 평원'],['계절끝 합전','온살 하카이르'],['연습전','워코 치테']],FLAG=["0 0 448 512", "M64 32C64 14.3 49.7 0 32 0S0 14.3 0 32L0 64 0 368 0 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 64.3-16.1c41.1-10.3 84.6-5.5 122.5 13.4c44.2 22.1 95.5 24.8 141.7 7.4l34.7-13c12.5-4.7 20.8-16.6 20.8-30l0-247.7c0-23-24.2-38-44.8-27.7l-9.6 4.8c-46.3 23.2-100.8 23.2-147.1 0c-35.1-17.6-75.4-22-113.5-12.5L64 48l0-16z"];
const dn=s=>Date.parse(s.slice(0,10))/864e5,md=s=>+s.slice(5,7)+'/'+ +s.slice(8,10)+s.slice(10);
const ico=v=>`<svg viewBox="${v[0]}" aria-hidden="true"><path d="${v[1]}"/></svg>`;
function questCard(){if(!got.quests)return'';const z=QUESTS.find(z=>z[1].some(q=>!S.quests[q[0]])),h=ico(NAVI.quests)+'<small>필드 퀘스트</small>';if(!z)return `<div class="tc">${h}<strong>모두 완료</strong></div>`;
 const q=z[1].find(q=>!S.quests[q[0]]);return `<a class="tc" href="#quests">${h}<strong>${esc(q[1])}</strong><em>${z[0]} ${z[1].filter(q=>S.quests[q[0]]).length} / ${z[1].length}</em></a>`}
function flCard(){if(!D.events)return'';const f=D.events.fl,d=dn(kst()),at=d=>f.order[(((d-dn(f.base))%8)+8)%8],i=at(d);return `<div class="tc f${i}">${ico(FLAG)}<small>오늘의 전장</small><strong>${FL[i][1]}</strong><em>${FL[i][0]}${d>=dn(f.check)?' (예상)':''}</em></div>`}
/* 만드는 중인 무기 가운데 완성까지 남은 단계가 가장 적은 것과, 지금 모을 것 하나. 재료 정보가 없는 시리즈(팬텀)는 뺌 */
function gearNow(){if(!D.gear||!D.relics)return null;let best=null;gears().forEach((s,si)=>{if(!s.steps.length)return;D.gear.jobs.forEach((J,j)=>{let top=-1;s.g.forEach((r,i)=>{if(r[j]&&mine(r[j]))top=i});const left=s.g.length-1-top;if(top<0||!left)return;const t=s.steps.filter(t=>t.m>top).sort((a,b)=>a.m-b.m)[0];if(t&&(!best||left<best.left))best={s,si,job:J[0],left,t}})});
 if(!best)return{};const t=best.t,par=new Set(t.mats.map(x=>x[6]).filter(Boolean));let w='';
 for(const[id,name,per,,,,of,fix]of t.mats){if(par.has(id))continue;const p=of&&t.mats.find(x=>x[0]===of),need=fix?onceDone(s,t)?0:fix:p?per*Math.max(0,p[2]-own1(of)):per;if(own1(id)<need){w=`${name} ${own1(id)}/${need}`;break}}
 if(!w)for(const c of t.chk){const x=c[1].find(x=>!S.steps[x[0]]);if(x){w=x[1];break}}
 if(!w&&t.book&&stat('zodiac')&&stat('zodiac')[0]<stat('zodiac')[1])w='황도 12문서 '+stat('zodiac').join('/');
 return{...best,w:w||(t.light?'빛 모으기':t.mats.length||t.chk.length||t.book?'재료 완료, 제작하기':t.t)}}
function gearCard(){const g=gearNow();if(!g)return'';const h=ico(NAVI.relics)+'<small>고대무기</small>';return g.s?`<a class="tc" href="#relics" data-gear="${g.si}">${h}<strong>${g.s.n}</strong><em>${g.job} · ${g.s.rows[g.t.m]} 단계</em><em class="go">${esc(g.w)}</em></a>`:`<a class="tc" href="#relics" data-gear="">${h}<strong>시작 전</strong><em>만들 무기를 골라 체크해 주세요</em></a>`}
$('view').addEventListener('click',e=>{const a=e.target.closest('[data-gear]');if(a)gv=a.dataset.gear});
const todayCards=()=>`<div class="tcs">${flCard()}${questCard()}${gearCard()}</div>`;
/* 주간 할일. 패션체크 정보는 auto.json의 fc {start 채점 시작, end 끝, theme 주제, picks 추천 장비 [부위, 힌트, {ja, ko, how 입수 방법, market 장터 거래, gil [shop 또는 again(예전 보상 재구매), 가격, [위치]]}], link 출처}, 시각은 한국 시간.
   체크는 progress.json의 weekly {항목: 체크한 날이나 주의 시작일}. 초기화 시각이 지나면 시작일이 달라져 저절로 풀림 */
let FC=null;
const kstNow=()=>new Date(Date.now()+324e5).toISOString().slice(0,16).replace('T',' ');
/* 체크 항목의 처음 값: [기록 이름, 화면 이름, 풀리는 때]. 홈페이지의 연필 버튼(항목 편집)으로 바꾸면 progress.json의 todo {daily, weekly(전투), etc(비전투)}가 이것 대신 쓰임 */
const TODO={
daily:[['mini','골드 소서 일일 복권','d0'],['map','보물 지도 채집','d0'],['squad','모험가 소대','d5'],['venture','집사 수행','d0']],
weekly:[['tails','쿠로의 공상 수첩','t17'],['faux','총당님의 환상반','t17'],['hunt','주간 B급 마물 수배서','t17'],['squadweek','소대 주간 임무','t17']],
etc:[['doma','도마 도읍지','t17'],['custom','단골 거래','t17'],['island','무인도 공방','t17'],['jumbo','골드 소서 주간 복권','s21'],['leve','길드 의뢰','p14']]};
/* 풀리는 때(한국 시간): [화면 글씨, 시, 요일(0 일요일 ~ 6 토요일)], 또는 [화면 글씨, 0, null, 체크한 날부터 며칠] */
const KIND={d0:['매일 0시에 풀림',0],d5:['매일 5시에 풀림',5],t17:['화요일 17시에 풀림',17,2],s21:['토요일 21시에 풀림',21,6],p7:['체크하고 7일 뒤 풀림',0,null,7],p14:['체크하고 14일 뒤 풀림',0,null,14]};
/* 이름 옆 괄호에 넣는 짧은 글씨 */
const AT={d0:'매일 0시',d5:'매일 5시',t17:'화 17시',s21:'토 21시',p7:'7일마다',p14:'14일마다'};
const todo=g=>Array.isArray(S.todo[g])?S.todo[g].filter(t=>Array.isArray(t)&&KIND[t[2]]):TODO[g];
const kindOf=k=>{for(const g in TODO)for(const t of todo(g))if(t[0]===k)return t[2];return't17'};
/* 지금이 속한 날이나 주의 시작일. 체크하면 이 날짜를 적고, 시각은 남기지 않음 */
const since=k=>{const[,h,w]=KIND[kindOf(k)];let d=Math.floor((Date.now()+324e5-h*36e5)/864e5);if(w!=null)d-=(d+11-w)%7;return new Date(d*864e5).toISOString().slice(0,10)};
const freeOn=k=>new Date((dn(S.weekly[k])+KIND[kindOf(k)][3])*864e5).toISOString().slice(0,10);
const wkStart=()=>since('fc'),ticked=k=>!!S.weekly[k]&&(KIND[kindOf(k)][3]?freeOn(k)>kst():S.weekly[k]===since(k));
const WD='일월화수목금토',mdw=s=>`${+s.slice(5,7)}/${+s.slice(8,10)}(${WD[new Date(s.slice(0,10)).getUTCDay()]}) ${s.slice(11)}`;
const fcBuy=x=>[x.how,'market'in x&&(x.market?'장터 구매 가능':'장터 불가'),x.gil?x.gil[0]==='shop'?`상점 ${n(x.gil[1])}길${x.gil[2].length?` (${x.gil[2].join(', ')} 등)`:''}`:`받은 적 있으면 ${n(x.gil[1])}길 재구매`:x.gil===0&&'상점 없음'].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join(' · ');
const SHIRT=["0 0 640 512","M211.8 0c7.8 0 14.3 5.7 16.7 13.2C240.8 51.9 277.1 80 320 80s79.2-28.1 91.5-66.8C413.9 5.7 420.4 0 428.2 0l12.600 0c22.500 0 44.200 7.900 61.500 22.300L628.500 127.400c6.600 5.500 10.700 13.500 11.400 22.100s-2.100 17.100-7.800 23.600l-56 64c-11.400 13.100-31.200 14.600-44.600 3.500L480 197.700 480 448c0 35.300-28.700 64-64 64l-192 0c-35.300 0-64-28.700-64-64l0-250.300-51.500 42.900c-13.300 11.100-33.100 9.600-44.600-3.500l-56-64c-5.700-6.500-8.500-15-7.800-23.600s4.800-16.600 11.400-22.100L137.700 22.300C155 7.900 176.700 0 199.200 0l12.600 0z"];
const SWORDS=["0 0 512 512","M468 44L460 95L185 369L226 410L197 440L151 395L109 437L106 460L82 484L28 430L52 406L75 403L117 361L72 315L102 286L143 327L417 52zM44 44L95 52L369 327L410 286L440 315L395 361L437 403L460 406L484 430L430 484L406 460L403 437L361 395L315 440L286 410L327 369L52 95z"];
let tdEdit=false;
const chips=g=>tdEdit?todo(g).map(([k,l,m])=>`<div class="rt te" data-g2="${g}" data-id2="${esc(k)}"><input data-te="name" value="${esc(l)}" maxlength="40" autocomplete="off" aria-label="항목 이름"><select data-te="kind" aria-label="${esc(l)} 풀리는 때">${Object.entries(KIND).map(([v,x])=>`<option value="${v}"${v===m?' selected':''}>${x[0]}</option>`).join('')}</select><button class="fold" data-td="del" aria-label="${esc(l)} 삭제">삭제</button></div>`).join('')+`<button class="fold" data-td="add" data-g2="${g}">+ 항목 추가</button>`:
 todo(g).map(([k,l,m])=>{const on=ticked(k);return `<div class="rt${on?' on':''}"><button class="box" data-wk="${esc(k)}" aria-pressed="${on}" aria-label="${esc(l)}" ${canEdit('weekly')?'':'disabled'}>${tick}</button><span><strong>${esc(l)}</strong> <small class="at">(${on&&KIND[m][3]?md(freeOn(k)):AT[m]})</small></span></div>`}).join('');
const todoCard=(i,t,g)=>tdEdit||todo(g).length?`<div class="tc td">${ico(i)}<small>${t}</small>${chips(g)}</div>`:'';
const PEN=["0 0 512 512","M362.7 19.3L314.3 67.7 444.3 197.7l48.4-48.4c25-25 25-65.5 0-90.5L453.3 19.3c-25-25-65.5-25-90.5 0zm-71 71L58.6 323.5c-10.4 10.4-18 23.3-22.2 37.4L1 481.2C-1.5 489.7 .8 498.8 7 505s15.3 8.5 23.7 6.1l120.3-35.4c14.1-4.2 27-11.8 37.4-22.2L421.7 220.3 291.7 90.3z"];
const tdBtn=()=>canEdit('todo')?tdEdit?`<button class="fold" data-td="edit">편집 끝내기</button>`:`<button class="fold pen" data-td="edit" aria-label="항목 편집" title="항목 편집">${ico(PEN)}</button>`:'';
const dailyHtml=()=>{if(!canEdit('todo'))tdEdit=false;const L=todo('daily');return got.weekly&&(L.length||canEdit('todo'))?`<section class="step today"><h3><b>루틴</b>${tdBtn()}<strong>${L.filter(t=>ticked(t[0])).length} / ${L.length}</strong></h3><div class="rts dy">${chips('daily')}</div></section>`:''};
/* 항목 편집: 이름과 풀리는 때는 고치는 즉시 저장하고 화면은 다시 만들지 않음 (다음 칸으로 넘어갈 때 커서를 잃지 않게) */
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-td]');if(!b||!canEdit('todo'))return;const a=b.dataset.td;if(a==='edit'){tdEdit=!tdEdit;render();return}
 const g=b.closest('[data-g2]').dataset.g2,old=S.todo[g]||0,L=todo(g);
 if(a==='add'){const k='u'+Math.random().toString(36).slice(2,8);save('todo',g,[...L,[k,'새 항목',g==='daily'?'d0':'t17']]);const i=$('view').querySelector(`[data-id2="${k}"] input`);i.focus();i.select();return}
 const k=b.closest('[data-id2]').dataset.id2;save('todo',g,L.filter(t=>t[0]!==k));say(`${L.find(t=>t[0]===k)[1]}: 삭제`,()=>save('todo',g,old))});
$('view').addEventListener('change',e=>{const x=e.target,f=x.dataset.te;if(!f||!canEdit('todo'))return;const c=x.closest('[data-id2]'),g=c.dataset.g2,L=todo(g).map(t=>[...t]),t=L.find(t=>t[0]===c.dataset.id2);
 if(f==='name'){const v=x.value.trim();if(!v){x.value=t[1];return}t[1]=v}else t[2]=x.value;S.todo={...S.todo,[g]:L};put('todo',{[g]:L});say(`${t[1]}: 저장`)});
$('view').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.dataset.te==='name')e.target.blur()});
function weekHtml(){if(!got.weekly)return'';const w=wkStart(),on=ticked('fc'),t=kstNow(),f=FC&&FC.end>=t&&dn(FC.end)-dn(w)<=7?FC:null,url=/^https:\/\/game8\.jp\//.test(FC&&FC.link)?FC.link:'https://game8.jp/ff14/360622';
 return `<div class="band"><div class="top"><h2>주간 할일</h2>${tdBtn()}</div><div class="tcs wks"><div class="tc wk${on?' on':''}"><button class="box" data-wk="fc" aria-pressed="${on}" aria-label="패션체크" ${canEdit('weekly')?'':'disabled'}>${tick}</button>${ico(SHIRT)}<small><a href="${url}" target="_blank" rel="noopener" title="${f?esc(`주제: ${f.theme}, ${f.start>t?mdw(f.start)+'부터':mdw(f.end)+'까지'} (출처 Game8)`):'출처 Game8'}">패션체크</a></small>`+
 (f?f.picks.map(([p,,x])=>`<div class="fc"><p><span>${esc(p)}</span><strong lang="ja">${esc(x.ja)}</strong>${x.ko&&x.ko!==x.ja?`<wbr><span>(${esc(x.ko)})</span>`:''}</p><em>${fcBuy(x)}</em></div>`).join(''):'<strong>이번 주 정보 준비 중</strong><em>올라오면 자동으로 표시됩니다</em>')+`</div>${todoCard(SWORDS,'체크리스트','weekly')}${todoCard(NAVI.character,'체크리스트','etc')}</div></div>`}
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b||!canEdit('weekly'))return;const k=b.dataset.wk,old=S.weekly[k]||0,on=ticked(k);save('weekly',k,on?0:since(k));say(`${b.getAttribute('aria-label')}: ${on?'체크 해제':'완료'}`,()=>save('weekly',k,old))});
function ddayHtml(){if(!D.events)return'';const now=dn(kst()),t=new Date(Date.now()+324e5).toISOString().slice(0,16).replace('T',' ');
 const L=D.events.ev.filter(e=>(e[2]||e[1].slice(0,10)+' 23:59')>=t).map(e=>{const on=e[1]<=t&&!!e[2];return{e,on,n:Math.max(0,dn(on?e[2]:e[1])-now)}}).sort((a,b)=>b.on-a.on||a.n-b.n);
 return L.length?`<div class="band"><h2>D-Day</h2><div class="tcs dds">${L.map(({e,on,n})=>`<a class="tc" href="${e[3]}" target="_blank" rel="noopener"><i aria-hidden="true">${e[4]}</i><strong>${esc(e[0])}</strong><b>${n?'D-'+n:'D-DAY'}</b><em>${e[2]?`<span>${md(e[1])} ~</span> <span>${md(e[2])}</span>`:`<span>${md(e[1])} 시작</span>`}</em></a>`).join('')}</div></div>`:''}
/* 캐릭터: 직업 레벨과 초승달 섬. LVJ 순서는 로드스톤과 같고 img/levels.webp의 그림 순서, LVP [기록 이름, 직업, 최고 레벨]은 로드스톤 순서. 서포트 직업 그림은 img/phantom.webp에서 P 뒤의 번호째이고, 끝까지 올리면 머리 위에 별(img/star.webp)이 붙음. LVR [역할, LVJ의 시작, 끝]은 img/roles.webp의 그림 순서. 이름은 한국 서버 게임 안 표기(Addon 1619~1623, 1294~1295).
   값은 progress/levels, 0이면 '-'. 자유직(P0)은 1 + 끝까지 올린 직업 수라서 계산함. 숫자는 lvFill이 채우므로 고치는 동안 화면을 다시 만들지 않음 */
const LVJ=[["PLD","나이트"],["WAR","전사"],["DRK","암흑기사"],["GNB","건브레이커"],["WHM","백마도사"],["SCH","학자"],["AST","점성술사"],["SGE","현자"],["MNK","몽크"],["DRG","용기사"],["NIN","닌자"],["SAM","사무라이"],["RPR","리퍼"],["VPR","바이퍼"],["BST","마수조련사"],["BRD","음유시인"],["MCH","기공사"],["DNC","무도가"],["BLM","흑마도사"],["SMN","소환사"],["RDM","적마도사"],["PCT","픽토맨서"],["BLU","청마도사"],["CRP","목수"],["BSM","대장장이"],["ARM","갑주제작사"],["GSM","보석공예가"],["LTW","가죽공예가"],["WVR","재봉사"],["ALC","연금술사"],["CUL","요리사"],["MIN","광부"],["BTN","원예가"],["FSH","어부"]],LVP=[["P1","나이트",6],["P3","몽크",6],["P12","도적",6],["P19","용기사",4],["P16","닌자",6],["P5","사무라이",5],["P2","버서커",3],["P4","사냥꾼",6],["P13","마법검사",4],["P17","백마도사",5],["P18","흑마도사",5],["P8","시마도사",5],["P20","소환사",5],["P21","청마도사",3],["P22","적마도사",6],["P10","약사",4],["P7","풍수사",5],["P6","음유시인",4],["P15","무도가",4],["P23","강령술사",5],["P11","예언사",5],["P9","포격사",6],["P14","검투사",4],["P0","자유직",24]],LVX=[['RR','레지스탕스 랭크',25,'남부 보즈야 전선'],['KL','지식 레벨',99,'초승달 섬']];
const LVR=[['방어',0,4],['회복',4,8],['근거리 공격',8,15],['원거리 물리 공격',15,18],['원거리 마법 공격',18,23],['제작자',23,31],['채집가',31,34]];let lvEdit=false;const lvv=k=>k==='P0'?1+LVP.filter(p=>p[0]!=='P0'&&lvv(p[0])>=p[2]).length:Number(S.levels[k])||0,lvAll=[...LVJ.map(([k,l])=>[k,l,110]),...LVP,...LVX],LVC={b:LVJ.slice(0,23),d:LVJ.slice(23)};
function charPage(t){const can=!!canEdit('levels');if(!can)lvEdit=false;const ed=lvEdit;
 const num=(k,l)=>ed&&k!=='P0'?`<input data-lv="${k}" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="${l}">`:`<b data-lv="${k}"></b>`;
 const ic=(f,w,i)=>`style="background-image:url(img/${f}.webp);background-size:${w*100}% 100%;background-position:${i/(w-1)*100}% 0"`,sup=()=>`<div class="lg">${LVP.map(([k,l])=>`<div class="lj"><i ${ic('phantom',24,+k.slice(1))}></i><span>${l}</span>${num(k,l)}</div>`).join('')}</div>`;
 const cols=(...C)=>`<div class="lr">${C.map(c=>`<div>${c.map(i=>{const[n,a,z]=LVR[i];return`<h4><i ${ic('roles',7,i)}></i><span>${n}</span></h4>${LVJ.slice(a,z).map(([k,l],j)=>`<div class="lw"><i ${ic('levels',34,a+j)}></i>${num(k,l)}<span>${l}</span></div>`).join('')}`}).join('')}</div>`).join('')}</div>`;
 const sec=(h,c,body)=>`<section class="step today"><h3><b>${h}</b><strong data-lc="${c}"></strong></h3>${body}</section>`,x=([k,l])=>`<label>${l} ${num(k,l)}</label>`;
 return `<div class="band" id="lv"><div class="top"><h2>${t}</h2>${can?`<button class="fold" data-lve>${ed?'완료':'레벨 수정'}</button>`:''}</div>${got.levels?sec('전투 직업','b',cols([0,2],[1,3,4]))+sec('제작 및 채집 직업','d',cols([5],[6]))+sec('초승달 섬 서포트 잡','p',`<p class="lx">${x(LVX[1])}</p>`+sup())+`<section class="step today"><h3><b>남부 보즈야 전선</b></h3><p class="lx">${x(LVX[0])}</p></section>`:`<p class="empty">${waitMsg()}</p>`}</div>`}
function lvFill(){const e=$('lv');if(!e)return;for(const x of e.querySelectorAll('[data-lv]')){const k=x.dataset.lv,v=lvv(k),p=LVP.find(p=>p[0]===k);if(p)x.parentNode.classList.toggle('ms',v>=p[2]);if(x.tagName==='INPUT'){if(x!==document.activeElement)x.value=v||'';if(p)x.placeholder='/'+p[2]}else{x.textContent=p?`${v||'-'} / ${p[2]}`:v||'-';x.className=v>=(p?p[2]:LVX.some(q=>q[0]===k)?1:100)?'mx':''}}
 for(const x of e.querySelectorAll('[data-lc]')){const c=x.dataset.lc,L=c==='p'?LVP.filter(p=>p[0]!=='P0'):LVC[c];x.textContent=`${c==='p'?'마스터':'100레벨'} ${L.filter(j=>lvv(j[0])>=(c==='p'?j[2]:100)).length} / ${L.length}`}}
$('view').addEventListener('click',e=>{if(!e.target.closest('[data-lve]'))return;lvEdit=!lvEdit;render();$('lv').querySelector(lvEdit?'input':'[data-lve]').focus()});
$('view').addEventListener('focusin',e=>{if(e.target.dataset.lv&&e.target.select)e.target.select()});
$('view').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.lv){e.preventDefault();const a=[...$('lv').querySelectorAll('input')];(a[a.indexOf(e.target)+1]||$('lv').querySelector('[data-lve]')).focus()}});
$('view').addEventListener('change',e=>{const x=e.target,k=x.dataset.lv;if(!k||!canEdit('levels'))return;const d=lvAll.find(j=>j[0]===k),old=lvv(k);if(x.value.trim()&&!/\d/.test(x.value)){x.value=old||'';return}const v=Math.min(d[2],Number(x.value.replace(/\D/g,''))||0);x.value=v||'';if(v===old)return;save('levels',k,v);say(`${d[1]}: ${v||'-'}`,()=>save('levels',k,old))});
/* 메모: progress.json의 memo = {번호: {t 내용, d 고친 날}}. 지우면 0. 쓰던 글은 저장하기 전까지 이 기기에만 둠 */
let mEdit=null,mDraft='';
const mLinks=s=>esc(s).replace(/https?:\/\/[^\s<]+/g,u=>{const m=u.match(/(?:&#(?:34|39|60|62);.*|[.,!?)\]}~]+)$/),x=m?u.slice(0,m.index):u;return `<a href="${x}" target="_blank" rel="noopener noreferrer">${x}</a>${u.slice(x.length)}`});
function memoPage(t){const c=canEdit('memo'),L=Object.entries(S.memo).filter(x=>x[1]&&x[1].t).sort((a,b)=>b[0].localeCompare(a[0]));
 const box=`<div class="medit"><textarea id="mtext" rows="6" maxlength="20000" aria-label="메모 내용" placeholder="여기에 적어 주세요"></textarea><p><button class="btn" data-mm="save">저장</button> <button class="btn" data-mm="cancel">취소</button></p></div>`;
 return `<div class="band"><div class="top"><h2>${t}</h2>${c&&mEdit===null?'<button class="btn" data-mm="new">새 메모</button>':''}</div>${c?'<p class="cnt">이 메모는 홈페이지에 오는 누구나 볼 수 있습니다.</p>':''}${c&&mEdit===''?box:''}${got.memo?L.map(([id,m])=>c&&mEdit===id?box:`<article class="memo"><div>${mLinks(m.t)}</div><p><small>${esc(m.d||'')}</small>${c?`<button class="btn" data-mm="edit" data-id="${esc(id)}">수정</button><button class="btn" data-mm="del" data-id="${esc(id)}">삭제</button>`:''}</p></article>`).join('')||(mEdit===null?'<p class="empty">아직 메모가 없습니다.</p>':''):`<p class="empty">${waitMsg()}</p>`}</div>`}
const memoGrow=e=>{e.style.height='auto';e.style.height=e.scrollHeight+2+'px'};
function memoFill(){const e=$('mtext');if(e&&e.value!==mDraft)e.value=mDraft;if(e)memoGrow(e)}
const memoDraft=()=>LS.set('memo',mEdit===null?null:JSON.stringify([mEdit,mDraft]));
const memoOpen=(id,s)=>{mEdit=id;mDraft=s;memoDraft();render();const e=$('mtext');if(e){e.focus();e.setSelectionRange(s.length,s.length)}};
$('view').addEventListener('input',e=>{if(e.target.id==='mtext'){mDraft=e.target.value;memoGrow(e.target);memoDraft()}});
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(!b||!canEdit('memo'))return;const a=b.dataset.mm,id=b.dataset.id;
 if(a==='new')memoOpen('','');
 else if(a==='edit'){if(mEdit!==null&&mDraft.trim()&&mDraft!==((S.memo[mEdit]||{}).t||'')){say('쓰던 메모를 먼저 저장하거나 취소해 주세요.');return}memoOpen(id,S.memo[id].t)}
 else if(a==='cancel'){const o=[mEdit,mDraft];mEdit=null;mDraft='';memoDraft();render();if(o[1].trim()&&o[1]!==((S.memo[o[0]]||{}).t||''))say('쓰던 내용을 버렸습니다.',()=>memoOpen(...o))}
 else if(a==='save'){const s=mDraft.trimEnd(),k=mEdit||'m'+Date.now();if(!s.trim()){say('내용을 적어 주세요.');return}mEdit=null;mDraft='';memoDraft();save('memo',k,{t:s,d:today()});say('메모를 저장했습니다.')}
 else if(a==='del'){const old=S.memo[id];if(mEdit===id){mEdit=null;mDraft='';memoDraft()}save('memo',id,0);say('메모를 지웠습니다.',()=>save('memo',id,old))}});
function keep(fn){const a=document.activeElement,key=a&&a.closest&&a.closest('#view')?(a.id?'#'+a.id:a.dataset.c!==undefined?`[data-c="${a.dataset.c}"]`:a.dataset.t?`[data-t="${a.dataset.t}"][data-l="${a.dataset.l}"]`:a.dataset.r?`[data-r="${a.dataset.r}"]`:a.dataset.k?`[data-k="${a.dataset.k}"][data-id="${a.dataset.id}"]`:['g','w','m','b','fold','rep','fix'].filter(x=>a.dataset[x]!==undefined).map(x=>`[data-${x}="${a.dataset[x]}"]`)[0]||''):'';const p=a&&(a.id==='q'||a.id==='mtext'||a.dataset.m)?a.selectionStart:null;const gx=[...document.querySelectorAll('.gw')].map(x=>x.scrollLeft);const sc=$('side')?.scrollTop||0;fn();if($('side'))$('side').scrollTop=sc;document.querySelectorAll('.gw').forEach((x,i)=>{x.scrollLeft=gx[i]||0});if(key){const e=$('view').querySelector(key);if(e&&(e.tagName!=='SELECT'||matchMedia('(hover:hover) and (pointer:fine)').matches)){e.focus({preventScroll:true});if(p!==null)e.setSelectionRange(p,p)}}}
let last='';
function face(){const v=S.profile.img,u=typeof v==='string'&&v.startsWith('data:image/')?v:'img/profile.webp',e=$('face');if(e.getAttribute('src')!==u)e.src=u;const c=!!canEdit('profile');$('pick').disabled=!c;$('ava').classList.toggle('can',c)}
function render(){face();banner();const p=page(),t=PAGES.find(x=>x[0]===p)[1];
 $('nav').innerHTML=PAGES.map(([k,l])=>`<a href="#${k}"${k===p?' aria-current="page"':''}><svg viewBox="${NAVI[k][0]}" aria-hidden="true"><path d="${NAVI[k][1]}"/></svg>${l}</a>`).join('');
 {const a=$('nav').querySelector('[aria-current]');$('nav').scrollLeft=a.offsetLeft-40}
 $('note').textContent=dbState==='late'?snapDate?`${snapDate} 기준 기록입니다. 최신 기록에는 아직 연결하지 못했습니다.`:'저장된 기록에 연결하지 못했습니다. 보이는 내용이 최신이 아닐 수 있습니다.':owner&&autoNote?autoNote:'';
 const h=p==='home'?home():p==='character'?charPage(t):p==='quests'?questPage(t):p==='tribes'?tribePage(t):p==='memo'?memoPage(t):p==='relics'&&gv!=='list'?inZ()?zodiacPage(t):gearPage(t):listPage(p,t);if(h===last){lvFill();return}last=h;
 const w={};for(const b of $('view').querySelectorAll('.steps'))w[b.dataset.b]=b.firstChild.style.width;
 keep(()=>{$('view').innerHTML=h;memoFill()});lvFill();
 for(const b of $('view').querySelectorAll('.steps')){const i=b.firstChild,to=i.style.width,from=w[b.dataset.b];if(from&&from!==to){i.style.width=from;i.offsetWidth;i.style.width=to}}}
const saveAll=(k,o)=>{S[k]={...S[k],...o};render();put(k,o)},save=(k,id,v)=>saveAll(k,{[id]:v});
let tm;function say(m,undo){$('msg').textContent=m;$('undo').hidden=!undo;$('undo').onclick=()=>{$('toast').hidden=true;undo&&undo()};$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,6000)}
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
$('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 const top=()=>{if($('view').getBoundingClientRect().top<0)scrollTo(0,$('view').offsetTop-66)};
 if(b.dataset.g!==undefined){gv=b.dataset.g;limit=60;render();top();return}
 if(routeClick(b))return;
 if(b.dataset.fold){const k=b.dataset.fold,v=b.getAttribute('aria-expanded')==='true';FOLD[k]=v;if(canEdit('steps'))save('steps','fold_'+k,v?1:0);else render();return}
 if(b.dataset.w){forge(b.dataset.w);return}
 if(b.dataset.clear!==undefined){clearOut(b);return}
 if(b.id==='more'){limit+=60;render();return}
 if(b.dataset.c!==undefined){const[a,c]=b.dataset.c.split('|');const f=F[page()];open=c||a!==f.kind?true:!open;f.kind=a;f.cat=c||'';limit=60;render();if($('view').getBoundingClientRect().top<0)scrollTo(0,$('view').offsetTop-66);return}
 if(b.dataset.t){const t=tAll.find(t=>t[0]===b.dataset.t);if(!canEdit('tribes'))return;const old=lvl(t),l=+b.dataset.l,v=l===old?(l===t[4]?0:l-1):l;save('tribes',t[0],v);say(`${t[1]}: ${RANK[v]||'시작 전'}`,()=>save('tribes',t[0],old));return}
 const k=b.dataset.k;if(!k||!canEdit(k))return;const id=b.dataset.id,on=b.getAttribute('aria-pressed')==='true';
 const list=COL.includes(k)||['achievements','mentor','fish','hunt'].includes(k),old=list?S[k][id]||0:k==='quests'?(S.quests[id]||false):on?1:0,v=list?val(k,id,!on):k==='quests'?(on?false:today()):on?0:1;
 save(k,id,v);say(`${(b.querySelector('b')?.textContent)||b.getAttribute('aria-label')}: ${on?'체크 해제':doneWord(k)}`,()=>save(k,id,old))});
$('view').addEventListener('click',e=>{const a=e.target.closest('[data-book]');if(a){e.preventDefault();gv='z'+a.dataset.book;render();if($('view').getBoundingClientRect().top<0)scrollTo(0,$('view').offsetTop-66)}});
$('view').addEventListener('input',e=>{const k=page();if(e.target.dataset.m){held(e.target);return}if(e.target.id==='q'){F[k].q=e.target.value;limit=60;$('list').innerHTML=listHtml(k)}});
$('view').addEventListener('change',e=>{const k=page(),i=e.target.id;if(i==='gv'){gv=e.target.value;render();return}if(i==='unit'){unit=e.target.value;render();return}if(!['kind','cat','st','buy','src','sort'].includes(i))return;F[k][i]=e.target.value;if(i==='kind')F[k].cat='';limit=60;render()});
/* #fashions처럼 목록 이름으로 들어오면 아이템에서 그 목록을 고름 */
const toLook=()=>{const h=location.hash.slice(1);if(LOOK.some(l=>l[0]===h))F.items.kind=h;else if(h==='items')F.items.kind='';else if(h==='zodiac')gv='z'};
toLook();addEventListener('hashchange',()=>{toLook();limit=60;render();scrollTo(0,0)});
/* 프로필 사진: 가운데를 정사각형으로 잘라 400px로 줄인 뒤 기록과 함께 저장 */
$('pick').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!canEdit('profile'))return;let u='';try{u=URL.createObjectURL(f);const m=new Image;m.src=u;await m.decode();const w=m.naturalWidth,h=m.naturalHeight,z=Math.min(w,h),c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,400,400);g.imageSmoothingQuality='high';g.drawImage(m,(w-z)/2,(h-z)/2,z,z,0,0,400,400);const old=S.profile.img||0;save('profile','img',c.toDataURL('image/jpeg',.88));say('프로필 사진을 바꿨습니다.',()=>save('profile','img',old))}catch(_){say('이 파일은 사진으로 열 수 없습니다. JPG나 PNG 사진을 골라 주세요.')}finally{URL.revokeObjectURL(u)}};
render();
/* data/*.json은 처음 만든 목록, auto.json은 매일 자동으로 받은 것(보유 번호, 새 항목, 이벤트) */
/* 저장소 이름은 주소에서 알아냄: 저장소 이름을 바꿔도 고칠 것이 없음 */
const REPO=location.host.endsWith('.github.io')?location.host.split('.')[0]+'/'+(location.pathname.split('/')[1]||location.host):'local/test';
let autoNote='';const auto=fetch(`https://raw.githubusercontent.com/${REPO}/data/auto.json`,{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
auto.then(a=>{if(a.fc&&Array.isArray(a.fc.picks)){FC=a.fc;render()}const ago=d=>Math.floor((Date.now()-Date.parse(d+'T00:00:00+09:00'))/864e5),f=Object.entries(a.fail||{}).filter(x=>ago(x[1])>=3).map(x=>x[0]);
 autoNote=a.asof&&ago(a.asof)>=3?`자동 갱신이 ${a.asof} 뒤로 멈췄습니다. 저장소의 Actions 탭을 확인해 주세요.`:f.length?`며칠째 자동으로 갱신하지 못한 것: ${f.join(', ')}. 저장소의 Actions 탭을 확인해 주세요.`:'';if(autoNote)render()});
for(const k of['achievements','events','gear','zodiac','mentor','fish','hunt',...COL])Promise.all([fetch(`data/${k}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}),auto]).then(([d,a])=>{
 if(k==='events')d.ev=d.ev.concat((a.ev||[]).filter(e=>!d.ev.some(m=>m[3]===e[3]||m[0]===e[0]&&(m[2]||'9')>=e[1])))
 if(a.own&&a.own[k])OWN[k]=new Set(a.own[k]);
 if(a.new&&a.new[k]){const h=new Set(d.map(r=>r[0]));d=d.concat(a.new[k].filter(r=>!h.has(r[0])))}
 D[k]=d;render()}).catch(()=>{D.err=1;render()});
fetch('data/costs.json').then(r=>r.json()).then(d=>{for(const[k,i,c]of d)COST[k+i]=c;render()}).catch(()=>{});
fetch('data/shops.json').then(r=>r.json()).then(d=>{for(const[k,i,...x]of d)SHOP[k+i]=x;render()}).catch(()=>{});
/* 저장소: 기록은 GitHub 저장소의 data 가지에 progress.json, profile.json으로 둠.
   방문자는 공개 주소로 읽기만 하고, 주인은 이 기기에 넣어 둔 토큰으로 GitHub API에 저장함 */
const RAW=`https://raw.githubusercontent.com/${REPO}/data/`,API=`https://api.github.com/repos/${REPO}`;
const ME={name:REPO.split('/')[0],email:`357871365+${REPO.split('/')[0]}@users.noreply.github.com`};
const LS={get:k=>{try{return localStorage.getItem('ff14.'+k)}catch(_){return null}},set:(k,v)=>{try{v===null?localStorage.removeItem('ff14.'+k):localStorage.setItem('ff14.'+k,v)}catch(_){ }}};
let token=LS.get('token')||'';
/* 저장하지 않고 나간 메모를 이어서 씀 */
try{const d=JSON.parse(LS.get('memo')||'null');if(Array.isArray(d))[mEdit,mDraft]=d}catch(_){ }
const fileOf=k=>k==='profile'||k==='banner'?k+'.json':'progress.json';
const gh=(p,o={})=>fetch(API+p,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+token}});
const b64=s=>{let r='';for(const c of new TextEncoder().encode(s))r+=String.fromCharCode(c);return btoa(r)},unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const err=s=>Object.assign(new Error('GitHub '+s),{status:s});
/* 한 파일을 읽음: {sha, d}. 아직 없으면 빈 기록 */
async function readFile(f){if(!token){const r=await fetch(RAW+f,{cache:'no-cache'});if(r.status===404)return{d:{}};if(!r.ok)throw err(r.status);return{d:await r.json()}}
 const r=await gh(`/contents/${f}?ref=data`);if(r.status===404)return{d:{}};if(!r.ok)throw err(r.status);const j=await r.json();return{sha:j.sha,d:JSON.parse(unb64(j.content))}}
/* 저장 대기줄: 체크할 때마다 하나씩 보내지 않고 1.2초 동안 모아서 한 번에 저장. 보내기 전에 창을 닫아도 남도록 이 기기에도 적어 둠 */
const FILES={},queue={},sending={};let wait=0;
const mergeInto=(d,q)=>{for(const k in q)d[k]={...(d[k]||{}),...q[k]};return d};
const note2=()=>{const all={};for(const s of[sending,queue])for(const f in s)mergeInto(all,s[f]);LS.set('todo',Object.keys(all).length?JSON.stringify(all):null)};
const body=(f,sha,d)=>JSON.stringify({message:'기록 저장',branch:'data',content:b64(JSON.stringify(d)),...(sha?{sha}:{}),author:ME,committer:ME});
async function sendFile(f,q){for(let i=0;i<5;i++){const cur=i||!FILES[f]?await readFile(f):FILES[f],d=mergeInto(JSON.parse(JSON.stringify(cur.d)),q);
  const r=await gh('/contents/'+f,{method:'PUT',body:body(f,cur.sha,d)});if(r.ok){FILES[f]={sha:(await r.json()).content.sha,d};return}
  if(r.status!==409&&r.status!==422)throw err(r.status);await new Promise(s=>setTimeout(s,300*(i+1)))}throw err(409)}
let chain=Promise.resolve();
function put(k,items){const f=fileOf(k);mergeInto(queue[f]=queue[f]||{},{[k]:items});note2();clearTimeout(wait);wait=setTimeout(pushAll,1200)}
/* 실패하면 대기줄에 되돌려 두고, 연결 문제면 15초 뒤 다시, 권한 문제면 다시 로그인한 뒤에 보냄 */
function pushAll(){clearTimeout(wait);chain=chain.then(async()=>{for(const f of Object.keys(queue)){sending[f]=queue[f];delete queue[f]}
  try{for(const f of Object.keys(sending)){await sendFile(f,sending[f]);delete sending[f]}note2()}
  catch(e){for(const f of Object.keys(sending)){queue[f]=mergeInto(sending[f],queue[f]||{});delete sending[f]}note2();
   if([401,403,404].includes(e.status))needLogin();else{say('아직 저장하지 못했습니다. 연결되면 자동으로 다시 저장합니다.');wait=setTimeout(pushAll,15000)}}})}
/* 창을 닫거나 다른 앱으로 넘어가면 기다리지 않고 바로 보냄 */
addEventListener('pagehide',()=>{if(owner&&Object.keys(queue).length)pushAll()});
/* 메인 사진: 넣은 사진이 있으면 그것, 없으면 기본 사진. 메뉴 아래에 3:1로 보이고 넘치는 위아래는 끌어서 맞춤 (y: 위에서부터 %) */
function banner(){const v=S.banner.img,c=!!canEdit('banner'),e=$('banimg'),u=typeof v==='string'&&v.startsWith('data:image/')?v:'img/banner.webp';
 $('ban').hidden=page()!=='home';$('ban').classList.toggle('can',c);$('bpick').disabled=!c;if((got.banner||dbState==='late')&&e.getAttribute('src')!==u)e.src=u;e.style.objectPosition=`50% ${S.banner.y??60}%`}
$('bpick').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!canEdit('banner'))return;let u='';try{u=URL.createObjectURL(f);const m=new Image;m.src=u;await m.decode();
  let w=Math.min(1800,m.naturalWidth),q=.86,d;do{const c=document.createElement('canvas');c.width=w;c.height=Math.max(1,Math.min(w*2,Math.round(w*m.naturalHeight/m.naturalWidth)));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(m,0,0,w,w*m.naturalHeight/m.naturalWidth);d=c.toDataURL('image/jpeg',q);w=Math.round(w*.85);q=.82}while(d.length>65e4);
  const old={img:S.banner.img||0,y:S.banner.y??60};saveAll('banner',{img:d,y:50});say('사진을 바꿨습니다. PC에서는 사진을 위아래로 끌어 위치를 맞출 수 있습니다.',()=>saveAll('banner',old))}
 catch(_){say('이 파일은 사진으로 열 수 없습니다. JPG나 PNG 사진을 골라 주세요.')}finally{URL.revokeObjectURL(u)}};
{let s=null;const b=$('banimg');b.onpointerdown=e=>{if(!canEdit('banner')||e.pointerType!=='mouse'||e.button)return;const over=b.clientWidth*b.naturalHeight/b.naturalWidth-b.clientHeight;if(over<2)return;s={y:e.clientY,p:S.banner.y??60,over};b.setPointerCapture(e.pointerId);e.preventDefault()};
 b.onpointermove=e=>{if(!s)return;S.banner={...S.banner,y:Math.round(Math.max(0,Math.min(100,s.p-(e.clientY-s.y)/s.over*100))*10)/10};banner()};
 b.onpointerup=b.onpointercancel=()=>{if(s&&S.banner.y!==undefined&&S.banner.y!==s.p)save('banner','y',S.banner.y);s=null}}
let seen=0;
async function pull(){seen=Date.now();const[a,b]=await Promise.all([readFile('progress.json'),readFile('profile.json')]);FILES['progress.json']=a;FILES['profile.json']=b;
 for(const k in S){if(k==='banner')continue;S[k]={...((k==='profile'?b:a).d[k]||{})};got[k]='yes'}for(const q of[sending,queue])for(const f in q)for(const k in q[f])S[k]={...S[k],...q[f][k]};dbState='ok';render();if(!got.banner)readFile('banner.json').then(c=>{FILES['banner.json']=c;S.banner={...(c.d.banner||{}),...S.banner};got.banner='yes';banner()}).catch(()=>{if(!$('banimg').src)banner()})}
/* 다른 기기에서 체크한 내용: 창으로 돌아왔을 때 다시 읽음 */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-seen>3e4)pull().catch(()=>{})});
/* 로그인 */
function needLogin(){owner=false;$('login').textContent='다시 로그인';say('로그인이 만료되었습니다. 맨 아래에서 다시 로그인하면 방금 체크한 것도 저장됩니다.');render()}
function paint(){$('login').textContent=owner?'로그아웃':'로그인'}
async function signIn(t){token=t.trim();const r=await gh('');if(!r.ok)throw err(r.status);if(!(await r.json()).permissions?.push)throw err(403);LS.set('token',token);owner=true;await pull();paint();render();if(Object.keys(queue).length)pushAll()}
$('login').onclick=()=>{if(owner){if(!confirm('이 기기에서 로그아웃할까요? 기록은 그대로 남습니다.'))return;LS.set('token',null);token='';owner=false;paint();render();return}$('dlg').showModal()};
$('dlgx').onclick=()=>$('dlg').close();
$('lform').onsubmit=async e=>{e.preventDefault();const b=$('lgo');b.disabled=true;$('lerr').textContent='';try{await signIn($('tok').value);$('tok').value='';$('dlg').close();say('로그인했습니다. 이제 이 기기에서 체크할 수 있습니다.')}catch(x){token=LS.get('token')||'';$('lerr').textContent=x.status===401?'토큰이 맞지 않습니다. 다시 복사해 주세요.':x.status===403||x.status===404?'이 토큰으로는 저장소에 쓸 수 없습니다. 저장소 선택과 Contents 권한을 확인해 주세요.':'연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'}b.disabled=false};
db={};
(async()=>{const late=setTimeout(()=>{if(dbState==='wait'){dbState='late';render()}},10000);
 try{if(token){owner=true;paint();const t=JSON.parse(LS.get('todo')||'null');if(t)for(const k in t)if(S[k])put(k,t[k]);await pull()}else await pull()}
 catch(e){if(token&&(e.status===401||e.status===403)){token='';needLogin();await pull().catch(()=>{dbState='late';render()})}else{dbState='late';render()}}
 clearTimeout(late)})();
}