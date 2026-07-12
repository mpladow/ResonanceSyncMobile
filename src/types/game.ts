export type CounterType = 'player' | 'terrain' | 'status' | 'objective';

export type TerrainKind = 'clear' | 'cover' | 'difficult' | 'hazard' | 'blocked';

export type TileTag = 'line-of-sight' | 'elevated' | 'reactive' | 'deployable';

export type FacingDirection = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type HexCoordinate = {
  q: number;
  r: number;
  s: number;
};

export type BoardCounter = {
  id: string;
  type: CounterType;
  label: string;
  facing: FacingDirection;
  owner?: 'player-one' | 'player-two' | 'neutral';
  color: string;
};

export type BoardTile = HexCoordinate & {
  id: string;
  ring: number;
  terrain: TerrainKind;
  elevation: number;
  cover: number;
  movementCost: number;
  heatCost: number;
  lineOfSightBlocked: boolean;
  tags: TileTag[];
  notes?: string;
  counters: BoardCounter[];
};

export type BoardState = {
  radius: number;
  tiles: BoardTile[];
};
