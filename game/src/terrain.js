// Terrain kinds of the parchment map: what each costs to cross, the cover it gives and its effects.

export const TERRAIN = {
  meadow: { name: 'Meadow', cost: 1, cover: 0, passable: true, note: 'Open ground' },
  woods: { name: 'Woods', cost: 2, cover: 0.25, passable: true, note: '25% cover, costs 2 moves' },
  hill: { name: 'Hill', cost: 2, cover: 0.1, passable: true, rangeBonus: 1, note: '+1 range for shooters, 10% cover' },
  ruins: { name: 'Ruins', cost: 1, cover: 0.4, passable: true, note: '40% cover' },
  river: { name: 'River', cost: 99, cover: 0, passable: false, blocksSight: false, note: 'Impassable' },
  bridge: { name: 'Bridge', cost: 1, cover: 0, passable: true, note: 'The only way across' },
  ink: { name: 'Ink Pool', cost: 1, cover: 0, passable: true, inky: true, note: 'Smudge heal 2; Cartographers take 1' },
  cliff: { name: 'Cliff', cost: 99, cover: 0, passable: false, blocksSight: true, note: 'Blocks movement and sight' },
};

export const terrainAt = (map, x, y) => TERRAIN[map.tiles[y][x]];
