# Review of the 43 role-play conversations

File reviewed: the 43 conversations (not edited).

**Checked:** all 531 source lines in 43 scenes: 273 dialogue lines, 86 chunks with notes, 43 questions with 129 options, 43 variation lines, 43 tips, 43 headers.

**Result:** 5 wrong, 23 unnatural, 26 optional (one row each; a row can cover a line plus the note that goes with it).

**Furigana:** all 284 distinct kanji and reading pairs in the dialogues and questions are right, checked by eye and against the fugashi tagger. Every mismatch was the tagger's (何階 なんがい, 四人 よにん, 十分 じゅっぷん, 二十ページ にじゅっ, 七時 しちじ are all correct). Kanji choice is right too: 温かい for the bath, 暖かかった for the weather, 温めます for food. No particle is ungrammatical.

**Scenes with no findings (10):** s02, s05, s06, d04, d06, d14, d16, w06, w09, w12.

**Severity.** *Wrong*: false claim, or a quiz item that does not hold up. *Unnatural*: understandable, but a native speaker would not say it in that place to that person. *Optional*: taste, or a small overstatement.

**Evidence.** BSD, AMI, Tanaka and Tatoeba ids refer to the local corpora. BSD is scripted business dialogue (24,171 lines) and is the best guide here; it has almost no shop, hospital or building-site talk, so findings there rest mostly on own judgement. Tanaka is full of textbook translations, so a hit only there is weak support. AMI is translated from English and was not used as proof of naturalness.

## Wrong

| id | Line | Problem | Exact replacement | Evidence |
|---|---|---|---|---|
| s14 | `*〜と申します\|my name is ...\|The humble version of です. ...` | 申します is the humble form of 言います, not of です (that would be でございます). | `*〜と申します\|my name is ...\|The humble form of と言います. Use it in interviews, on the phone and at first business meetings.` | Dictionary meaning; BSD has 105 lines with 申します, e.g. 190329_J07_03#2 on the phone |
| w10 | `!Teachers do not call themselves 先生. Say 名前 + です.` | False as stated. Teachers of young children very often call themselves 先生 when talking to them. The true rule is about introducing yourself. | `!When you introduce yourself, say your name + です, without 先生. With small children, teachers do call themselves 先生.` | Own judgement; no page on this could be opened |
| d03 | Goal `Answer the four till questions`; tip `!The questions barely change from shop to shop. Learn the four and you can use any konbini.` | The clerk asks only three questions (heating, bag, chopsticks); 620 yen is not a question. The topics repeat, but the wording changes a lot, and that is what trips learners. | Goal: `Answer the three till questions and pay`. Tip: `!The topics repeat in every konbini, but the words change. お箸はお付けしますか and お箸はお使いになりますか both mean: do you need chopsticks?` | tsunagujapan.com, "12 phrases at convenience stores" lists both chopstick wordings, plus points card and receipt questions |
| d10 | `?{客\|きゃく}は どの サイズが ほしいですか。\|*S\|M\|L` | M is also defensible: the customer first says M を お願いします. Bare 客 and ほしい about a third person are also off. | `?どの サイズが {大\|おお}きかったですか。\|*M\|S\|L` | The scene's own lines 3 and 5 |
| s13 | `?{二人\|ふたり}は {何\|なに}を {食\|た}べますか。\|*{野菜\|やさい}の カレー\|...` | Not supported for Suzuki, who only says the shop has vegetable curry. | `?{二人\|ふたり}は どんな {店\|みせ}に {行\|い}きますか。\|*カレーの {店\|みせ}\|ラーメンの {店\|みせ}\|{魚\|さかな}の {店\|みせ}` | The scene's own lines 5 and 6 |

## Unnatural

