"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Copy, Check } from "lucide-react";

interface ChessBoardProps {
  initialFen?: string;
  task?: string;
  readOnly?: boolean;
  showControls?: boolean;
}

// Simple visual chess board without external library dependencies
const PIECES: Record<string, string> = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

const PIECE_COLORS: Record<string, string> = {
  K: "#1a1714", Q: "#1a1714", R: "#1a1714", B: "#1a1714", N: "#1a1714", P: "#1a1714",
  k: "#c4a677", q: "#c4a677", r: "#c4a677", b: "#c4a677", n: "#c4a677", p: "#c4a677",
};

function parseFen(fen: string): (string | null)[][] {
  const board: (string | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
  const rows = fen.split(" ")[0].split("/");
  rows.forEach((row, r) => {
    let c = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) {
        c += parseInt(ch);
      } else {
        board[r][c] = ch;
        c++;
      }
    }
  });
  return board;
}

export default function ChessBoard({ initialFen, task, readOnly = false, showControls = true }: ChessBoardProps) {
  const startFen = initialFen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const [fen, setFen] = useState(startFen);
  const [board, setBoard] = useState(() => parseFen(startFen));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [copied, setCopied] = useState(false);

  const reset = () => {
    setFen(startFen);
    setBoard(parseFen(startFen));
    setSelected(null);
  };

  const handleSquareClick = (r: number, c: number) => {
    if (readOnly) return;
    if (selected) {
      const [sr, sc] = selected;
      if (sr === r && sc === c) { setSelected(null); return; }
      const newBoard = board.map((row) => [...row]);
      newBoard[r][c] = newBoard[sr][sc];
      newBoard[sr][sc] = null;
      setBoard(newBoard);
      setSelected(null);
    } else if (board[r][c]) {
      setSelected([r, c]);
    }
  };

  const copyFen = () => {
    navigator.clipboard.writeText(fen);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];

  return (
    <div className="flex flex-col items-center gap-4">
      {task && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="w-full p-4 rounded-xl text-sm font-medium"
          style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#b45309" }}>
          🎯 Задание: {task}
        </motion.div>
      )}

      <div className="relative">
        {/* Rank labels */}
        <div className="absolute -left-6 top-0 h-full flex flex-col">
          {ranks.map((r) => (
            <div key={r} className="flex-1 flex items-center justify-center text-xs font-mono" style={{ color: "var(--text-muted)" }}>{r}</div>
          ))}
        </div>

        {/* Board */}
        <div className="rounded-xl overflow-hidden shadow-xl" style={{ border: "3px solid var(--border)" }}>
          {board.map((row, r) => (
            <div key={r} className="flex">
              {row.map((piece, c) => {
                const isLight = (r + c) % 2 === 0;
                const isSelected = selected?.[0] === r && selected?.[1] === c;
                return (
                  <motion.div key={c}
                    onClick={() => handleSquareClick(r, c)}
                    className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-2xl sm:text-3xl relative transition-all ${!readOnly ? "cursor-pointer" : ""}`}
                    style={{
                      background: isSelected ? "rgba(245,158,11,0.6)" : isLight ? "#f0d9b5" : "#b58863",
                    }}
                    whileHover={!readOnly ? { scale: 1.05 } : {}}>
                    {piece && (
                      <span style={{ color: PIECE_COLORS[piece], textShadow: "0 1px 2px rgba(0,0,0,0.3)", lineHeight: 1 }}>
                        {PIECES[piece]}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>

        {/* File labels */}
        <div className="flex mt-1 ml-0">
          {files.map((f) => (
            <div key={f} className="w-10 sm:w-12 text-center text-xs font-mono" style={{ color: "var(--text-muted)" }}>{f}</div>
          ))}
        </div>
      </div>

      {showControls && (
        <div className="flex gap-2">
          <motion.button onClick={reset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <RotateCcw size={14} /> Сбросить
          </motion.button>
          <motion.button onClick={copyFen}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
            {copied ? "Скопировано!" : "Копировать FEN"}
          </motion.button>
        </div>
      )}
    </div>
  );
}
