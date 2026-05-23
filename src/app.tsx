/*
TODO: improve TTT opponent. could be hardcoded set of rules or monte carlo.

could add a TTT opponent that learns on each game

- track the list of moves leading up to a conclusion
- if the final moving wins or draws, loop over the list of moves that got there and put them into a preferred vote mapping of position to move with preference:

{
  [some position]: {
    square 0: -1.92,
    square 1: 5.4,
    square 5: 3.1,
  }
}

when choosing a move, pick whatever the highest ranking move is, if it's greater than 0. if the map is empty or the moves are all negatively rated, then pick a random move.
*/
import React, { useEffect, useState } from "react";
import { Text, Box, useInput, useApp } from "ink";

type Result = "Draw" | "O wins" | "X wins";
type Cell = "O" | "X" | " ";
type Board = Cell[][];

export default function TTT() {
  const { exit } = useApp();
  const [board, setBoard] = useState<Board>(
    [...Array(3)].map(() => [..."   "] as Cell[]),
  );
  const [movesMade, setMovesMade] = useState([]);
  const [bestMoves, setBestMoves] = useState({});
  const [x, setX] = useState(1);
  const [y, setY] = useState(1);
  const [gameResult, setGameResult] = useState<Result | null>(null);

  useEffect(() => {
    if (gameResult) {
      exit();
    }
  }, [gameResult]);

  const isWon = (board: Board) => {
    for (const row of board) {
      if (row[0] !== " " && row.every((e) => e === row[0])) {
        return true;
      }
    }

    for (let i = 0; i < board[0].length; i++) {
      let isWon = true;

      for (let j = 0; j < board.length; j++) {
        if (board[0][i] === " " || board[0][i] !== board[j][i]) {
          isWon = false;
          break;
        }
      }

      if (isWon) {
        return true;
      }
    }

    return (
      board[1][1] !== " " &&
      ((board[0][0] === board[1][1] && board[1][1] === board[2][2]) ||
        (board[2][0] === board[1][1] && board[1][1] === board[0][2]))
    );
  };

  const isDraw = (board: Board) =>
    !isWon(board) && board.every((row) => row.every((e) => e !== " "));

  useInput((input, key) => {
    if (input === "q" || key.escape) {
      exit();
    }

    if (key.leftArrow) {
      setX(Math.max(0, x - 1));
    }

    if (key.rightArrow) {
      setX(Math.min(board[0].length - 1, x + 1));
    }

    if (key.upArrow) {
      setY(Math.max(0, y - 1));
    }

    if (key.downArrow) {
      setY(Math.min(board.length - 1, y + 1));
    }

    if (gameResult || (input !== " " && !key.return) || board[y][x] !== " ") {
      return;
    }

    const newBoard = [...board.map((e) => [...e])];
    newBoard[y][x] = "X";

    if (isWon(newBoard)) {
      setBoard(newBoard);
      setGameResult("X wins");
      return;
    }

    if (isDraw(newBoard)) {
      setBoard(newBoard);
      setGameResult("Draw");
      return;
    }

    const openPositions = [];

    for (const [i, row] of newBoard.entries()) {
      for (const [j, cell] of row.entries()) {
        if (cell === " ") {
          openPositions.push([i, j]);
        }
      }
    }

    const [yy, xx] = openPositions[~~(Math.random() * openPositions.length)];
    newBoard[yy][xx] = "O";

    if (isWon(newBoard)) {
      setBoard(newBoard);
      setGameResult("O wins");
      return;
    }

    if (isDraw(newBoard)) {
      setBoard(newBoard);
      setGameResult("Draw");
      return;
    }

    setBoard(newBoard);
  });

  return (
    <>
      {board.map((row, i) => (
        <Box key={i}>
          {row.map((cell, j) => (
            <Box
              borderStyle={!gameResult && x === j && y === i ? "bold" : "round"}
              borderColor={!gameResult && x === j && y === i ? "red" : "grey"}
              width={5}
              justifyContent="center"
              key={j}
            >
              <Text color={cell === "X" ? "green" : "cyan"}>{cell}</Text>
            </Box>
          ))}
        </Box>
      ))}
      {gameResult && (
        <Box
          width={15}
          justifyContent="center"
          backgroundColor="blue"
        >
          <Text>{gameResult}</Text>
        </Box>
      )}
    </>
  );
}
