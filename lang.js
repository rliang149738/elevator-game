const mobile=matchMedia('(pointer:coarse)').matches,debugMode=new URLSearchParams(location.search).has('debug')
function defaults(){return {mouse:50,touch:50,invert:false,cross:false,quality:mobile?0:2,bob:false,blur:false,volume:100,ambient:80,effect:80,voice:100,subs:true,language:/^zh|-(TW|HK|MO)$/i.test(navigator.language)?0:/^ja/.test(navigator.language)?2:/^ko/.test(navigator.language)?3:1}}
const labels={
 start:'開始遊戲|Start ride|ゲーム開始|게임 시작',teach:'開始教學|Begin tutorial|チュートリアル|튜토리얼 시작',again:'重播教學|Repeat tutorial|再練習|다시 연습',library:'異常圖鑑|Field guide|異常図鑑|이상 도감',ends:'結局紀錄|Endings|エンディング|엔딩',awards:'成就紀錄|Achievements|実績|업적',stats:'搭乘紀錄|Ride history|乗車記録|탑승 기록',settings:'遊戲設定|Settings|設定|설정',help:'操作說明|How to play|遊び方|게임 방법',back:'返回|Back|戻る|뒤로',menu:'主選單|Main menu|タイトル|메인 메뉴',continue:'繼續搭乘|Resume|再開|계속',pause:'暫停|Paused|一時停止|일시 정지',skip:'跳過|Skip|スキップ|건너뛰기',retry:'再搭一次|Ride again|もう一度|다시 타기',choose:'選擇難度|Choose difficulty|難易度|난이도 선택',fatigue:'疲勞|Fatigue|疲労|피로',floor:'樓層|Floor|階|층',time:'時間|Time|時間|시간',close:'關門|Close|閉める|닫기',guard:'讓警衛進來|Let him in|同乗する|경비원과 동승',walk:'回家|Go home|帰宅する|집에 가기',door:'快速連按空白鍵關門|Press Space rapidly|スペース連打で閉める|스페이스 연타',tap:'快速點擊畫面關門|Tap the screen rapidly|画面連打で閉める|화면 연타',
 mouse:'滑鼠靈敏度|Mouse sensitivity|マウス感度|마우스 감도',touch:'觸控靈敏度|Touch sensitivity|タッチ感度|터치 감도',invert:'反轉上下|Invert Y|上下反転|상하 반전',cross:'準心|Reticle|照準|조준점',quality:'畫質|Graphics|画質|화질',bob:'鏡頭晃動|Head bob|頭の揺れ|시점 흔들림',blur:'動態模糊|Motion blur|モーションブラー|모션 블러',volume:'總音量|Master|全体音量|전체 음량',ambient:'環境音|Ambience|環境音|환경음',effect:'操作及事件音效|Effects|効果音|효과음',voice:'中文語音|Chinese speech|中国語音声|중국어 음성',subs:'字幕|Subtitles|字幕|자막',language:'語言|Language|言語|언어',reset:'恢復預設設定|Reset settings|設定を戻す|설정 초기화',
 easy:'簡單|Easy|簡単|쉬움',normal:'普通|Normal|普通|보통',hard:'困難|Hard|難しい|어려움',found:'成功消除|Cleared|解消|제거',miss:'漏判|Missed|見逃し|놓침',success:'威脅成功|Escapes|回避|회피',fail:'威脅失敗|Failed threats|失敗|실패',new:'新增紀錄|New records|新規記録|신규 기록',confirm:'確認|Confirm|確認|확인',cancel:'取消|Cancel|取消|취소',
 goal:'從一樓回到十六樓。疲勞滿格便會失去意識。|Reach 16F before exhaustion takes over.|疲労が限界になる前に16階へ。|피로가 차기 전에 16층까지 가세요.',
 look:'移動滑鼠環顧四周，Esc 暫停。|Move the mouse to look. Esc pauses.|マウスで見回す。Escで停止。|마우스로 둘러보기. Esc 일시 정지.',
 drag:'滑動畫面環顧四周。|Swipe to look around.|スワイプで見回す。|밀어서 둘러보세요.',
 rub:'按空白鍵揉眼。|Press Space to rub your eyes.|スペースで目をこする。|스페이스로 눈 비비기.',
 rubTap:'輕點畫面揉眼。|Tap to rub your eyes.|タップで目をこする。|가볍게 눌러 눈 비비기.',
 learn:'記住電梯裡每一面的模樣。|Remember every surface.|周囲の様子を覚えて。|주변 모습을 기억하세요.',
 aim:'發現異常時，面向該處揉眼。|Face an anomaly and rub your eyes.|異常の方を向き目をこする。|이상을 보고 눈을 비비세요.',
 warn:'遇到威脅時，5 秒內連按 11 次空白鍵關門。|Press Space 11 times in 5 seconds to close.|5秒以内にスペースを11回押して閉める。|5초 안에 스페이스 11회로 닫기.',
 warnTouch:'遇到威脅時，5 秒內快速點擊畫面 11 次關門。|Tap the screen 11 times in 5 seconds to close.|5秒以内に画面を11回タップして閉める。|5초 안에 화면을 11번 터치해 닫기.',
 watch:'注意疲勞條，漏判會使疲勞上升。|Watch fatigue. Misses raise it.|見逃すと疲労が増える。|놓치면 피로가 쌓여요.',
 quit:'放棄本輪？已解鎖紀錄會保留。|Leave this ride? Unlocks are kept.|乗車をやめますか？記録は残ります。|그만둘까요? 기록은 유지됩니다.'
}
const tr=k=>word(labels[k]||k),dif=i=>tr(['easy','normal','hard'][i])
const areas=['前方|Front|前|앞','右側|Right|右|오른쪽','後方|Rear|後ろ|뒤','左側|Left|左|왼쪽','上方|Ceiling|天井|천장','下方|Floor|床|바닥','整體|Cabin|全体|전체','事件|Events|事件|사건']
const titles=['','平安歸家|Home safe|無事帰宅|무사 귀가','意外|Accident|事故|사고','深度昏迷|Deep coma|昏睡|깊은 혼수','警衛護送|Escorted|付き添い|경비원 동행']

