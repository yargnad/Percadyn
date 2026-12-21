namespace Percadyn.App.View

open System
open Browser.Dom
open Browser.Types
open Fable.Core.JsInterop
open Feliz
open Percadyn.Domain

/// Reusable tactile hardware controls for Percadyn Studio.
/// Includes commit-on-Enter/Blur numeric fields (no premature min-clamping while typing)
/// and Pointer-Event axis-locked horizontal sliders that never hijack vertical touch scrolling.
module Components =

    let formatClass (fmt: PluginFormat) =
        match fmt with
        | BuiltIn -> "format-tag"
        | VST3 -> "format-tag vst3"
        | AU -> "format-tag au"
        | CLAP -> "format-tag clap"
        | LV2 -> "format-tag lv2"
        | LADSPA -> "format-tag ladspa"
        | WAM2 -> "format-tag wam2"
        | MIDI -> "format-tag"

    let formatBadge (fmt: PluginFormat) =
        Html.span [
            prop.className (formatClass fmt)
            prop.text (ProjectCodec.formatToString fmt)
        ]

    let formatParamValue (v: float) (unitStr: string) =
        let num =
            if abs v >= 100.0 then sprintf "%.0f" v
            elif abs v >= 10.0 then sprintf "%.1f" v
            else sprintf "%.2f" v
        if String.IsNullOrEmpty unitStr then num else sprintf "%s %s" num unitStr

    let private formatNumericDraft (decimals: int) (v: float) =
        if decimals <= 0 then sprintf "%.0f" (Math.Round v)
        elif decimals = 1 then sprintf "%.1f" v
        else sprintf "%.2f" v

    /// Commit-safe numeric text input: lets users clear and type multi-digit values (like BPM "140")
    /// freely without premature min-value clamping; clamps and commits on Enter, Blur, or Arrow Up/Down.
    [<ReactComponent>]
    let NumericCommitInput (id: string, className: string, value: float, minVal: float, maxVal: float, stepVal: float, decimals: int, widthPx: int option, onCommit: float -> unit) =
        let draft, setDraft = React.useState(formatNumericDraft decimals value)
        let isFocusedRef = React.useRef(false)

        React.useEffect((fun () ->
            if not isFocusedRef.current then
                setDraft (formatNumericDraft decimals value)
        ), [| box value; box decimals |])

        let commitText (raw: string) =
            let cleaned = raw.Trim()
            match Double.TryParse cleaned with
            | true, parsed when not (Double.IsNaN parsed) && not (Double.IsInfinity parsed) ->
                let clamped = max minVal (min maxVal parsed)
                onCommit clamped
                setDraft (formatNumericDraft decimals clamped)
            | _ ->
                setDraft (formatNumericDraft decimals value)

        Html.input [
            prop.id id
            prop.type'.text
            prop.custom("inputMode", if decimals > 0 then "decimal" else "numeric")
            prop.className className
            match widthPx with
            | Some w -> prop.style [ style.width w ]
            | None -> ()
            prop.value draft
            prop.onFocus (fun ev ->
                isFocusedRef.current <- true
                let el = ev.target :?> HTMLInputElement
                window.setTimeout((fun () -> try el.select() with _ -> ()), 0) |> ignore)
            prop.onChange (fun (s: string) -> setDraft s)
            prop.onBlur (fun _ ->
                isFocusedRef.current <- false
                commitText draft)
            prop.onKeyDown (fun ev ->
                if ev.key = "Enter" then
                    ev.preventDefault()
                    isFocusedRef.current <- false
                    commitText draft
                    (ev.target :?> HTMLElement).blur()
                elif ev.key = "Escape" then
                    ev.preventDefault()
                    isFocusedRef.current <- false
                    setDraft (formatNumericDraft decimals value)
                    (ev.target :?> HTMLElement).blur()
                elif ev.key = "ArrowUp" then
                    ev.preventDefault()
                    let next = max minVal (min maxVal (value + stepVal))
                    onCommit next
                    setDraft (formatNumericDraft decimals next)
                elif ev.key = "ArrowDown" then
                    ev.preventDefault()
                    let next = max minVal (min maxVal (value - stepVal))
                    onCommit next
                    setDraft (formatNumericDraft decimals next))
        ]

    /// Scroll-safe custom horizontal hardware slider:
    /// - Mouse: immediate click & drag adjustment.
    /// - Touch / Apple Pencil: waits 8px to detect scroll vs slide intent.
    ///   Vertical drag passes cleanly to container scroll (never accidentally mutates parameters!);
    ///   Horizontal drag locks pointer capture for precision scrubbing.
    [<ReactComponent>]
    let StudioSlider (id: string, minVal: float, maxVal: float, stepVal: float, value: float, accentAmber: bool, title: string option, onChange: float -> unit) =
        let railRef = React.useRef<HTMLElement option>(None)
        // mode: 0 = idle, 1 = pending touch intent, 2 = active horizontal scrub, 3 = yielded to vertical scroll
        let dragModeRef = React.useRef(0)
        let pointerIdRef = React.useRef(-1)
        let startXRef = React.useRef(0.0)
        let startYRef = React.useRef(0.0)
        let isDragging, setIsDragging = React.useState(false)

        let span = max 0.000001 (maxVal - minVal)
        let ratio = max 0.0 (min 1.0 ((value - minVal) / span))
        let pct = ratio * 100.0

        let updateFromClientX (clientX: float) =
            match railRef.current with
            | None -> ()
            | Some el ->
                let rect = el.getBoundingClientRect()
                if rect.width > 1.0 then
                    let r = max 0.0 (min 1.0 ((clientX - rect.left) / rect.width))
                    let raw = minVal + r * span
                    let stepped =
                        if stepVal > 0.0 then
                            Math.Round((raw - minVal) / stepVal) * stepVal + minVal
                        else raw
                    let clamped = max minVal (min maxVal stepped)
                    onChange clamped

        Html.div [
            prop.id id
            prop.role "slider"
            prop.tabIndex 0
            prop.ariaValueMin minVal
            prop.ariaValueMax maxVal
            prop.ariaValueNow value
            match title with Some t -> prop.title t | None -> ()
            prop.className (
                "studio-fader-rail"
                + (if accentAmber then " amber" else "")
                + (if isDragging then " dragging" else "")
            )
            prop.ref (fun el ->
                if isNull el then railRef.current <- None
                else railRef.current <- Some (el :?> HTMLElement))
            prop.onKeyDown (fun ev ->
                let step = if stepVal > 0.0 then stepVal else span / 40.0
                if ev.key = "ArrowRight" || ev.key = "ArrowUp" then
                    ev.preventDefault()
                    onChange (min maxVal (value + step))
                elif ev.key = "ArrowLeft" || ev.key = "ArrowDown" then
                    ev.preventDefault()
                    onChange (max minVal (value - step)))
            prop.onPointerDown (fun ev ->
                let pType : string = ev?pointerType
                let pid : int = ev?pointerId
                pointerIdRef.current <- pid
                startXRef.current <- ev.clientX
                startYRef.current <- ev.clientY
                if pType = "mouse" then
                    ev.preventDefault()
                    dragModeRef.current <- 2
                    setIsDragging true
                    railRef.current |> Option.iter (fun el -> try el?setPointerCapture(pid) |> ignore with _ -> ())
                    updateFromClientX ev.clientX
                else
                    // Touch / Pen: wait for 8px directional intent before hijacking scroll!
                    dragModeRef.current <- 1)
            prop.onPointerMove (fun ev ->
                let mode = dragModeRef.current
                if mode = 2 then
                    ev.preventDefault()
                    updateFromClientX ev.clientX
                elif mode = 1 then
                    let dx = abs (ev.clientX - startXRef.current)
                    let dy = abs (ev.clientY - startYRef.current)
                    if dy > 8.0 && dy >= dx then
                        // User is scrolling vertically — yield completely!
                        dragModeRef.current <- 3
                    elif dx > 8.0 && dx > dy then
                        // Horizontal slide intent confirmed — lock & scrub!
                        dragModeRef.current <- 2
                        setIsDragging true
                        let pid = pointerIdRef.current
                        railRef.current |> Option.iter (fun el -> try el?setPointerCapture(pid) |> ignore with _ -> ())
                        updateFromClientX ev.clientX)
            prop.onPointerUp (fun _ ->
                dragModeRef.current <- 0
                setIsDragging false)
            prop.onPointerCancel (fun _ ->
                dragModeRef.current <- 0
                setIsDragging false)
            prop.children [
                Html.div [
                    prop.className "studio-fader-track"
                    prop.children [
                        Html.div [
                            prop.className "studio-fader-fill"
                            prop.style [ style.width (length.percent pct) ]
                        ]
                        Html.div [
                            prop.className "studio-fader-thumb"
                            prop.style [ style.left (length.percent pct) ]
                        ]
                    ]
                ]
            ]
        ]

    let paramSlider (id: string) (label: string) (minVal: float) (maxVal: float) (stepVal: float) (value: float) (unitStr: string) (accentAmber: bool) (onChange: float -> unit) =
        Html.div [
            prop.className "param-row"
            prop.children [
                Html.div [
                    prop.className "param-row-head"
                    prop.children [
                        Html.span [ prop.text label ]
                        Html.span [ prop.className "param-val"; prop.text (formatParamValue value unitStr) ]
                    ]
                ]
                StudioSlider(id, minVal, maxVal, stepVal, value, accentAmber, Some label, onChange)
            ]
        ]

    /// Compact live SVG miniature lattice thumbnail shown on ultrawide / 4K track cards.
    let miniLatticePreview (grid: PcaGrid) (color: string) =
        let cellW = 4
        let cellH = 3
        let w = grid.Width * cellW
        let h = grid.Height * cellH
        Svg.svg [
            svg.className "track-mini-lattice"
            svg.viewBox (0, 0, w, h)
            svg.children [
                Svg.rect [ svg.x 0; svg.y 0; svg.width w; svg.height h; svg.fill "#0c0e11"; svg.rx 2 ]
                for y in 0 .. grid.Height - 1 do
                    for x in 0 .. grid.Width - 1 do
                        match Margolus.getCell grid x y with
                        | Silent -> ()
                        | Wall ->
                            Svg.rect [
                                svg.x (x * cellW); svg.y (y * cellH)
                                svg.width (cellW - 1); svg.height (cellH - 1)
                                svg.fill "#6f7a8b"
                            ]
                        | Active v ->
                            Svg.rect [
                                svg.x (x * cellW); svg.y (y * cellH)
                                svg.width (cellW - 1); svg.height (cellH - 1)
                                svg.fill color
                                svg.fillOpacity (0.4 + float v / 9.0 * 0.6)
                            ]
            ]
        ]

    let miniScope (samples: float array) (masterLevel: float) =
        let w = 88.0
        let h = 28.0
        let pts =
            if samples.Length = 0 then sprintf "0,%.1f %.1f,%.1f" (h / 2.0) w (h / 2.0)
            else
                samples
                |> Array.mapi (fun i s ->
                    let x = (float i / float (max 1 (samples.Length - 1))) * w
                    let y = (h / 2.0) - (max -1.0 (min 1.0 (s * 2.2))) * (h * 0.44)
                    sprintf "%.1f,%.1f" x y)
                |> String.concat " "
        Html.div [
            prop.className "mini-scope-box"
            prop.children [
                Svg.svg [
                    svg.width (int w)
                    svg.height (int h)
                    svg.viewBox (0, 0, int w, int h)
                    svg.children [
                        Svg.line [
                            svg.x1 0; svg.y1 (int (h / 2.0)); svg.x2 (int w); svg.y2 (int (h / 2.0))
                            svg.stroke "rgba(255,255,255,0.08)"; svg.strokeWidth 1
                        ]
                        Svg.polyline [
                            svg.fill "none"
                            svg.stroke (if masterLevel > 0.88 then "#d9534f" else "#e89b3c")
                            svg.strokeWidth 1.5
                            svg.points pts
                        ]
                    ]
                ]
                Html.div [
                    prop.style [
                        style.width 6
                        style.height 24
                        style.backgroundColor "#16181c"
                        style.borderRadius 2
                        style.display.flex
                        style.alignItems.flexEnd
                        style.overflow.hidden
                    ]
                    prop.children [
                        Html.div [
                            prop.style [
                                style.width (length.percent 100)
                                style.height (length.percent (min 100.0 (masterLevel * 100.0)))
                                style.backgroundImage "linear-gradient(0deg, #5bb98c 0%, #e89b3c 72%, #d9534f 100%)"
                            ]
                        ]
                    ]
                ]
            ]
        ]
