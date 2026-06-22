import React, { useState, useEffect, useCallback } from "react";
import "./TicTacToe.css";

// CSS-based animated SVG Marks
const XIcon = () => (
  <svg className="mark-svg x-svg" viewBox="0 0 100 100">
    <line x1="25" y1="25" x2="75" y2="75" strokeLinecap="round" />
    <line x1="75" y1="25" x2="25" y2="75" strokeLinecap="round" />
  </svg>
);

const OIcon = () => (
  <svg className="mark-svg o-svg" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="26" strokeLinecap="round" />
  </svg>
);

// Winning combinations and corresponding CSS line class suffixes
const WINNING_COMBOS = [
  { combo: [0, 1, 2], lineType: "row-0" },
  { combo: [3, 4, 5], lineType: "row-1" },
  { combo: [6, 7, 8], lineType: "row-2" },
  { combo: [0, 3, 6], lineType: "col-0" },
  { combo: [1, 4, 7], lineType: "col-1" },
  { combo: [2, 5, 8], lineType: "col-2" },
  { combo: [0, 4, 8], lineType: "diag-0" },
  { combo: [2, 4, 6], lineType: "diag-1" }
];

// Check board state helper
const checkWinner = (tempBoard) => {
  for (let comboObj of WINNING_COMBOS) {
    const [a, b, c] = comboObj.combo;
    if (tempBoard[a] && tempBoard[a] === tempBoard[b] && tempBoard[a] === tempBoard[c]) {
      return { winner: tempBoard[a], combo: comboObj.combo, lineType: comboObj.lineType };
    }
  }
  if (tempBoard.every((cell) => cell !== null)) {
    return { winner: "tie", combo: [], lineType: null };
  }
  return null;
};

// Minimax implementation for absolute unbeatable computer
const minimax = (tempBoard, player) => {
  const emptyIndexes = tempBoard
    .map((val, idx) => (val === null ? idx : null))
    .filter((val) => val !== null);

  const winState = checkWinner(tempBoard);
  if (winState) {
    if (winState.winner === "o") return { score: 10 };
    if (winState.winner === "x") return { score: -10 };
    if (winState.winner === "tie") return { score: 0 };
  }

  const moves = [];

  for (let i = 0; i < emptyIndexes.length; i++) {
    const move = {};
    move.index = emptyIndexes[i];

    const nextBoard = [...tempBoard];
    nextBoard[emptyIndexes[i]] = player;

    if (player === "o") {
      const result = minimax(nextBoard, "x");
      move.score = result.score;
    } else {
      const result = minimax(nextBoard, "o");
      move.score = result.score;
    }

    moves.push(move);
  }

  let bestMove;
  if (player === "o") {
    let bestScore = -Infinity;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score > bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < moves.length; i++) {
      if (moves[i].score < bestScore) {
        bestScore = moves[i].score;
        bestMove = i;
      }
    }
  }

  return moves[bestMove];
};

// AI Move Selector
const getComputerMove = (tempBoard, diff) => {
  // 1. Impossible Mode (Full Minimax)
  if (diff === "impossible") {
    return minimax(tempBoard, "o").index;
  }

  // 2. Medium Mode (65% intelligent blocks/wins, else random/semi-optimal)
  if (diff === "medium") {
    // Check for winning move first
    for (let i = 0; i < 9; i++) {
      if (tempBoard[i] === null) {
        const testBoard = [...tempBoard];
        testBoard[i] = "o";
        if (checkWinner(testBoard)?.winner === "o") return i;
      }
    }
    // Check for opponent blocking move
    for (let i = 0; i < 9; i++) {
      if (tempBoard[i] === null) {
        const testBoard = [...tempBoard];
        testBoard[i] = "x";
        if (checkWinner(testBoard)?.winner === "x") return i;
      }
    }

    // If center is free, 50% chance to claim center
    if (tempBoard[4] === null && Math.random() < 0.5) {
      return 4;
    }
  }

  // Easy Mode or fallback for Medium: Random choice among empty boxes
  const emptyIndexes = tempBoard
    .map((val, idx) => (val === null ? idx : null))
    .filter((val) => val !== null);

  if (emptyIndexes.length === 0) return -1;
  return emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];
};

