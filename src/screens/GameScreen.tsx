import { useMemo, useRef, useState } from 'react';
import { GestureResponderEvent, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { BoardGrid } from '../components/BoardGrid';
import { BottomSheet } from '../components/BottomSheet';
import { CounterChip } from '../components/CounterChip';
import { IconButton } from '../components/IconButton';
import { applyTerrainToTile, createCounter, createInitialBoard, cycleTerrain, rotateCounterFacing } from '../data/seedBoard';
import { colors } from '../theme/colors';
import type { BoardState, BoardTile, CounterType } from '../types/game';

type GameScreenProps = {
  onExitGame: () => void;
};

type SheetId = 'tile' | 'counters' | 'menu' | null;

const minZoom = 0.75;
const maxZoom = 2.5;
const zoomStep = 0.15;

type WebWheelEvent = {
  deltaY?: number;
  preventDefault?: () => void;
  stopPropagation?: () => void;
  nativeEvent?: {
    deltaY?: number;
    preventDefault?: () => void;
    stopPropagation?: () => void;
  };
};

const clampZoom = (zoom: number) => Math.min(maxZoom, Math.max(minZoom, zoom));

const getTouchDistance = (event: GestureResponderEvent) => {
  const [firstTouch, secondTouch] = event.nativeEvent.touches;

  if (!firstTouch || !secondTouch) {
    return 0;
  }

  return Math.hypot(firstTouch.pageX - secondTouch.pageX, firstTouch.pageY - secondTouch.pageY);
};

export function GameScreen({ onExitGame }: GameScreenProps) {
  const { width } = useWindowDimensions();
  const [board, setBoard] = useState<BoardState>(() => createInitialBoard());
  const [selectedTileId, setSelectedTileId] = useState(board.tiles[0]?.id);
  const [sheet, setSheet] = useState<SheetId>(null);
  const [zoom, setZoom] = useState(1);
  const [mapScrollLocked, setMapScrollLocked] = useState(false);
  const pinchStartDistance = useRef(0);
  const pinchStartZoom = useRef(1);

  const boardBaseSize = Math.max(260, Math.min(width - 28, 720));
  const boardDisplaySize = boardBaseSize * zoom;
  const boardScrollableSize = Math.max(boardBaseSize, boardDisplaySize);

  const selectedTile = useMemo(
    () => board.tiles.find((tile) => tile.id === selectedTileId) ?? board.tiles[0],
    [board.tiles, selectedTileId]
  );

  const updateSelectedTile = (nextTile: BoardTile) => {
    setBoard((current) => ({
      ...current,
      tiles: current.tiles.map((tile) => (tile.id === nextTile.id ? nextTile : tile))
    }));
    setSelectedTileId(nextTile.id);
  };

  const handleSelectTile = (tile: BoardTile) => {
    setSelectedTileId(tile.id);
    setSheet('tile');
  };

  const changeZoom = (amount: number) => {
    setZoom((currentZoom) => clampZoom(Number((currentZoom + amount).toFixed(2))));
  };

  const resetZoom = () => {
    setZoom(1);
  };

  const handleWheelZoom = (event: WebWheelEvent) => {
    event.preventDefault?.();
    event.stopPropagation?.();
    event.nativeEvent?.preventDefault?.();
    event.nativeEvent?.stopPropagation?.();

    const deltaY = event.deltaY ?? event.nativeEvent?.deltaY ?? 0;

    if (deltaY !== 0) {
      changeZoom(deltaY > 0 ? -zoomStep : zoomStep);
    }
  };

  const handlePinchStart = (event: GestureResponderEvent) => {
    const distance = getTouchDistance(event);

    if (distance > 0) {
      setMapScrollLocked(true);
      pinchStartDistance.current = distance;
      pinchStartZoom.current = zoom;
    }
  };

  const handlePinchMove = (event: GestureResponderEvent) => {
    const distance = getTouchDistance(event);

    if (distance > 0 && pinchStartDistance.current > 0) {
      setZoom(clampZoom(pinchStartZoom.current * (distance / pinchStartDistance.current)));
    }
  };

  const handlePinchEnd = () => {
    pinchStartDistance.current = 0;
    pinchStartZoom.current = zoom;
    setMapScrollLocked(false);
  };

  const mapInteractionProps =
    Platform.OS === 'web'
      ? ({
          onWheel: handleWheelZoom,
          onMouseEnter: () => setMapScrollLocked(true),
          onMouseLeave: () => setMapScrollLocked(false)
        } as Record<string, unknown>)
      : {};

  const webViewportStyle =
    Platform.OS === 'web' ? ({ overscrollBehavior: 'contain', touchAction: 'none' } as Record<string, unknown>) : null;

  const addCounter = (type: CounterType) => {
    if (!selectedTile) {
      return;
    }

    const nextIndex = selectedTile.counters.length + 1;
    updateSelectedTile({
      ...selectedTile,
      counters: [...selectedTile.counters, createCounter(type, nextIndex)]
    });
  };

  const removeCounter = (counterId: string) => {
    if (!selectedTile) {
      return;
    }

    updateSelectedTile({
      ...selectedTile,
      counters: selectedTile.counters.filter((counter) => counter.id !== counterId)
    });
  };

  const rotateTerrain = () => {
    if (!selectedTile) {
      return;
    }

    updateSelectedTile(applyTerrainToTile(selectedTile, cycleTerrain(selectedTile.terrain)));
  };

  const clearSelectedTile = () => {
    if (!selectedTile) {
      return;
    }

    updateSelectedTile({ ...applyTerrainToTile(selectedTile, 'clear'), counters: [], elevation: 0, notes: undefined });
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Skirmish Board</Text>
          <Text style={styles.title}>Hex Theater</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Counter tray" style={styles.headerIcon} onPress={() => setSheet('counters')}>
            <MaterialCommunityIcons name="hexagon-multiple" color={colors.text} size={22} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Game menu" style={styles.headerIcon} onPress={() => setSheet('menu')}>
            <MaterialCommunityIcons name="menu" color={colors.text} size={24} />
          </Pressable>
        </View>
      </View>

      <ScrollView scrollEnabled={!mapScrollLocked} contentContainerStyle={styles.content}>
        <View
          {...mapInteractionProps}
          style={[styles.boardViewport, { width: boardBaseSize, height: boardBaseSize }, webViewportStyle]}
          onTouchStart={() => setMapScrollLocked(true)}
          onTouchEnd={() => setMapScrollLocked(false)}
          onTouchCancel={() => setMapScrollLocked(false)}
          onStartShouldSetResponderCapture={(event) => event.nativeEvent.touches.length >= 2}
          onMoveShouldSetResponderCapture={(event) => event.nativeEvent.touches.length >= 2}
          onResponderGrant={handlePinchStart}
          onResponderMove={handlePinchMove}
          onResponderRelease={handlePinchEnd}
          onResponderTerminate={handlePinchEnd}
        >
          <ScrollView
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={zoom > 1}
            style={[styles.boardPanScroller, { width: boardBaseSize, height: boardBaseSize }]}
            contentContainerStyle={[styles.horizontalBoardContent, { width: boardScrollableSize }]}
          >
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={zoom > 1}
              style={[styles.boardPanScroller, { width: boardScrollableSize, height: boardBaseSize }]}
              contentContainerStyle={[styles.verticalBoardContent, { height: boardScrollableSize }]}
            >
              <BoardGrid
                tiles={board.tiles}
                boardSize={boardDisplaySize}
                selectedTileId={selectedTile?.id}
                onSelectTile={handleSelectTile}
              />
            </ScrollView>
          </ScrollView>
        </View>
        <View style={styles.zoomBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Zoom out" style={styles.zoomButton} onPress={() => changeZoom(-zoomStep)}>
            <MaterialCommunityIcons name="magnify-minus-outline" color={colors.text} size={20} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Reset zoom" style={styles.zoomReadout} onPress={resetZoom}>
            <Text style={styles.zoomText}>{`${Math.round(zoom * 100)}%`}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Zoom in" style={styles.zoomButton} onPress={() => changeZoom(zoomStep)}>
            <MaterialCommunityIcons name="magnify-plus-outline" color={colors.text} size={20} />
          </Pressable>
        </View>
        <View style={styles.statusBar}>
          <View>
            <Text style={styles.statusLabel}>Selected</Text>
            <Text style={styles.statusValue}>{selectedTile ? `${selectedTile.q},${selectedTile.r}` : '-'}</Text>
          </View>
          <View>
            <Text style={styles.statusLabel}>Terrain</Text>
            <Text style={styles.statusValue}>{selectedTile?.terrain ?? '-'}</Text>
          </View>
          <View>
            <Text style={styles.statusLabel}>Counters</Text>
            <Text style={styles.statusValue}>{selectedTile?.counters.length ?? 0}</Text>
          </View>
        </View>
      </ScrollView>

      <BottomSheet visible={sheet === 'tile'} title="Tile" onClose={() => setSheet(null)}>
        {selectedTile ? (
          <>
            <View style={styles.tileSummary}>
              <Text style={styles.sheetTitle}>{`Hex ${selectedTile.q},${selectedTile.r},${selectedTile.s}`}</Text>
              <Text style={styles.meta}>{`Terrain ${selectedTile.terrain} | Cover ${selectedTile.cover} | Move ${selectedTile.movementCost}`}</Text>
              <Text style={styles.meta}>{`Heat ${selectedTile.heatCost} | Elevation ${selectedTile.elevation} | LOS ${
                selectedTile.lineOfSightBlocked ? 'Blocked' : 'Open'
              }`}</Text>
            </View>

            <View style={styles.actionGrid}>
              <IconButton icon="terrain" label="Terrain" onPress={rotateTerrain} />
              <IconButton icon="account-plus" label="Player" onPress={() => addCounter('player')} />
              <IconButton icon="tree" label="Terrain Item" onPress={() => addCounter('terrain')} />
              <IconButton icon="crosshairs-gps" label="Objective" onPress={() => addCounter('objective')} />
              <IconButton icon="alert-circle" label="Status" onPress={() => addCounter('status')} />
              <IconButton icon="trash-can" label="Clear" tone="quiet" onPress={clearSelectedTile} />
            </View>

            <View style={styles.counterList}>
              {selectedTile.counters.length === 0 ? <Text style={styles.empty}>No counters</Text> : null}
              {selectedTile.counters.map((counter) => (
                <View key={counter.id} style={styles.counterRow}>
                  <CounterChip counter={counter} />
                  <Text style={styles.counterType}>{`${counter.type} | Facing ${counter.facing}`}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Rotate ${counter.label} left`}
                    style={styles.removeButton}
                    onPress={() =>
                      updateSelectedTile({
                        ...selectedTile,
                        counters: selectedTile.counters.map((currentCounter) =>
                          currentCounter.id === counter.id ? rotateCounterFacing(currentCounter, -1) : currentCounter
                        )
                      })
                    }
                  >
                    <MaterialCommunityIcons name="rotate-left" color={colors.text} size={18} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Rotate ${counter.label} right`}
                    style={styles.removeButton}
                    onPress={() =>
                      updateSelectedTile({
                        ...selectedTile,
                        counters: selectedTile.counters.map((currentCounter) =>
                          currentCounter.id === counter.id ? rotateCounterFacing(currentCounter, 1) : currentCounter
                        )
                      })
                    }
                  >
                    <MaterialCommunityIcons name="rotate-right" color={colors.text} size={18} />
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${counter.label}`} style={styles.removeButton} onPress={() => removeCounter(counter.id)}>
                    <MaterialCommunityIcons name="close" color={colors.text} size={18} />
                  </Pressable>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </BottomSheet>

      <BottomSheet visible={sheet === 'counters'} title="Counter Tray" onClose={() => setSheet(null)}>
        <View style={styles.actionGrid}>
          <IconButton icon="account-plus" label="Player" onPress={() => addCounter('player')} disabled={!selectedTile} />
          <IconButton icon="tree" label="Terrain" onPress={() => addCounter('terrain')} disabled={!selectedTile} />
          <IconButton icon="alert-circle" label="Status" onPress={() => addCounter('status')} disabled={!selectedTile} />
          <IconButton icon="crosshairs-gps" label="Objective" onPress={() => addCounter('objective')} disabled={!selectedTile} />
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === 'menu'} title="Menu" onClose={() => setSheet(null)}>
        <IconButton icon="home" label="Main Menu" tone="accent" onPress={onExitGame} />
        <IconButton icon="refresh" label="Reset Board" onPress={() => setBoard(createInitialBoard())} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink
  },
  header: {
    minHeight: 82,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.panel
  },
  eyebrow: {
    color: colors.brass,
    fontSize: 12,
    fontWeight: '900'
  },
  title: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '900'
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelRaised
  },
  content: {
    padding: 14,
    gap: 14
  },
  boardViewport: {
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: colors.shadow,
    borderWidth: 1,
    borderColor: colors.line
  },
  boardPanScroller: {
    flexGrow: 0
  },
  horizontalBoardContent: {
    justifyContent: 'center'
  },
  verticalBoardContent: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  zoomBar: {
    width: '100%',
    maxWidth: 720,
    minHeight: 48,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10
  },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelRaised
  },
  zoomReadout: {
    minWidth: 76,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel
  },
  zoomText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900'
  },
  statusBar: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel
  },
  statusLabel: {
    color: colors.dim,
    fontSize: 11,
    fontWeight: '800'
  },
  statusValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    textTransform: 'capitalize'
  },
  tileSummary: {
    gap: 6,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panelRaised
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900'
  },
  meta: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700'
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  counterList: {
    gap: 8
  },
  counterRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.panelRaised,
    borderWidth: 1,
    borderColor: colors.line
  },
  counterType: {
    flex: 1,
    color: colors.muted,
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'capitalize'
  },
  removeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  empty: {
    color: colors.dim,
    fontSize: 14,
    fontWeight: '700'
  }
});
