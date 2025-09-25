'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Position[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const INITIAL_FOOD: Position = { x: 5, y: 5 };
const GAME_SPEED = 150;

const SnakeGame = () => {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position>(INITIAL_FOOD);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(GAME_SPEED);
  
  const directionRef = useRef<Direction>(direction);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // 生成食物的随机位置
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };

    // 确保食物不生成在蛇身上
    const isOnSnake = snake.some(
      segment => segment.x === newFood.x && segment.y === newFood.y
    );

    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake]);

  // 重置游戏
  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood(INITIAL_FOOD);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setGameOver(false);
    setScore(0);
    setIsPlaying(false);
    setSpeed(GAME_SPEED);
  }, []);

  // 开始游戏
  const startGame = () => {
    if (!isPlaying) {
      setIsPlaying(true);
    }
  };

  // 处理键盘事件
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // 防止方向键滚动页面
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
      e.preventDefault();
    }

    // 根据按键更新方向
    switch(e.key) {
      case 'ArrowUp':
      case 'w':
        if (directionRef.current !== 'DOWN') {
          directionRef.current = 'UP';
        }
        break;
      case 'ArrowDown':
      case 's':
        if (directionRef.current !== 'UP') {
          directionRef.current = 'DOWN';
        }
        break;
      case 'ArrowLeft':
      case 'a':
        if (directionRef.current !== 'RIGHT') {
          directionRef.current = 'LEFT';
        }
        break;
      case 'ArrowRight':
      case 'd':
        if (directionRef.current !== 'LEFT') {
          directionRef.current = 'RIGHT';
        }
        break;
      case ' ':
        if (gameOver) {
          resetGame();
        } else if (!isPlaying) {
          startGame();
        }
        break;
    }
  }, [isPlaying, gameOver, resetGame]);

  // 游戏主循环
  const gameLoop = useCallback(() => {
    if (gameOver || !isPlaying) return;

    setDirection(directionRef.current);

    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };

      // 根据方向移动蛇头
      switch (directionRef.current) {
        case 'UP':
          head.y -= 1;
          break;
        case 'DOWN':
          head.y += 1;
          break;
        case 'LEFT':
          head.x -= 1;
          break;
        case 'RIGHT':
          head.x += 1;
          break;
      }

      // 检查是否撞墙
      if (
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE
      ) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      // 检查是否撞到自己
      if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // 检查是否吃到食物
      if (head.x === food.x && head.y === food.y) {
        setFood(generateFood());
        setScore(prev => prev + 10);
        
        // 每吃5个食物增加速度
        if ((score + 10) % 50 === 0 && speed > 50) {
          setSpeed(prev => prev - 10);
        }
      } else {
        // 没吃到食物则移除最后一段
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, gameOver, generateFood, isPlaying, score, speed]);

  // 设置游戏循环
  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = setInterval(gameLoop, speed);
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameLoop, isPlaying, gameOver, speed]);

  // 监听键盘事件
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // 渲染游戏网格
  const renderBoard = () => {
    const board = [];
    
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const isSnakeHead = snake[0].x === x && snake[0].y === y;
        const isSnakeBody = snake.slice(1).some(segment => segment.x === x && segment.y === y);
        const isFood = food.x === x && food.y === y;
        
        let cellClass = 'cell';
        
        if (isSnakeHead) {
          cellClass += ' snake-head';
        } else if (isSnakeBody) {
          cellClass += ' snake';
        } else if (isFood) {
          cellClass += ' food';
        }

        board.push(
          <div 
            key={`${x}-${y}`} 
            className={cellClass}
          />
        );
      }
    }
    
    return board;
  };

  return (
    <div className="snake-game">
      <div className="score-board">
        <div className="score">Score: {score}</div>
        <div className="status">Status: {gameOver ? 'Game Over!' : isPlaying ? 'Playing' : 'Ready'}</div>
      </div>
      
      <div className="game-container">
        <div className="game-board">
          {renderBoard()}
          
          {gameOver && (
            <div className="game-over">
              <h2>Game Over!</h2>
              <p>Your score: {score}</p>
              <button className="btn" onClick={resetGame}>Play Again</button>
            </div>
          )}
        </div>
      </div>
      
      <div className="controls">
        {!isPlaying && !gameOver && (
          <button className="btn" onClick={startGame}>Start Game</button>
        )}
        {isPlaying && (
          <button className="btn" onClick={() => setIsPlaying(false)}>Pause</button>
        )}
        {(gameOver || isPlaying) && (
          <button className="btn" onClick={resetGame}>Reset</button>
        )}
      </div>
      
      <div className="instructions mt-4 text-center">
        <p>Use arrow keys or W, A, S, D to control the snake</p>
        <p>Press Space to start/pause or restart after game over</p>
      </div>
    </div>
  );
};

export default SnakeGame;