
package com.example.miniproject;

import java.util.ArrayList;
import java.util.ArrayDeque;
import java.util.Queue;
import java.util.List;
import java.util.Collections;

public class MazeSolver {

    public MazeResult solve(
            int[][] maze, Cell start, Cell end) {

        long startTime = System.nanoTime();

        int rows = maze.length;
        int cols = maze[0].length;

        boolean[][] visited = new boolean[rows][cols];

        Cell[][] parent = new Cell[rows][cols];

        Queue<Cell> queue = new ArrayDeque<>();

        List<Cell> explored = new ArrayList<>();

        List<Cell> path = new ArrayList<>();

        queue.offer(start);

        visited[start.row()][start.col()] = true;

        int[][] directions = {
            {-1, 0},
            {1, 0},
            {0, -1},
            {0, 1}
        };

        boolean found = false;

        // Breadth-First Search
        while (!queue.isEmpty()) {

            Cell current = queue.poll();

            explored.add(current);

            if (current.equals(end)) {

                found = true;
                break;
            }

            for (int[] direction : directions) {

                int newRow =
                    current.row() + direction[0];

                int newCol =
                    current.col() + direction[1];

                if (newRow >= 0
                        && newRow < rows
                        && newCol >= 0
                        && newCol < cols
                        && maze[newRow][newCol] == 0
                        && !visited[newRow][newCol]) {

                    visited[newRow][newCol] = true;

                    Cell next = new Cell(newRow, newCol);

                    parent[newRow][newCol] = current;

                    queue.offer(next);
                }
            }
        }

        // Reconstruct the shortest path.
        if (found) {

            Cell current = end;

            while (current != null) {

                path.add(current);

                current =
                    parent[current.row()][current.col()];
            }

            Collections.reverse(path);
        }

        long endTime = System.nanoTime();

        double executionTime =
            (endTime - startTime) / 1_000_000.0;

        return new MazeResult(
            explored,
            path,
            found,
            found ? path.size() - 1 : -1,
            executionTime
        );
    }
}

