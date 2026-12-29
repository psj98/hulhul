import { View } from 'react-native';
import { Button, Txt } from './ui';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme';
import { tr } from '../i18n';

export type Mood = 'smile' | 'calm' | 'sleepy';

/** 몽글이: 글 분위기를 읽는 캐릭터. smile 가벼운 걱정, calm 무거운 걱정(눈 감고 조용히), sleepy 밤 */
export function Mongle({ mood = 'smile', size = 56, color }: { mood?: Mood; size?: number; color?: string }) {
  const body = color ?? (mood === 'calm' ? '#D9CFC6' : colors.blobs[4]);
  const ink = colors.light ? '#4A403A' : '#E6DEEA';
  return (
    <Svg width={size} height={size * (50 / 60)} viewBox="0 0 60 50" pointerEvents="none">
      <Path d="M8 40c-6-14 2-34 22-34s30 18 24 32-40 16-46 2z" fill={body} />
      {mood === 'smile' ? (
        <>
          <Circle cx={23} cy={25} r={2.4} fill={ink} />
          <Circle cx={37} cy={25} r={2.4} fill={ink} />
          <Path d="M25 32q5 4 10 0" stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <Path d="M19 26q4 3 8 0M33 26q4 3 8 0" stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      )}
      {mood === 'sleepy' && (
        <SvgText x={46} y={12} fontSize={11} fill={colors.accent}>
          z
        </SvgText>
      )}
    </Svg>
  );
}

/** 연결이 안 될 때: 졸린 몽글이 + 다시 시도 */
export function Offline({ text, retryLabel = tr('다시 시도', 'Try again', 'もう一度'), onRetry }: { text: string; retryLabel?: string; onRetry: () => void }) {
  return (
    <View style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
      <Mongle mood="sleepy" size={72} />
      <Txt size={14} color={colors.muted} style={{ textAlign: 'center', lineHeight: 22 }}>
        {text}
      </Txt>
      <Button label={retryLabel} variant="outline" onPress={onRetry} style={{ height: 44, paddingHorizontal: 24 }} />
    </View>
  );
}
