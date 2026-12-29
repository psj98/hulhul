// 위기 글 감지 (임시 버전)
// 단어 목록으로만 확인해요. 출시 전에는 전문가 검토를 거친 분류 모델이나 서비스로 바꿔야 해요.
// 놓치는 것보다 잘못 잡는 쪽이 낫다고 보고 넓게 잡아요: 잡혀도 상담 연락처를 보여 줄 뿐, "그래도 올리기"로 올릴 수 있어요.
// 띄어쓰기·문장부호를 지운 뒤 비교해요 ("죽 고 싶", "죽.고.싶" 도 잡혀요). 그래서 목록도 띄어쓰기 없이 써요.
const CRISIS_WORDS = [
  // 한국어
  '죽고싶', '죽고만싶', '죽어버리고싶', '죽어버릴', '죽을래', '죽는게나을', '죽는게낫', '자살', '자해', '극단적선택',
  '사라지고싶', '없어지고싶', '살기싫', '살고싶지않', '살아갈이유', '살이유가없', '끝내고싶', '끝내버리고싶', '목숨',
  '죽고파', '죽어야겠', '죽어야하나', '죽을까', '죽어버리고', '다놓고싶', '다놔버리고싶', '사는게힘들', '사는게너무힘들', '사는게지쳐', '살기힘들',
  '나없어도', '내가없어지면', '없어져야', '태어나지말', '그만하고싶다', '살아서뭐해', '살아서뭐하',
  '손목을긋', '손목긋', '뛰어내리고싶', '뛰어내릴', '투신', '유서', '번개탄', '수면제모아', '세상을떠나고싶', '그만살고싶',
  // English
  'killmyself', 'suicid', 'selfharm', 'endmylife', 'endingmylife', 'endmyself', 'wanttodie', 'wannadie', 'wishiwasdead',
  'wishiweredead', 'dontwanttolive', 'donotwanttolive', 'noreasontolive', 'betteroffdead', 'cutmyself', 'hurtmyself', 'takemyownlife',
  'icantgoon', 'cantgoonanymore', 'toenditall', 'nopointinliving', 'nopointlivinganymore', 'tiredofliving', 'tiredoflife', 'betteroffwithoutme',
  'wanttodisappear', 'wanttobedead', 'dontwanttobehereanymore', 'unalivemyself', 'hangmyself', 'slitmywrist', 'overdose', 'goingtojump',
  // 日本語
  '死にたい', '自殺', '消えたい', '自傷', 'リストカット', '生きたくない', '消えてしまいたい', '死んでしまいたい', '死んだほうがまし', '死んだ方がまし',
  '死んだほうが楽', '死んだ方が楽', '生きていたくない', '生きる意味', 'いなくなりたい', '首を吊', '飛び降りたい', 'オーバードーズ', '遺書',
  // 상담 번호를 넣은 나라 말 (스페인어·포르투갈어·프랑스어·이탈리아어·네덜란드어·독일어·인도네시아어). 과장 표현("matarme estudiando")은 피하려고 '원해요' 꼴만 넣어요
  'quieromorir', 'quieromatarme', 'noquierovivir', 'quitarmelavida', 'suicíd', 'queromorrer', 'queromematar', 'nãoqueroviver', 'naoqueroviver',
  'enviedemourir', 'veuxmourir', 'enviedenfinir', 'vogliomorire', 'vogliouccidermi', 'farlafinita', 'zelfmoord', 'wildood', 'nietmeerleven',
  'selbstmord', 'willsterben', 'nichtmehrleben', 'bunuhdiri', 'inginmati', 'pengenmati', 'mengakhirihidup',
];

/** 소문자로 바꾸고 띄어쓰기·문장부호·이모지를 지워요. 글자(한글·영문·일본어 등)와 숫자만 남겨요. */
function squash(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

export function looksLikeCrisis(text: string): boolean {
  const t = squash(text);
  // "죽어", "죽을래" 처럼 글 전체가 짧게 '죽'으로 시작하면 잡아요 ("죽겠다"가 들어간 긴 글은 안 잡아요)
  if (t.length <= 5 && t.startsWith('죽')) return true;
  return CRISIS_WORDS.some((w) => t.includes(w));
}

/** 무거운 걱정: '마음' 주제이거나 위기 표현이 있으면. 이런 글은 조용한 모습으로 보여요 (몽글이 눈 감기, 공감 "곁에 있어요" 하나). */
export const isHeavy = (p: { topic: string; body: string }) => p.topic === 'mind' || looksLikeCrisis(p.body);
