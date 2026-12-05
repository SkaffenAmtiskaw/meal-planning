#!/bin/sh
# Prints a path with its glob characters escaped, so a glob option such as
# Vitest's --coverage.include matches it literally. A route folder such as
# [planner] or (group) would otherwise be read as a pattern.
printf '%s\n' "$1" | sed 's/[][(){}*?!+@]/\\&/g'
