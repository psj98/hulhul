import Svg, { G, Path } from 'react-native-svg';
import { RegionId } from '../data/mock';
import { VIEWS } from '../data/geo';
import { MAPS } from '../data/maps';
import { colors } from '../theme';

export type MapName = RegionId | 'world';

/** 지도 모양. 아시아·유럽은 전용 지도, 다른 대륙은 세계 지도를 VIEWS 배율로 확대해서 그려요. Svg 안에 넣어요. */
export function MapShape({ map, fill = colors.land, stroke = 1 }: { map: MapName; fill?: string; stroke?: number }) {
  if (map === 'world' || map === 'asia' || map === 'europe') {
    return <Path d={MAPS[map].d} fill={fill} stroke={colors.bg} strokeWidth={map === 'world' ? 0.4 * stroke : stroke} />;
  }
  const v: { kx: number; ky: number; tx: number; ty: number } = VIEWS[map];
  return (
    <G transform={`translate(${v.tx} ${v.ty}) scale(${v.kx} ${v.ky})`}>
      <Path d={MAPS.world.d} fill={fill} stroke={colors.bg} strokeWidth={stroke / v.kx} />
    </G>
  );
}
