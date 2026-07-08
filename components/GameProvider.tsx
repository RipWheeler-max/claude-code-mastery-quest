'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { loadGame, saveGame } from '@/lib/storage';
import { GameState, getDefaultState } from '@/lib/game';

interface GameContextType {
  gameState: GameState;
  updateGameState: (newState: GameState) => void;
  resetGame: () => void;
  isLoading: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(getDefaultState());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const state = loadGame();
    setGameState(state);
    setIsLoading(false);
  }, []);

  const updateGameState = (newState: GameState) => {
    setGameState(newState);
    saveGame(newState);
  };

  const resetGame = () => {
    const newState = getDefaultState();
    setGameState(newState);
    saveGame(newState);
  };

  return (
    <GameContext.Provider
      value={{
        gameState,
        updateGameState,
        resetGame,
        isLoading,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}