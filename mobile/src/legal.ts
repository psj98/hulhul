// 이용약관·개인정보처리방침. 바꾸면 UPDATED 날짜도 바꿔요. 같은 글을 docs/ 에도 둬서 앱스토어 링크로 써요 (scripts/make-legal-docs.ts).
export const UPDATED = '2026년 12월 30일';
/** 동의한 약관 날짜를 저장하는 키 (데이터를 모두 지우면 같이 지워서 시작 안내가 다시 떠요) */
export const AGREED_KEY = 'agreed';

export type LegalDoc = { title: string; intro: string; sections: { h: string; p: string[] }[] };

export const TERMS: LegalDoc = {
  title: '이용약관',
  intro: '훌훌(HULHUL)은 이름 없이 걱정을 털어놓고, 정해진 공감으로만 마음을 나누는 앱이에요. 앱을 쓰면 아래 약관에 동의하는 거예요.',
  sections: [
    { h: '1. 계정', p: ['가입 없이 기기마다 익명 계정이 자동으로 만들어져요.', '앱을 지우거나 "내 데이터 모두 지우기"를 하면 그 계정으로 쓴 글을 다시 찾을 수 없어요.'] },
    {
      h: '2. 올리면 안 되는 글',
      p: [
        '다른 사람을 향한 욕설, 공격하거나 비하하는 글 (혐오·괴롭힘)',
        '이름, 연락처, 학교·회사 등 나나 다른 사람을 알아볼 수 있는 정보',
        '광고, 스팸, 걱정과 관계없는 글',
        '불법적인 내용, 다른 사람의 권리를 침해하는 내용',
        '자해·자살 방법을 알려 주거나 부추기는 내용',
        '훌훌은 이런 글을 참지 않아요. 남을 향한 욕설과 비하 표현은 올리기 전에 자동으로 걸러지고, 신고된 글은 운영자가 확인해요.',
      ],
    },
    {
      h: '3. 신고·차단·정지',
      p: [
        '모든 글에서 신고하거나 작성자를 차단할 수 있어요. 차단한 사람의 글은 나에게 보이지 않아요.',
        '여러 사람이 신고한 글은 운영자가 확인하기 전까지 모두에게서 숨겨져요. 신고를 일부러 남용한 기기의 신고는 덜 반영돼요.',
        '운영자는 신고된 글을 24시간 안에 확인하고, 약관을 어긴 글을 지우고 작성자를 정지할 수 있어요. 정지된 기기에서는 글을 올릴 수 없어요.',
      ],
    },
    { h: '4. 내가 쓴 글', p: ['글의 권리는 쓴 사람에게 있어요. 훌훌은 앱에서 글을 보여 주는 데에만 써요.', '내 글은 언제든 고치거나 지울 수 있어요. 사라지는 날을 정한 글은 그날 서버에서 지워져요.', '1년 동안 앱을 열지 않으면 익명 계정과 글이 자동으로 지워져요.'] },
    {
      h: '5. 위기 상황',
      p: [
        '훌훌은 상담이나 치료를 대신하지 않아요.',
        '힘든 표현이 보이면 상담 번호를 먼저 알려 드려요. 지금 위험하다면 바로 112·119(한국), 또는 자살예방상담전화 109로 연락해 주세요.',
      ],
    },
    { h: '6. 서비스 변경', p: ['훌훌은 기능을 바꾸거나 멈출 수 있어요. 약관이 바뀌면 앱에서 알려 드려요.'] },
    { h: '7. 문의', p: ['설정 → 문의하기로 보내 주세요.'] },
  ],
};

