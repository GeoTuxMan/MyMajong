import { StatusBar } from 'expo-status-bar';
import { Text, View, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import React, { useState, useEffect } from 'react';

const ScreenWidth = Dimensions.get('window').width;
const ScreenHeight = Dimensions.get('window').height;

// Tile Data
const TILES = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
  '🦁', '🐮', '🐷', '🐸', '🐵'
];

type Tile = {
  id: string;
  symbol: string;
  layer: number;
  row: number;
  col: number;
  visible: boolean; // if matched and removed
};

const TILE_WIDTH = 48;
const TILE_HEIGHT = 64;

export default function App() {
  const [board, setBoard] = useState<Tile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matches, setMatches] = useState(0);

  const initGame = () => {
    let deck: string[] = [];
    const selectedAnimals = TILES.slice(0, 9); // 9 types
    selectedAnimals.forEach(a => {
      deck.push(a, a, a, a); // 4 of each
    });

    // Shuffle
    deck.sort(() => Math.random() - 0.5);

    const newBoard: Tile[] = [];
    let idx = 0;

    const layout = [
      // Layer 0: 4x6 = 24 tiles
      ...Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => ({ l: 0, r, c }))).flat(),
      // Layer 1
      ...[{ l: 1, r: 1, c: 1 }, { l: 1, r: 1, c: 2 }, { l: 1, r: 2, c: 1 }, { l: 1, r: 2, c: 2 },
      { l: 1, r: 3, c: 1 }, { l: 1, r: 3, c: 2 }, { l: 1, r: 4, c: 1 }, { l: 1, r: 4, c: 2 }], // 8 tiles
      // Layer 2: 2x2 centered
      ...[{ l: 2, r: 2, c: 1 }, { l: 2, r: 2, c: 2 }, { l: 2, r: 3, c: 1 }, { l: 2, r: 3, c: 2 }] // 4 tiles
    ];

    deck = [];
    const types = TILES.slice(0, 9); // 36/4 = 9 types
    types.forEach(t => deck.push(t, t, t, t));
    deck.sort(() => Math.random() - 0.5);

    const finalBoard = layout.map((pos, i) => ({
      id: `t-${i}`,
      symbol: deck[i],
      layer: pos.l,
      row: pos.r,
      col: pos.c,
      visible: true
    }));

    setBoard(finalBoard);
    setMatches(0);
    setSelectedId(null);
  };

  useEffect(() => {
    initGame();
  }, []);

  const isBlocked = (tile: Tile, currentBoard: Tile[]) => {
    if (!tile.visible) return true;

    // Check Top (Layer + 1)
    const hasTop = currentBoard.some(t =>
      t.visible &&
      t.layer === tile.layer + 1 &&
      t.row === tile.row &&
      t.col === tile.col
    );
    if (hasTop) return true;

    // Check sides
    const hasLeft = currentBoard.some(t =>
      t.visible && t.layer === tile.layer && t.row === tile.row && t.col === tile.col - 1
    );
    const hasRight = currentBoard.some(t =>
      t.visible && t.layer === tile.layer && t.row === tile.row && t.col === tile.col + 1
    );

    return hasLeft && hasRight;
  };

  const handlePress = (tile: Tile) => {
    if (isBlocked(tile, board)) return;

    if (selectedId === null) {
      setSelectedId(tile.id);
    } else if (selectedId === tile.id) {
      setSelectedId(null);
    } else {
      // Check Match
      const selectedTile = board.find(t => t.id === selectedId);
      if (selectedTile && selectedTile.symbol === tile.symbol) {
        // Match Found
        const newBoard = board.map(t => {
          if (t.id === tile.id || t.id === selectedId) {
            return { ...t, visible: false };
          }
          return t;
        });
        setBoard(newBoard);
        setSelectedId(null);
        setMatches(m => m + 1);
      } else {
        // No match, switch selection
        setSelectedId(tile.id);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MyMajongSolitaire</Text>
      <Text style={styles.matchesText}>Matches: {matches} / 18</Text>

      <View style={styles.boardContainer}>
        {board.map((tile) => {
          if (!tile.visible) return null;

          const blocked = isBlocked(tile, board);
          const selected = selectedId === tile.id;

          const offsetX = (ScreenWidth - (4 * TILE_WIDTH)) / 2;
          const left = offsetX + (tile.col * TILE_WIDTH) - (tile.layer * 4);
          const top = (tile.row * TILE_HEIGHT) - (tile.layer * 8);
          const zIndex = tile.layer * 10 + tile.row;

          return (
            <TouchableOpacity
              key={tile.id}
              activeOpacity={blocked ? 1 : 0.7}
              onPress={() => handlePress(tile)}
              style={[
                styles.tile,
                {
                  left,
                  top,
                  width: TILE_WIDTH,
                  height: TILE_HEIGHT,
                  zIndex,
                  elevation: zIndex,
                  backgroundColor: selected ? '#ffeebb' : '#f0e0c0',
                  opacity: blocked ? 0.9 : 1,
                },
                blocked && styles.tileBlocked
              ]}
            >
              {/* 3D Depth Effect */}
              <View style={styles.tileDepthBottom} />
              <View style={styles.tileDepthRight} />

              <Text style={styles.tileText}>{tile.symbol}</Text>
              {blocked && <View style={styles.tileOverlay} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {matches === 18 && (
        <View style={styles.winContainer}>
          <Text style={styles.winText}>You Won!</Text>
          <TouchableOpacity onPress={initGame} style={styles.winBtn}>
            <Text style={styles.winBtnText}>Play Again</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.controlsContainer}>
        <TouchableOpacity onPress={initGame} style={styles.restartBtn}>
          <Text style={styles.restartBtnText}>Restart Board</Text>
        </TouchableOpacity>
      </View>

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#166534', // green-800
    alignItems: 'center',
    paddingTop: 48,
  },
  title: {
    fontSize: 30, // 3xl
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  matchesText: {
    color: 'white',
    marginBottom: 32,
  },
  boardContainer: {
    position: 'relative',
    width: '100%',
    height: 500,
    alignItems: 'center',
  },
  tile: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#525252', // neutral-600
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  tileBlocked: {
    backgroundColor: '#a8a29e', // stone-400
  },
  tileDepthBottom: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '100%',
    height: 4,
    backgroundColor: '#78716c', // stone-500
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  tileDepthRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 4,
    height: '100%',
    backgroundColor: '#78716c', // stone-500
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
  tileText: {
    fontSize: 30, // 3xl
  },
  tileOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 6,
  },
  winContainer: {
    position: 'absolute',
    bottom: 80,
    backgroundColor: 'white',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    zIndex: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    alignItems: 'center',
  },
  winText: {
    fontSize: 24, // 2xl
    fontWeight: 'bold',
    color: '#15803d', // green-700
    marginBottom: 8,
  },
  winBtn: {
    backgroundColor: '#16a34a', // green-600
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 9999,
  },
  winBtnText: {
    color: 'white',
    fontWeight: 'bold',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 40,
  },
  restartBtn: {
    backgroundColor: '#2563eb', // blue-600
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 9999,
  },
  restartBtnText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
