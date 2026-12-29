/** "1.2.10" 처럼 점으로 나눈 버전을 숫자로 비교해요. a 가 b 보다 낮으면 true */
export function older(a: string, b: string) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d < 0;
  }
  return false;
}
