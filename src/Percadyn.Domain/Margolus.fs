namespace Percadyn.Domain

/// Strictly bijective, time-symmetric Margolus Neighborhood Permutation Cellular Automata engine.
/// Every rule guarantees exact invertibility: stepBackward (stepForward state) = state,
/// and strict conservation of active cells and velocity values.
module Margolus =

    let inline private isActive (c: CellState) =
        match c with
        | Active _ -> true
        | _ -> false

    let inline private isWall (c: CellState) =
        match c with
        | Wall -> true
        | _ -> false

    let inline private modPos (a: int) (m: int) =
        ((a % m) + m) % m

    let phaseForGeneration (generation: int) : MargolusPhase =
        if modPos generation 2 = 0 then Even else Odd

    let createEmpty (width: int) (height: int) : PcaGrid =
        let w = max 4 (width - (width % 2))
        let h = max 4 (height - (height % 2))
        {
            Width = w
            Height = h
            Cells = Array.create (w * h) Silent
            Generation = 0
        }

    let getCell (grid: PcaGrid) (x: int) (y: int) : CellState =
        let wx = modPos x grid.Width
        let wy = modPos y grid.Height
        grid.Cells.[wy * grid.Width + wx]

    let setCell (grid: PcaGrid) (x: int) (y: int) (state: CellState) : PcaGrid =
        if x < 0 || x >= grid.Width || y < 0 || y >= grid.Height then grid
        else
            let next = Array.copy grid.Cells
            next.[y * grid.Width + x] <- state
            { grid with Cells = next }

    let toggleCell (grid: PcaGrid) (x: int) (y: int) (velocity: int) : PcaGrid =
        match getCell grid x y with
        | Active _ -> setCell grid x y Silent
        | Silent -> setCell grid x y (Active (max 1 (min 9 velocity)))
        | Wall -> setCell grid x y Silent

    let countActive (grid: PcaGrid) : int =
        grid.Cells |> Array.sumBy (function Active _ -> 1 | _ -> 0)

    let countWalls (grid: PcaGrid) : int =
        grid.Cells |> Array.sumBy (function Wall -> 1 | _ -> 0)

    let activeEnergySum (grid: PcaGrid) : int =
        grid.Cells |> Array.sumBy (function Active v -> v | _ -> 0)

    // --- Primitive bijective block permutations ---

    let inline private rotCW (b: Block2x2) : Block2x2 =
        { TL = b.BL; TR = b.TL; BL = b.BR; BR = b.TR }

    let inline private rotCCW (b: Block2x2) : Block2x2 =
        { TL = b.TR; TR = b.BR; BL = b.TL; BR = b.BL }

    let inline private rot180 (b: Block2x2) : Block2x2 =
        { TL = b.BR; TR = b.BL; BL = b.TR; BR = b.TL }

    let inline private flipOppositeEdges (b: Block2x2) : Block2x2 =
        match isActive b.TL, isActive b.TR, isActive b.BL, isActive b.BR with
        | true, true, false, false
        | false, false, true, true ->
            { TL = b.BL; TR = b.BR; BL = b.TL; BR = b.TR }
        | true, false, true, false
        | false, true, false, true ->
            { TL = b.TR; TR = b.TL; BL = b.BR; BR = b.BL }
        | _ -> b

    /// Strictly bijective reflection when a 2x2 block contains one or more immutable Walls.
    /// Open cells bounce/orbit around walls without ever destroying or overwriting a wall or active cell.
    let private permuteWithWalls (forward: bool) (b: Block2x2) : Block2x2 =
        let slots = [| b.TL; b.TR; b.BR; b.BL |] // Clockwise perimeter order
        let openIdx =
            [| for i in 0 .. 3 do if not (isWall slots.[i]) then yield i |]
        match openIdx.Length with
        | 2 ->
            // Self-inverse bounce between the 2 open cells
            let i0, i1 = openIdx.[0], openIdx.[1]
            let next = Array.copy slots
            next.[i0] <- slots.[i1]
            next.[i1] <- slots.[i0]
            { TL = next.[0]; TR = next.[1]; BR = next.[2]; BL = next.[3] }
        | 3 ->
            // 3-cycle along open perimeter cells: CW forward, CCW backward
            let i0, i1, i2 = openIdx.[0], openIdx.[1], openIdx.[2]
            let next = Array.copy slots
            if forward then
                next.[i1] <- slots.[i0]
                next.[i2] <- slots.[i1]
                next.[i0] <- slots.[i2]
            else
                next.[i0] <- slots.[i1]
                next.[i1] <- slots.[i2]
                next.[i2] <- slots.[i0]
            { TL = next.[0]; TR = next.[1]; BR = next.[2]; BL = next.[3] }
        | _ -> b

    let private classifyNoWall (b: Block2x2) =
        let aTL, aTR, aBL, aBR = isActive b.TL, isActive b.TR, isActive b.BL, isActive b.BR
        let count =
            (if aTL then 1 else 0) + (if aTR then 1 else 0) + (if aBL then 1 else 0) + (if aBR then 1 else 0)
        let isDiag = count = 2 && ((aTL && aBR) || (aTR && aBL))
        count, isDiag

    /// Forward bijective 2x2 rule application.
    let applyBlockForward (rule: RuleKind) (b: Block2x2) : Block2x2 =
        if isWall b.TL || isWall b.TR || isWall b.BL || isWall b.BR then
            permuteWithWalls true b
        else
            let count, isDiag = classifyNoWall b
            match rule with
            | SingleRotation ->
                if count = 1 then rotCW b else b
            | BilliardBall ->
                if count = 1 then rot180 b
                elif isDiag then rotCW b
                else b
            | Critters ->
                if count = 1 then rotCW b
                elif count = 2 then rotCW b
                elif count = 3 then rotCCW b
                else b
            | Tron ->
                if count = 1 then rot180 b
                elif count = 2 && isDiag then rotCW b
                elif count = 2 then flipOppositeEdges b
                elif count = 3 then rot180 b
                else b
            | SwapDiag ->
                rot180 b
            | MargolusDiffusion ->
                if count = 1 || count = 3 || isDiag then rotCW b
                else b

    /// Exact mathematical inverse of applyBlockForward.
    let applyBlockInverse (rule: RuleKind) (b: Block2x2) : Block2x2 =
        if isWall b.TL || isWall b.TR || isWall b.BL || isWall b.BR then
            permuteWithWalls false b
        else
            let count, isDiag = classifyNoWall b
            match rule with
            | SingleRotation ->
                if count = 1 then rotCCW b else b
            | BilliardBall ->
                if count = 1 then rot180 b
                elif isDiag then rotCCW b
                else b
            | Critters ->
                if count = 1 then rotCCW b
                elif count = 2 then rotCCW b
                elif count = 3 then rotCW b
                else b
            | Tron ->
                if count = 1 then rot180 b
                elif count = 2 && isDiag then rotCCW b
                elif count = 2 then flipOppositeEdges b
                elif count = 3 then rot180 b
                else b
            | SwapDiag ->
                rot180 b
            | MargolusDiffusion ->
                if count = 1 || count = 3 || isDiag then rotCCW b
                else b

    /// Partitions the grid into toroidal 2x2 Margolus blocks for the given Even/Odd phase,
    /// transforms each block, and reassembles while collecting cells that moved or collided.
    let private transformGrid (phase: MargolusPhase) (transform: Block2x2 -> Block2x2) (nextGen: int) (grid: PcaGrid) : StepResult =
        let offset = match phase with Even -> 0 | Odd -> 1
        let w, h = grid.Width, grid.Height
        let nextCells = Array.create (w * h) Silent
        let changed = ResizeArray<int * int * int>()

        for by in 0 .. (h / 2) - 1 do
            let y0 = modPos (by * 2 + offset) h
            let y1 = modPos (y0 + 1) h
            for bx in 0 .. (w / 2) - 1 do
                let x0 = modPos (bx * 2 + offset) w
                let x1 = modPos (x0 + 1) w

                let block = {
                    TL = grid.Cells.[y0 * w + x0]
                    TR = grid.Cells.[y0 * w + x1]
                    BL = grid.Cells.[y1 * w + x0]
                    BR = grid.Cells.[y1 * w + x1]
                }

                let nextBlock = transform block

                nextCells.[y0 * w + x0] <- nextBlock.TL
                nextCells.[y0 * w + x1] <- nextBlock.TR
                nextCells.[y1 * w + x0] <- nextBlock.BL
                nextCells.[y1 * w + x1] <- nextBlock.BR

                // Record newly arrived active cells for CollisionTrigger/Hybrid audio playback
                let checkChange cx cy before after =
                    if before <> after then
                        match after with
                        | Active v -> changed.Add(cx, cy, v)
                        | _ -> ()

                checkChange x0 y0 block.TL nextBlock.TL
                checkChange x1 y0 block.TR nextBlock.TR
                checkChange x0 y1 block.BL nextBlock.BL
                checkChange x1 y1 block.BR nextBlock.BR

        {
            Grid = { grid with Cells = nextCells; Generation = nextGen }
            PhaseUsed = phase
            ChangedCoords = changed |> Seq.toList
        }

    /// Advances the PCA grid by +1 generation using the current generation's Margolus phase.
    let stepForward (rule: RuleKind) (grid: PcaGrid) : StepResult =
        let phase = phaseForGeneration grid.Generation
        transformGrid phase (applyBlockForward rule) (grid.Generation + 1) grid

    /// Reverses the PCA grid by -1 generation using the exact inverse Margolus phase & rule.
    let stepBackward (rule: RuleKind) (grid: PcaGrid) : StepResult =
        let prevGen = grid.Generation - 1
        let phase = phaseForGeneration prevGen
        transformGrid phase (applyBlockInverse rule) prevGen grid

    let step (direction: PlayDirection) (rule: RuleKind) (grid: PcaGrid) : StepResult =
        match direction with
        | Forward -> stepForward rule grid
        | Reverse -> stepBackward rule grid

    /// Stamps a creative musical seed pattern onto the grid at (cx, cy).
    let stampPattern (tool: BrushTool) (cx: int) (cy: int) (grid: PcaGrid) : PcaGrid =
        let writePoints (pts: (int * int * CellState) list) =
            let next = Array.copy grid.Cells
            for dx, dy, st in pts do
                let x = modPos (cx + dx) grid.Width
                let y = modPos (cy + dy) grid.Height
                next.[y * grid.Width + x] <- st
            { grid with Cells = next }

        match tool with
        | PaintNote v -> setCell grid cx cy (Active (max 1 (min 9 v)))
        | PaintWall -> setCell grid cx cy Wall
        | Erase -> setCell grid cx cy Silent
        | StampGlider ->
            writePoints [ (0, 0, Active 9); (1, 1, Active 7); (2, 0, Active 8) ]
        | StampOrbit ->
            writePoints [
                (0, 0, Active 8); (2, 0, Active 7)
                (1, 1, Wall)
                (0, 2, Active 7); (2, 2, Active 8)
            ]
        | StampCross ->
            writePoints [
                (0, -1, Active 8); (0, 1, Active 8)
                (-1, 0, Active 7); (1, 0, Active 7)
                (0, 0, Wall)
            ]
        | StampEuclidean (beats, steps, rotation) ->
            let pat = Euclidean.generate beats steps rotation
            let pts =
                pat
                |> List.mapi (fun i hit ->
                    if hit then Some (i, 0, Active (if i % 4 = 0 then 9 else 7))
                    else None)
                |> List.choose id
            writePoints pts

    /// Human-readable ASCII grid rows for .percadyn.json files.
    let toAsciiRows (grid: PcaGrid) : string list =
        [ for y in 0 .. grid.Height - 1 do
            let chars =
                Array.init grid.Width (fun x ->
                    match grid.Cells.[y * grid.Width + x] with
                    | Silent -> '.'
                    | Wall -> 'W'
                    | Active v ->
                        let clamped = max 1 (min 9 v)
                        char (int '0' + clamped))
            yield System.String(chars) ]

    /// Parses human-readable ASCII grid rows from a .percadyn.json file.
    let fromAsciiRows (width: int) (height: int) (rows: string list) : PcaGrid =
        let w = max 4 (width - (width % 2))
        let h = max 4 (height - (height % 2))
        let cells = Array.create (w * h) Silent
        rows
        |> List.iteri (fun y row ->
            if y < h then
                for x in 0 .. min (w - 1) (row.Length - 1) do
                    let c = row.[x]
                    cells.[y * w + x] <-
                        match c with
                        | 'W' | 'w' -> Wall
                        | '#' -> Active 8
                        | d when d >= '1' && d <= '9' -> Active (int d - int '0')
                        | _ -> Silent)
        { Width = w; Height = h; Cells = cells; Generation = 0 }

    let ruleToString = function
        | SingleRotation -> "SingleRotation"
        | BilliardBall -> "BilliardBall"
        | Critters -> "Critters"
        | Tron -> "Tron"
        | SwapDiag -> "SwapDiag"
        | MargolusDiffusion -> "MargolusDiffusion"

    let ruleFromString = function
        | "SingleRotation" -> Some SingleRotation
        | "BilliardBall" -> Some BilliardBall
        | "Critters" -> Some Critters
        | "Tron" -> Some Tron
        | "SwapDiag" -> Some SwapDiag
        | "MargolusDiffusion" -> Some MargolusDiffusion
        | _ -> None

    let allRules = [ BilliardBall; SingleRotation; Critters; Tron; MargolusDiffusion; SwapDiag ]

    let ruleDescription = function
        | SingleRotation -> "Single particles orbit 90° CW per phase; pairs hold steady."
        | BilliardBall -> "Fredkin-Toffoli ballistic particles & 90° diagonal scatter collisions."
        | Critters -> "Reversible kinetic swirls with emergent gliders and rich harmonic motion."
        | Tron -> "Edge-flipping pulse waves & diagonal reflections; crisp rhythmic counterpoint."
        | MargolusDiffusion -> "Fluid gas-like reversible diffusion across the harmonic lattice."
        | SwapDiag -> "Pure ballistic diagonal transport bouncing cleanly off drawn walls."
