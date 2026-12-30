
package com.example.miniproject;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
public class MazeController {

    private final MazeGenerator generator =
        new MazeGenerator();

    private final MazeSolver solver =
        new MazeSolver();

    @GetMapping("/api/maze")
    public int[][] generateMaze() {

        return generator.generate(21, 31);
    }

    public record SolveRequest(
        int[][] maze,
        Cell start,
        Cell end
    ) {
    }

    @PostMapping("/api/solve")
    public MazeResult solveMaze(
            @RequestBody SolveRequest request) {

        if (request == null
                || request.maze() == null
                || request.maze().length == 0
                || request.maze()[0] == null
                || request.maze()[0].length == 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid maze"
            );
        }

        int[][] maze = request.maze();

        int cols = maze[0].length;

        for (int[] row : maze) {

            if (row == null || row.length != cols) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid maze dimensions"
                );
            }
        }

        if (!isValidCell(maze, request.start())
                || !isValidCell(maze, request.end())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid start or destination"
            );
        }

        return solver.solve(
            maze,
            request.start(),
            request.end()
        );
    }

    private boolean isValidCell(
            int[][] maze, Cell cell) {

        return cell != null
            && cell.row() >= 0
            && cell.row() < maze.length
            && cell.col() >= 0
            && cell.col() < maze[0].length
            && maze[cell.row()][cell.col()] == 0;
    }
}
