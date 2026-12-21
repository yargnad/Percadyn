namespace Percadyn.App.View

open System
open Browser.Dom
open Browser.Types
open Fable.Core.JsInterop
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// High-DPI interactive Permutation Cellular Automata lattice canvas + Audio Track Recorder Deck.
module PcaCanvas =

    type private CanvasProps = {
        Track: Track
        Pca: PcaTrackConfig
        Transport: TransportSettings
        PlayheadStep: int
        IsPlaying: bool
        Direction: PlayDirection
        ShowPhaseOverlay: bool
        ActiveBrush: BrushTool
        Flashes: TriggerFlash list
        Dispatch: Msg -> unit
    }

    let private drawLattice (canvas: HTMLCanvasElement) (p: CanvasProps) (hoverCell: (int * int) option) =
        let rect = canvas.getBoundingClientRect()
        if rect.width < 10.0 || rect.height < 10.0 then ()
        else
            let dpr = max 1.0 window.devicePixelRatio
            let cw = int (Math.Round(rect.width * dpr))
            let ch = int (Math.Round(rect.height * dpr))
            if canvas.width <> cw || canvas.height <> ch then
                canvas.width <- cw
                canvas.height <- ch

            let ctx = canvas.getContext_2d()
            ctx.save()
            ctx.scale(dpr, dpr)

            let W = rect.width
            let H = rect.height
            let labelW = 46.0
            let padTop = 10.0
            let padRight = 12.0
            let padBottom = 10.0
            let gridX = labelW
            let gridY = padTop
            let gridW = max 40.0 (W - labelW - padRight)
            let gridH = max 40.0 (H - padTop - padBottom)

            let cols = p.Pca.Grid.Width
            let rows = p.Pca.Grid.Height
            let cellW = gridW / float cols
            let cellH = gridH / float rows

            // Matte obsidian well background
            ctx.fillStyle <- !^ "#101215"
            ctx.fillRect(0.0, 0.0, W, H)

            // Left pitch ruler gutter
            ctx.fillStyle <- !^ "#15171c"
            ctx.fillRect(0.0, 0.0, labelW - 2.0, H)

            let activeCol = ((p.PlayheadStep % cols) + cols) % cols
            let now = float (DateTimeOffset.UtcNow.ToUnixTimeMilliseconds())

            // Playhead vertical glow band
            if p.IsPlaying || p.PlayheadStep <> 0 then
                let phX = gridX + float activeCol * cellW
                let phColor = match p.Direction with Forward -> "rgba(232, 155, 60, 0.09)" | Reverse -> "rgba(107, 163, 199, 0.11)"
                ctx.fillStyle <- !^ phColor
                ctx.fillRect(phX, gridY, cellW, gridH)

            // Draw cells
            for y in 0 .. rows - 1 do
                let cy = gridY + float y * cellH
                let midi = Theory.rowToMidiNote p.Transport.RootNote p.Transport.Scale p.Pca.BaseOctave rows y
                let noteName = Theory.midiToNoteName midi

                // Pitch label on left ruler
                let isHoveredRow = match hoverCell with Some (_, hy) -> hy = y | None -> false
                ctx.fillStyle <- !^ (if isHoveredRow then "#eceae4" else "#7d7c76")
                ctx.font <- "600 10px 'JetBrains Mono', monospace"
                ctx.textAlign <- "right"
                ctx.textBaseline <- "middle"
                ctx.fillText(noteName, labelW - 8.0, cy + cellH * 0.5)

                for x in 0 .. cols - 1 do
                    let cx = gridX + float x * cellW
                    let inset = 2.5
                    let rw = max 4.0 (cellW - inset * 2.0)
                    let rh = max 4.0 (cellH - inset * 2.0)

                    // Subtle recessed pad well
                    let isBeatCol = x % 4 = 0
                    ctx.fillStyle <- !^ (if isBeatCol then "#1a1d23" else "#16181d")
                    ctx.fillRect(cx + inset, cy + inset, rw, rh)
                    ctx.strokeStyle <- !^ "rgba(255,255,255,0.045)"
                    ctx.lineWidth <- 1.0
                    ctx.strokeRect(cx + inset, cy + inset, rw, rh)

                    match Margolus.getCell p.Pca.Grid x y with
                    | Silent -> ()
                    | Wall ->
                        // Brushed steel reflector block
                        ctx.fillStyle <- !^ "#39404b"
                        ctx.fillRect(cx + inset + 1.0, cy + inset + 1.0, rw - 2.0, rh - 2.0)
                        ctx.strokeStyle <- !^ "#7e8a9c"
                        ctx.lineWidth <- 1.25
                        ctx.strokeRect(cx + inset + 1.5, cy + inset + 1.5, rw - 3.0, rh - 3.0)
                        // Diagonal hatch line to signify reflector wall
                        ctx.beginPath()
                        ctx.moveTo(cx + inset + 4.0, cy + inset + rh - 4.0)
                        ctx.lineTo(cx + inset + rw - 4.0, cy + inset + 4.0)
                        ctx.strokeStyle <- !^ "rgba(236, 234, 228, 0.35)"
                        ctx.stroke()
                    | Active vel ->
                        let intensity = 0.42 + (float vel / 9.0) * 0.58
                        let isTriggered =
                            p.Flashes
                            |> List.exists (fun f -> f.TrackId = p.Track.Id && f.X = x && f.Y = y && (now - f.CreatedAtMs) < 300.0)
                        ctx.save()
                        ctx.globalAlpha <- if isTriggered then 1.0 else intensity
                        ctx.fillStyle <- !^ p.Track.Color
                        ctx.fillRect(cx + inset + 1.5, cy + inset + 1.5, rw - 3.0, rh - 3.0)

                        // Inner core highlight showing velocity energy
                        let padInner = max 3.0 (min rw rh * 0.24)
                        ctx.fillStyle <- !^ (if isTriggered then "#fff7e8" else "rgba(255, 245, 225, 0.36)")
                        ctx.fillRect(cx + inset + padInner, cy + inset + padInner, max 2.0 (rw - padInner * 2.0), max 2.0 (rh - padInner * 2.0))

                        if isTriggered then
                            ctx.strokeStyle <- !^ "#fff3d6"
                            ctx.lineWidth <- 2.0
                            ctx.strokeRect(cx + inset, cy + inset, rw, rh)
                        ctx.restore()

            // Margolus 2x2 Neighborhood Phase Overlay (Even = (0,0), Odd = (1,1))
            if p.ShowPhaseOverlay then
                let phase = Margolus.phaseForGeneration p.Pca.Grid.Generation
                let offset = match phase with Even -> 0 | Odd -> 1
                let phaseStroke =
                    match phase with
                    | Even -> "rgba(232, 155, 60, 0.26)"
                    | Odd -> "rgba(107, 163, 199, 0.30)"
                ctx.save()
                ctx.strokeStyle <- !^ phaseStroke
                ctx.lineWidth <- 1.15
                ctx.setLineDash([| 3.0; 3.0 |])

                for by in 0 .. (rows / 2) - 1 do
                    let y0 = by * 2 + offset
                    if y0 + 1 < rows then
                        for bx in 0 .. (cols / 2) - 1 do
                            let x0 = bx * 2 + offset
                            if x0 + 1 < cols then
                                let bxPx = gridX + float x0 * cellW + 1.0
                                let byPx = gridY + float y0 * cellH + 1.0
                                ctx.strokeRect(bxPx, byPx, cellW * 2.0 - 2.0, cellH * 2.0 - 2.0)
                ctx.restore()

            // Hover Ghost Preview (for brushes & Euclidean/Glider/Orbit stamps)
            match hoverCell with
            | Some (hx, hy) when hx >= 0 && hx < cols && hy >= 0 && hy < rows ->
                let previewOffsets =
                    match p.ActiveBrush with
                    | PaintNote _ | PaintWall | Erase -> [ 0, 0 ]
                    | StampGlider -> [ 0, 0; 1, 1; 2, 0 ]
                    | StampOrbit -> [ 0, 0; 2, 0; 1, 1; 0, 2; 2, 2 ]
                    | StampCross -> [ 0, -1; 0, 1; -1, 0; 1, 0; 0, 0 ]
                    | StampEuclidean (b, s, r) ->
                        Euclidean.generate b s r
                        |> List.mapi (fun i hit -> if hit then Some (i, 0) else None)
                        |> List.choose id
                let ghostStroke = match p.ActiveBrush with Erase -> "#d9534f" | PaintWall -> "#9fb2c9" | _ -> "#eceae4"
                ctx.save()
                ctx.strokeStyle <- !^ ghostStroke
                ctx.lineWidth <- 1.5
                for dx, dy in previewOffsets do
                    let tx = ((hx + dx) % cols + cols) % cols
                    let ty = ((hy + dy) % rows + rows) % rows
                    ctx.strokeRect(gridX + float tx * cellW + 2.0, gridY + float ty * cellH + 2.0, cellW - 4.0, cellH - 4.0)
                ctx.restore()
            | _ -> ()

            // Playhead top marker line
            if p.IsPlaying || p.PlayheadStep <> 0 then
                let phX = gridX + float activeCol * cellW
                let markerColor = match p.Direction with Forward -> "#e89b3c" | Reverse -> "#6ba3c7"
                ctx.fillStyle <- !^ markerColor
                ctx.fillRect(phX, 0.0, cellW, 3.0)

            ctx.restore()

    [<ReactComponent>]
    let private LatticeCanvasView (p: CanvasProps) =
        let canvasRef = React.useRef<HTMLCanvasElement option>(None)
        let hoverState, setHover = React.useState<(int * int) option>(None)
        let draggingRef = React.useRef<int>(0) // 0 = none, 1 = left paint, 2 = right erase
        let lastCellRef = React.useRef<(int * int) option>(None)

        let locateCell (clientX: float) (clientY: float) : int * int * bool =
            match canvasRef.current with
            | None -> -1, -1, false
            | Some c ->
                let rect = c.getBoundingClientRect()
                let rx = clientX - rect.left
                let ry = clientY - rect.top
                let labelW = 46.0
                let padTop = 10.0
                let padRight = 12.0
                let padBottom = 10.0
                let gridW = max 40.0 (rect.width - labelW - padRight)
                let gridH = max 40.0 (rect.height - padTop - padBottom)
                let row = int (Math.Floor((ry - padTop) / (gridH / float p.Pca.Grid.Height)))
                let clampedRow = max 0 (min (p.Pca.Grid.Height - 1) row)
                if rx < labelW then
                    -1, clampedRow, true
                else
                    let col = int (Math.Floor((rx - labelW) / (gridW / float p.Pca.Grid.Width)))
                    max 0 (min (p.Pca.Grid.Width - 1) col), clampedRow, false

        React.useEffect((fun () ->
            match canvasRef.current with
            | Some c -> drawLattice c p hoverState
            | None -> ()
        ), [| box p.Pca.Grid; box p.PlayheadStep; box p.ShowPhaseOverlay; box p.Direction; box p.Transport; box p.ActiveBrush; box p.Flashes; box hoverState; box p.Track.Color |])

        React.useEffect((fun () ->
            let onResize _ =
                match canvasRef.current with
                | Some c -> drawLattice c p hoverState
                | None -> ()
            window.addEventListener("resize", onResize)
            { new IDisposable with member _.Dispose() = window.removeEventListener("resize", onResize) }
        ), [| box p.Pca.Grid |])

        Html.div [
            prop.className "canvas-frame"
            prop.children [
                Html.canvas [
                    prop.id "percadyn-pca-canvas"
                    prop.className "pca-canvas"
                    prop.ref (fun el ->
                        if isNull el then canvasRef.current <- None
                        else canvasRef.current <- Some (el :?> HTMLCanvasElement))
                    prop.onContextMenu (fun ev -> ev.preventDefault())
                    prop.onPointerDown (fun ev ->
                        ev.preventDefault()
                        let pid : int = ev?pointerId
                        canvasRef.current |> Option.iter (fun c -> try c?setPointerCapture(pid) |> ignore with _ -> ())
                        let col, row, inRuler = locateCell ev.clientX ev.clientY
                        if inRuler then
                            p.Dispatch (AuditionRow (p.Track.Id, row))
                        elif ev.button = 2.0 then
                            draggingRef.current <- 2
                            lastCellRef.current <- Some (col, row)
                            p.Dispatch (EraseCell (p.Track.Id, col, row))
                        else
                            draggingRef.current <- 1
                            lastCellRef.current <- Some (col, row)
                            p.Dispatch (PaintCell (p.Track.Id, col, row, true)))
                    prop.onPointerMove (fun ev ->
                        let col, row, inRuler = locateCell ev.clientX ev.clientY
                        if inRuler then
                            setHover (Some (-1, row))
                        else
                            setHover (Some (col, row))
                            if draggingRef.current <> 0 && lastCellRef.current <> Some (col, row) then
                                lastCellRef.current <- Some (col, row)
                                if draggingRef.current = 2 then
                                    p.Dispatch (EraseCell (p.Track.Id, col, row))
                                else
                                    p.Dispatch (PaintCell (p.Track.Id, col, row, false)))
                    prop.onPointerUp (fun _ -> draggingRef.current <- 0; lastCellRef.current <- None)
                    prop.onPointerCancel (fun _ -> draggingRef.current <- 0; lastCellRef.current <- None)
                    prop.onPointerLeave (fun _ -> draggingRef.current <- 0; lastCellRef.current <- None; setHover None)
                ]
            ]
        ]

    /// Complete Center Stage for a PCA Track (Brush toolbar + Euclidean bar + Canvas + Conservation bar).
    let pcaStageView (model: Model) (track: Track) (pca: PcaTrackConfig) (dispatch: Msg -> unit) =
        let activeCount = Margolus.countActive pca.Grid
        let wallCount = Margolus.countWalls pca.Grid
        let energySum = Margolus.activeEnergySum pca.Grid
        let phase = Margolus.phaseForGeneration pca.Grid.Generation
        let isEucBrush = match model.ActiveBrush with StampEuclidean _ -> true | _ -> false

        let brushBtn (id: string) (label: string) (isActive: bool) (brush: BrushTool) =
            Html.button [
                prop.id id
                prop.className (if isActive then "hw-btn sm active-amber" else "hw-btn sm")
                prop.onClick (fun _ -> dispatch (SetBrush brush))
                prop.text label
            ]

        Html.section [
            prop.className "center-stage"
            prop.children [
                // Primary Brush & Physics Toolbar
                Html.div [
                    prop.className "stage-toolbar"
                    prop.children [
                        Html.div [
                            prop.className "toolbar-cluster"
                            prop.children [
                                brushBtn "brush-note" "Note" (match model.ActiveBrush with PaintNote _ -> true | _ -> false) (PaintNote model.BrushVelocity)
                                brushBtn "brush-wall" "Wall" (model.ActiveBrush = PaintWall) PaintWall
                                brushBtn "brush-erase" "Erase" (model.ActiveBrush = Erase) Erase
                                Html.div [ prop.className "toolbar-divider tablet-up" ]
                                Html.span [
                                    prop.className "toolbar-cluster tablet-up"
                                    prop.children [
                                        brushBtn "brush-glider" "Glider" (model.ActiveBrush = StampGlider) StampGlider
                                        brushBtn "brush-orbit" "Orbit" (model.ActiveBrush = StampOrbit) StampOrbit
                                        brushBtn "brush-cross" "Cross" (model.ActiveBrush = StampCross) StampCross
                                    ]
                                ]
                                brushBtn "brush-euclid" "Euclid" isEucBrush (StampEuclidean (model.EucBeats, model.EucSteps, model.EucRotation))
                                Html.div [ prop.className "toolbar-divider tablet-up" ]
                                Html.div [
                                    prop.className "toolbar-cluster tablet-up"
                                    prop.children [
                                        Html.span [ prop.className "lcd-label"; prop.text "VEL" ]
                                        Html.div [
                                            prop.style [ style.width 62 ]
                                            prop.children [
                                                Components.StudioSlider("brush-velocity", 1.0, 9.0, 1.0, float model.BrushVelocity, true, Some "Brush Velocity", fun v -> dispatch (SetBrushVelocity (int (Math.Round v))))
                                            ]
                                        ]
                                        Html.span [ prop.className "param-val"; prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 11 ]; prop.text (string model.BrushVelocity) ]
                                    ]
                                ]
                            ]
                        ]
                        Html.div [
                            prop.className "toolbar-cluster"
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "RULE" ]
                                Html.select [
                                    prop.id "select-margolus-rule"
                                    prop.className "lcd-select"
                                    prop.value (Margolus.ruleToString pca.Rule)
                                    prop.onChange (fun (s: string) ->
                                        Margolus.ruleFromString s |> Option.iter (fun r -> dispatch (SetTrackRule (track.Id, r))))
                                    prop.children [
                                        for r in Margolus.allRules do
                                            Html.option [ prop.value (Margolus.ruleToString r); prop.text (Margolus.ruleToString r) ]
                                    ]
                                ]
                                Html.span [
                                    prop.className "toolbar-cluster tablet-up"
                                    prop.children [
                                        Html.span [ prop.className "lcd-label"; prop.text "TRIG" ]
                                        Html.select [
                                            prop.id "select-trigger-mode"
                                            prop.className "lcd-select"
                                            prop.value (ProjectCodec.triggerToString pca.TriggerMode)
                                            prop.onChange (fun (s: string) -> dispatch (SetTrackTriggerMode (track.Id, ProjectCodec.triggerFromString s)))
                                            prop.children [
                                                Html.option [ prop.value "Hybrid"; prop.text "Hybrid" ]
                                                Html.option [ prop.value "ColumnSweep"; prop.text "Sweep" ]
                                                Html.option [ prop.value "CollisionTrigger"; prop.text "Collision" ]
                                            ]
                                        ]
                                        Html.span [ prop.className "lcd-label"; prop.text "OCT" ]
                                        Html.select [
                                            prop.id "select-octave"
                                            prop.className "lcd-select"
                                            prop.value (string pca.BaseOctave)
                                            prop.onChange (fun (s: string) ->
                                                match Int32.TryParse s with true, v -> dispatch (SetTrackOctave (track.Id, v)) | _ -> ())
                                            prop.children [ for o in 1 .. 6 do Html.option [ prop.value (string o); prop.text (sprintf "C%d" o) ] ]
                                        ]
                                        Html.span [ prop.className "lcd-label desktop-up"; prop.text "EVOLVE" ]
                                        Html.select [
                                            prop.id "select-evolve-every"
                                            prop.className "lcd-select desktop-up"
                                            prop.value (string pca.EvolveEvery)
                                            prop.onChange (fun (s: string) ->
                                                match Int32.TryParse s with true, v -> dispatch (SetTrackEvolveEvery (track.Id, v)) | _ -> ())
                                            prop.children [
                                                for n in [ 1; 2; 4; 8; 16 ] do
                                                    Html.option [ prop.value (string n); prop.text (sprintf "/%d" n) ]
                                            ]
                                        ]
                                    ]
                                ]
                                Html.button [
                                    prop.id "btn-phase-overlay"
                                    prop.className (if model.ShowPhaseOverlay then "hw-btn sm active-steel" else "hw-btn sm")
                                    prop.onClick (fun _ -> dispatch TogglePhaseOverlay)
                                    prop.text "2×2"
                                ]
                                Html.button [
                                    prop.id "btn-save-seed"
                                    prop.className "hw-btn sm desktop-up"
                                    prop.title "Snapshot current lattice as Seed (Gen 0)"
                                    prop.onClick (fun _ -> dispatch (SaveTrackSeed track.Id))
                                    prop.text "Seed"
                                ]
                                Html.button [
                                    prop.id "btn-randomize-grid"
                                    prop.className "hw-btn sm"
                                    prop.onClick (fun _ -> dispatch (RandomizeTrackGrid track.Id))
                                    prop.text "Rand"
                                ]
                                Html.button [
                                    prop.id "btn-clear-grid"
                                    prop.className "hw-btn sm"
                                    prop.onClick (fun _ -> dispatch (ClearTrackGrid track.Id))
                                    prop.text "Clear"
                                ]
                            ]
                        ]
                    ]
                ]

                // Contextual Euclidean Rhythm Seed Ribbon (always visible on 4K ultrawide, or when Euclid brush is selected)
                let pat = Euclidean.generate model.EucBeats model.EucSteps model.EucRotation
                Html.div [
                    prop.className (if isEucBrush then "euclidean-ribbon" else "euclidean-ribbon uhd-only")
                    prop.children [
                        Html.span [ prop.style [ style.color "var(--amber)"; style.fontWeight 700; style.whitespace.nowrap ]; prop.text "EUCLID SEED" ]
                        Html.span [ prop.text "Beats:" ]
                        Components.NumericCommitInput("euc-beats", "lcd-input", float model.EucBeats, 1.0, float model.EucSteps, 1.0, 0, Some 34, fun v -> dispatch (SetEuclideanParams (int (Math.Round v), model.EucSteps, model.EucRotation)))
                        Html.span [ prop.text "Steps:" ]
                        Components.NumericCommitInput("euc-steps", "lcd-input", float model.EucSteps, 2.0, 16.0, 1.0, 0, Some 34, fun v -> dispatch (SetEuclideanParams (model.EucBeats, int (Math.Round v), model.EucRotation)))
                        Html.span [ prop.text "Rot:" ]
                        Components.NumericCommitInput("euc-rot", "lcd-input", float model.EucRotation, 0.0, float (max 0 (model.EucSteps - 1)), 1.0, 0, Some 30, fun v -> dispatch (SetEuclideanParams (model.EucBeats, model.EucSteps, int (Math.Round v))))
                        Html.span [ prop.className "euc-dots"; prop.text (Euclidean.formatPattern pat) ]
                        Html.span [ prop.className "tablet-up"; prop.style [ style.color "var(--text-muted)"; style.marginLeft length.auto; style.whitespace.nowrap ]; prop.text "Click row to stamp" ]
                    ]
                ]

                // Interactive Living Lattice Canvas
                Html.div [
                    prop.className "canvas-well"
                    prop.children [
                        LatticeCanvasView {
                            Track = track
                            Pca = pca
                            Transport = model.Project.Transport
                            PlayheadStep = model.PlayheadStep
                            IsPlaying = model.IsPlaying
                            Direction = model.Direction
                            ShowPhaseOverlay = model.ShowPhaseOverlay
                            ActiveBrush = model.ActiveBrush
                            Flashes = model.TriggerFlashes
                            Dispatch = dispatch
                        }
                        // Conservation Law & Margolus Phase Telemetry Strip
                        Html.div [
                            prop.className "conservation-bar"
                            prop.children [
                                Html.div [
                                    prop.className "conservation-stats"
                                    prop.children [
                                        Html.span [
                                            prop.children [
                                                Html.span [ prop.className (match phase with Even -> "led-dot amber" | Odd -> "led-dot steel"); prop.style [ style.marginRight 6 ] ]
                                                Html.text (match phase with Even -> "PHASE A · EVEN (0,0)" | Odd -> "PHASE B · ODD (1,1)")
                                            ]
                                        ]
                                        Html.span [
                                            prop.children [
                                                Html.text "GEN: "
                                                Html.span [ prop.className "stat-highlight"; prop.text (sprintf "%+d" pca.Grid.Generation) ]
                                            ]
                                        ]
                                        Html.span [
                                            prop.children [
                                                Html.text "CELLS: "
                                                Html.span [ prop.className "stat-highlight"; prop.style [ style.color "var(--sage)" ]; prop.text (sprintf "%d CONSERVED" activeCount) ]
                                            ]
                                        ]
                                        Html.span [
                                            prop.children [
                                                Html.text "ENERGY: "
                                                Html.span [ prop.className "stat-highlight"; prop.text (string energySum) ]
                                            ]
                                        ]
                                        Html.span [
                                            prop.children [
                                                Html.text "WALLS: "
                                                Html.span [ prop.className "stat-highlight"; prop.text (string wallCount) ]
                                            ]
                                        ]
                                    ]
                                ]
                                Html.span [
                                    prop.style [ style.color "var(--text-muted)" ]
                                    prop.text (Margolus.ruleDescription pca.Rule)
                                ]
                            ]
                        ]
                    ]
                ]
            ]
        ]

    /// Center Stage for an Audio Recording Track (Live Mic / Master Bounce Deck + Waveform Clips).
    let audioStageView (model: Model) (track: Track) (clips: AudioClip list) (dispatch: Msg -> unit) =
        Html.section [
            prop.className "center-stage"
            prop.children [
                Html.div [
                    prop.className "audio-studio-panel"
                    prop.children [
                        Html.div [
                            prop.className "record-deck"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.flexDirection.column; style.gap 4 ]
                                    prop.children [
                                        Html.span [ prop.className "pane-title"; prop.text (sprintf "AUDIO RECORDING DECK · %s" track.Name) ]
                                        Html.span [
                                            prop.style [ style.color "var(--text-secondary)"; style.fontSize 12 ]
                                            prop.text "Capture live microphone/line inputs or bounce the Percadyn Master Bus directly to 16/24-bit WAV clips."
                                        ]
                                    ]
                                ]
                                Html.div [
                                    prop.className "toolbar-cluster"
                                    prop.children [
                                        Html.button [
                                            prop.id "btn-rec-src-master"
                                            prop.className (if model.RecordSource = RecordMasterBus then "hw-btn sm active-amber" else "hw-btn sm")
                                            prop.onClick (fun _ -> dispatch (SetRecordSource RecordMasterBus))
                                            prop.text "Master Bus Bounce"
                                        ]
                                        Html.button [
                                            prop.id "btn-rec-src-mic"
                                            prop.className (if model.RecordSource = RecordMicrophone then "hw-btn sm active-coral" else "hw-btn sm")
                                            prop.onClick (fun _ -> dispatch (SetRecordSource RecordMicrophone))
                                            prop.text "Live Mic / Line In"
                                        ]
                                        Html.button [
                                            prop.id "btn-track-monitor"
                                            prop.className (if track.Mixer.MonitorInput then "hw-btn sm active-sage" else "hw-btn sm")
                                            prop.onClick (fun _ -> dispatch (ToggleTrackMonitor track.Id))
                                            prop.text (if track.Mixer.MonitorInput then "Monitor: ON" else "Monitor: OFF")
                                        ]
                                        Html.button [
                                            prop.id "btn-deck-record"
                                            prop.className (if model.IsRecording then "hw-btn active-coral" else "hw-btn")
                                            prop.onClick (fun _ -> dispatch ToggleRecording)
                                            prop.text (if model.IsRecording then "■ STOP RECORDING" else "● START RECORDING")
                                        ]
                                        if model.LastWavAvailable then
                                            Html.button [
                                                prop.id "btn-deck-download-wav"
                                                prop.className "hw-btn active-sage"
                                                prop.onClick (fun _ -> dispatch DownloadLatestWav)
                                                prop.text "⬇ Export WAV"
                                            ]
                                    ]
                                ]
                            ]
                        ]

                        match model.RecordError with
                        | Some err -> Html.div [ prop.className "error-banner"; prop.text err ]
                        | None -> Html.none

                        if clips.IsEmpty then
                            Html.div [
                                prop.style [
                                    style.flexGrow 1
                                    style.display.flex
                                    style.flexDirection.column
                                    style.alignItems.center
                                    style.justifyContent.center
                                    style.gap 8
                                    style.border (1, borderStyle.dashed, "rgba(255,255,255,0.14)")
                                    style.borderRadius 10
                                    style.padding 32
                                    style.color "var(--text-secondary)"
                                ]
                                prop.children [
                                    Html.div [ prop.style [ style.fontSize 15; style.fontWeight 600; style.color "var(--text-primary)" ]; prop.text "No Audio Takes Recorded Yet" ]
                                    Html.div [ prop.style [ style.fontSize 12; style.maxWidth 460; style.textAlign.center ]; prop.text "Press Play on the transport and hit ● START RECORDING in Master Bus Bounce mode to resample your live Percadyn lattice into a playable stereo WAV clip — or switch to Live Mic / Line In to overdub instruments or vocals." ]
                                ]
                            ]
                        else
                            for clip in clips do
                                Html.div [
                                    prop.key clip.Id
                                    prop.className "clip-card"
                                    prop.children [
                                        Html.div [
                                            prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween ]
                                            prop.children [
                                                Html.div [
                                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 10 ]
                                                    prop.children [
                                                        Html.span [ prop.style [ style.fontWeight 700; style.fontSize 13 ]; prop.text clip.Name ]
                                                        Html.span [ prop.className "format-tag audio"; prop.text (sprintf "%.2fs · %d Hz" clip.DurationSec clip.SampleRate) ]
                                                    ]
                                                ]
                                                Html.div [
                                                    prop.className "toolbar-cluster"
                                                    prop.children [
                                                        Html.button [
                                                            prop.className "hw-btn sm active-amber"
                                                            prop.onClick (fun _ -> dispatch (PlayAudioClip (track.Id, clip.Id)))
                                                            prop.text "▶ Play"
                                                        ]
                                                        Html.button [
                                                            prop.className (if clip.Loop then "hw-btn sm active-steel" else "hw-btn sm")
                                                            prop.onClick (fun _ -> dispatch (ToggleClipLoop (track.Id, clip.Id)))
                                                            prop.text (if clip.Loop then "Loop: ON" else "Loop: OFF")
                                                        ]
                                                        Html.button [
                                                            prop.className "hw-btn sm"
                                                            prop.onClick (fun _ -> dispatch (DeleteAudioClip (track.Id, clip.Id)))
                                                            prop.text "×"
                                                        ]
                                                    ]
                                                ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "waveform-bars"
                                            prop.children [
                                                let bars =
                                                    if clip.WaveformPeaks.Length > 0 then clip.WaveformPeaks
                                                    else Array.create 64 0.15
                                                for idx, amp in bars |> Array.indexed do
                                                    Html.div [
                                                        prop.key (string idx)
                                                        prop.className "waveform-bar"
                                                        prop.style [ style.height (length.percent (max 6.0 (min 100.0 (amp * 100.0)))) ]
                                                    ]
                                            ]
                                        ]
                                    ]
                                ]
                    ]
                ]
            ]
        ]
