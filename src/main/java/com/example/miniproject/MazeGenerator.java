
package com.example.miniproject;

import java.util.ArrayList;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Random;
import java.util.Arrays;

public class MazeGenerator {

    private final Random random = new Random();

    public int[][] generate(int rows, int cols) {

        // Create a grid filled entirely with walls.
        int[][] maze = new int[rows][cols];

        for (int[] row : maze) {
            Arrays.fill(row, 1);
        }

        // Stack used for DFS backtracking.
        Deque<Cell> stack = new ArrayDeque<>();

        Cell start = new Cell(1, 1);

        maze[1][1] = 0;
        stack.push(start);

        int[][] directions = {
            {-2, 0},
            {2, 0},
            {0, -2},
            {0, 2}
        };

        while (!stack.isEmpty()) {

            Cell current = stack.peek();

            List<Cell> neighbours = new ArrayList<>();

            for (int[] direction : directions) {

                int newRow = current.row() + direction[0];
                int newCol = current.col() + direction[1];

                if (newRow > 0 && newRow < rows - 1
                        && newCol > 0 && newCol < cols - 1
                        && maze[newRow][newCol] == 1) {

                    neighbours.add(
                        new Cell(newRow, newCol)
                    );
                }
            }

            if (neighbours.isEmpty()) {

                stack.pop();

            } else {

                Cell next = neighbours.get(
                    random.nextInt(neighbours.size())
                );

                int wallRow =
                    (current.row() + next.row()) / 2;

                int wallCol =
                    (current.col() + next.col()) / 2;

                maze[wallRow][wallCol] = 0;
                maze[next.row()][next.col()] = 0;

                stack.push(next);
            }
        }

        // Remove additional walls to create alternative routes.
        int attempts = rows * cols / 5;

        for (int i = 0; i < attempts; i++) {

            int r = 1 + random.nextInt(rows - 2);
            int c = 1 + random.nextInt(cols - 2);

            if (maze[r][c] == 1) {

                boolean horizontal =
                    maze[r][c - 1] == 0
                    && maze[r][c + 1] == 0;

                boolean vertical =
                    maze[r - 1][c] == 0
                    && maze[r + 1][c] == 0;

                if (horizontal || vertical) {
                    maze[r][c] = 0;
                }
            }
        }

        return maze;
    }
}
