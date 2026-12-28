"""Where the city is. Every Python tool reads it here. The same origin stands in site/js/world.js, site/js/landmarks.js and tools/*.mjs as 41.6360 / 41.6509: change both or neither."""
LON0, LAT0 = 41.6360, 41.6509                      # origin of the game's metres: Europe Square
W, S, E, N = 41.52, 41.53, 41.80, 41.74            # box fetched from Overture Maps
GRID = (-8000, -8300, 10, 1831, 2011)              # X0, Z0, cell, columns, rows: x -8000..10300, z -8300..11800 metres
RELEASE = "2026-12-16.0"                           # Overture release this copy was made from
SEA = .2                                           # height of the Black Sea in the game, metres
UTM_BOX = (210000, 4603000, 232000, 4626000)       # Sentinel-2 window, UTM 38N (tile 38TKM): west, south, east, north
DAYS = {"jun": "2026/7/S2B_38T%s_20260702_0_L2A", "oct": "2026/10/S2A_38T%s_20261010_0_L2A"}   # two clear days