// Browser Audio Synth Synthesizer
const playSound = (type, enabled) => {
  if (!enabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === "click-x") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else if (type === "click-o") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } else if (type === "win") {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 arpeggio
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.2);
      });
    } else if (type === "draw") {
      const notes = [392.0, 349.23, 293.66]; // G4, F4, D4 descending
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.12 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.12);
        osc.stop(ctx.currentTime + idx * 0.12 + 0.25);
      });
    } else if (type === "reset") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(261.63, ctx.currentTime); // C4
      osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.15); // Sweep to C5
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch (e) {
    console.warn("Web Audio API not allowed or supported yet.", e);
  }
};

export const TicTacToe = () => {
  // Game States
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [gameMode, setGameMode] = useState(() => {
    return localStorage.getItem("tictactoe_mode") || "ai"; // 'ai' or 'pvp'
  });
  const [difficulty, setDifficulty] = useState(() => {
    return localStorage.getItem("tictactoe_diff") || "medium"; // 'easy', 'medium', 'impossible'
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem("tictactoe_sound");
    return saved !== null ? saved === "true" : true;
  });

  // Score states
  const [scores, setScores] = useState(() => {
    const saved = localStorage.getItem("tictactoe_scores");
    return saved ? JSON.parse(saved) : { x: 0, ties: 0, o: 0 };
  });

  const [winnerInfo, setWinnerInfo] = useState(null); // { winner: 'x'|'o'|'tie', combo: [...], lineType: 'row-0'|... }
  const [isThinking, setIsThinking] = useState(false);

  // Sync settings and scores to localStorage
  useEffect(() => {
    localStorage.setItem("tictactoe_mode", gameMode);
  }, [gameMode]);

  useEffect(() => {
    localStorage.setItem("tictactoe_diff", difficulty);
  }, [difficulty]);

  useEffect(() => {
    localStorage.setItem("tictactoe_sound", soundEnabled.toString());
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem("tictactoe_scores", JSON.stringify(scores));
  }, [scores]);

  // Game over state handler wrapped in useCallback to prevent hook dependency re-creations
  const handleGameOver = useCallback((result) => {
    setWinnerInfo(result);
    if (result.winner === "x") {
      setScores((prev) => ({ ...prev, x: prev.x + 1 }));
      playSound("win", soundEnabled);
    } else if (result.winner === "o") {
      setScores((prev) => ({ ...prev, o: prev.o + 1 }));
      playSound("win", soundEnabled);
    } else {
      setScores((prev) => ({ ...prev, ties: prev.ties + 1 }));
      playSound("draw", soundEnabled);
    }
  }, [soundEnabled]);

  // Human player clicked a box
  const handleBoxClick = (index) => {
    // Block clicks if box filled, game over, or AI is thinking
    if (board[index] || winnerInfo || isThinking) return;
    if (gameMode === "ai" && !isXNext) return; // Wait for computer

    const currentMark = isXNext ? "x" : "o";
    playSound(currentMark === "x" ? "click-x" : "click-o", soundEnabled);

    const newBoard = [...board];
    newBoard[index] = currentMark;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      handleGameOver(result);
    } else {
      if (gameMode === "ai") {
        setIsXNext(false);
        setIsThinking(true);

        // Natural delay for AI move execution to prevent sudden, jarring transitions
        setTimeout(() => {
          const bestMoveIndex = getComputerMove(newBoard, difficulty);
          if (bestMoveIndex !== -1) {
            playSound("click-o", soundEnabled);
            const aiBoard = [...newBoard];
            aiBoard[bestMoveIndex] = "o";
            setBoard(aiBoard);

            const aiResult = checkWinner(aiBoard);
            if (aiResult) {
              handleGameOver(aiResult);
            } else {
              setIsXNext(true);
            }
          }
          setIsThinking(false);
        }, 500);
      } else {
        setIsXNext(!isXNext);
      }
    }
  };

  // Reset actions
  const resetBoard = () => {
    playSound("reset", soundEnabled);
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinnerInfo(null);
    setIsThinking(false);
  };

  const resetAll = () => {
    playSound("reset", soundEnabled);
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinnerInfo(null);
    setIsThinking(false);
    setScores({ x: 0, ties: 0, o: 0 });
  };

  // Status message compute
  const getStatusMessage = () => {
    if (winnerInfo) {
      if (winnerInfo.winner === "tie") {
        return <span className="status-highlight tie">It's a Draw!</span>;
      }
      return (
        <span className={`status-highlight ${winnerInfo.winner}`}>
          Player {winnerInfo.winner.toUpperCase()} Wins!
        </span>
      );
    }
    if (isThinking) {
      return <span className="status-highlight thinking">AI is thinking...</span>;
    }
    return (
      <span>
        Turn: <span className={isXNext ? "x-turn" : "o-turn"}>{isXNext ? "X" : "O"}</span>
      </span>
    );
  };

  return (
    <div className="game-wrapper">
      {/* Top Header Row */}
      <header className="game-header-row">
        <h1 className="main-title">
          NEON<span>TICTACTOE</span>
        </h1>
        <button
          className={`sound-btn ${soundEnabled ? "sound-on" : "sound-off"}`}
          onClick={() => setSoundEnabled(!soundEnabled)}
          title={soundEnabled ? "Mute Tones" : "Unmute Tones"}
          aria-label="Toggle Sound"
        >
          {soundEnabled ? (
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
            </svg>
          )}
        </button>
      </header>

      {/* Control Panel (Glassmorphism) */}
      <section className="glass-panel controls-panel">
        <div className="control-group">
          <label>Game Mode</label>
          <div className="mode-toggle">
            <button
              className={gameMode === "ai" ? "active" : ""}
              onClick={() => {
                setGameMode("ai");
                resetBoard();
              }}
            >
              VS AI
            </button>
            <button
              className={gameMode === "pvp" ? "active" : ""}
              onClick={() => {
                setGameMode("pvp");
                resetBoard();
              }}
            >
              Pass & Play
            </button>
          </div>
        </div>

        {gameMode === "ai" && (
          <div className="control-group animate-slide-in">
            <label>AI Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                resetBoard();
              }}
              className="glass-select"
            >
              <option value="easy">Easy Target</option>
              <option value="medium">Medium Skill</option>
              <option value="impossible">Impossible (Minimax)</option>
            </select>
          </div>
        )}
      </section>

      {/* Scoreboard */}
      <section className="glass-panel scoreboard">
        <div className="score-card x-score">
          <div className="score-label">Player X {gameMode === "ai" ? "(You)" : "(P1)"}</div>
          <div className="score-value">{scores.x}</div>
        </div>
        <div className="score-card tie-score">
          <div className="score-label">Ties</div>
          <div className="score-value">{scores.ties}</div>
        </div>
        <div className="score-card o-score">
          <div className="score-label">Player O {gameMode === "ai" ? "(CPU)" : "(P2)"}</div>
          <div className="score-value">{scores.o}</div>
        </div>
      </section>

      {/* Status Bar */}
      <div className="status-bar">{getStatusMessage()}</div>

      {/* Game Grid Container */}
      <main className="board-container">
        <div className={`grid-board ${winnerInfo ? "game-locked" : ""}`}>
          {board.map((cell, index) => {
            const isWinningCell = winnerInfo?.combo?.includes(index);
            return (
              <button
                key={index}
                className={`grid-cell ${cell ? "filled" : ""} ${isWinningCell ? "winning-cell" : ""}`}
                onClick={() => handleBoxClick(index)}
                aria-label={`Cell ${index + 1}`}
              >
                {cell === "x" && <XIcon />}
                {cell === "o" && <OIcon />}
              </button>
            );
          })}

          {/* Glowing Win Line Overlaid dynamically */}
          {winnerInfo && winnerInfo.lineType && (
            <div className={`winning-line ${winnerInfo.lineType}`} />
          )}
        </div>
      </main>

      {/* Action Footer Buttons */}
      <footer className="game-footer-actions">
        <button className="btn-action btn-reset" onClick={resetBoard}>
          Next Match
        </button>
        <button className="btn-action btn-reset-all" onClick={resetAll}>
          Reset Score
        </button>
      </footer>
    </div>
  );
};