| id | Line | Problem | Exact replacement | Evidence |
|---|---|---|---|---|
| s04 | 佐藤: `{一\|ひと}つ {質問\|しつもん}が あります。` and the reply `はい、お{願\|ねが}いします。` | Sato announces a question, then never asks one; a request follows. | `佐藤\|プルリクエストを {見\|み}ました。{一\|ひと}つ お{願\|ねが}いが あります。\|I looked at your pull request. I have one request.` then `アミット\|はい、{何\|なん}ですか。\|Yes, what is it?` | Tanaka train:3757 一つお願いがあります |
| s08 | `{教\|おし}えて くださいませんか。` and its chunk | Correct, but textbook-stiff between teammates at a desk. | `アミット\|この API の {使\|つか}い{方\|かた}が {分\|わ}かりません。{教\|おし}えて もらえますか。\|I don't understand how to use this API. Could you show me?` Chunk: `*教えてもらえますか\|could you show me?\|The everyday polite request between colleagues. 教えてくださいませんか is more formal.` If the scene must drill くださいませんか (grammar tag `te_kudasaimasenka`), keep it and add the note. | くださいませんか: 0 in BSD. 教えてもらえますか / いただけますか type: 28 in BSD, e.g. 190315_E002_15#4 |
| s09 | `?アミットさんは いつ {終\|お}わりますか。` | A person does not 終わる; the work does. | `?この {機能\|きのう}は いつ できますか。\|*{月曜日\|げつようび}\|{金曜日\|きんようび}\|{今日\|きょう}` | Tanaka train:6490 宿題はいつ終わりますか (the task is the subject) |
| s12 | アミット: `{鈴木\|すずき}さんは まだ {帰\|かえ}りませんか。` | Word for word from "aren't you going home yet". It sounds like nudging Suzuki to leave; people say まだ帰らないんですか or まだ仕事ですか. | `アミット\|{鈴木\|すずき}さんは まだ {仕事\|しごと}ですか。\|Are you still working, Suzuki-san?` | 0 corpus hits for まだ帰りませんか; BSD 190315_J011_13#5 この後まだ仕事か |
| s14 | 面接官: `どんな {仕事\|しごと}を しましたか。` | Too bare for "have you done"; an interviewer adds 今まで or これまで. | `面接官\|{今\|いま}まで どんな {仕事\|しごと}を しましたか。\|What kind of work have you done so far?` | Own judgement |
| s14 | アミット: `{三年間\|さんねんかん}、ウェブアプリを {作\|つく}りました。React と Python を {使\|つか}いました。` | With 三年間, 作りました sounds like one app that took three years. Ongoing work takes ていました. | `アミット\|{三年間\|さんねんかん}、ウェブアプリを {作\|つく}って いました。React と Python を {使\|つか}って いました。\|I built web apps for three years. I used React and Python.` | BSD 190329_E05_01#6 店長として3年間働いてきました; 0 hits for 年間 + 作りました |
| s14 | 面接官: `どうして {日本\|にほん}で {働\|はたら}きたいですか。` | A どうして question about someone's motive needs んですか. Without it this is a well-known learner sentence. | `面接官\|どうして {日本\|にほん}で {働\|はたら}きたいんですか。\|Why do you want to work in Japan?` (んです is unit 30, but only the interviewer says it.) Without んです: `{日本\|にほん}で {働\|はたら}きたい {理由\|りゆう}は {何\|なん}ですか。` | BSD 190315_E012_15#7 なぜあなたはここB社で働きたいのですか; 0 corpus hits for どうして + たいですか |
| s15 | `?{客\|きゃく}は {何\|なに}を {変\|か}えたいですか。` | たいですか asks the listener about their own wish; for a third person use たいと言っています. Bare 客 is blunt. | `?お{客\|きゃく}さんは {何\|なに}を {変\|か}えたいと {言\|い}って いますか。\|*{色\|いろ}\|{名前\|なまえ}\|ボタンの {場所\|ばしょ}` | Standard grammar rule for たい |
| d05 | `?{渋谷\|しぶや}の {電車\|でんしゃ}は どこですか。` | 渋谷の電車 is "Shibuya's train", and platforms are asked with 何番線. | `?{渋谷\|しぶや}に {行\|い}く {電車\|でんしゃ}は {何番線\|なんばんせん}ですか。\|*{三番線\|さんばんせん}\|{一番線\|いちばんせん}\|{十五番線\|じゅうごばんせん}` | Own judgement |
| d08 | アミット: `{土曜日\|どようび}、{暇\|ひま}ですか。` | To someone you are on です/ます terms with, 暇ですか can sound like "you have nothing to do, right?". | `アミット\|{土曜日\|どようび}、{時間\|じかん}が ありますか。\|Do you have time on Saturday?` | 暇ですか: 0 in BSD, 8 in Tanaka. お時間ありますか is the BSD form, e.g. 190329_J05_12#4 |
| d09 | 森: `{夜\|よる}に {出\|だ}しては いけませんよ。` and chunk `よ makes the rule a friendly warning` | てはいけませんよ is how a parent or teacher scolds; from neighbour to adult it is not friendly, so the note is wrong too. | `森\|{八時\|はちじ}までです。{夜\|よる}は {出\|だ}さないで くださいね。\|Until eight. Please don't put it out at night.` Chunk: `*〜ないでくださいね\|please don't, all right?\|ね keeps it friendly. 〜てはいけません is for signs and rules.` The grammar tag `te_wa_ikemasen` for d09 then needs changing. | All てはいけませんよ prohibitions in Tanaka and Tatoeba are elder to child (Tanaka train:20710, Tatoeba 12490). BSD colleagues say ないでくださいね (190315_J008_03#12). The app's own grammar card calls てはいけません "Strong. It suits rules and signs" |
| d10 | 店員: `はい、あります。サイズは {何\|なに}が いいですか。` | Too plain for shop staff to a customer. | `店員\|はい、ございます。サイズは {何\|なに}が よろしいですか。\|Yes, we do. What size would you like?` | BSD 190315_J009_08#9 どちらがよろしいですか; 190315_E003_10#18 ベッドがございます |
| d13 | `?{明日\|あした}の {天気\|てんき}は {何\|なん}ですか。` | 天気は何ですか is not said. | `?{明日\|あした}の {天気\|てんき}は どうですか。\|*{雪\|ゆき}です\|{雨\|あめ}です\|{晴\|は}れです` | Tanaka train:6870 明日の天気はどうですか; 0 hits for 天気は何 |
| w01 | アミット: `インドテックの アミットです。{田中\|たなか}さんを お{願\|ねが}いします。` | A call to a client without お世話になっております sounds like a cold caller. It is the fixed opening. | `アミット\|インドテックの アミットです。いつも お{世話\|せわ}に なって おります。{田中\|たなか}さんを お{願\|ねが}いします。\|This is Amit from IndoTech. Thank you for your continued support. May I speak to Tanaka-san?` Add chunk: `*いつもお世話になっております\|thank you for your continued support\|The fixed opening of a business call. Learn it whole.` | BSD phone scenes 190329_J07_03#2-5, 190329_J06_03#2-3, 190315_J009_04#3-5; 47 BSD hits |
| w01 | 受付: `すみません、{田中\|たなか}は {今\|いま} {会議中\|かいぎちゅう}です。` | A company reception apologises to a caller with 申し訳ありません, not すみません. | `受付\|お{世話\|せわ}に なって おります。{申\|もう}し{訳\|わけ}ありません。{田中\|たなか}は {今\|いま} {会議中\|かいぎちゅう}です。\|Thank you for calling. I'm very sorry, Tanaka is in a meeting now.` | BSD 190329_J06_03#4 申し訳ございません、ただいま外出しておりますが |
| w01 | アミット: `じゃあ、{三時\|さんじ}に また {電話\|でんわ}します。` and its chunk | じゃあ and plain 電話します are colleague level. To a client: では and お電話します. | `アミット\|では、{三時\|さんじ}に また お{電話\|でんわ}します。\|Then I'll call again at three.` Chunk: `*またお電話します\|I'll call again\|お + 電話します is humble, so it suits a client.` | BSD 190329_J03_08#16 調べてすぐにお電話します; lines promising to call, contact or visit open with では or それでは 19 times in BSD, with じゃあ once |
| w02 | `?プリヤさんは {何回目\|なんかいめ}ですか。` | Number of what? The question lacks 日本は. | `?プリヤさんは、{日本\|にほん}は {何回目\|なんかいめ}ですか。\|*{二回目\|にかいめ}\|{初\|はじ}めて\|{三回目\|さんかいめ}` | Own judgement |
| w03 | 店員: `はい、すぐ {持\|も}って {来\|き}ます。` | Plain verb to a customer, in a scene that teaches service speech. | `店員\|はい、すぐ お{持\|も}ちします。\|Yes, I'll bring one right away.` | BSD 190315_J007_18#13 すぐにお持ちします |
| w04 | ホール: `{子供\|こども}が {食\|た}べますから、` | Bare 子供 sounds like the speaker's own child; a customer's child is お子さん or お子様. | `ホール\|お{子\|こ}さんが {食\|た}べますから、{甘\|あま}いのを お{願\|ねが}いします。\|A child is eating it, so the mild one, please.` | BSD 190329_J03_07#15 米山さんのお子さん, 190329_E14_16#15 お子様 |
| w05 | 客: `この {靴\|くつ}の ...`; 店員: `すみません、{黒\|くろ}は ありません。{茶色\|ちゃいろ}は あります。` | Nobody has mentioned black, so the answer comes from nowhere. ありません is also blunt to a customer. | `客\|すみません、この {黒\|くろ}い {靴\|くつ}の {二十六\|にじゅうろく}センチは ありますか。\|Excuse me, do you have these black shoes in 26 cm?` and `店員\|{申\|もう}し{訳\|わけ}ありません。{黒\|くろ}は {二十六\|にじゅうろく}センチが ございません。{茶色\|ちゃいろ}は ございます。\|I'm very sorry. We don't have 26 cm in black. We do have it in brown.` | Logic of the scene; ございます to customers: BSD 190315_E003_10#18 |
| w07 | 看護師: `どこが {痛\|いた}いですか。` | The patient has just said the foot hurts, so the nurse seems not to have listened. | `看護師\|{足\|あし}の どこが {痛\|いた}いですか。\|Where on your foot does it hurt?` | Logic of the scene |
| w07 | 看護師: `{先生\|せんせい}に {言\|い}いますね。{薬\|くすり}は もう ...` and its chunk | 先生に言いますね has the ring of "I'm telling the teacher". Staff say 伝えます. Nurses say お薬 to patients. | `看護師\|{分\|わ}かりました。{先生\|せんせい}に {伝\|つた}えますね。お{薬\|くすり}は もう {飲\|の}みましたか。\|I see. I'll let the doctor know. Have you taken your medicine yet?` Chunk: `*先生に伝えますね\|I'll let the doctor know\|先生 is the doctor here, not a teacher.` | BSD 190315_E013_05#33 彼女に伝えておきますね, 190329_J04_05#37 |
| w11 | `?どうして {気\|き}を つけますか。` | Not a question anyone asks: どうして does not go with a plain habitual ます here. | `?{配達員\|はいたついん}は どうして「{気\|き}を つけて ください」と {言\|い}いましたか。\|*{荷物\|にもつ}が {重\|おも}いから\|{荷物\|にもつ}が {熱\|あつ}いから\|{荷物\|にもつ}が {高\|たか}いから` | Own judgement |

## Optional

| id | Line | Point | Suggested replacement | Evidence |
|---|---|---|---|---|
| s01 | `{日本語\|にほんご}は まだ {少\|すこ}しですが、` | Elliptical; the usual phrase is まだまだですが (the course teaches まだまだです in w02). | `{日本語\|にほんご}は まだまだですが、{頑張\|がんば}ります。` / `My Japanese still has a long way to go, but I'll do my best.` | Own judgement |
| s01 | Note `The most used line at work.` | Unsupported superlative. | `One of the most used lines at work.` | BSD: よろしくお願い 142, ありがとうございま 572 |
| s03 | `~... and it is the payment page.` | "Payment" is beyond N5 vocabulary. | Add a hint: `(支払いのページ, しはらいのページ)` | Own judgement |
| s04 | `{名前\|なまえ}は いいです。` | はいいです can be heard as "never mind the name". | `{名前\|なまえ}は それで いいです。でも、コメントが ありませんね。` / `The name is fine like that. But there are no comments, are there?` | Own judgement |
| s07 | `マイクが オフですよ。` | Understood, but in online meetings people say ミュート. Worth changing, as this is the word learners will hear. | `{鈴木\|すずき}さん、ミュートに なって いますよ。` / `Suzuki-san, you're on mute.` | Own judgement; no meeting-app data in the corpora |
| s09 | `テストも {書\|か}きますから、` | To your lead, から sounds a little like self-justification; the app says so itself in s11. ので is only taught in unit 30, so keeping から is defensible. | `テストも {書\|か}くので、{月曜日\|げつようび}でも いいですか。` and the tip and variation to ので | BSD: ので + request 42 lines, polite から + request 3 |
| s10 | Tip `This one swap makes you sound fluent.` | Overstated. | `This one swap makes your answer sound natural.` | Own judgement |
| s11 | Note `Only for someone who is ill or hurt.` | Also said to someone whose family is ill, which is this scene's own variation. | `Only when someone is ill or hurt, or their family is.` | BSD 190329_J10_15#32 お子さん、お大事にしてください |
| s13 | `カレーの {店\|みせ}は どうですか。{野菜\|やさい}の カレーが` | カレー屋 and 野菜カレー are the everyday words. | `じゃあ、カレー{屋\|や}は どうですか。{野菜\|やさい}カレーが ありますよ。` | BSD 190315_J003_02#7 美味しいカレー屋がある |
| s15 | `{何色\|なにいろ}が いいですか。` | The scene teaches client language, so よろしい fits better. | `{何色\|なにいろ}が よろしいですか。` | BSD 190315_J009_08#9 |
| s15 | Goal `Explain steps and answer can it do questions` | Hard to parse in English. | `Explain the steps and answer "can it do this?" questions` | Own judgement |
| d01 | Title `Meeting a new neighbour`, place `Share house` | Someone in a shared house is a housemate; "share house" is Japanese English. | Place: `Apartment hallway` (fits Mori as the neighbour in d09) | d09 |
| d02 | English `Right, then. Thank you.` | Reads as the filler "right then", not as 右ですね. | `To the right. Thank you.` | Own judgement |
| d05 | Note `You hear it in every station announcement.` | JR stations in Kansai say 番のりば. | `You hear it in most station announcements. In Kansai, JR says 〜番のりば.` | tetsudo-ch.com headline JR大阪駅1番のりば (title only read) |
| d07 | `{家\|いえ}で ゲームを した。` / `{映画\|えいが}を {見\|み}た。` | The tip says friends drop particles, but the lines keep them. | `{家\|いえ}で ゲームした。ゆきは?` and `{友達\|ともだち}と {映画\|えいが} {見\|み}た。` | Own judgement |
| d09 | `ごみは {何曜日\|なんようび}ですか。` | ごみの日 is the set phrase, and the English already says "rubbish day". | `すみません、ごみの {日\|ひ}は {何曜日\|なんようび}ですか。` | Own judgement |
| d09 | Note `One of the first signs you meet in any flat.`; tip `Neighbours notice, and like it.` | The sign differs by city (燃やすごみ, 可燃ごみ). The neighbour claim cannot be shown. | Note: `On most rubbish signs. Some cities write 燃やすごみ or 可燃ごみ.` Tip: `!Repeat the days back to check them.` | Own judgement |
| d11 | 駅員: `これですか。` | Staff would say こちらですか. | `こちらですか。` | Own judgement |
| d12 | ゆき: `どうぞ、{入\|はい}って ください。` | At a home entrance 上がってください is the idiomatic invitation; 入ってください fits a room. | `どうぞ、{上\|あ}がって ください。` | BSD 入ってください occurs for offices and rooms (190315_E012_14#1) |
| d15 | `{日本語\|にほんご}が まだ {上手\|じょうず}じゃありません。` | は is more natural with まだ + negative, and s01 uses it. | `すみません、{日本語\|にほんご}は まだ {上手\|じょうず}じゃありません。` | Own judgement |
| w04 | `ラーメンを {二\|ふた}つ、カレーを {一\|ひと}つ`; tip `that is the whole safety system` | A called order drops を, and the goal is speed. The tip is overstated. | `オーダーです。ラーメン {二\|ふた}つ、カレー {一\|ひと}つ お{願\|ねが}いします。` Tip: `!Repeat the number back. In a loud kitchen that is how mistakes get caught.` | Own judgement |
| w05 | Note `Say it before you walk away, never after.` | Odd advice; nobody would say it after. | `Say it before you leave the customer to check something.` | phrase_sources.json, entry 少々お待ちください |
| w07 | `{気分\|きぶん}は どうですか。`; `~Now the patient could not sleep.` | Nurses usually say ご気分はいかがですか. The variation needs a potential form. | `ご{気分\|きぶん}は いかがですか。` (chunk too). Variation: add the hint `(眠れませんでした, ねむれませんでした)` | Tanaka train:2988 気分はいかがですか |
| w08 | 田中: `はい、はい。ありがとう。` | A doubled はい can sound grudging ("yeah, yeah"). Fine if you want a grumpy resident, but the English says "All right". | `はい。ありがとう。` | Own judgement |
| w11 | `{山下\|やました}さんですか。` | Couriers tend to use 様; さん is also heard. | `{山下\|やました}{様\|さま}ですか。` | w06 already teaches 様 for customers |
| w11 | `{重\|おも}いですから、` | ので is smoother in a warning. Same unit-order caveat as s09. | `{重\|おも}いので、{気\|き}を つけて ください。` | BSD ので + request 42 lines |

## Claims in notes and tips that hold up

大丈夫です as "no" at a till; お疲れ様でした to the person leaving; ご苦労様 not said upwards (BSD 190315_J005_10#1 and 190329_J20_17#40 fit); 田中 without さん to outsiders (BSD 190315_J004_03#8 坂田がすぐにまいります); first floor = ground floor; taxi rear door opened by the driver; card taken with both hands and read; お邪魔します at the 玄関 and お邪魔しました on leaving.
