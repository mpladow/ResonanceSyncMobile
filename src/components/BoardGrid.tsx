import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Polygon, Polyline, Text as SvgText } from 'react-native-svg';

import { colors } from '../theme/colors';
import type { BoardCounter, BoardTile as BoardTileModel, TerrainKind } from '../types/game';

type BoardGridProps = {
  tiles: BoardTileModel[];
  boardSize: number;
  selectedTileId?: string;
  onSelectTile: (tile: BoardTileModel) => void;
};

type Point = {
  x: number;
  y: number;
};

const sqrt3 = Math.sqrt(3);

const terrainFill: Record<TerrainKind, string> = {
  clear: '#202328',
  cover: '#2C3B34',
  difficult: '#3B342C',
  hazard: '#40272A',
  blocked: '#17191E'
};

const tokenOffsets: Point[] = [
  { x: 0, y: 0 },
  { x: -0.24, y: -0.16 },
  { x: 0.24, y: -0.16 },
  { x: -0.24, y: 0.2 },
  { x: 0.24, y: 0.2 }
];

const getHexPoints = (center: Point, size: number) =>
  Array.from({ length: 6 }, (_, index) => {
    const angle = ((-90 + index * 60) * Math.PI) / 180;
    return `${center.x + size * Math.cos(angle)},${center.y + size * Math.sin(angle)}`;
  }).join(' ');

const getArcPoints = (center: Point, radius: number, facing: number) => {
  const centerAngle = -90 + facing * 45;
  const spread = 58;

  return Array.from({ length: 7 }, (_, index) => {
    const angle = ((centerAngle - spread + (spread * 2 * index) / 6) * Math.PI) / 180;
    return `${center.x + radius * Math.cos(angle)},${center.y + radius * Math.sin(angle)}`;
  }).join(' ');
};

const getTokenCenter = (center: Point, hexSize: number, index: number, count: number): Point => {
  if (count === 1) {
    return center;
  }

  const offset = tokenOffsets[index] ?? { x: 0, y: 0 };

  return {
    x: center.x + offset.x * hexSize,
    y: center.y + offset.y * hexSize
  };
};

function FacingCounter({ counter, center, radius }: { counter: BoardCounter; center: Point; radius: number }) {
  const rearFacing = (counter.facing + 4) % 8;

  return (
    <G>
      <Circle cx={center.x} cy={center.y} r={radius} fill={counter.color} stroke={colors.text} strokeWidth={1.5} />
      <Polyline
        points={getArcPoints(center, radius * 0.82, counter.facing)}
        fill="none"
        stroke={colors.blue}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Polyline
        points={getArcPoints(center, radius * 0.82, rearFacing)}
        fill="none"
        stroke={colors.hazard}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <SvgText
        x={center.x}
        y={center.y + radius * 0.28}
        fill={colors.text}
        fontSize={Math.max(8, radius * 0.72)}
        fontWeight="900"
        textAnchor="middle"
      >
        {counter.label}
      </SvgText>
    </G>
  );
}

export function BoardGrid({ tiles, boardSize, selectedTileId, onSelectTile }: BoardGridProps) {
  const rawCenters = tiles.map((tile) => ({
    tile,
    x: sqrt3 * (tile.q + tile.r / 2),
    y: 1.5 * tile.r
  }));

  const minX = Math.min(...rawCenters.map((center) => center.x - sqrt3 / 2));
  const maxX = Math.max(...rawCenters.map((center) => center.x + sqrt3 / 2));
  const minY = Math.min(...rawCenters.map((center) => center.y - 1));
  const maxY = Math.max(...rawCenters.map((center) => center.y + 1));
  const padding = 8;
  const hexSize = Math.min((boardSize - padding * 2) / (maxX - minX), (boardSize - padding * 2) / (maxY - minY));
  const tokenRadius = Math.max(9, hexSize * 0.23);

  return (
    <View style={[styles.board, { width: boardSize, height: boardSize }]}>
      <Svg width={boardSize} height={boardSize} viewBox={`0 0 ${boardSize} ${boardSize}`}>
        {rawCenters.map(({ tile, x, y }) => {
          const center = {
            x: padding + (x - minX) * hexSize,
            y: padding + (y - minY) * hexSize
          };
          const selected = tile.id === selectedTileId;

          return (
            <G key={tile.id} onPress={() => onSelectTile(tile)}>
              <Polygon
                points={getHexPoints(center, hexSize)}
                fill={terrainFill[tile.terrain]}
                stroke={selected ? colors.ember : colors.line}
                strokeWidth={selected ? 3 : 1.4}
              />
              <SvgText x={center.x} y={center.y - hexSize * 0.5} fill={colors.dim} fontSize={Math.max(7, hexSize * 0.14)} fontWeight="800" textAnchor="middle">
                {`${tile.q},${tile.r}`}
              </SvgText>
              {tile.elevation > 0 ? (
                <SvgText x={center.x} y={center.y + hexSize * 0.66} fill={colors.brass} fontSize={Math.max(8, hexSize * 0.16)} fontWeight="900" textAnchor="middle">
                  {`+${tile.elevation}`}
                </SvgText>
              ) : null}
              {tile.counters.slice(0, 5).map((counter, index) => (
                <FacingCounter
                  key={counter.id}
                  counter={counter}
                  center={getTokenCenter(center, hexSize, index, tile.counters.length)}
                  radius={tile.counters.length === 1 ? tokenRadius : tokenRadius * 0.82}
                />
              ))}
              {tile.counters.length > 5 ? (
                <SvgText x={center.x} y={center.y + hexSize * 0.12} fill={colors.text} fontSize={Math.max(8, hexSize * 0.17)} fontWeight="900" textAnchor="middle">
                  {`+${tile.counters.length - 5}`}
                </SvgText>
              ) : null}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.shadow,
    borderWidth: 2,
    borderColor: colors.line
  }
});
