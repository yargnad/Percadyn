import { RuleKind, StepResult, Block2x2, PcaGrid, CellState, MargolusPhase } from "./Types.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { initialize, sumBy, setItem, copy, item, fill } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { toList, empty, singleton, collect, delay, toArray } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { rangeDouble } from "../fable_modules/fable-library-js.4.24.0/Range.js";
import { disposeSafe, getEnumerator, equals } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { iterateIndexed, mapIndexed, choose, ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { generate } from "./Euclidean.js";

export function phaseForGeneration(generation) {
    if ((((generation % 2) + 2) % 2) === 0) {
        return new MargolusPhase(0, []);
    }
    else {
        return new MargolusPhase(1, []);
    }
}

export function createEmpty(width, height) {
    const w = max(4, width - (width % 2)) | 0;
    const h = max(4, height - (height % 2)) | 0;
    return new PcaGrid(w, h, fill(new Array(w * h), 0, w * h, new CellState(0, [])), 0);
}

export function getCell(grid, x, y) {
    let m_1, m;
    return item((((m_1 = (grid.Height | 0), ((y % m_1) + m_1) % m_1)) * grid.Width) + ((m = (grid.Width | 0), ((x % m) + m) % m)), grid.Cells);
}

export function setCell(grid, x, y, state) {
    if ((((x < 0) ? true : (x >= grid.Width)) ? true : (y < 0)) ? true : (y >= grid.Height)) {
        return grid;
    }
    else {
        const next = copy(grid.Cells);
        setItem(next, (y * grid.Width) + x, state);
        return new PcaGrid(grid.Width, grid.Height, next, grid.Generation);
    }
}

export function toggleCell(grid, x, y, velocity) {
    const matchValue = getCell(grid, x, y);
    switch (matchValue.tag) {
        case 0:
            return setCell(grid, x, y, new CellState(1, [max(1, min(9, velocity))]));
        case 2:
            return setCell(grid, x, y, new CellState(0, []));
        default:
            return setCell(grid, x, y, new CellState(0, []));
    }
}

export function countActive(grid) {
    return sumBy((_arg) => {
        if (_arg.tag === 1) {
            return 1;
        }
        else {
            return 0;
        }
    }, grid.Cells, {
        GetZero: () => 0,
        Add: (x, y) => (x + y),
    });
}

export function countWalls(grid) {
    return sumBy((_arg) => {
        if (_arg.tag === 2) {
            return 1;
        }
        else {
            return 0;
        }
    }, grid.Cells, {
        GetZero: () => 0,
        Add: (x, y) => (x + y),
    });
}

export function activeEnergySum(grid) {
    return sumBy((_arg) => {
        if (_arg.tag === 1) {
            return _arg.fields[0] | 0;
        }
        else {
            return 0;
        }
    }, grid.Cells, {
        GetZero: () => 0,
        Add: (x, y) => (x + y),
    });
}

function permuteWithWalls(forward, b) {
    const slots = [b.TL, b.TR, b.BR, b.BL];
    const openIdx = toArray(delay(() => collect((i) => (!(item(i, slots).tag === 2) ? singleton(i) : empty()), rangeDouble(0, 1, 3))));
    const matchValue = openIdx.length | 0;
    switch (matchValue) {
        case 2: {
            const matchValue_1 = item(0, openIdx) | 0;
            const i1 = item(1, openIdx) | 0;
            const i0 = matchValue_1 | 0;
            const next = copy(slots);
            setItem(next, i0, item(i1, slots));
            setItem(next, i1, item(i0, slots));
            const TL = item(0, next);
            const TR = item(1, next);
            const BR = item(2, next);
            return new Block2x2(TL, TR, item(3, next), BR);
        }
        case 3: {
            const matchValue_3 = item(0, openIdx) | 0;
            const matchValue_4 = item(1, openIdx) | 0;
            const i2 = item(2, openIdx) | 0;
            const i1_1 = matchValue_4 | 0;
            const i0_1 = matchValue_3 | 0;
            const next_1 = copy(slots);
            if (forward) {
                setItem(next_1, i1_1, item(i0_1, slots));
                setItem(next_1, i2, item(i1_1, slots));
                setItem(next_1, i0_1, item(i2, slots));
            }
            else {
                setItem(next_1, i0_1, item(i1_1, slots));
                setItem(next_1, i1_1, item(i2, slots));
                setItem(next_1, i2, item(i0_1, slots));
            }
            const TL_1 = item(0, next_1);
            const TR_1 = item(1, next_1);
            const BR_1 = item(2, next_1);
            return new Block2x2(TL_1, TR_1, item(3, next_1), BR_1);
        }
        default:
            return b;
    }
}

function classifyNoWall(b) {
    const aTR = b.TR.tag === 1;
    const aTL = b.TL.tag === 1;
    const aBR = b.BR.tag === 1;
    const aBL = b.BL.tag === 1;
    const count = ((((aTL ? 1 : 0) + (aTR ? 1 : 0)) + (aBL ? 1 : 0)) + (aBR ? 1 : 0)) | 0;
    return [count, (count === 2) && ((aTL && aBR) ? true : (aTR && aBL))];
}

/**
 * Forward bijective 2x2 rule application.
 */
export function applyBlockForward(rule, b) {
    if ((((b.TL.tag === 2) ? true : (b.TR.tag === 2)) ? true : (b.BL.tag === 2)) ? true : (b.BR.tag === 2)) {
        return permuteWithWalls(true, b);
    }
    else {
        const patternInput = classifyNoWall(b);
        const isDiag = patternInput[1];
        const count = patternInput[0] | 0;
        switch (rule.tag) {
            case 1:
                if (count === 1) {
                    const b_2 = b;
                    return new Block2x2(b_2.BR, b_2.BL, b_2.TR, b_2.TL);
                }
                else if (isDiag) {
                    const b_3 = b;
                    return new Block2x2(b_3.BL, b_3.TL, b_3.BR, b_3.TR);
                }
                else {
                    return b;
                }
            case 2:
                switch (count) {
                    case 1: {
                        const b_4 = b;
                        return new Block2x2(b_4.BL, b_4.TL, b_4.BR, b_4.TR);
                    }
                    case 2: {
                        const b_5 = b;
                        return new Block2x2(b_5.BL, b_5.TL, b_5.BR, b_5.TR);
                    }
                    case 3: {
                        const b_6 = b;
                        return new Block2x2(b_6.TR, b_6.BR, b_6.TL, b_6.BL);
                    }
                    default:
                        return b;
                }
            case 3:
                if (count === 1) {
                    const b_7 = b;
                    return new Block2x2(b_7.BR, b_7.BL, b_7.TR, b_7.TL);
                }
                else if ((count === 2) && isDiag) {
                    const b_8 = b;
                    return new Block2x2(b_8.BL, b_8.TL, b_8.BR, b_8.TR);
                }
                else {
                    switch (count) {
                        case 2: {
                            const b_9 = b;
                            const matchValue = b_9.TL.tag === 1;
                            const matchValue_1 = b_9.TR.tag === 1;
                            const matchValue_2 = b_9.BL.tag === 1;
                            const matchValue_3 = b_9.BR.tag === 1;
                            let matchResult;
                            if (matchValue) {
                                if (matchValue_1) {
                                    if (matchValue_2) {
                                        matchResult = 2;
                                    }
                                    else if (matchValue_3) {
                                        matchResult = 2;
                                    }
                                    else {
                                        matchResult = 0;
                                    }
                                }
                                else if (matchValue_2) {
                                    if (matchValue_3) {
                                        matchResult = 2;
                                    }
                                    else {
                                        matchResult = 1;
                                    }
                                }
                                else {
                                    matchResult = 2;
                                }
                            }
                            else if (matchValue_1) {
                                if (matchValue_2) {
                                    matchResult = 2;
                                }
                                else if (matchValue_3) {
                                    matchResult = 1;
                                }
                                else {
                                    matchResult = 2;
                                }
                            }
                            else if (matchValue_2) {
                                if (matchValue_3) {
                                    matchResult = 0;
                                }
                                else {
                                    matchResult = 2;
                                }
                            }
                            else {
                                matchResult = 2;
                            }
                            switch (matchResult) {
                                case 0:
                                    return new Block2x2(b_9.BL, b_9.BR, b_9.TL, b_9.TR);
                                case 1:
                                    return new Block2x2(b_9.TR, b_9.TL, b_9.BR, b_9.BL);
                                default:
                                    return b_9;
                            }
                        }
                        case 3: {
                            const b_10 = b;
                            return new Block2x2(b_10.BR, b_10.BL, b_10.TR, b_10.TL);
                        }
                        default:
                            return b;
                    }
                }
            case 4: {
                const b_11 = b;
                return new Block2x2(b_11.BR, b_11.BL, b_11.TR, b_11.TL);
            }
            case 5:
                if (((count === 1) ? true : (count === 3)) ? true : isDiag) {
                    const b_12 = b;
                    return new Block2x2(b_12.BL, b_12.TL, b_12.BR, b_12.TR);
                }
                else {
                    return b;
                }
            default:
                if (count === 1) {
                    const b_1 = b;
                    return new Block2x2(b_1.BL, b_1.TL, b_1.BR, b_1.TR);
                }
                else {
                    return b;
                }
        }
    }
}

/**
 * Exact mathematical inverse of applyBlockForward.
 */
export function applyBlockInverse(rule, b) {
    if ((((b.TL.tag === 2) ? true : (b.TR.tag === 2)) ? true : (b.BL.tag === 2)) ? true : (b.BR.tag === 2)) {
        return permuteWithWalls(false, b);
    }
    else {
        const patternInput = classifyNoWall(b);
        const isDiag = patternInput[1];
        const count = patternInput[0] | 0;
        switch (rule.tag) {
            case 1:
                if (count === 1) {
                    const b_2 = b;
                    return new Block2x2(b_2.BR, b_2.BL, b_2.TR, b_2.TL);
                }
                else if (isDiag) {
                    const b_3 = b;
                    return new Block2x2(b_3.TR, b_3.BR, b_3.TL, b_3.BL);
                }
                else {
                    return b;
                }
            case 2:
                switch (count) {
                    case 1: {
                        const b_4 = b;
                        return new Block2x2(b_4.TR, b_4.BR, b_4.TL, b_4.BL);
                    }
                    case 2: {
                        const b_5 = b;
                        return new Block2x2(b_5.TR, b_5.BR, b_5.TL, b_5.BL);
                    }
                    case 3: {
                        const b_6 = b;
                        return new Block2x2(b_6.BL, b_6.TL, b_6.BR, b_6.TR);
                    }
                    default:
                        return b;
                }
            case 3:
                if (count === 1) {
                    const b_7 = b;
                    return new Block2x2(b_7.BR, b_7.BL, b_7.TR, b_7.TL);
                }
                else if ((count === 2) && isDiag) {
                    const b_8 = b;
                    return new Block2x2(b_8.TR, b_8.BR, b_8.TL, b_8.BL);
                }
                else {
                    switch (count) {
                        case 2: {
                            const b_9 = b;
                            const matchValue = b_9.TL.tag === 1;
                            const matchValue_1 = b_9.TR.tag === 1;
                            const matchValue_2 = b_9.BL.tag === 1;
                            const matchValue_3 = b_9.BR.tag === 1;
                            let matchResult;
                            if (matchValue) {
                                if (matchValue_1) {
                                    if (matchValue_2) {
                                        matchResult = 2;
                                    }
                                    else if (matchValue_3) {
                                        matchResult = 2;
                                    }
                                    else {
                                        matchResult = 0;
                                    }
                                }
                                else if (matchValue_2) {
                                    if (matchValue_3) {
                                        matchResult = 2;
                                    }
                                    else {
                                        matchResult = 1;
                                    }
                                }
                                else {
                                    matchResult = 2;
                                }
                            }
                            else if (matchValue_1) {
                                if (matchValue_2) {
                                    matchResult = 2;
                                }
                                else if (matchValue_3) {
                                    matchResult = 1;
                                }
                                else {
                                    matchResult = 2;
                                }
                            }
                            else if (matchValue_2) {
                                if (matchValue_3) {
                                    matchResult = 0;
                                }
                                else {
                                    matchResult = 2;
                                }
                            }
                            else {
                                matchResult = 2;
                            }
                            switch (matchResult) {
                                case 0:
                                    return new Block2x2(b_9.BL, b_9.BR, b_9.TL, b_9.TR);
                                case 1:
                                    return new Block2x2(b_9.TR, b_9.TL, b_9.BR, b_9.BL);
                                default:
                                    return b_9;
                            }
                        }
                        case 3: {
                            const b_10 = b;
                            return new Block2x2(b_10.BR, b_10.BL, b_10.TR, b_10.TL);
                        }
                        default:
                            return b;
                    }
                }
            case 4: {
                const b_11 = b;
                return new Block2x2(b_11.BR, b_11.BL, b_11.TR, b_11.TL);
            }
            case 5:
                if (((count === 1) ? true : (count === 3)) ? true : isDiag) {
                    const b_12 = b;
                    return new Block2x2(b_12.TR, b_12.BR, b_12.TL, b_12.BL);
                }
                else {
                    return b;
                }
            default:
                if (count === 1) {
                    const b_1 = b;
                    return new Block2x2(b_1.TR, b_1.BR, b_1.TL, b_1.BL);
                }
                else {
                    return b;
                }
        }
    }
}

function transformGrid(phase, transform, nextGen, grid) {
    const offset = ((phase.tag === 1) ? 1 : 0) | 0;
    const w = grid.Width | 0;
    const h = grid.Height | 0;
    const nextCells = fill(new Array(w * h), 0, w * h, new CellState(0, []));
    const changed = [];
    for (let by = 0; by <= (~~(h / 2) - 1); by++) {
        let y0;
        const m = h | 0;
        y0 = (((((by * 2) + offset) % m) + m) % m);
        let y1;
        const m_1 = h | 0;
        y1 = ((((y0 + 1) % m_1) + m_1) % m_1);
        for (let bx = 0; bx <= (~~(w / 2) - 1); bx++) {
            let x0;
            const m_2 = w | 0;
            x0 = (((((bx * 2) + offset) % m_2) + m_2) % m_2);
            let x1;
            const m_3 = w | 0;
            x1 = ((((x0 + 1) % m_3) + m_3) % m_3);
            const block = new Block2x2(item((y0 * w) + x0, grid.Cells), item((y0 * w) + x1, grid.Cells), item((y1 * w) + x0, grid.Cells), item((y1 * w) + x1, grid.Cells));
            const nextBlock = transform(block);
            setItem(nextCells, (y0 * w) + x0, nextBlock.TL);
            setItem(nextCells, (y0 * w) + x1, nextBlock.TR);
            setItem(nextCells, (y1 * w) + x0, nextBlock.BL);
            setItem(nextCells, (y1 * w) + x1, nextBlock.BR);
            const checkChange = (cx, cy, before, after) => {
                if (!equals(before, after)) {
                    if (after.tag === 1) {
                        void (changed.push([cx, cy, after.fields[0]]));
                    }
                }
            };
            checkChange(x0, y0, block.TL, nextBlock.TL);
            checkChange(x1, y0, block.TR, nextBlock.TR);
            checkChange(x0, y1, block.BL, nextBlock.BL);
            checkChange(x1, y1, block.BR, nextBlock.BR);
        }
    }
    return new StepResult(new PcaGrid(grid.Width, grid.Height, nextCells, nextGen), phase, toList(changed));
}

/**
 * Advances the PCA grid by +1 generation using the current generation's Margolus phase.
 */
export function stepForward(rule, grid) {
    return transformGrid(phaseForGeneration(grid.Generation), (b) => applyBlockForward(rule, b), grid.Generation + 1, grid);
}

/**
 * Reverses the PCA grid by -1 generation using the exact inverse Margolus phase & rule.
 */
export function stepBackward(rule, grid) {
    const prevGen = (grid.Generation - 1) | 0;
    return transformGrid(phaseForGeneration(prevGen), (b) => applyBlockInverse(rule, b), prevGen, grid);
}

export function step(direction, rule, grid) {
    if (direction.tag === 1) {
        return stepBackward(rule, grid);
    }
    else {
        return stepForward(rule, grid);
    }
}

/**
 * Stamps a creative musical seed pattern onto the grid at (cx, cy).
 */
export function stampPattern(tool, cx, cy, grid) {
    const writePoints = (pts) => {
        const next = copy(grid.Cells);
        const enumerator = getEnumerator(pts);
        try {
            while (enumerator["System.Collections.IEnumerator.MoveNext"]()) {
                const forLoopVar = enumerator["System.Collections.Generic.IEnumerator`1.get_Current"]();
                let x;
                const m = grid.Width | 0;
                x = ((((cx + forLoopVar[0]) % m) + m) % m);
                let y;
                const m_1 = grid.Height | 0;
                y = ((((cy + forLoopVar[1]) % m_1) + m_1) % m_1);
                setItem(next, (y * grid.Width) + x, forLoopVar[2]);
            }
        }
        finally {
            disposeSafe(enumerator);
        }
        return new PcaGrid(grid.Width, grid.Height, next, grid.Generation);
    };
    switch (tool.tag) {
        case 1:
            return setCell(grid, cx, cy, new CellState(2, []));
        case 2:
            return setCell(grid, cx, cy, new CellState(0, []));
        case 3:
            return writePoints(ofArray([[0, 0, new CellState(1, [9])], [1, 1, new CellState(1, [7])], [2, 0, new CellState(1, [8])]]));
        case 4:
            return writePoints(ofArray([[0, 0, new CellState(1, [8])], [2, 0, new CellState(1, [7])], [1, 1, new CellState(2, [])], [0, 2, new CellState(1, [7])], [2, 2, new CellState(1, [8])]]));
        case 5:
            return writePoints(ofArray([[0, -1, new CellState(1, [8])], [0, 1, new CellState(1, [8])], [-1, 0, new CellState(1, [7])], [1, 0, new CellState(1, [7])], [0, 0, new CellState(2, [])]]));
        case 6:
            return writePoints(choose((x_1) => x_1, mapIndexed((i, hit) => {
                if (hit) {
                    return [i, 0, new CellState(1, [((i % 4) === 0) ? 9 : 7])];
                }
                else {
                    return undefined;
                }
            }, generate(tool.fields[0], tool.fields[1], tool.fields[2]))));
        default:
            return setCell(grid, cx, cy, new CellState(1, [max(1, min(9, tool.fields[0]))]));
    }
}

/**
 * Human-readable ASCII grid rows for .percadyn.json files.
 */
export function toAsciiRows(grid) {
    return toList(delay(() => collect((y) => {
        const chars = initialize(grid.Width, (x) => {
            const matchValue = item((y * grid.Width) + x, grid.Cells);
            switch (matchValue.tag) {
                case 2:
                    return "W";
                case 1: {
                    const clamped = max(1, min(9, matchValue.fields[0])) | 0;
                    return String.fromCharCode(~~"0".charCodeAt(0) + clamped);
                }
                default:
                    return ".";
            }
        });
        return singleton(chars.join(''));
    }, rangeDouble(0, 1, grid.Height - 1))));
}

/**
 * Parses human-readable ASCII grid rows from a .percadyn.json file.
 */
export function fromAsciiRows(width, height, rows) {
    const w = max(4, width - (width % 2)) | 0;
    const h = max(4, height - (height % 2)) | 0;
    const cells = fill(new Array(w * h), 0, w * h, new CellState(0, []));
    iterateIndexed((y, row) => {
        let d;
        if (y < h) {
            for (let x = 0; x <= min(w - 1, row.length - 1); x++) {
                const c = row[x];
                setItem(cells, (y * w) + x, (c === "#") ? (new CellState(1, [8])) : ((c === "W") ? (new CellState(2, [])) : ((c === "w") ? (new CellState(2, [])) : (((d = c, (d >= "1") && (d <= "9"))) ? (new CellState(1, [~~c.charCodeAt(0) - ~~"0".charCodeAt(0)])) : (new CellState(0, []))))));
            }
        }
    }, rows);
    return new PcaGrid(w, h, cells, 0);
}

export function ruleToString(_arg) {
    switch (_arg.tag) {
        case 1:
            return "BilliardBall";
        case 2:
            return "Critters";
        case 3:
            return "Tron";
        case 4:
            return "SwapDiag";
        case 5:
            return "MargolusDiffusion";
        default:
            return "SingleRotation";
    }
}

export function ruleFromString(_arg) {
    switch (_arg) {
        case "SingleRotation":
            return new RuleKind(0, []);
        case "BilliardBall":
            return new RuleKind(1, []);
        case "Critters":
            return new RuleKind(2, []);
        case "Tron":
            return new RuleKind(3, []);
        case "SwapDiag":
            return new RuleKind(4, []);
        case "MargolusDiffusion":
            return new RuleKind(5, []);
        default:
            return undefined;
    }
}

export const allRules = ofArray([new RuleKind(1, []), new RuleKind(0, []), new RuleKind(2, []), new RuleKind(3, []), new RuleKind(5, []), new RuleKind(4, [])]);

export function ruleDescription(_arg) {
    switch (_arg.tag) {
        case 1:
            return "Fredkin-Toffoli ballistic particles & 90° diagonal scatter collisions.";
        case 2:
            return "Reversible kinetic swirls with emergent gliders and rich harmonic motion.";
        case 3:
            return "Edge-flipping pulse waves & diagonal reflections; crisp rhythmic counterpoint.";
        case 5:
            return "Fluid gas-like reversible diffusion across the harmonic lattice.";
        case 4:
            return "Pure ballistic diagonal transport bouncing cleanly off drawn walls.";
        default:
            return "Single particles orbit 90° CW per phase; pairs hold steady.";
    }
}