export const PRIVACY: LegalDoc = {
  title: '개인정보처리방침',
  intro: '훌훌은 이름, 이메일, 전화번호를 받지 않아요. 앱이 돌아가는 데 꼭 필요한 것만 저장해요.',
  sections: [
    {
      h: '1. 저장하는 것',
      p: [
        '익명 계정 번호: 기기마다 자동으로 만들어져요. 이걸로는 누군지 알 수 없어요.',
        '쓴 글: 글 내용, 걱정 종류, 나라(폰의 지역 설정), 언어, 쓴 시각, 사라지는 날',
        '공감·신고·차단 기록: 어떤 글에 공감했는지, 무엇을 신고·차단했는지',
        '기기 번호: 정지된 사람이 새 계정으로 다시 올리는 걸 막는 데 써요. 폰의 키체인에 저장돼요.',
        '기기 시간대 (예: Asia/Seoul): 알림을 각자 사는 곳의 저녁 시간에 보내는 데만 써요.',
        '알림 토큰: 공감 알림을 켠 경우에만',
        '문의 내용: 문의하기로 보낸 글',
        '앱 오류 기록: 앱에 문제가 생겼을 때 오류 내용, 기기 종류(iOS·Android), 앱 버전. 글 내용은 담지 않아요.',
        '위치(GPS), 연락처, 사진, 광고 식별자는 모으지 않아요.',
      ],
    },
    {
      h: '2. 쓰는 곳',
      p: ['글을 나라별로 보여 주기, 공감 수 세기, 하루 한 번 공감 알림 보내기, 글을 쓰고 일주일 뒤나 2주 동안 앱을 열지 않았을 때 안부 알림 한 번 보내기 (알림을 켠 경우에만)', '신고된 글 확인과 약관을 어긴 사람 정지', '문의에 대한 앱 개선'],
    },
    {
      h: '3. 맡기는 곳',
      p: [
        'Supabase: 데이터 저장 (서울 리전 서버)',
        'Expo: 알림 보내기 (알림 토큰만)',
        '글 번역을 누르면 Google 번역이 열리고, 그 글이 Google에 전달돼요.',
        '그 밖에 다른 곳에 팔거나 넘기지 않아요.',
      ],
    },
    {
      h: '4. 보관 기간',
      p: [
        '글은 내가 지우거나, 정한 날이 지나거나, "내 데이터 모두 지우기"를 할 때까지 보관해요.',
        '1년 동안 앱을 한 번도 열지 않으면 익명 계정과 내 글, 공감, 신고, 알림 토큰, 문의가 자동으로 지워져요.',
        '앱 오류 기록은 30일 뒤 자동으로 지워져요.',
        '정지 기록과 그 기기 번호는 다시 올리는 걸 막기 위해 계속 남아요.',
      ],
    },
    {
      h: '5. 지우기',
      p: ['설정 → 내 데이터 모두 지우기를 누르면 내 글, 공감, 신고, 차단, 알림 토큰, 문의, 익명 계정이 바로 지워져요.', '앱만 지우면 서버의 글은 남아요. 먼저 내 데이터를 지운 뒤 앱을 지워 주세요.', '설정 → 내 글 내보내기로 내가 쓴 글을 언제든 글자 파일로 받을 수 있어요.'] },
    {
      h: '6. 내 권리',
      p: [
        '내 데이터를 보고(내보내기), 고치고(글 고치기), 지우고(내 데이터 모두 지우기), 처리를 멈춰 달라고 할 수 있어요. 앱에서 바로 하거나 문의하기로 요청해 주세요.',
        '글을 보여 주는 건 앱을 쓰기 위한 약속(이용약관)에 따른 것이고, 신고 확인·정지·오류 기록은 모두를 안전하게 지키기 위한 정당한 이익에 따른 거예요.',
        '유럽(EU·영국)에 산다면, 사는 나라의 개인정보 감독기관에 불만을 낼 수도 있어요.',
      ],
    },
    { h: '7. 어린이', p: ['훌훌은 만 14세 이상이 쓰는 앱이에요.'] },
    { h: '8. 문의', p: ['개인정보 관련 문의는 설정 → 문의하기로 보내 주세요.'] },
  ],
};

