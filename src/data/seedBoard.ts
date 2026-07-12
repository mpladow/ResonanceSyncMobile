import type { BoardCounter, BoardState, BoardTile, CounterType, FacingDirection, TerrainKind } from '../types/game';

const terrainDefaults: Record<
  TerrainKind,
  Pick<BoardTile, 'cover' | 'movementCost' | 'heatCost' | 'lineOfSightBlocked' | 'tags'>
> = {
  clear: {
    cover: 0,
    movementCost: 1,
    heatCost: 0,
    lineOfSightBlocked: false,
    tags: []
  },
  cover: {
    cover: 1,
    movementCost: 1,
    heatCost: 0,
    lineOfSightBlocked: false,
    tags: ['line-of-sight']
  },
  difficult: {
    cover: 0,
    movementCost: 2,
    heatCost: 0,
    lineOfSightBlocked: false,
    tags: []
  },
  hazard: {
    cover: 0,
    movementCost: 1,
    heatCost: 1,
    lineOfSightBlocked: false,
    tags: ['reactive']
  },
  blocked: {
    cover: 2,
    movementCost: 99,
    heatCost: 0,
    lineOfSightBlocked: true,
    tags: ['line-of-sight']
  }
};

const terrainSequence: TerrainKind[] = ['clear', 'cover', 'difficult', 'hazard', 'blocked'];

const getRing = (q: number, r: number, s: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(s));

export const createCounter = (type: CounterType, index: number, facing: FacingDirection = 0): BoardCounter => {
  const counterColors: Record<CounterType, string> = {
    player: '#5C8DD0',
    terrain: '#7FA66A',
    status: '#D0A85C',
    objective: '#E25B3A'
  };

  const labels: Record<CounterType, string> = {
    player: `P${index}`,
    terrain: `T${index}`,
    status: `S${index}`,
    objective: `O${index}`
  };

  return {
    id: `${type}-${Date.now()}-${index}`,
    type,
    label: labels[type],
    facing,
    owner: type === 'player' ? (index % 2 === 0 ? 'player-two' : 'player-one') : 'neutral',
    color: counterColors[type]
  };
};

export const rotateCounterFacing = (counter: BoardCounter, direction: -1 | 1): BoardCounter => ({
  ...counter,
  facing: (((counter.facing + direction + 8) % 8) as FacingDirection)
});

export const applyTerrainToTile = (tile: BoardTile, terrain: TerrainKind): BoardTile => ({
  ...tile,
  terrain,
  ...terrainDefaults[terrain]
});

export const cycleTerrain = (terrain: TerrainKind): TerrainKind => {
  const currentIndex = terrainSequence.indexOf(terrain);
  return terrainSequence[(currentIndex + 1) % terrainSequence.length] ?? 'clear';
};

export const createInitialBoard = (): BoardState => {
  const radius = 4;
  const tiles: BoardTile[] = [];

  for (let q = -radius; q <= radius; q += 1) {
    const minR = Math.max(-radius, -q - radius);
    const maxR = Math.min(radius, -q + radius);

    for (let r = minR; r <= maxR; r += 1) {
      const s = -q - r;
      const ring = getRing(q, r, s);

      tiles.push(
        applyTerrainToTile(
          {
            id: `${q},${r},${s}`,
            q,
            r,
            s,
            ring,
            terrain: 'clear',
            elevation: ring === 2 && r < 1 ? 1 : 0,
            cover: 0,
            movementCost: 1,
            heatCost: 0,
            lineOfSightBlocked: false,
            tags: [],
            counters: []
          },
          q === -1 && r === 1 ? 'cover' : q === 1 && r === -1 ? 'hazard' : ring === radius && q > 1 ? 'difficult' : 'clear'
        )
      );
    }
  }

  return {
    radius,
    tiles: tiles.map((tile) => {
      if (tile.q === -4 && tile.r === 0) {
        return { ...tile, counters: [createCounter('player', 1, 2)] };
      }

      if (tile.q === 4 && tile.r === 0) {
        return { ...tile, counters: [createCounter('player', 2, 6)] };
      }

      if (tile.q === 0 && tile.r === 0) {
        return { ...tile, counters: [createCounter('objective', 1, 0)] };
      }

      return tile;
    })
  };
};