const badges=["第一次搭乘 · 完成首次電梯搭乘教學。|First ride · Complete the elevator tutorial.|初乗車・初回の乗車チュートリアルを完了する。|첫 탑승 · 엘리베이터 튜토리얼을 완료하세요.",
"今天可以好好睡了 · 首次達成平安歸家。|Sleep tonight · END01|今夜は眠れる・END01|숙면・END01",
"被迫請病假 · 首次達成意外。|Sick leave · END02|病休・END02|병가・END02",
"無限期休假 · 首次達成深度昏迷。|Indefinite leave · END03|無期限休暇・END03|무기한 휴가・END03",
"人間有溫暖 · 首次達成警衛護送。|Kindness · END04|人の温もり・END04|온정・END04",
"下班的四種可能 · 解鎖四種結局。|All four endings|全結末|모든 엔딩",
"是我眼花了嗎 · 首次成功消除異常。|First anomaly|初めての解消|첫 제거",
"眼睛有點乾 · 累計消除10次異常。|Dry eyes · Clear 10|ドライアイ・10件|건조한 눈・10회",
"職業病 · 累計消除25次異常。|Work habit · Clear 25|職業病・25件|직업병・25회",
"火眼金睛 · 累計消除50次異常。|Sharp eyes · Clear 50|鋭い目・50件|매의 눈・50회",
"這裡我很熟 · 完成任一異常區域圖鑑。|Complete a zone|一区域を完成|한 구역 완성",
"過度觀察 · 一般異常圖鑑達50%。|Half the anomalies|異常を半分収集|이상 절반 발견",
"電梯觀察專家 · 一般異常圖鑑達100%。|All anomalies|全異常を収集|모든 이상 발견",
"不要再按了 · 成功處理小孩事件。|Stop the child|子供を阻止|아이 막기",
"社交電量耗盡 · 鄰居事件失敗。|Let the neighbor in|隣人が侵入|이웃 진입",
"黑暗恐懼症 · 成功處理全黑樓層。|Keep darkness out|闇を阻止|어둠 막기",
"謝謝管理員 · 接受警衛協助。|Accept the guard’s help|警備員に頼る|경비원 도움 수락",
"這不是我家 · 遭遇假16樓。|See the false 16F|偽の16階を見る|가짜 16층 발견",
"我不是才剛進來嗎 · 走出假16樓電梯。|Leave at false 16F|偽の16階で降りる|가짜 16층 하차",
"電梯怪談紀錄員 · 解鎖10種特殊事件結果。|All event outcomes|全事件結果|모든 사건 결과",
"精神飽滿 · 正式遊戲中疲勞首次降至0。|Recover to zero|疲労ゼロ|피로 0",
"命懸一線 · 疲勞達90後生還或降至30。|After 90, reach 16F or recover to 30|90から生還か30以下に回復|90 이후 생환 또는 30 이하",
"拒絕過勞 · 全輪疲勞未超過初始值，並達成平安歸家。|END01 without exceeding starting fatigue|初期疲労を超えず帰宅|초기 피로 이하로 귀가",
"初級觀察員 · 簡單模式平安歸家。|END01 · Easy|簡単で帰宅|쉬움 귀가",
"資深觀察員 · 普通模式平安歸家。|END01 · Normal|普通で帰宅|보통 귀가",
"極限觀察員 · 困難模式平安歸家。|END01 · Hard|難しいで帰宅|어려움 귀가",
"完美下班 · 三種難度皆達成平安歸家。|END01 in every mode|全難易度で帰宅|모든 난이도 귀가",
"人生的各種可能 · 困難模式完成四種結局。|All endings on Hard|難しいで全結末|어려움 모든 엔딩",
"你在看我嗎 · 成功消除鏡中人物直視異常。|Are you looking at me?|見ているの？|나를 보는 거야?",
"工作追到家了 · 成功消除地板工作文件異常。|Work followed me home|仕事が追ってくる|따라온 일",
"我只是想回家 · 單輪成功處理三種不同威脅事件。|Survive all three threats in one run|一度に三つの危険を回避|한 번에 세 위협 회피",
"永安公寓的秘密 · 完成全部一般異常、特殊事件及結局圖鑑。|Complete all records|全図鑑完成|모든 도감 완성",
"下班打卡 · 解鎖其他32項成就。|All other achievements|他の全実績|다른 모든 업적"]
const translated=["Indicator runs backwards or flips|数字や方向が逆転|층 표시 반전",
"Impossible basement|存在しない地下階|없는 지하층",
"Repeated or extra buttons|ボタンの重複・増加|버튼 수와 내용 변화",
"Wrong button order|ボタンの配列違い|버튼 순서 변경",
"Two missing notices|掲示が二枚足りない|공지 두 장 사라짐",
"Unreadable notices|掲示の文字化け|공지 글자 깨짐",
"Changed notice frame|掲示板の外観変化|게시판 외형 변화",
"Missing notice board|掲示板消失|게시판 사라짐",
"My résumé is posted|自分の履歴書|내 이력서",
"Impossible missing person|奇妙な尋ね人|이상한 실종 공고",
"People sorted as waste|人を分別するごみ表|사람을 쓰레기로 분류",
"Reordered notices|掲示の並び替え|공지 순서 변경",
"Changed gardening photograph|植栽写真の異変|조경 사진 변화",
"My debts fill the notice|自分の滞納通知|내 미납 내역",
"New notice topic|掲示の内容変化|공지 주제 변경",
"Reversed reflection|逆に動く鏡像|반대로 움직이는 반사",
"Print on the glass|鏡の手形|거울 손자국",
"Reflection faces away|背を向ける鏡像|돌아서지 않는 모습",
"Deep scratches under the mirror|鏡の下の爪痕|거울 아래 긁힌 자국",
"No reflection of me|自分が映らない|사라진 내 모습",
"Shattered mirror|割れた鏡|깨진 거울",
"Missing mirror|鏡の消失|거울 사라짐",
"Another cabin reflected|異なる鏡の世界|거울 속 다른 장면",
"Never blinks|瞬きをしない|깜박이지 않음",
"Eyes stay shut|閉じたままの目|계속 감은 눈",
"Uneven blinking|奇妙な瞬き|불규칙한 눈 깜박임",
"Unmoving stare|直立して見つめる|꼿꼿한 응시",
"Two missing ads|広告が二枚足りない|광고 두 장 사라짐",
"Unreadable ads|広告の文字化け|광고 글자 깨짐",
"Changed ad frame|広告板の外観変化|광고판 외형 변화",
"Missing ad board|広告板消失|광고판 사라짐",
"Eyes track you|追ってくる視線|따라오는 눈동자",
"Changed model’s face|モデルの顔の変化|모델 얼굴 변화",
"Different ad imagery|広告写真の異変|광고 사진 변화",
"Messages about overtime|残業のメッセージ|야근 문구",
"Impossible ad dates|広告の日付異常|광고 날짜 오류",
"Floating paper|浮かぶ紙|떠오르는 종이",
"Sliding paper|動く紙|움직이는 종이",
"Posters swap when unseen|目を離すと入れ替わる|안 볼 때 바뀌는 위치",
"Shadow in diffuser|照明の黒い影|전등 속 그림자",
"Extra tubes|蛍光管の数の変化|형광등 수 변화",
"Four cameras|四隅のカメラ|네 모서리 카메라",
"Camera LED changes|カメラのランプ異常|카메라 표시등 변화",
"Water dripping|天井の水漏れ|천장 누수",
"New ventilation grille|黒い通気口|검은 환기구",
"Sudden brightness|急に明るくなる|갑자기 밝아짐",
"Lights out|消灯|소등",
"Amber lighting|黄色い光|노란 조명",
"Rapid flicker|異常な点滅|잦은 깜박임",
"One-way wet prints|入ってくる濡れた足跡|들어오는 젖은 발자국",
"Scattered paperwork|散乱した書類|흩어진 서류",
"Rusty puddles|錆び水|녹물",
"Hole in the floor|床の穴|바닥 구멍",
"Twisted tread|歪んだ床模様|휘어진 무늬",
"Another pair of shoes|知らない靴|낯선 신발",
"Countless tracks|無数の足跡|수많은 발자국",
"Black or glass floor|黒い床・ガラスの床|검은 바닥 또는 유리",
"Golden lift|金色のエレベーター|황금 승강기",
"Glass observation lift|ガラスの展望エレベーター|투명 전망 승강기",
"Factory lift|古い工場のエレベーター|낡은 공장 승강기"]
const anomalyName=a=>word(a.name+'|'+translated[catalog.findIndex(x=>a.id===x.id)])
const outcomes=['全黑・成功關門|Darkness kept out|闇を遮断|어둠 차단','全黑・黑暗侵入|Darkness entered|闇が侵入|어둠 침입','小孩・成功關門|Child kept out|子供を阻止|아이 차단','小孩・詭異笑聲|Strange laughter|不気味な笑い|괴상한 웃음','鄰居・成功關門|Neighbor kept out|隣人を阻止|이웃 차단','鄰居・精神疲勞|Neighbor overwhelmed you|隣人に疲弊|이웃으로 지침','警衛・接受協助|Guard accepted|警備員と同行|경비원 동행','警衛・關門|Guard declined|警備員を断る|동행 거절','假十六樓・走出|Left on false 16F|偽の16階で降車|가짜 16층 하차','假十六樓・關門|Refused false 16F|偽の16階を回避|가짜 16층 회피']

