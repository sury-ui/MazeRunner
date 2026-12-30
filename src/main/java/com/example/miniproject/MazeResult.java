
package com.example.miniproject;

import java.util.List;

public record MazeResult(
    List<Cell> explored,
    List<Cell> path,
    boolean found,
    int pathLength,
    double executionTime
) {
}

