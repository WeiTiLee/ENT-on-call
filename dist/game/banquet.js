import {createState,PHASES,LOCATIONS} from './ent-data.js';
import {EVENTS} from './event-pool.js';
import {createMorning,ROUND_PATIENTS,bedId,printPatientList,roundsComplete,nasalComplete} from './morning-events.js';
import {createMorningOpening} from './morning-opening.js';
import {createORList} from './or-list.js';
import {createContact} from './clinic-contact.js';
import {createFishCase} from './fish-case.js';
import {createOSABleed} from './osa-bleeding.js';
import {orderFood,releaseORDrinks} from './meal-breaks.js';

export const BANQUET_SEED='ENT-BANQUET-2027';
export const BANQUET_BEATS=[
 {id:'opening',title:'今天應該還好吧？',minutes:4,clock:440,phase:'morning',dest:'f7',spot:'rest-chair',cue:'1/27，先確認今日行程，再到討論室參加晨會。',joke:'主治：今天值完，再告訴我這篇有沒有道理。'},
 {id:'rounds',title:'名單上的三床',minutes:3,clock:465,phase:'morning',dest:'f7',spot:'computer',cue:'印名單：出院、combine術後、SMP術後；查第二床後診間來電。',joke:'電話掛掉，工作也不會消失。',complete:['rounds']},
 {id:'nasal',title:'查完房，再清鼻子',minutes:1,clock:515,phase:'morning-work',dest:'f7',spot:'exam',cue:'帶SMP病人到7F檢查室，清完再到2G。',joke:'病人跟在後面，先別搭電梯。',complete:['nasal-cleaning']},
 {id:'ng',title:'單子放桌上了喔',minutes:2,clock:535,phase:'outpatientNG',dest:'g2',spot:'desk',cue:'叫對病人、確認NG型號，完成更換。',joke:'轉過頭，小禾已經回隔壁診間了。',complete:['outpatientNG']},
 {id:'hearing',title:'先改密碼，再算殘冊',minutes:2,clock:570,phase:'outpatientPaperwork',dest:'g2',spot:'desk',cue:'登入時強制改密碼，通過後算一份聽障殘冊。',joke:'病人還沒算完，我先被系統算了。',complete:['outpatientPaperwork']},
 {id:'contact',title:'幫我打給影像科蔡醫師',minutes:1,clock:660,phase:'contact',dest:'g2',spot:'desk',cue:'查電話單，撥53361，轉達蔡主治的看片請託。',joke:'是影像科蔡醫師，先看清楚科別。',complete:['contact']},
 {id:'birthday',title:'蛤，誰生日？',minutes:2,clock:720,phase:'popcorn',dest:'g2',spot:'audiology',cue:'接慶生電話，選擇回應；到聽力室吃蛋糕，或送上祝福。',joke:'你先過來，蛋糕要切了。',complete:['popcorn']},
 {id:'npx',title:'13房，第一台',minutes:3,clock:810,phase:'orassist',dest:'f5',room:13,spot:'or-team-circulator',cue:'問流動拿刀單，做NPX biopsy，再開術後order與檢體單。',joke:'開始忙之後，流動來電問飲料；也可選你的原創歌曲。',complete:['orassist']},
 {id:'oral',title:'下一位已經準備好了',minutes:2,clock:840,phase:'orOral',dest:'f5',room:13,spot:'operation',cue:'緊接Oral biopsy；刷手就在旁邊遞器械，結束回電腦開單。',joke:'椅子看得到，還坐不到。',complete:['orOral','drink']},
 {id:'senior',title:'16房，過來幫我一下',minutes:2,clock:870,phase:'orSenior',dest:'f5',room:16,spot:'operation',cue:'協助手術、開單；中途病房16:30來電訂晚餐。',joke:'麻姐：麻醉科不接下一台了。',complete:['orSenior','lunchOrder']},
 {id:'food',title:'終於可以吃了吧',minutes:1,clock:1080,phase:'banquet-food',dest:'f5',spot:'or-dining',cue:'出房領飲料，再到7F護理站拿便當；準備吃飯時急診來電。',joke:'便當打開，就是下一通電話的起點。'},
 {id:'fish',title:'以前吃這種魚都沒事',minutes:2,clock:1140,phase:'fish',dest:'g2',spot:'patient',cue:'病人到2G；問病史、檢查並找到魚刺，完成取出小遊戲。',joke:'以前我也以為今天吃得到熱便當。',complete:['fish']},
 {id:'order',title:'幫我補個order，很快',minutes:.5,clock:1380,phase:'wardOrder',dest:'g2',spot:'desk',cue:'返回任意電腦，完成簡短補order。',joke:'我才剛離開電腦。',complete:['wardOrder']},
 {id:'extend',title:'順便extend一下',minutes:.5,clock:1450,phase:'wardExtend',dest:'g2',spot:'desk',cue:'再接一通extend藥物；簡短完成，準備進入緊急事件。',joke:'一分鐘，是對方說出口花的時間。',complete:['wardExtend']},
 {id:'osa',title:'7F23A現在在吐血',minutes:3,clock:1510,phase:'tonsil',dest:'f7',spot:'patient',cue:'轉入認真協作：電話評估、床邊止血、報告二線、交代主護。',joke:'這一段保留完整處理時間，不插垃圾call。',complete:['tonsil']},
 {id:'airway',title:'急診插管困難，ENT stand by',minutes:6,clock:1630,phase:'airway',dest:'f1',spot:'patient',cue:'通知二線→2G拿fiber→急診→2G輸刀與53629→等控台回電→16房revise及術後order。',joke:'前面練過的動線、查電話、開單，現在全部派上用場。',complete:['airway']},
 {id:'ending',title:'天亮以前，最後一通',minutes:3,clock:1890,phase:'finish',dest:'f7',spot:'rest-chair',cue:'電話回收便當與脾氣paper的梗，揭曉封號，接〈天亮以前〉。',joke:'醫師，你昨天的便當還在，要記得拿喔。'}
];
export const isBanquet=s=>s.run?.mode==='banquet';
export const banquetBeat=s=>isBanquet(s)?BANQUET_BEATS[s.banquet?.index||0]:null;
export const banquetCaseIds=['outpatientNG','outpatientPaperwork','contact','popcorn','orassist','orOral','orSenior','lunchOrder','fish','wardOrder','wardExtend','tonsil','airway'];
export function createBanquetRun(){
 const phases=[{...PHASES.find(p=>p.id==='morning')},{...PHASES.find(p=>p.id==='morning-work'),id:'morning-work',kind:'morning-work',clock:465,title:'接續病房工作',description:'依名單查房，再帶病人清鼻子。',destination:'7F 病房',dest:'f7',spot:'nurse'}];
 for(const id of banquetCaseIds){const c=EVENTS[id],beat=BANQUET_BEATS.find(b=>b.phase===id);phases.push({id,case:id,kind:'case',clock:beat?.clock??990,title:c.title,description:'忘年會固定劇情，先回覆來電，再接續工作。',dest:c.dest,spot:c.spot,orRoom:c.orRoom,destination:LOCATIONS[c.dest].code+' · '+c.title,...(id==='wardOrder'?{requestId:'dc-iv'}:{})});}
 phases.push({id:'banquet-food',kind:'break',clock:1080,title:'領飲料與便當',description:'到刀房餐廳領飲料，再到7F護理站領便當。',dest:'f5',spot:'or-dining',destination:'5F 餐廳 → 7F 護理站'}, {...PHASES.find(p=>p.id==='finish')});
 const ids=['rounds','nasal-cleaning',...banquetCaseIds,'drink'];return{mode:'banquet',seed:BANQUET_SEED,team:'',ids,phases,total:ids.length,maxScore:ids.length*10,fingerprint:'BANQUET-2027',categories:{}};
}
export function createBanquetState({index=0,name='小值',character='male',preview=false}={}){
 if(!Number.isInteger(index)||!BANQUET_BEATS[index])throw Error('找不到忘年會段落');
 const s=createState();Object.assign(s,{started:true,name,character,run:createBanquetRun(),energy:95,hunger:85,temper:12});
 s.banquet={index,elapsed:0,beatElapsed:0,preview,entered:false,skipped:[],history:[],clinicOffered:false,mealOffered:false};
 s.opening=createMorningOpening(BANQUET_SEED,{today:'2027-01-27',conference:true,paperId:'temper'});s.opening.type='paper';s.opening.shortReport=true;s.opening.hidePaperUntilReport=true;
 s.morning=createMorning(BANQUET_SEED,{nasal:true});s.morning.list=['discharge','combine','smp'].map(kind=>{const p=ROUND_PATIENTS.find(p=>p.kind===kind);return{...p,id:bedId(p.room,p.bed)};});
 // Section previews restore their prerequisites without claiming previous work was played.
 s.completed=[...new Set(BANQUET_BEATS.slice(0,index).flatMap(b=>b.complete||[]))];
 if(index>0){s.opening.checked=true;s.opening.stage='done';s.opening.focused=false;s.opening.attendance='on-time';}
 if(index>1){printPatientList(s.morning);s.morning.visited=s.morning.list.map(p=>p.id);s.morning.focus='nasal';}
 if(index>2){s.morning.escort='done';s.morning.active=false;s.morning.focus='call';}
 if(index>=3)s.banquet.clinicOffered=true;
 if(index>4)s.side.password.changed=true;
 if(index>=8){s.orLists[13]=createORList(13);s.orLists[13].received=true;}
 s.contact=createContact(BANQUET_SEED,{kind:'imaging'});s.contact.caller='蔡主治';
 let fishSeed=BANQUET_SEED;for(let i=0;i<50;i++){const t=createFishCase(fishSeed);if(t.variant==='found'){s.fish=t;break;}fishSeed=BANQUET_SEED+'-'+i;}
 if(!s.fish)throw Error('找不到固定魚刺情境');
 s.osaBleed=createOSABleed(BANQUET_SEED);s.osaBleed.site='tonsil';s.osaBleed.clearWithHeadlamp=true;
 if(index>=10){s.food.drinkOffered=true;s.food.drinkResponded=true;orderFood(s.food,'drink',{drink:true,drinkName:'無糖去冰茶'},990);orderFood(s.food,'lunchOrder',{meal:true},990);releaseORDrinks(s.food,1080);}
 if(index>10)for(const o of s.food.orders)o.taken=true;
 if(index>9)s.banquet.mealOffered=true;
 const b=banquetBeat(s);s.clock=b.clock;s.location=b.dest;s.orRoom=b.room??null;s.phase=s.run.phases.findIndex(p=>p.id===b.phase);return s;
}
export function banquetAllowedCalls(s){
 const b=banquetBeat(s);if(!b)return null;const ids=[];
 if(banquetCaseIds.includes(b.phase))ids.push(b.phase);
 if(['rounds','nasal'].includes(b.id)&&s.morning.visited.length>=2){s.banquet.clinicOffered=true;s.clock=Math.max(s.clock,510);ids.push('outpatientNG');}
 if(['oral','senior'].includes(b.id)&&s.banquet.clinicOffered)ids.push('outpatientNG');
 if(b.id==='senior'&&s.accepted&&s.run.phases[s.phase]?.case==='orSenior'&&s.banquet.beatElapsed>=8)s.banquet.mealOffered=true;
 if(s.banquet.mealOffered&&['senior','food'].includes(b.id))ids.push('lunchOrder');
 return ids;
}
export function banquetReady(s){
 const b=banquetBeat(s);if(!b)return false;
 if(b.id==='opening')return s.opening.stage==='done';
 if(b.id==='rounds')return roundsComplete(s.morning);
 if(b.id==='nasal')return nasalComplete(s.morning);
 if(b.id==='food')return s.food.drinkResponded&&s.food.orders.filter(o=>['drink','bento'].includes(o.id)).every(o=>o.taken)&&s.food.orders.some(o=>o.id==='bento');
 if(b.id==='ending')return false;
 return b.complete.every(id=>s.completed.includes(id));
}
export function advanceBanquet(s,{skip=false}={}){
 if(!isBanquet(s)||s.banquet.index>=BANQUET_BEATS.length-1||!skip&&!banquetReady(s))return false;
 const b=banquetBeat(s);s.banquet.history.push({id:b.id,seconds:s.banquet.beatElapsed,skipped:skip});if(skip)s.banquet.skipped.push(b.id);
 s.banquet.index++;s.banquet.beatElapsed=0;s.banquet.entered=false;return true;
}
export function tickBanquet(s,dt){
 if(!isBanquet(s)||!s.started||s.ending||['welcome','pause','studio','help','vital-rules','banquet-host','banquet-card'].includes(s.mode)||!Number.isFinite(dt)||dt<=0)return;
 s.banquet.elapsed+=dt;s.banquet.beatElapsed+=dt;
 const b=banquetBeat(s),ceiling=b.id==='opening'?(s.opening.wasPresent?464:449):b.id==='rounds'?514:b.id==='nasal'?539:b.id==='senior'?1049:Math.min(1889,b.clock+30);
 s.clock=Math.min(ceiling,Math.max(b.clock,s.clock+dt*.12));
}
export function banquetPosition(s){const b=banquetBeat(s);return s.run.phases.findIndex(p=>p.id===b.phase);}
export const banquetMinutes=()=>BANQUET_BEATS.reduce((n,b)=>n+b.minutes,0);
export const banquetTiming=s=>{const n=Math.floor(s.banquet.elapsed);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
