namespace Percadyn.App.View

open System
open Browser.Types
open Fable.Core
open Fable.Core.JsInterop
open Feliz
open Percadyn.Domain
open Percadyn.App.Audio
open Percadyn.App.State

/// Hardware-Accelerated WebGL2 Multi-Layer Video Synthesizer, A/B VJ Crossfader & OBS Scene Switcher Stage.
module VideoCanvas =

    [<Import("videoSynth", "../js/videoSynth.js")>]
    let private videoSynth : obj = jsNative

    let private buildCellPayload (tracks: Track list) (sourceTrackId: string option) =
        let pcaTracks =
            tracks
            |> List.choose (fun t ->
                match t.Kind with
                | PcaTrack (pca, _) -> Some (t.Id, pca)
                | _ -> None)
            |> List.filter (fun (id, _) ->
                match sourceTrackId with
                | Some sid when sid <> "" -> id = sid
                | _ -> true)

        let gw, gh, gen =
            match pcaTracks with
            | (_, first) :: _ -> first.Grid.Width, first.Grid.Height, first.Grid.Generation
            | [] -> 16, 12, 0

        let items = ResizeArray<obj>()
        pcaTracks
        |> List.iteri (fun tIdx (_, pca) ->
            let g = pca.Grid
            for y in 0 .. g.Height - 1 do
                for x in 0 .. g.Width - 1 do
                    match g.Cells.[y * g.Width + x] with
                    | Silent -> ()
                    | Wall ->
                        items.Add(createObj [ "x" ==> x; "y" ==> y; "vel" ==> 9; "isWall" ==> true; "trackIdx" ==> tIdx ])
                    | Active v ->
                        items.Add(createObj [ "x" ==> x; "y" ==> y; "vel" ==> v; "isWall" ==> false; "trackIdx" ==> tIdx ]))

        gw, gh, gen, items.ToArray()

    [<ReactComponent>]
    let VideoStage
        (
            track: Track,
            videoCfg: VideoTrackConfig,
            allTracks: Track list,
            groups: TrackGroup list,
            videoMaster: VideoMasterConfig,
            isPlaying: bool,
            bpm: float,
            currentStep: int,
            isRecordingVideo: bool,
            dispatch: Msg -> unit
        ) =

        let canvasRef = React.useRef<HTMLCanvasElement option>(None)
        let stageRef = React.useRef<Element option>(None)
        let stateRef = React.useRef<obj>(null)
        let rendererBadge, setRendererBadge = React.useState("GPU WebGL2")

        let gw, gh, gen, cells = buildCellPayload allTracks videoCfg.SourceTrackId
        let stepCol = if gw > 0 then ((currentStep % gw) + gw) % gw else 0

        let videoTracks =
            allTracks
            |> List.choose (fun t ->
                match t.Kind with
                | VideoTrack cfg -> Some (t, cfg)
                | _ -> None)

        let anyGroupAuto = groups |> List.exists (fun g -> g.AutoCrossfadeVideo && not g.Mute)
        let sceneMode = not videoMaster.CompositeAll

        let layerObjs =
            videoTracks
            |> List.map (fun (t, cfg) ->
                let grpMuted =
                    t.GroupId
                    |> Option.bind (fun gid -> groups |> List.tryFind (fun g -> g.Id = gid))
                    |> Option.map (fun g -> g.Mute)
                    |> Option.defaultValue false
                createObj [
                    "trackId" ==> t.Id
                    "name" ==> t.Name
                    "muted" ==> (t.Mixer.Mute || grpMuted)
                    "engine" ==> ProjectCodec.videoEngineToString cfg.Engine
                    "blendMode" ==> ProjectCodec.blendModeToString cfg.BlendMode
                    "bus" ==> ProjectCodec.videoBusToString cfg.Bus
                    "opacity" ==> cfg.Opacity
                    "audioReactivity" ==> cfg.AudioReactivity
                    "pcaCoupling" ==> cfg.PcaCoupling
                    "feedback" ==> cfg.Feedback
                    "symmetry" ==> cfg.Symmetry
                    "speed" ==> cfg.Speed
                    "hueShift" ==> cfg.HueShift
                    "scanlines" ==> cfg.Scanlines
                    "bloom" ==> cfg.Bloom
                    "chromaSplit" ==> cfg.ChromaSplit
                    "glitch" ==> cfg.Glitch
                ])
            |> List.toArray

        stateRef.current <- createObj [
            "layers" ==> layerObjs
            "compositeAll" ==> videoMaster.CompositeAll
            "crossfader" ==> videoMaster.Crossfader
            "activeSceneTrackId" ==> (videoMaster.ActiveSceneTrackId |> Option.defaultValue track.Id)
            "sceneMode" ==> sceneMode
            "transitionSec" ==> videoMaster.TransitionSec
            "focusedTrackId" ==> track.Id
            "masterBloom" ==> videoMaster.MasterBloom
            "masterScanlines" ==> videoMaster.MasterScanlines
            "isPlaying" ==> isPlaying
            "bpm" ==> bpm
            "stepCol" ==> stepCol
            "gridWidth" ==> gw
            "gridHeight" ==> gh
            "generation" ==> gen
            "cells" ==> cells
        ]

        React.useEffectOnce(fun () ->
            match canvasRef.current with
            | Some canvasEl ->
                let unmount : unit -> unit = videoSynth?mount(canvasEl, stateRef)
                setRendererBadge (AudioBridge.getVideoRendererBadge ())
                { new System.IDisposable with
                    member _.Dispose() = unmount () }
            | None ->
                { new System.IDisposable with
                    member _.Dispose() = () })

        let pcaSources =
            allTracks
            |> List.choose (fun t ->
                match t.Kind with
                | PcaTrack _ -> Some (t.Id, t.Name)
                | _ -> None)

        let activeSceneId = videoMaster.ActiveSceneTrackId |> Option.defaultValue track.Id

        Html.section [
            prop.className "center-stage video-stage"
            prop.ref (fun el -> stageRef.current <- if isNull el then None else Some el)
            prop.children [
                // Primary Video Synth Toolbar
                Html.div [
                    prop.className "canvas-toolbar"
                    prop.children [
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "ENGINE" ]
                                Html.select [
                                    prop.id "select-video-engine"
                                    prop.className "lcd-select"
                                    prop.value (ProjectCodec.videoEngineToString videoCfg.Engine)
                                    prop.onChange (fun (v: string) ->
                                        let eng = ProjectCodec.videoEngineFromString v
                                        dispatch (UpdateVideoConfig (track.Id, fun cfg -> { cfg with Engine = eng })))
                                    prop.children [
                                        for eng in Presets.allVideoEngines do
                                            Html.option [
                                                prop.value (ProjectCodec.videoEngineToString eng)
                                                prop.text (Presets.videoEngineName eng)
                                            ]
                                    ]
                                ]
                            ]
                        ]
                        Html.div [ prop.className "toolbar-divider" ]
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 4 ]
                            prop.children [
                                Html.button [
                                    prop.id "btn-video-mode-composite"
                                    prop.className (if videoMaster.CompositeAll then "hw-btn xs active-amber" else "hw-btn xs")
                                    prop.title "Composite all unmuted video tracks using Blend Modes + A/B VJ Crossfader"
                                    prop.onClick (fun _ -> dispatch (UpdateVideoMaster (fun vm -> { vm with CompositeAll = true })))
                                    prop.text "COMPOSITE A/B"
                                ]
                                Html.button [
                                    prop.id "btn-video-mode-scene"
                                    prop.className (if not videoMaster.CompositeAll then "hw-btn xs active-steel" else "hw-btn xs")
                                    prop.title "OBS-style Scene Switcher with smooth crossfade transitions between Video Tracks"
                                    prop.onClick (fun _ -> dispatch (UpdateVideoMaster (fun vm -> { vm with CompositeAll = false; ActiveSceneTrackId = vm.ActiveSceneTrackId |> Option.orElse (Some track.Id) })))
                                    prop.text "OBS SCENES"
                                ]
                            ]
                        ]
                        Html.div [ prop.className "toolbar-divider tablet-up" ]
                        Html.div [
                            prop.className "tablet-up"
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                            prop.children [
                                Html.span [ prop.className "lcd-label"; prop.text "PCA" ]
                                Html.select [
                                    prop.id "select-video-source"
                                    prop.className "lcd-select"
                                    prop.value (videoCfg.SourceTrackId |> Option.defaultValue "")
                                    prop.onChange (fun (v: string) ->
                                        let srcOpt = if String.IsNullOrWhiteSpace v then None else Some v
                                        dispatch (UpdateVideoConfig (track.Id, fun cfg -> { cfg with SourceTrackId = srcOpt })))
                                    prop.children [
                                        Html.option [ prop.value ""; prop.text "All PCA Tracks" ]
                                        for (tid, tname) in pcaSources do
                                            Html.option [ prop.value tid; prop.text tname ]
                                    ]
                                ]
                            ]
                        ]
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6; style.marginLeft length.auto ]
                            prop.children [
                                Html.button [
                                    prop.id "btn-video-record"
                                    prop.className (if isRecordingVideo then "hw-btn sm active-coral" else "hw-btn sm")
                                    prop.onClick (fun _ -> dispatch ToggleVideoRecording)
                                    prop.text (if isRecordingVideo then "■ Stop Video" else "● Rec Video")
                                ]
                                Html.button [
                                    prop.id "btn-video-fullscreen"
                                    prop.className "hw-btn sm active-amber"
                                    prop.onClick (fun _ ->
                                        match stageRef.current with
                                        | Some el -> videoSynth?toggleFullscreen(el) |> ignore
                                        | None -> ())
                                    prop.text "⛶ Fullscreen VJ"
                                ]
                            ]
                        ]
                    ]
                ]

                // OBS Scene Switcher & A/B VJ Crossfader Strip
                Html.div [
                    prop.className "video-scene-bar"
                    prop.children [
                        if videoMaster.CompositeAll then
                            Html.div [
                                prop.className "video-xfader-wrap"
                                prop.children [
                                    Html.span [ prop.className "xfader-deck-tag deck-a"; prop.text "A" ]
                                    Html.div [
                                        prop.style [ style.width 132 ]
                                        prop.children [
                                            Components.StudioSlider(
                                                "video-ab-crossfader",
                                                0.0, 1.0, 0.01, videoMaster.Crossfader, true,
                                                Some "VJ A/B Video Crossfader",
                                                fun v -> dispatch (UpdateVideoMaster (fun vm -> { vm with Crossfader = v }))
                                            )
                                        ]
                                    ]
                                    Html.span [ prop.className "xfader-deck-tag deck-b"; prop.text "B" ]
                                    Html.span [
                                        prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 10; style.color "var(--text-muted)"; style.minWidth 36 ]
                                        prop.text (sprintf "%.0f%%" (videoMaster.Crossfader * 100.0))
                                    ]
                                ]
                            ]
                            Html.div [ prop.className "toolbar-divider" ]

                        Html.span [ prop.className "lcd-label"; prop.text "SCENES" ]
                        Html.div [
                            prop.className "scene-pills-row"
                            prop.children [
                                for (vt, vcfg) in videoTracks do
                                    let isActive = (not videoMaster.CompositeAll && activeSceneId = vt.Id) || (videoMaster.CompositeAll && not vt.Mixer.Mute)
                                    let busLabel =
                                        match vcfg.Bus with
                                        | VideoBusA -> "A"
                                        | VideoBusB -> "B"
                                        | VideoBusOverlay -> "OVL"
                                    Html.button [
                                        prop.key vt.Id
                                        prop.id ("scene-pill-" + vt.Id)
                                        prop.className (if not videoMaster.CompositeAll && activeSceneId = vt.Id then "scene-pill active" elif vt.Mixer.Mute then "scene-pill muted" else "scene-pill")
                                        prop.title (sprintf "Crossfade to %s (%s · %s)" vt.Name (Presets.videoEngineName vcfg.Engine) (ProjectCodec.blendModeToString vcfg.BlendMode))
                                        prop.onClick (fun _ -> dispatch (SwitchVideoScene vt.Id))
                                        prop.children [
                                            Html.span [ prop.className (if isActive then "led-dot sage" else "led-dot") ]
                                            Html.span [ prop.className "scene-bus-tag"; prop.text busLabel ]
                                            Html.span [ prop.text vt.Name ]
                                        ]
                                    ]
                            ]
                        ]
                        Html.div [
                            prop.style [ style.display.flex; style.alignItems.center; style.gap 5; style.marginLeft length.auto ]
                            prop.children [
                                Html.button [
                                    prop.id "btn-video-autocycle"
                                    prop.className (if videoMaster.AutoCycleEnabled || anyGroupAuto then "hw-btn xs active-sage" else "hw-btn xs")
                                    prop.title "Auto-transition smoothly between video scenes on bar boundaries"
                                    prop.onClick (fun _ ->
                                        dispatch (UpdateVideoMaster (fun vm ->
                                            let nextEn = not vm.AutoCycleEnabled
                                            { vm with AutoCycleEnabled = nextEn; CompositeAll = if nextEn then false else vm.CompositeAll })))
                                    prop.text (if anyGroupAuto then "↻ GROUP AUTO" elif videoMaster.AutoCycleEnabled then sprintf "↻ AUTO %dB" videoMaster.AutoCycleBars else "↻ Auto-Cycle")
                                ]
                                Html.select [
                                    prop.id "select-video-autocycle-bars"
                                    prop.className "lcd-select"
                                    prop.value (string videoMaster.AutoCycleBars)
                                    prop.onChange (fun (s: string) ->
                                        match Int32.TryParse s with
                                        | true, b -> dispatch (UpdateVideoMaster (fun vm -> { vm with AutoCycleBars = b }))
                                        | _ -> ())
                                    prop.children [
                                        for b in [ 1; 2; 4; 8; 16 ] do
                                            Html.option [ prop.value (string b); prop.text (sprintf "%d Bar%s" b (if b = 1 then "" else "s")) ]
                                    ]
                                ]
                            ]
                        ]
                    ]
                ]

                Html.div [
                    prop.className "video-viewport"
                    prop.children [
                        Html.canvas [
                            prop.id "percadyn-video-canvas"
                            prop.className "video-canvas"
                            prop.ref (fun el ->
                                canvasRef.current <- if isNull el then None else Some (el :?> HTMLCanvasElement))
                        ]
                        Html.div [
                            prop.className "video-hud"
                            prop.children [
                                Html.span [
                                    prop.id "video-gpu-badge"
                                    prop.className (if rendererBadge.Contains("WebGL2") then "hud-pill gpu-badge" else "hud-pill")
                                    prop.text (if rendererBadge.Contains("WebGL2") then "⚡ " + rendererBadge else rendererBadge)
                                ]
                                Html.span [
                                    prop.className "hud-pill"
                                    prop.text (
                                        if videoMaster.CompositeAll then
                                            sprintf "COMPOSITE · %d LAYERS" (videoTracks |> List.filter (fun (t, _) -> not t.Mixer.Mute) |> List.length)
                                        else
                                            sprintf "SCENE · %s" (videoTracks |> List.tryFind (fun (t, _) -> t.Id = activeSceneId) |> Option.map (fun (t, _) -> t.Name) |> Option.defaultValue track.Name)
                                    )
                                ]
                                Html.span [ prop.className "hud-pill"; prop.text (sprintf "GEN %+04d" gen) ]
                                Html.span [ prop.className "hud-pill"; prop.text (sprintf "%.0f BPM" bpm) ]
                                if isRecordingVideo then
                                    Html.span [ prop.className "hud-pill hud-rec"; prop.text "● REC HW" ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "video-stage-footer"
                    prop.children [
                        Html.span [ prop.text (Presets.videoEngineDescription videoCfg.Engine) ]
                        Html.span [ prop.text (sprintf "Bus %s · %s · Adjust FX, Blend & Opacity in Signal Rack →" (ProjectCodec.videoBusToString videoCfg.Bus) (ProjectCodec.blendModeToString videoCfg.BlendMode)) ]
                    ]
                ]
            ]
        ]
