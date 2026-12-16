// 위기 글 감지 (임시 버전)
// 지금은 간단한 단어 목록으로만 확인해요. 실제 출시 전에는 전문가 검토를 거친
// 분류 모델이나 서비스로 바꿔야 해요. 놓치는 글도, 잘못 잡는 글도 생길 수 있어요.
const CRISIS_WORDS = [
  '죽고 싶', '죽고싶', '자살', '자해', '사라지고 싶', '살기 싫', '끝내고 싶', '목숨',
  'kill myself', 'suicide', 'self-harm', 'self harm', 'end my life', 'want to die',
];

export function looksLikeCrisis(text: string): boolean {
  const t = text.toLowerCase();
  return CRISIS_WORDS.some((w) => t.includes(w));
}
