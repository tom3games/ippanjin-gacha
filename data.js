// 一般人ガチャ: 文言とデータ。ブラウザでも node でも読める（globalThis.IG_DATA）
// 人物は全員架空（写真は生成した物）。実在の人・お店ではない。等級は創作なので人に付けてよい（2026-12-03 本人）
;(function (root) {
  // ガチャの等級。p は出る割合（%）。2026-12-03 本人「ガチャじゃない。くじなんやが。変えて」で当てくじ（3等〜特賞）からガチャガチャに
  const RARS = [
    { k: 'c', p: 56, ja: 'N', en: 'N' },
    { k: 'b', p: 29, ja: 'R', en: 'R' },
    { k: 'a', p: 14, ja: 'SR', en: 'SR' },
    { k: 's', p: 1, ja: 'シークレット', en: 'Secret' }  // 4%→1%（2026-12-03 本人「シークレットの確率下げて」）,
  ]
  // 一般人（架空）50人。本人がくれた「キャラクター設定案50人」（2026-12-03）の名前と紹介文。写真は img/<id>.webp
  // 等級: 1〜20 は N、22〜42 は R、21（家族のために働くスーパーマン）と 44〜50（レアキャラクター）は SR、43（グラドル・前に生成した架空の人）はシークレット
  // 50 のラーメン哲学者は紹介文が途中で切れていたので、こちらで書いた
  const PEOPLE = [
    { id: 'c01', r: 'c', ja: '早弁の田中くん', en: 'Tanaka the Early Luncher', d: '早弁をするが食べるのが遅すぎて、食べ終わる頃には授業が終わっている。', de: 'Sneaks an early lunch in class, but eats so slowly that class is over by the time he finishes.' },
    { id: 'c02', r: 'c', ja: 'ポケットライトマン', en: 'Pocket Light Man', d: 'ポケットの中でスマホのライトが点灯。本人はまだ気づいていない。', de: 'His phone flashlight is on inside his pocket. He still has not noticed.' },
    { id: 'c03', r: 'c', ja: 'クロス改札マン', en: 'Cross-Gate Man', d: '利き手と改札の位置が合わず、毎朝身体をねじって通過する。', de: 'His dominant hand is on the wrong side of the ticket gate, so he twists through every morning.' },
    { id: 'c04', r: 'c', ja: '冷蔵庫パトロールおじさん', en: 'Fridge Patrol Uncle', d: '何も食べるものがないと分かっているのに、1日10回冷蔵庫を開ける。', de: 'Knows there is nothing to eat, yet opens the fridge ten times a day.' },
    { id: 'c05', r: 'c', ja: '通知待機くん', en: 'Notification Watcher', d: '通知が来ていないことを確認するために、5秒おきにスマホを見る。', de: 'Checks his phone every five seconds to confirm there are still no notifications.' },
    { id: 'c06', r: 'c', ja: '価格比較おじさん', en: 'Price Comparison Uncle', d: '20円安い商品を探すために、20分悩む。', de: 'Spends twenty minutes deciding to save twenty yen.' },
    { id: 'c07', r: 'c', ja: '傘忘れ常習犯', en: 'Serial Umbrella Loser', d: '毎年何本も傘を買う。毎年どこかに置いてくる。', de: 'Buys several umbrellas every year. Leaves every one of them somewhere.' },
    { id: 'c08', r: 'c', ja: '自撮り研究家', en: 'Selfie Researcher', d: '100枚撮影して、結局最初の1枚を使う。', de: 'Takes a hundred selfies, then uses the first one.' },
    { id: 'c09', r: 'c', ja: '靴下片方失踪事件の被害者', en: 'Victim of the Missing Sock Case', d: '片方の靴下だけが異常な速度で消えていく。', de: 'Only one sock of each pair vanishes, at an alarming rate.' },
    { id: 'c10', r: 'c', ja: '買い物袋限界突破マン', en: 'Shopping Bag Overloader', d: '一度に全部持とうとする。往復するという選択肢はない。', de: 'Carries every bag in one trip. A second trip is not an option.' },
    { id: 'c11', r: 'c', ja: 'メガネ捜索隊', en: 'Glasses Search Party', d: '頭の上にメガネを乗せたまま、家中を探し回る。', de: 'Searches the whole house for his glasses, which are on his head.' },
    { id: 'c12', r: 'c', ja: '閉ボタン連打マン', en: 'Close Button Masher', d: 'エレベーターの閉ボタンを押す速さだけは誰にも負けない。', de: 'Nobody presses the elevator close button faster.' },
    { id: 'c13', r: 'c', ja: 'トイレットペーパー三角折り職人', en: 'Toilet Paper Triangle Artisan', d: '家のトイレットペーパーを必ず三角に折る。自分しか使わない。', de: 'Always folds the toilet paper into a triangle at home. She is the only one who uses it.' },
    { id: 'c14', r: 'c', ja: 'レシート保管おじさん', en: 'Receipt Keeper', d: '何年も前のレシートを財布に大切に保管している。', de: 'Keeps receipts from years ago carefully in his wallet.' },
    { id: 'c15', r: 'c', ja: '音量偶数絶対マン', en: 'Even Volume Only Man', d: 'テレビの音量が奇数だと落ち着かない。', de: 'Cannot relax if the TV volume is an odd number.' },
    { id: 'c16', r: 'c', ja: '電子レンジ残り1秒マン', en: 'One Second Left Stopper', d: '残り1秒になる前に停止ボタンを押すことにこだわる。', de: 'Insists on stopping the microwave before the last second.' },
    { id: 'c17', r: 'c', ja: 'カーテン隙間警察', en: 'Curtain Gap Police', d: 'カーテンの隙間が1cmでもあると気になって仕方ない。', de: 'A one-centimeter gap in the curtains is unbearable.' },
    { id: 'c18', r: 'c', ja: '充電80％教信者', en: 'Devotee of the 80% Charge', d: '充電を80％で止めることに人生をかけている。', de: 'Has dedicated her life to unplugging at exactly 80 percent.' },
    { id: 'c19', r: 'c', ja: 'ティッシュ二枚使い禁止マン', en: 'One Tissue Only Man', d: 'どんな状況でもティッシュは1枚しか使わない。', de: 'No matter what happens, he uses exactly one tissue.' },
    { id: 'c20', r: 'c', ja: 'スーパーのカゴ斜め置きおじさん', en: 'Diagonal Basket Uncle', d: 'カゴの置き方に独自の美学がある。', de: 'Has his own aesthetics about how a shopping basket should be placed.' },
    { id: 'c21', r: 'a', ja: '家族のために働くスーパーマン', en: 'A Superhero Working for His Family', d: 'いつも家族のために働くスーパーマン。今日も満員電車に乗り込む。', de: 'A superhero who always works for his family. Today he boards the packed train again.' },
    { id: 'c22', r: 'b', ja: '定時ダッシュの忍者', en: 'The 5 O\'Clock Ninja', d: '定時になる3秒前から帰宅準備が完了している。', de: 'Fully ready to leave three seconds before closing time.' },
    { id: 'c23', r: 'b', ja: '会議で一度も発言しない人', en: 'The Silent Meeting Member', d: '1時間の会議を完璧な相づちだけで乗り切る。', de: 'Gets through an hour-long meeting with perfect nodding alone.' },
    { id: 'c24', r: 'b', ja: 'コピー機と戦う新人', en: 'Rookie vs. Copy Machine', d: '紙詰まりが起きるたびに、なぜか機械に謝っている。', de: 'Every time the paper jams, she apologizes to the machine.' },
    { id: 'c25', r: 'b', ja: '休み時間終了5秒前にトイレに行く人', en: 'Bathroom Run at the Last Second', d: 'なぜ毎回ギリギリを攻めるのか本人にも分からない。', de: 'Why he always cuts it this close is a mystery even to him.' },
    { id: 'c26', r: 'b', ja: 'ノートだけ完璧な学生', en: 'Perfect Notes Student', d: 'ノートは芸術作品。テストの点数は平均以下。', de: 'His notes are works of art. His test scores are below average.' },
    { id: 'c27', r: 'b', ja: '給食おかわり交渉人', en: 'School Lunch Negotiator', d: '余った給食を手に入れるための交渉術がすごい。', de: 'His negotiation skills for leftover school lunch are impressive.' },
    { id: 'c28', r: 'b', ja: '職員室に入る前に3回深呼吸する人', en: 'Three Deep Breaths at the Staff Room', d: '先生に用事があるだけなのに、毎回ラスボス戦のような緊張感。', de: 'She only needs to see a teacher, but it feels like a final boss every time.' },
    { id: 'c29', r: 'b', ja: '常に小走りのおじさん', en: 'Always-Jogging Uncle', d: '急いでいるわけではない。歩くという概念が薄い。', de: 'He is not in a hurry. He just does not really believe in walking.' },
    { id: 'c30', r: 'b', ja: '独り言実況マン', en: 'Self Play-by-Play Man', d: '自分の行動をすべて実況しながら生活している。', de: 'Narrates everything he does, all day long.' },
    { id: 'c31', r: 'b', ja: '横断歩道ダッシュ選手', en: 'Crosswalk Sprinter', d: '青信号が点滅すると、急にオリンピックが始まる。', de: 'When the walk signal blinks, the Olympics begin.' },
    { id: 'c32', r: 'b', ja: 'コンビニ入店前に髪を整える男', en: 'Hair Check Before the Convenience Store', d: '店員さんに見られるわけでもないのに毎回セットする。', de: 'Nobody is looking, but he fixes his hair every time.' },
    { id: 'c33', r: 'b', ja: '犬にだけ敬語を使う人', en: 'Polite Only to Dogs', d: '人間にはタメ口。犬には「お疲れさまです」。', de: 'Casual with humans. To dogs: "Thank you for your hard work."' },
    { id: 'c34', r: 'b', ja: '自動ドア開かないマン', en: 'Automatic Door Nemesis', d: '自動ドアの前で何度も前後運動を繰り返す。', de: 'Steps back and forth in front of automatic doors, again and again.' },
    { id: 'c35', r: 'b', ja: 'イヤホン外した瞬間に話しかけられる人', en: 'Talked To the Moment the Earbud Comes Out', d: '外した瞬間に限って誰かが話しかけてくる。', de: 'Someone always speaks to her the moment she takes them out.' },
    { id: 'c36', r: 'b', ja: '風呂場ライブ歌手', en: 'Bathroom Live Singer', d: '毎晩の入浴が全国ツアーの最終公演。', de: 'Every bath is the final night of his national tour.' },
    { id: 'c37', r: 'b', ja: '毎日コンビニ弁当のおじさん', en: 'Daily Convenience Store Bento Uncle', d: '温めますかと聞かれる前に、いつも「お願いします」と答える。', de: 'Answers "Yes, please" before they even ask about heating it up.' },
    { id: 'c38', r: 'b', ja: '母親からのLINEを待つ大学生', en: 'Waiting for Mom\'s Message', d: '仕送りの連絡だけは返信速度が異常に速い。', de: 'Replies impossibly fast when the message is about money from home.' },
    { id: 'c39', r: 'b', ja: '休日の予定がない男', en: 'No Plans for the Weekend', d: '金曜日は楽しみ。土曜日の昼には少し後悔している。', de: 'Excited on Friday. A little regretful by Saturday noon.' },
    { id: 'c40', r: 'b', ja: '自分へのご褒美が多すぎる人', en: 'Too Many Self-Rewards', d: '頑張った日も、頑張っていない日もご褒美がある。', de: 'There is a reward on days she worked hard, and on days she did not.' },
    { id: 'c41', r: 'b', ja: '公園のベンチで鳩を見つめるおじさん', en: 'Pigeon Watching Uncle', d: '鳩との距離感だけは誰よりも熟知している。', de: 'Knows the perfect distance from pigeons better than anyone.' },
    { id: 'c42', r: 'b', ja: '毎朝同じ電車に乗る人', en: 'Same Train Every Morning', d: '名前も知らない乗客に、勝手に親近感を抱いている。', de: 'Feels a quiet bond with passengers whose names he will never know.' },
    { id: 'c43', r: 's', ja: '左右差を気にするグラドル', en: 'Gravure Idol Worried About Symmetry', d: '撮影中も左右差が気になって仕方ない。本人にとっては重大な問題らしい。', de: 'Even during shoots she cannot stop worrying about left-right differences. To her, it is a serious matter.' },
    { id: 'c44', r: 'a', ja: '見た目だけ社長', en: 'Looks-Like-a-CEO', d: '会社は持っていないが、貫禄だけは上場企業の社長。', de: 'Owns no company, but carries himself like the CEO of a listed one.' },
    { id: 'c45', r: 'a', ja: '捨てられないコレクター', en: 'The Collector Who Cannot Throw Away', d: 'いつか使うと言い続けて30年。いつかはまだ来ていない。', de: '"I will use it someday," for thirty years. Someday has not come.' },
    { id: 'c46', r: 'a', ja: '電車睡眠の達人', en: 'Master of Train Naps', d: '立ったままでも眠れる。降りる駅だけは絶対に間違えない。', de: 'Can sleep standing up. Never misses his stop.' },
    { id: 'c47', r: 'a', ja: '筋肉が先に出勤する男', en: 'His Muscles Arrive First', d: 'スーツのサイズ選びが難しい。本人は今日も胸を張っている。', de: 'Finding a suit that fits is hard. He still walks in chest out.' },
    { id: 'c48', r: 'a', ja: '真顔練習家', en: 'Straight Face Trainee', d: '鏡の前で真顔を練習している。何に備えているのかは不明。', de: 'Practices a straight face in the mirror. What for, nobody knows.' },
    { id: 'c49', r: 'a', ja: '地元のファッションリーダー', en: 'Local Fashion Leader', d: '商店街では知らない人がいない。今日も誰よりもおしゃれ。', de: 'Everyone on the shopping street knows her. Today again, the best dressed of all.' },
    { id: 'c50', r: 'a', ja: 'ラーメン哲学者', en: 'Ramen Philosopher', d: 'ラーメンを前に、スープの意味を考え始める。気づいたら麺がのびている。', de: 'Starts pondering the meaning of the soup. By the time he is done, the noodles are soggy.' },
    // 2026-12-03 本人の追加依頼
    { id: 'c51', r: 'c', ja: 'スティックのりを奥まで戻して返す人', en: 'Returns the Glue Stick Fully Retracted', d: '借りたスティックのりを、奥までしまってから返してくる。次の人は、くるくる回すところから始まる。', de: 'Returns the borrowed glue stick twisted all the way down. The next person has to start by twisting it back up.' },
    { id: 'c52', r: 'b', ja: '昨日奥さんと喧嘩した人', en: 'Had a Fight with His Wife Last Night', d: '今日はお弁当が無い。カップ麺を見つめる理由は、誰も聞けない。', de: 'No packed lunch today. Nobody dares to ask why he is staring at a cup of instant noodles.' },
    // 2026-12-04 本人「クスッと笑える瞬間の人を追加」
    { id: 'c53', r: 'c', ja: '止まったエスカレーターでつまずく人', en: 'Trips on the Stopped Escalator', d: '止まったエスカレーターに乗った瞬間、体だけ前に進む。', de: 'Steps onto a stopped escalator and only his upper body keeps going.' },
    { id: 'c54', r: 'b', ja: '改札で止められた人', en: 'Stopped at the Ticket Gate', d: '後ろに15人並んだ瞬間に、ピンポーンが鳴った。', de: 'The gate chimes shut just as fifteen people line up behind her.' },
    { id: 'c55', r: 'c', ja: 'インカメで絶景を撮った人', en: 'Shot the View on the Selfie Camera', d: '絶景を撮ったつもりが、自分の驚いた顔が保存されていた。', de: 'Meant to shoot the view. Saved a photo of his own surprised face.' },
    { id: 'c56', r: 'b', ja: '手を振り返した人', en: 'Waved Back by Mistake', d: '笑顔で手を振り返した。相手は後ろの人に振っていた。', de: 'Waved back with a big smile. She was waving at the person behind him.' },
    { id: 'c57', r: 'c', ja: '「押す」のドアを引く人', en: 'Pulls the Push Door', d: '「押す」と書いてあるドアを、全力で引いている。', de: 'Pulling with all her might on a door marked PUSH.' },
    { id: 'c58', r: 'c', ja: 'くしゃみが出ない人', en: 'The Sneeze That Will Not Come', d: 'くしゃみが出そうな顔のまま、もう10秒止まっている。', de: 'Frozen in almost-sneeze face for ten seconds and counting.' },
    { id: 'c59', r: 'b', ja: '傘が裏返った人', en: 'Umbrella Turned Inside Out', d: '開いた瞬間に、傘が花のように咲いた。', de: 'The moment she opened it, the umbrella bloomed like a flower.' },
    { id: 'c60', r: 'b', ja: 'エレベーターで知り合いと二人きりの人', en: 'Alone in the Elevator with an Acquaintance', d: '目的の階までの20秒が、人生で一番長い。', de: 'The twenty seconds to his floor are the longest of his life.' },
    { id: 'c61', r: 'c', ja: '試食3回目の人', en: 'Third Free Sample', d: '3回目の試食で、店員さんと目が合った。', de: 'Reached for a third free sample and met the clerk\'s eyes.' },
    { id: 'c62', r: 'b', ja: 'レジで財布が無いと気づいた人', en: 'No Wallet at the Register', d: 'レジに全部通してから、財布が無いことに気づいた。', de: 'Everything is scanned and bagged. That is when she notices there is no wallet.' },
    { id: 'c63', r: 'c', ja: '猫にあいさつする人', en: 'Says Good Morning to the Cat', d: '毎朝あいさつしている。猫からの返事は、まだ無い。', de: 'Says good morning every day. The cat has yet to reply.' },
    { id: 'c64', r: 'b', ja: '会議中に首がカクンとなった人', en: 'Head Nod in the Meeting', d: '首がカクンとなった音が、会議室に響いた。', de: 'The sound of his head nodding off echoed through the meeting room.' },
  ]
  // 駄菓子屋のおばちゃんのひとこと
  const SHOP = {
    ja: { hi: ['はい、10円ね。ハンドル回してや', 'ガチャガチャ回し。何が出るかな', 'はいよ、1回どうぞ'], c: ['Nやね。こういう人、おるおる', 'はいN。ようおる人や'], b: ['おっ、R。ええやん', 'R！ちょっと珍しい人やね'], a: ['SRや！ええ人出たな', 'あらまあSR。大事にし'], s: ['シークレット！おばちゃんも初めて見たわ', 'し、シークレットや……！'], out1: ['ほい、出てきたで。開けてみ', 'コロンって出たな。開けてみ'], gold: ['……金色のカプセル？', 'あら、金色やん！'], out: ['10円玉、もう無いね。また来てや', 'おしまい。ええ人おった？'] },
    en: { hi: ['Ten yen, thank you. Give the handle a turn', 'Turn it and see who comes out', 'Here you go, one turn'], c: ['N. We all know someone like this', 'N. Plenty of those around'], b: ['Ooh, an R. Not bad', 'R! A bit of a rare one'], a: ['SR! You got a good one', 'Oh my, an SR. Take good care of it'], s: ['A secret! Even I have never seen one', 'S-secret...!'], out1: ['There it is. Open it up', 'Plop. Go on, open it'], gold: ['...A gold capsule?', 'Oh my, a gold one!'], out: ['No more ten-yen coins. Come again', 'All done. Find anyone good?'] },
  }
  const UI = {
    ja: {
      t1: '一般人', t2: 'ガチャ', series: '駄菓子屋のガチャガチャ', sub: 'ハンドルを回すと、そのへんの人が出てくる。', start: 'ガチャを回す', zukan: '図鑑', howto: '遊び方', close: 'とじる', load: 'カプセルを詰めています',
      how: ['10円玉が10枚。1枚で1回まわせる', 'ハンドルを指でぐるっと1周まわすと、カプセルが出てくる。押しても回る', '出てきたカプセルを押して開ける', '出てくるのは、そのへんにいそうな64人。N・R・SR・シークレット', '図鑑はこの端末に残る'],
      note: '登場する人物とお店は、すべて架空の物です。実在の人・お店とは関係ありません。', req: '追加依頼はDMで（@ktomo_dev）', post: 'Xでポスト', shop: '駄菓子屋のおばちゃん', turn: 'ハンドルを回す', open: 'タップして開ける', next: 'もう一回', toEnd: '結果を見る', newTag: 'NEW',
      endTitle: '本日の当たり', again: 'もう一回', other: '他のバカゲーも遊ぶ', got: '{a}人中 {b}人', locked: '？', back: '戻る',
      share: '一般人ガチャで{r}の「{n}」が出た。 #一般人ガチャ', saved: '画像を保存しました。Xの投稿に添えてください', shareNone: '一般人ガチャを引いた。 #一般人ガチャ',
    },
    en: {
      t1: 'Random Folks', t2: 'Gacha', series: 'Candy shop capsule machine', sub: 'Turn the handle and out comes someone you have definitely seen before.', start: 'Turn', zukan: 'Album', howto: 'How to play', close: 'Close', load: 'Filling the capsules',
      how: ['You have ten 10-yen coins. One coin buys one turn', 'Turn the handle a full circle with your finger and a capsule drops. A tap turns it too', 'Tap the capsule to open it', 'Out comes one of 64 folks you have seen around. N, R, SR or Secret', 'Your album stays on this device'],
      note: 'Everyone and the shop are fictional. Any resemblance to real people or shops is coincidental.', req: 'Requests for new folks: DM @ktomo_dev', post: 'Post on X', shop: 'Candy shop lady', turn: 'Turn the handle', open: 'Tap to open', next: 'Again', toEnd: 'See results', newTag: 'NEW',
      endTitle: 'Today\'s prizes', again: 'Play again', other: 'More silly games', got: '{b} of {a}', locked: '?', back: 'Back',
      share: 'I got "{n}" ({r}) from Random Folks Gacha. #一般人ガチャ', saved: 'Image saved. Attach it to your post on X', shareNone: 'I played Random Folks Gacha. #一般人ガチャ',
    },
  }
  root.IG_DATA = { RARS, PEOPLE, SHOP, UI, COINS: 10 }
})(typeof window !== 'undefined' ? window : globalThis)