// 영어·일본어판. 한국어판을 고치면 여기도 같은 뜻으로 고쳐요 (어긋나면 한국어판이 기준이에요)
export const UPDATED_EN = 'December 30, 2026';
export const UPDATED_JA = '2026年12月30日';

export const TERMS_EN: LegalDoc = {
  title: 'Terms of Use',
  intro: 'HULHUL is an app for sharing worries anonymously and sending support only through set reactions. By using the app, you agree to these terms.',
  sections: [
    { h: '1. Account', p: ['An anonymous account is created automatically for each device. No sign-up needed.', 'If you delete the app or use "Delete all my data", you cannot get back the posts written with that account.'] },
    {
      h: '2. What you may not post',
      p: [
        'Insults, attacks or demeaning words aimed at other people (hate, harassment)',
        'Names, contact details, school or workplace, or anything that could identify you or someone else',
        'Ads, spam, or posts unrelated to worries',
        'Illegal content or content that violates the rights of others',
        'Content that describes or encourages self-harm or suicide',
        'HULHUL has zero tolerance for such content. Insulting words aimed at others are filtered automatically before posting, and reported posts are reviewed by the operator.',
      ],
    },
    {
      h: '3. Report, block, suspend',
      p: [
        'You can report any post or block its author. Posts from people you block are hidden from you.',
        'Posts reported by several people are hidden from everyone until the operator reviews them. Reports from devices that abuse reporting count for less.',
        'The operator reviews reported posts within 24 hours and may remove posts that break these terms and suspend their authors. A suspended device cannot post.',
      ],
    },
    { h: '4. Your posts', p: ['You own what you write. HULHUL only uses it to show it in the app.', 'You can edit or delete your posts at any time. A post with an end date is deleted from the server on that day.', 'If you do not open the app for one year, your anonymous account and posts are deleted automatically.'] },
    {
      h: '5. In a crisis',
      p: [
        'HULHUL is not a substitute for counseling or treatment.',
        'When a post sounds like you are struggling, the app shows helplines first. If you are in danger right now, call your local emergency number.',
      ],
    },
    { h: '6. Changes', p: ['HULHUL may change or stop features. If these terms change, we will let you know in the app.'] },
    { h: '7. Contact', p: ['Please write to us from Settings → Contact.'] },
  ],
};

export const PRIVACY_EN: LegalDoc = {
  title: 'Privacy Policy',
  intro: 'HULHUL does not ask for your name, email or phone number. We store only what the app needs to work.',
  sections: [
    {
      h: '1. What we store',
      p: [
        'Anonymous account ID: created automatically per device. It cannot tell us who you are.',
        'Your posts: text, worry type, country (from your phone\'s region setting), language, time written, end date',
        'Reactions, reports and blocks: which posts you reacted to, and what you reported or blocked',
        'Device ID: used only to stop suspended people from posting again with a new account. Stored in your phone\'s keychain.',
        'Device time zone (e.g. America/New_York): used only to send notifications in your local evening.',
        'Push token: only if you turn on notifications',
        'Messages you send through Contact',
        'App error logs: error message, device type (iOS or Android) and app version when something goes wrong. They never include post text.',
        'We do not collect location (GPS), contacts, photos or advertising identifiers.',
      ],
    },
    {
      h: '2. How we use it',
      p: ['Showing posts by country, counting reactions, sending a daily reaction notification, and one check-in notification a week after you post or after two weeks without opening the app (only if notifications are on)', 'Reviewing reported posts and suspending people who break the terms', 'Improving the app based on your messages'],
    },
    {
      h: '3. Service providers',
      p: [
        'Supabase: data storage (servers in Seoul, South Korea)',
        'Expo: sending notifications (push token only)',
        'When you tap Translate on a post, Google Translate opens and the post text is sent to Google.',
        'We never sell or hand over your data to anyone else.',
      ],
    },
    {
      h: '4. How long we keep it',
      p: [
        'Posts are kept until you delete them, their end date passes, or you use "Delete all my data".',
        'If you do not open the app for one year, your anonymous account, posts, reactions, reports, push token and messages are deleted automatically.',
        'App error logs are deleted automatically after 30 days.',
        'Suspension records and their device IDs are kept to stop reposting.',
      ],
    },
    {
      h: '5. Deleting your data',
      p: ['Settings → Delete all my data immediately deletes your posts, reactions, reports, blocks, push token, messages and anonymous account.', 'Deleting only the app leaves your posts on the server. Please delete your data first, then the app.', 'Settings → Export my posts gives you everything you wrote as a text file, at any time.'],
    },
    {
      h: '6. Your rights',
      p: [
        'You can access (export), correct (edit), and erase (delete all my data) your data, and ask us to restrict or stop processing it. Do it in the app, or ask via Settings → Contact.',
        'We show your posts to provide the app you agreed to use (performance of a contract). Reviewing reports, suspensions and error logs are based on our legitimate interest in keeping everyone safe.',
        'If you live in the EU or UK, you can also complain to your local data protection authority.',
      ],
    },
    { h: '7. Children', p: ['HULHUL is for people aged 14 and over.'] },
    { h: '8. Contact', p: ['For privacy questions, please write to us from Settings → Contact.'] },
  ],
};