Object.assign(labels,{
 scan:'環顧六個方向|Check all six directions|6方向を確認|여섯 방향을 둘러보세요',
 info2:'工作了一整天，過度疲勞可能會讓你看見一些不正常的事物。|After a long day at work, exhaustion can make you see things.|一日中働いて疲れすぎると、おかしなものが見えることがあります。|하루 종일 일해 지치면 이상한 것이 보일 수 있어요.',
 info3:'請留意畫面上的疲勞進度條，疲勞程度會影響你的視野。|Watch the fatigue bar. Fatigue narrows your vision.|疲労ゲージに注意。疲れると視界が狭まります。|피로도 막대를 확인하세요. 피곤할수록 시야가 좁아집니다.',
 info4:'漏掉異常會增加疲勞，消除異常則能降低疲勞。過度疲勞可能會讓你失去意識。|Missing anomalies raises fatigue. Clearing them lowers it. Too much and you may pass out.|異常を見逃すと疲労が増し、消すと減ります。疲れすぎると気を失います。|이상 현상을 놓치면 피로가 쌓이고 없애면 줄어듭니다. 너무 피곤하면 쓰러질 수 있어요.',
 clue0:'好像有什麼地方跟剛才不一樣……|Something seems different…|さっきと何かが違う……|뭔가 아까와 달라졌어……',
 clue1:'仔細觀察電梯四周，找出與剛才不同的地方。|Look around the cabin for what changed.|周囲を見渡し、変わった所を探そう。|주위를 둘러보고 달라진 곳을 찾으세요.',
 clue2:'試著觀察左側的廣告欄。|Check the ads on the left.|左の広告板を見てみよう。|왼쪽 광고판을 확인하세요.',
 clue3:'面向左側牆面，執行揉眼操作。|Face the left wall and rub your eyes.|左の壁を向いて目をこすろう。|왼쪽 벽을 향해 눈을 비비세요.',
 find:'找出異常，面向該區域並揉眼。|Face the anomaly and rub your eyes.|異常を見つけ、そちらを向いて目をこすろう。|이상 현상을 향해 눈을 비비세요.',
 baseTime:'基本時間|Base time|基本時間|기본 시간',safeTime:'保障|Protected|保障|보장',refillTime:'補充|Refill|補充|보충',chance:'事件|Event|イベント|이벤트',fakeRate:'假16樓|False 16F|偽16階|가짜 16층',tiers:'低／中／高|Low / mid / high|低・中・高|하 / 중 / 상'
})
function lessonText(x){
 if(!x.lesson)return ''
 if(x.phase==='event'&&x.e<3&&x.decision===null)return tr(mobile?'warnTouch':'warn')
 if(x.task==='look')return tr(mobile?'drag':'look')+' '+tr('scan')+'　'+x.seen.size+'/6\n'+areas.slice(0,6).map((a,i)=>(x.seen.has(i)?'✓':'○')+word(a)).join('  ')
 if(x.task==='rub')return tr('clue'+[15,30,60].filter(t=>x.practice+1e-7>=t).length)+'\n'+tr('find')+' '+tr(mobile?'rubTap':'rub')
 if(x.floor===2&&x.age<5)return tr('info2')
 if(x.fatigueLesson&&x.phase==='ride'){
  if(x.floor===8&&x.age<5)return tr('info3')+'\n'+word('事件失敗會增加疲勞。|Failing an event raises fatigue.|イベントに失敗すると疲労が増します。|이벤트에 실패하면 피로가 쌓입니다.')
  if(x.floor===9&&x.age<5)return tr('info4')
 }
 return ''
}
function difficultyText(i){
 const secs=cfg.floor[i]*(cfg.last-1)
 return '<b>'+dif(i)+'</b>　'+tr('baseTime')+' '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+
 '<br><small>'+word(['今晚還有精神，慢慢看。|Take your time. You’re still alert.|まだ元気だ。ゆっくり見よう。|아직 여유가 있다. 천천히 살펴보자.','又加班了。保持清醒，平安回家。|Overtime again. Stay awake and get home safe.|今日も残業。眠らず無事に帰ろう。|또 야근이다. 정신 차리고 무사히 돌아가자.','連續加班，快撐不住了。|One late shift too many. You’re barely awake.|連日の残業で、もう限界だ。|계속된 야근에 이제 한계다.'][i])+'</small>'
}