export const TERMS_JA: LegalDoc = {
  title: '利用規約',
  intro: 'HULHUL（フルフル）は、名前を出さずに心配ごとを打ち明け、決められたリアクションだけで気持ちを伝え合うアプリです。アプリを使うと、この規約に同意したことになります。',
  sections: [
    { h: '1. アカウント', p: ['登録なしで、端末ごとに匿名アカウントが自動で作られます。', 'アプリを削除したり「データをすべて削除」をすると、そのアカウントで書いた投稿は戻せません。'] },
    {
      h: '2. 投稿してはいけないもの',
      p: [
        '他の人に向けた暴言、攻撃や見下す言葉（ヘイト・嫌がらせ）',
        '名前、連絡先、学校・会社など、自分や他の人を特定できる情報',
        '広告、スパム、心配ごとと関係のない投稿',
        '違法な内容、他の人の権利を侵害する内容',
        '自傷・自殺の方法を教えたり、勧めたりする内容',
        'HULHULはこのような投稿を許しません。他の人に向けた暴言は投稿前に自動で除かれ、通報された投稿は運営者が確認します。',
      ],
    },
    {
      h: '3. 通報・ブロック・停止',
      p: [
        'すべての投稿を通報したり、投稿者をブロックしたりできます。ブロックした人の投稿はあなたに表示されません。',
        '複数の人に通報された投稿は、運営者が確認するまで全員に非表示になります。通報を乱用した端末の通報は反映されにくくなります。',
        '運営者は通報された投稿を24時間以内に確認し、規約に違反した投稿の削除や投稿者の停止を行うことがあります。停止された端末からは投稿できません。',
      ],
    },
    { h: '4. あなたの投稿', p: ['投稿の権利は書いた人にあります。HULHULはアプリで表示するためだけに使います。', '自分の投稿はいつでも編集・削除できます。消える日を決めた投稿は、その日にサーバーから削除されます。', '1年間アプリを開かないと、匿名アカウントと投稿は自動で削除されます。'] },
    {
      h: '5. つらいとき',
      p: ['HULHULはカウンセリングや治療の代わりにはなりません。', 'つらそうな言葉があると、先に相談窓口をお知らせします。今危ない状況なら、すぐに119（日本）など、お住まいの地域の緊急番号に連絡してください。'],
    },
    { h: '6. サービスの変更', p: ['HULHULは機能を変更・停止することがあります。規約が変わるときはアプリでお知らせします。'] },
    { h: '7. お問い合わせ', p: ['設定 → お問い合わせからご連絡ください。'] },
  ],
};

export const PRIVACY_JA: LegalDoc = {
  title: 'プライバシーポリシー',
  intro: 'HULHULは名前、メールアドレス、電話番号を受け取りません。アプリの動作に必要なものだけを保存します。',
  sections: [
    {
      h: '1. 保存するもの',
      p: [
        '匿名アカウント番号：端末ごとに自動で作られます。これで誰かが分かることはありません。',
        '投稿：本文、心配ごとの種類、国（端末の地域設定）、言語、投稿日時、消える日',
        'リアクション・通報・ブロックの記録：どの投稿にリアクションしたか、何を通報・ブロックしたか',
        '端末番号：停止された人が新しいアカウントで再び投稿するのを防ぐためだけに使います。端末のキーチェーンに保存されます。',
        '端末のタイムゾーン（例：Asia/Tokyo）：お住まいの地域の夜に通知を送るためだけに使います。',
        '通知トークン：通知をオンにした場合のみ',
        'お問い合わせで送った内容',
        'アプリのエラー記録：問題が起きたときのエラー内容、端末の種類（iOS・Android）、アプリのバージョン。投稿の本文は含みません。',
        '位置情報（GPS）、連絡先、写真、広告識別子は集めません。',
      ],
    },
    { h: '2. 使い道', p: ['国ごとの投稿表示、リアクションの集計、1日1回のリアクション通知、投稿の1週間後や2週間アプリを開かなかったときの見守り通知1回（通知をオンにした場合のみ）', '通報された投稿の確認と、規約に違反した人の停止', 'お問い合わせに基づくアプリの改善'] },
    {
      h: '3. 委託先',
      p: ['Supabase：データの保存（韓国・ソウルのサーバー）', 'Expo：通知の送信（通知トークンのみ）', '投稿の「翻訳」を押すとGoogle翻訳が開き、その投稿がGoogleに送られます。', 'それ以外の第三者に販売・提供することはありません。'],
    },
    {
      h: '4. 保存期間',
      p: [
        '投稿は、自分で削除するか、決めた日が過ぎるか、「データをすべて削除」をするまで保存します。',
        '1年間アプリを一度も開かないと、匿名アカウント、投稿、リアクション、通報、通知トークン、お問い合わせが自動で削除されます。',
        'アプリのエラー記録は30日後に自動で削除されます。',
        '停止の記録とその端末番号は、再投稿を防ぐために保存されます。',
      ],
    },
    { h: '5. 削除', p: ['設定 → データをすべて削除を押すと、投稿、リアクション、通報、ブロック、通知トークン、お問い合わせ、匿名アカウントがすぐに削除されます。', 'アプリだけを削除すると、サーバーの投稿は残ります。先にデータを削除してからアプリを削除してください。', '設定 → 自分の投稿を書き出す から、書いた投稿をいつでもテキストで受け取れます。'] },
    {
      h: '6. あなたの権利',
      p: [
        '自分のデータの閲覧（書き出し）、訂正（投稿の編集）、削除（データをすべて削除）、処理の停止を求めることができます。アプリから直接、または 設定 → お問い合わせ からご依頼ください。',
        '投稿の表示はアプリ利用の約束（利用規約）に基づき、通報の確認・停止・エラー記録はみんなの安全を守るための正当な利益に基づいています。',
        'EU・英国にお住まいの場合は、お住まいの国のデータ保護機関に苦情を申し立てることもできます。',
      ],
    },
    { h: '7. 子ども', p: ['HULHULは14歳以上の方向けのアプリです。'] },
    { h: '8. お問い合わせ', p: ['プライバシーに関するお問い合わせは、設定 → お問い合わせからご連絡ください。'] },
  ],
};

export const LEGAL = {
  ko: { terms: TERMS, privacy: PRIVACY, updated: UPDATED, edited: '고침' },
  en: { terms: TERMS_EN, privacy: PRIVACY_EN, updated: UPDATED_EN, edited: 'Last updated' },
  ja: { terms: TERMS_JA, privacy: PRIVACY_JA, updated: UPDATED_JA, edited: '更新' },
};
