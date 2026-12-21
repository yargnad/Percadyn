namespace Percadyn.App.View

open System
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// Right-hand Instrument, Video Compositor FX, Shared Group Bus & Modular FX Rack Inspector AND Bottom Studio Mixing Console.
module RackAndMixer =

    let private findPluginMeta (catalog: DiscoveredPlugin list) (pluginId: string) =
        catalog |> List.tryFind (fun p -> p.PluginId = pluginId)

    let private fxSlotCard (catalog: DiscoveredPlugin list) (targetTrackId: string option) (slot: PluginSlot) (dispatch: Msg -> unit) =
        let metaOpt = findPluginMeta catalog slot.PluginId
        let paramDescs =
            match metaOpt with
            | Some m when not m.Parameters.IsEmpty -> m.Parameters
            | _ ->
                slot.Params
                |> Map.toList
                |> List.map (fun (k, v) -> { Id = k; Name = k; Min = 0.0; Max = max 1.0 (v * 2.0); DefaultValue = v; Unit = "" })

        Html.div [
            prop.key slot.Id
            prop.className (if slot.Enabled then "rack-module" else "rack-module bypassed")
            prop.children [
                Html.div [
                    prop.className "rack-module-header"
                    prop.children [
                        Html.div [
                            prop.className "rack-module-title"
                            prop.children [
                                Html.button [
                                    prop.className (if slot.Enabled then "hw-btn xs active-sage" else "hw-btn xs")
                                    prop.title "Bypass / Enable"
                                    prop.onClick (fun _ -> dispatch (ToggleFxEnabled (targetTrackId, slot.Id)))
                                    prop.text "⏻"
                                ]
                                Html.span [ prop.text slot.Name; prop.style [ style.overflow.hidden; style.textOverflow.ellipsis; style.whitespace.nowrap ] ]
                                Components.formatBadge slot.Format
                            ]
                        ]
                        Html.div [
                            prop.style [ style.display.flex; style.gap 2 ]
                            prop.children [
                                Html.button [
                                    prop.className "hw-btn xs ghost"
                                    prop.title "Move Up"
                                    prop.onClick (fun _ -> dispatch (MoveFxSlot (targetTrackId, slot.Id, -1)))
                                    prop.text "▲"
                                ]
                                Html.button [
                                    prop.className "hw-btn xs ghost"
                                    prop.title "Move Down"
                                    prop.onClick (fun _ -> dispatch (MoveFxSlot (targetTrackId, slot.Id, 1)))
                                    prop.text "▼"
                                ]
                                Html.button [
                                    prop.className "hw-btn xs ghost"
                                    prop.title "Remove FX"
                                    prop.onClick (fun _ -> dispatch (RemoveFxSlot (targetTrackId, slot.Id)))
                                    prop.text "×"
                                ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "rack-module-body"
                    prop.children [
                        Components.paramSlider
                            (sprintf "fx-mix-%s" slot.Id)
                            "Wet / Dry Mix"
                            0.0 1.0 0.01 slot.Mix "" true
                            (fun v -> dispatch (SetFxMix (targetTrackId, slot.Id, v)))
                        for pd in paramDescs do
                            let curVal = slot.Params |> Map.tryFind pd.Id |> Option.defaultValue pd.DefaultValue
                            let step = max 0.001 ((pd.Max - pd.Min) / 200.0)
                            Components.paramSlider
                                (sprintf "fx-%s-%s" slot.Id pd.Id)
                                pd.Name
                                pd.Min pd.Max step curVal pd.Unit false
                                (fun v -> dispatch (SetFxParam (targetTrackId, slot.Id, pd.Id, v)))
                    ]
                ]
            ]
        ]

    /// Shared Group Bus & OBS Auto-Crossfade Inspector View.
    let private groupBusInspector (model: Model) (grp: TrackGroup) (dispatch: Msg -> unit) =
        let members = model.Project.Tracks |> List.filter (fun t -> t.GroupId = Some grp.Id)
        let audioMembers = members |> List.filter (fun t -> match t.Kind with VideoTrack _ -> false | _ -> true)
        let videoMembers = members |> List.filter (fun t -> match t.Kind with VideoTrack _ -> true | _ -> false)
        let fxTarget = Some ("__group__:" + grp.Id)

        React.fragment [
            Html.div [
                prop.className "rack-module"
                prop.style [ style.borderTop (2, borderStyle.solid, grp.Color) ]
                prop.children [
                    Html.div [
                        prop.className "rack-module-header"
                        prop.children [
                            Html.div [
                                prop.className "rack-module-title"
                                prop.children [
                                    Html.span [ prop.className "led-dot sage" ]
                                    Html.span [ prop.text grp.Name ]
                                    Html.span [ prop.className "format-tag video"; prop.text "BUS GROUP" ]
                                ]
                            ]
                            Html.div [
                                prop.style [ style.display.flex; style.gap 4 ]
                                prop.children [
                                    Html.button [
                                        prop.className (if grp.Mute then "msr-btn mute-on" else "msr-btn")
                                        prop.onClick (fun _ -> dispatch (ToggleGroupMute grp.Id))
                                        prop.text "M"
                                    ]
                                    Html.button [
                                        prop.className (if grp.Solo then "msr-btn solo-on" else "msr-btn")
                                        prop.onClick (fun _ -> dispatch (ToggleGroupSolo grp.Id))
                                        prop.text "S"
                                    ]
                                ]
                            ]
                        ]
                    ]
                    Html.div [
                        prop.className "rack-module-body"
                        prop.children [
                            Html.div [
                                prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                                prop.children [
                                    Html.span [ prop.className "lcd-label"; prop.text "NAME" ]
                                    Html.input [
                                        prop.id "input-group-name"
                                        prop.className "field-input"
                                        prop.value grp.Name
                                        prop.onChange (fun (s: string) -> dispatch (RenameGroup (grp.Id, s)))
                                    ]
                                ]
                            ]
                            Components.paramSlider
                                (sprintf "grp-vol-%s" grp.Id)
                                "Bus Volume"
                                -60.0 12.0 0.5 grp.VolumeDb "dB" true
                                (fun v -> dispatch (SetGroupVolume (grp.Id, v)))
                            Html.span [
                                prop.style [ style.fontSize 11; style.color "var(--text-secondary)" ]
                                prop.text (sprintf "%d audio/PCA subtrack%s → shared FX bus · %d video subtrack%s" audioMembers.Length (if audioMembers.Length = 1 then "" else "s") videoMembers.Length (if videoMembers.Length = 1 then "" else "s"))
                            ]
                        ]
                    ]
                ]
            ]

            // OBS-Style Group Video Auto-Crossfade Module
            Html.div [
                prop.className "rack-module"
                prop.children [
                    Html.div [
                        prop.className "rack-module-header"
                        prop.children [
                            Html.span [ prop.className "rack-module-title"; prop.text "Video Auto-Crossfade (OBS)" ]
                            Html.button [
                                prop.id "btn-group-auto-crossfade"
                                prop.className (if grp.AutoCrossfadeVideo then "hw-btn xs active-sage" else "hw-btn xs")
                                prop.onClick (fun _ -> dispatch (SetGroupAutoCrossfade (grp.Id, not grp.AutoCrossfadeVideo)))
                                prop.text (if grp.AutoCrossfadeVideo then "● AUTO ON" else "○ AUTO OFF")
                            ]
                        ]
                    ]
                    Html.div [
                        prop.className "rack-module-body"
                        prop.children [
                            Html.div [
                                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 8 ]
                                prop.children [
                                    Html.span [ prop.className "lcd-label"; prop.text "SWITCH EVERY" ]
                                    Html.select [
                                        prop.id "select-group-xf-bars"
                                        prop.className "lcd-select"
                                        prop.value (string grp.CrossfadeBars)
                                        prop.onChange (fun (s: string) ->
                                            match Int32.TryParse s with
                                            | true, b -> dispatch (SetGroupCrossfadeBars (grp.Id, b))
                                            | _ -> ())
                                        prop.children [
                                            for b in [ 1; 2; 4; 8; 16 ] do
                                                Html.option [ prop.value (string b); prop.text (sprintf "%d Bar%s" b (if b = 1 then "" else "s")) ]
                                        ]
                                    ]
                                ]
                            ]
                            Components.paramSlider
                                (sprintf "grp-xf-dur-%s" grp.Id)
                                "Crossfade Duration"
                                0.15 6.0 0.05 grp.CrossfadeDurationSec "s" false
                                (fun v -> dispatch (SetGroupCrossfadeDuration (grp.Id, v)))
                            if not videoMembers.IsEmpty then
                                Html.div [
                                    prop.style [ style.display.flex; style.flexWrap.wrap; style.gap 5 ]
                                    prop.children [
                                        for vm in videoMembers do
                                            let isCurrent = model.Project.VideoMaster.ActiveSceneTrackId = Some vm.Id
                                            Html.button [
                                                prop.key vm.Id
                                                prop.className (if isCurrent then "hw-btn xs active-amber" else "hw-btn xs")
                                                prop.onClick (fun _ -> dispatch (SwitchVideoScene vm.Id))
                                                prop.text ("▶ " + vm.Name)
                                            ]
                                    ]
                                ]
                            else
                                Html.span [
                                    prop.style [ style.fontSize 11; style.color "var(--text-muted)" ]
                                    prop.text "Assign 2+ Video tracks to this group to auto-transition smoothly on bar boundaries."
                                ]
                        ]
                    ]
                ]
            ]

            // Shared Group Audio FX Chain
            Html.div [
                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.marginTop 4 ]
                prop.children [
                    Html.span [ prop.className "pane-title"; prop.text (sprintf "SHARED GROUP FX (%d)" grp.FxChain.Length) ]
                    Html.button [
                        prop.id "btn-add-group-fx"
                        prop.className "hw-btn xs active-sage"
                        prop.onClick (fun _ -> dispatch (OpenPluginBrowser ("__group__:" + grp.Id, false)))
                        prop.text "+ Add Group FX"
                    ]
                ]
            ]
            Html.div [
                prop.className "fx-rack-grid"
                prop.children [
                    if grp.FxChain.IsEmpty then
                        Html.div [
                            prop.style [ style.fontSize 11; style.color "var(--text-muted)"; style.padding (6, 2) ]
                            prop.text "No shared bus inserts yet. Add a Compressor, Reverb, Saturation, or VST3/CLAP plugin to process all audio/PCA subtracks in this group together."
                        ]
                    else
                        for fx in grp.FxChain do
                            fxSlotCard model.PluginCatalog fxTarget fx dispatch
                ]
            ]
        ]

    /// Right-hand Inspector Sidebar (Instrument/Video Synth, Shared Group Bus FX, or Master Bus).
    let inspectorView (model: Model) (selectedTrack: Track option) (dispatch: Msg -> unit) =
        let selectedGroup =
            model.SelectedGroupId
            |> Option.bind (fun gid -> model.Project.Groups |> List.tryFind (fun g -> g.Id = gid))

        Html.aside [
            prop.className (if model.ActiveMobileTab = TabRack then "inspector-sidebar mobile-pane-active" else "inspector-sidebar")
            prop.children [
                Html.div [
                    prop.className "pane-header"
                    prop.children [
                        Html.span [ prop.className "pane-title"; prop.text "SIGNAL RACK" ]
                        Html.div [
                            prop.style [ style.display.flex; style.gap 4 ]
                            prop.children [
                                Html.button [
                                    prop.id "btn-inspect-track"
                                    prop.className (if not model.InspectorTargetMaster && selectedGroup.IsNone then "hw-btn xs active-amber" else "hw-btn xs")
                                    prop.onClick (fun _ ->
                                        dispatch (SetInspectorMaster false)
                                        if selectedGroup.IsSome then dispatch (SelectTrack model.SelectedTrackId))
                                    prop.text "Track"
                                ]
                                if selectedGroup.IsSome then
                                    Html.button [
                                        prop.id "btn-inspect-group"
                                        prop.className (if not model.InspectorTargetMaster then "hw-btn xs active-sage" else "hw-btn xs")
                                        prop.onClick (fun _ -> dispatch (SetInspectorMaster false))
                                        prop.text "Group"
                                    ]
                                Html.button [
                                    prop.id "btn-inspect-master"
                                    prop.className (if model.InspectorTargetMaster then "hw-btn xs active-amber" else "hw-btn xs")
                                    prop.onClick (fun _ -> dispatch (SetInspectorMaster true))
                                    prop.text "Master"
                                ]
                            ]
                        ]
                    ]
                ]

                Html.div [
                    prop.className "inspector-scroll"
                    prop.children [
                        if model.InspectorTargetMaster then
                            Html.div [
                                prop.className "rack-module"
                                prop.children [
                                    Html.div [
                                        prop.className "rack-module-header"
                                        prop.children [
                                            Html.span [ prop.className "rack-module-title"; prop.text "Master Bus Limiter & Aux" ]
                                            Html.button [
                                                prop.className (if model.Project.Master.LimiterEnabled then "hw-btn xs active-sage" else "hw-btn xs")
                                                prop.onClick (fun _ -> dispatch ToggleMasterLimiter)
                                                prop.text (if model.Project.Master.LimiterEnabled then "LIM ON" else "LIM OFF")
                                            ]
                                        ]
                                    ]
                                    Html.div [
                                        prop.className "rack-module-body"
                                        prop.children [
                                            Components.paramSlider "master-ceiling" "Limiter Ceiling" -12.0 0.0 0.1 model.Project.Master.LimiterCeilingDb "dB" true (fun v -> dispatch (SetMasterCeiling v))
                                            Components.paramSlider "aux-rev-decay" "Aux Reverb Decay" 0.3 6.0 0.1 model.Project.Master.AuxReverbDecay "s" false (fun v -> dispatch (SetAuxReverbDecay v))
                                        ]
                                    ]
                                ]
                            ]
                            Html.div [
                                prop.className "fx-rack-grid"
                                prop.children [
                                    for fx in model.Project.Master.FxChain do
                                        fxSlotCard model.PluginCatalog None fx dispatch
                                ]
                            ]
                            Html.button [
                                prop.id "btn-add-master-fx"
                                prop.className "hw-btn"
                                prop.style [ style.width (length.percent 100); style.flexShrink 0 ]
                                prop.onClick (fun _ -> dispatch (OpenPluginBrowser ("__master__", false)))
                                prop.text "+ Add Master FX / Plugin"
                            ]
                        else
                            match selectedGroup with
                            | Some grp ->
                                groupBusInspector model grp dispatch
                            | None ->
                                match selectedTrack with
                                | None -> Html.none
                                | Some track ->
                                    // Group / Bus Routing Assignment Selector for every Track
                                    Html.div [
                                        prop.className "group-assign-bar"
                                        prop.children [
                                            Html.span [ prop.className "lcd-label"; prop.text "GROUP BUS" ]
                                            Html.select [
                                                prop.id "select-track-group"
                                                prop.className "lcd-select"
                                                prop.style [ style.flexGrow 1 ]
                                                prop.value (track.GroupId |> Option.defaultValue "")
                                                prop.onChange (fun (v: string) ->
                                                    let gOpt = if String.IsNullOrWhiteSpace v then None else Some v
                                                    dispatch (AssignTrackGroup (track.Id, gOpt)))
                                                prop.children [
                                                    Html.option [ prop.value ""; prop.text "None (Direct Master)" ]
                                                    for g in model.Project.Groups do
                                                        Html.option [ prop.value g.Id; prop.text ("Bus · " + g.Name) ]
                                                ]
                                            ]
                                        ]
                                    ]

                                    // Instrument / Audio / GPU Video Synth module
                                    match track.Kind with
                                    | PcaTrack (_, inst) ->
                                        let metaOpt = findPluginMeta model.PluginCatalog inst.PluginId
                                        let paramDescs =
                                            match metaOpt with
                                            | Some m when not m.Parameters.IsEmpty -> m.Parameters
                                            | _ ->
                                                inst.Params
                                                |> Map.toList
                                                |> List.map (fun (k, v) -> { Id = k; Name = k; Min = 0.0; Max = max 1.0 (v * 2.0); DefaultValue = v; Unit = "" })
                                        Html.div [
                                            prop.className "rack-module"
                                            prop.children [
                                                Html.div [
                                                    prop.className "rack-module-header"
                                                    prop.children [
                                                        Html.div [
                                                            prop.className "rack-module-title"
                                                            prop.children [
                                                                Html.span [ prop.className "led-dot amber" ]
                                                                Html.span [ prop.text inst.Name ]
                                                                Components.formatBadge inst.Format
                                                            ]
                                                        ]
                                                        Html.button [
                                                            prop.id "btn-swap-instrument"
                                                            prop.className "hw-btn xs"
                                                            prop.onClick (fun _ -> dispatch (OpenPluginBrowser (track.Id, true)))
                                                            prop.text "Swap"
                                                        ]
                                                    ]
                                                ]
                                                Html.div [
                                                    prop.className "rack-module-body"
                                                    prop.children [
                                                        if inst.Format = MIDI then
                                                            Html.div [
                                                                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 8 ]
                                                                prop.children [
                                                                    Html.span [ prop.className "lcd-label"; prop.text "MIDI CH" ]
                                                                    Html.select [
                                                                        prop.className "lcd-select"
                                                                        prop.value (string inst.MidiChannel)
                                                                        prop.onChange (fun (s: string) ->
                                                                            match Int32.TryParse s with true, c -> dispatch (SetInstrumentMidiChannel (track.Id, c)) | _ -> ())
                                                                        prop.children [ for ch in 1 .. 16 do Html.option [ prop.value (string ch); prop.text (sprintf "Ch %d" ch) ] ]
                                                                    ]
                                                                    Html.select [
                                                                        prop.className "lcd-select"
                                                                        prop.value (inst.MidiOutputId |> Option.defaultValue "")
                                                                        prop.onChange (fun (s: string) ->
                                                                            dispatch (SetInstrumentMidiOutput (track.Id, if String.IsNullOrEmpty s then None else Some s)))
                                                                        prop.children [
                                                                            Html.option [ prop.value ""; prop.text "Auto MIDI Port" ]
                                                                            for id, name in model.MidiOutputs do
                                                                                Html.option [ prop.value id; prop.text name ]
                                                                        ]
                                                                    ]
                                                                ]
                                                            ]
                                                        for pd in paramDescs do
                                                            let curVal = inst.Params |> Map.tryFind pd.Id |> Option.defaultValue pd.DefaultValue
                                                            let step = max 0.001 ((pd.Max - pd.Min) / 200.0)
                                                            Components.paramSlider
                                                                (sprintf "inst-%s-%s" track.Id pd.Id)
                                                                pd.Name pd.Min pd.Max step curVal pd.Unit true
                                                                (fun v -> dispatch (SetInstrumentParam (track.Id, pd.Id, v)))
                                                    ]
                                                ]
                                            ]
                                        ]
                                    | AudioTrack _ ->
                                        Html.div [
                                            prop.className "rack-module"
                                            prop.children [
                                                Html.div [
                                                    prop.className "rack-module-header"
                                                    prop.children [
                                                        Html.span [ prop.className "rack-module-title"; prop.text "Audio Input Strip" ]
                                                        Html.span [ prop.className "format-tag audio"; prop.text "AUDIO" ]
                                                    ]
                                                ]
                                                Html.div [
                                                    prop.className "rack-module-body"
                                                    prop.children [
                                                        Html.span [ prop.style [ style.fontSize 11.5; style.color "var(--text-secondary)" ]; prop.text "Recorded takes route through the insert FX chain below and into your assigned Group Bus or Master." ]
                                                    ]
                                                ]
                                            ]
                                        ]
                                    | VideoTrack vcfg ->
                                        React.fragment [
                                            // Compositor, Blend Mode & GPU Video FX Module
                                            Html.div [
                                                prop.className "rack-module"
                                                prop.children [
                                                    Html.div [
                                                        prop.className "rack-module-header"
                                                        prop.children [
                                                            Html.div [
                                                                prop.className "rack-module-title"
                                                                prop.children [
                                                                    Html.span [ prop.className "led-dot sage" ]
                                                                    Html.span [ prop.text "GPU Compositor & FX" ]
                                                                ]
                                                            ]
                                                            Html.span [ prop.className "format-tag video"; prop.text "WEBGL2" ]
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "rack-module-body"
                                                        prop.children [
                                                            Html.div [
                                                                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 6 ]
                                                                prop.children [
                                                                    Html.span [ prop.className "lcd-label"; prop.text "VJ BUS" ]
                                                                    Html.div [
                                                                        prop.style [ style.display.flex; style.gap 4 ]
                                                                        prop.children [
                                                                            for (busVal, label) in [ VideoBusA, "Deck A"; VideoBusB, "Deck B"; VideoBusOverlay, "Overlay" ] do
                                                                                Html.button [
                                                                                    prop.key label
                                                                                    prop.className (if vcfg.Bus = busVal then "hw-btn xs active-amber" else "hw-btn xs")
                                                                                    prop.onClick (fun _ -> dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Bus = busVal })))
                                                                                    prop.text label
                                                                                ]
                                                                        ]
                                                                    ]
                                                                ]
                                                            ]
                                                            Html.div [
                                                                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 6 ]
                                                                prop.children [
                                                                    Html.span [ prop.className "lcd-label"; prop.text "BLEND MODE" ]
                                                                    Html.select [
                                                                        prop.id "select-video-blend"
                                                                        prop.className "lcd-select"
                                                                        prop.value (ProjectCodec.blendModeToString vcfg.BlendMode)
                                                                        prop.onChange (fun (v: string) ->
                                                                            let bm = ProjectCodec.blendModeFromString v
                                                                            dispatch (UpdateVideoConfig (track.Id, fun c -> { c with BlendMode = bm })))
                                                                        prop.children [
                                                                            for bm in Presets.allBlendModes do
                                                                                let s = ProjectCodec.blendModeToString bm
                                                                                Html.option [ prop.value s; prop.text s ]
                                                                        ]
                                                                    ]
                                                                ]
                                                            ]
                                                            Components.paramSlider "vid-opacity" "Layer Opacity" 0.0 1.0 0.01 vcfg.Opacity "" true (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Opacity = v })))
                                                            Components.paramSlider "vid-chroma" "Chroma Split (RGB)" 0.0 1.0 0.01 vcfg.ChromaSplit "" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with ChromaSplit = v })))
                                                            Components.paramSlider "vid-glitch" "Beat Glitch FX" 0.0 1.0 0.01 vcfg.Glitch "" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Glitch = v })))
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            // Synth Shader Parameters Module
                                            Html.div [
                                                prop.className "rack-module"
                                                prop.children [
                                                    Html.div [
                                                        prop.className "rack-module-header"
                                                        prop.children [
                                                            Html.div [
                                                                prop.className "rack-module-title"
                                                                prop.children [
                                                                    Html.span [ prop.className "led-dot amber" ]
                                                                    Html.span [ prop.text (Presets.videoEngineName vcfg.Engine) ]
                                                                ]
                                                            ]
                                                            Html.span [ prop.className "format-tag video"; prop.text "SHADER" ]
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "rack-module-body"
                                                        prop.children [
                                                            Components.paramSlider "vid-audio-react" "Audio Reactivity" 0.0 2.0 0.02 vcfg.AudioReactivity "x" true (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with AudioReactivity = v })))
                                                            Components.paramSlider "vid-pca-couple" "PCA Coupling" 0.0 2.0 0.02 vcfg.PcaCoupling "x" true (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with PcaCoupling = v })))
                                                            Components.paramSlider "vid-feedback" "Feedback / Trails" 0.0 0.96 0.01 vcfg.Feedback "" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Feedback = v })))
                                                            Components.paramSlider "vid-symmetry" "Symmetry Folds" 1.0 16.0 1.0 (float vcfg.Symmetry) "" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Symmetry = int (Math.Round v) })))
                                                            Components.paramSlider "vid-speed" "Warp Speed" 0.1 3.5 0.05 vcfg.Speed "x" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Speed = v })))
                                                            Components.paramSlider "vid-hue" "Hue Shift" 0.0 360.0 1.0 vcfg.HueShift "°" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with HueShift = v })))
                                                            Components.paramSlider "vid-bloom" "Phosphor Bloom" 0.0 1.0 0.02 vcfg.Bloom "" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Bloom = v })))
                                                            Components.paramSlider "vid-scanlines" "CRT Scanlines" 0.0 1.0 0.02 vcfg.Scanlines "" false (fun v ->
                                                                dispatch (UpdateVideoConfig (track.Id, fun c -> { c with Scanlines = v })))
                                                        ]
                                                    ]
                                                ]
                                            ]
                                        ]

                                    // Track FX Chain
                                    Html.div [
                                        prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.marginTop 4 ]
                                        prop.children [
                                            Html.span [ prop.className "pane-title"; prop.text (sprintf "FX CHAIN (%d)" track.FxChain.Length) ]
                                            Html.button [
                                                prop.id "btn-add-track-fx"
                                                prop.className "hw-btn xs active-sage"
                                                prop.onClick (fun _ -> dispatch (OpenPluginBrowser (track.Id, false)))
                                                prop.text "+ Add FX / Plugin"
                                            ]
                                        ]
                                    ]
                                    Html.div [
                                        prop.className "fx-rack-grid"
                                        prop.children [
                                            for fx in track.FxChain do
                                                fxSlotCard model.PluginCatalog (Some track.Id) fx dispatch
                                        ]
                                    ]
                    ]
                ]
            ]
        ]

    /// Bottom Studio Mixing Console (full console on Desktop/4K; full-height tab pane on Phone/Tablet).
    let mixerDockView (model: Model) (dispatch: Msg -> unit) =
        let isMobileMixer = model.ActiveMobileTab = TabMixer
        if not model.ShowMixer && not isMobileMixer then Html.none
        else
            let videoCount =
                model.Project.Tracks
                |> List.filter (fun t -> match t.Kind with VideoTrack _ -> true | _ -> false)
                |> List.length
            Html.section [
                prop.className (if isMobileMixer then "mixer-dock mobile-pane-active" else "mixer-dock")
                prop.children [
                    Html.div [
                        prop.className "pane-header"
                        prop.style [ style.padding (5, 12) ]
                        prop.children [
                            Html.span [ prop.className "pane-title"; prop.text "STUDIO MIXER CONSOLE" ]
                            Html.button [
                                prop.id "btn-hide-mixer"
                                prop.className "hw-btn xs ghost desktop-up"
                                prop.onClick (fun _ -> dispatch ToggleMixer)
                                prop.text "Hide Mixer ▾"
                            ]
                        ]
                    ]
                    Html.div [
                        prop.className "mixer-channels"
                        prop.children [
                            for t in model.Project.Tracks do
                                let lvl = model.TrackLevels |> Map.tryFind t.Id |> Option.defaultValue 0.0
                                Html.div [
                                    prop.key t.Id
                                    prop.className "mixer-strip"
                                    prop.style [ style.borderTop (2, borderStyle.solid, t.Color) ]
                                    prop.children [
                                        Html.div [
                                            prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 4 ]
                                            prop.children [
                                                Html.span [ prop.className "mixer-strip-name"; prop.text t.Name ]
                                                Html.span [
                                                    prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 9.5; style.color "var(--text-muted)"; style.whitespace.nowrap ]
                                                    prop.text (sprintf "%.1fdB" t.Mixer.VolumeDb)
                                                ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "fader-meter-wrap"
                                            prop.children [
                                                Html.div [
                                                    prop.className "v-meter"
                                                    prop.children [
                                                        Html.div [
                                                            prop.className "v-meter-fill"
                                                            prop.style [ style.height (length.percent (min 100.0 (lvl * 100.0))) ]
                                                        ]
                                                    ]
                                                ]
                                                Html.div [
                                                    prop.className "mixer-controls-col"
                                                    prop.children [
                                                        Html.div [
                                                            prop.className "param-row"
                                                            prop.children [
                                                                Html.div [ prop.className "param-row-head"; prop.children [ Html.span [ prop.text "VOL" ] ] ]
                                                                Components.StudioSlider(sprintf "mix-vol-%s" t.Id, -60.0, 6.0, 0.5, t.Mixer.VolumeDb, true, Some "Track Volume", fun v -> dispatch (SetTrackVolume (t.Id, v)))
                                                            ]
                                                        ]
                                                        Html.div [
                                                            prop.className "param-row"
                                                            prop.children [
                                                                Html.div [
                                                                    prop.className "param-row-head"
                                                                    prop.children [
                                                                        Html.span [ prop.text "PAN" ]
                                                                        Html.span [ prop.text (if abs t.Mixer.Pan < 0.05 then "C" elif t.Mixer.Pan < 0.0 then sprintf "L%.0f" (abs t.Mixer.Pan * 100.0) else sprintf "R%.0f" (t.Mixer.Pan * 100.0)) ]
                                                                    ]
                                                                ]
                                                                Components.StudioSlider(sprintf "mix-pan-%s" t.Id, -1.0, 1.0, 0.05, t.Mixer.Pan, false, Some "Track Pan", fun v -> dispatch (SetTrackPan (t.Id, v)))
                                                            ]
                                                        ]
                                                        Html.div [
                                                            prop.style [ style.display.flex; style.gap 6 ]
                                                            prop.children [
                                                                Html.div [
                                                                    prop.style [ style.flexGrow 1 ]
                                                                    prop.children [
                                                                        Components.StudioSlider(sprintf "mix-rev-%s" t.Id, 0.0, 1.0, 0.02, t.Mixer.SendReverb, false, Some "Reverb Send", fun v -> dispatch (SetTrackSendReverb (t.Id, v)))
                                                                    ]
                                                                ]
                                                                Html.div [
                                                                    prop.style [ style.flexGrow 1 ]
                                                                    prop.children [
                                                                        Components.StudioSlider(sprintf "mix-del-%s" t.Id, 0.0, 1.0, 0.02, t.Mixer.SendDelay, false, Some "Delay Send", fun v -> dispatch (SetTrackSendDelay (t.Id, v)))
                                                                    ]
                                                                ]
                                                            ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "msr-row"
                                            prop.children [
                                                Html.button [
                                                    prop.className (if t.Mixer.Mute then "msr-btn mute-on" else "msr-btn")
                                                    prop.onClick (fun _ -> dispatch (ToggleTrackMute t.Id))
                                                    prop.text "M"
                                                ]
                                                Html.button [
                                                    prop.className (if t.Mixer.Solo then "msr-btn solo-on" else "msr-btn")
                                                    prop.onClick (fun _ -> dispatch (ToggleTrackSolo t.Id))
                                                    prop.text "S"
                                                ]
                                                Html.button [
                                                    prop.className (if t.Mixer.RecordArm then "msr-btn arm-on" else "msr-btn")
                                                    prop.onClick (fun _ -> dispatch (ToggleTrackRecordArm t.Id))
                                                    prop.text "R"
                                                ]
                                                Html.span [ prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 9; style.color "var(--text-muted)"; style.marginLeft length.auto ]; prop.text "REV/DEL" ]
                                            ]
                                        ]
                                    ]
                                ]

                            // Shared Group Bus Strips
                            for g in model.Project.Groups do
                                Html.div [
                                    prop.key g.Id
                                    prop.className "mixer-strip group-bus"
                                    prop.style [ style.borderTop (2, borderStyle.solid, g.Color) ]
                                    prop.children [
                                        Html.div [
                                            prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 4 ]
                                            prop.children [
                                                Html.span [ prop.className "mixer-strip-name"; prop.style [ style.color g.Color ]; prop.text g.Name ]
                                                Html.span [ prop.className "format-tag video"; prop.text "BUS" ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "mixer-controls-col"
                                            prop.style [ style.justifyContent.center; style.gap 6 ]
                                            prop.children [
                                                Components.StudioSlider(sprintf "mix-grp-%s" g.Id, -60.0, 12.0, 0.5, g.VolumeDb, true, Some "Group Bus Volume", fun v -> dispatch (SetGroupVolume (g.Id, v)))
                                                Html.button [
                                                    prop.className (if model.SelectedGroupId = Some g.Id then "hw-btn xs active-sage" else "hw-btn xs")
                                                    prop.onClick (fun _ -> dispatch (SelectGroup g.Id))
                                                    prop.text (sprintf "Bus FX (%d)" g.FxChain.Length)
                                                ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "msr-row"
                                            prop.children [
                                                Html.button [
                                                    prop.className (if g.Mute then "msr-btn mute-on" else "msr-btn")
                                                    prop.onClick (fun _ -> dispatch (ToggleGroupMute g.Id))
                                                    prop.text "M"
                                                ]
                                                Html.button [
                                                    prop.className (if g.Solo then "msr-btn solo-on" else "msr-btn")
                                                    prop.onClick (fun _ -> dispatch (ToggleGroupSolo g.Id))
                                                    prop.text "S"
                                                ]
                                                if g.AutoCrossfadeVideo then
                                                    Html.span [ prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 9; style.color "var(--sage)"; style.marginLeft length.auto ]; prop.text (sprintf "XF %dB" g.CrossfadeBars) ]
                                            ]
                                        ]
                                    ]
                                ]

                            // Compact VJ A/B Crossfader Strip when 2+ Video Tracks exist
                            if videoCount >= 2 then
                                Html.div [
                                    prop.className "mixer-strip aux"
                                    prop.style [ style.borderTop (2, borderStyle.solid, "#C8A86B") ]
                                    prop.children [
                                        Html.div [
                                            prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween ]
                                            prop.children [
                                                Html.span [ prop.className "mixer-strip-name"; prop.style [ style.color "#e6c684" ]; prop.text "VJ MIXER" ]
                                                Html.span [ prop.className "format-tag video"; prop.text "A↔B" ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "mixer-controls-col"
                                            prop.style [ style.justifyContent.center; style.gap 6 ]
                                            prop.children [
                                                Components.StudioSlider("mixer-vj-xfader", 0.0, 1.0, 0.01, model.Project.VideoMaster.Crossfader, true, Some "Video Crossfader A/B", fun v -> dispatch (UpdateVideoMaster (fun vm -> { vm with Crossfader = v; CompositeAll = true })))
                                                Html.button [
                                                    prop.className (if model.Project.VideoMaster.CompositeAll then "hw-btn xs active-amber" else "hw-btn xs active-steel")
                                                    prop.onClick (fun _ -> dispatch (UpdateVideoMaster (fun vm -> { vm with CompositeAll = not vm.CompositeAll })))
                                                    prop.text (if model.Project.VideoMaster.CompositeAll then "Mode: A/B Blend" else "Mode: OBS Scene")
                                                ]
                                            ]
                                        ]
                                    ]
                                ]

                            // Dedicated AUX SENDS Bus Strip (progressively revealed on wide / 4K consoles)
                            Html.div [
                                prop.className "mixer-strip aux desktop-up"
                                prop.children [
                                    Html.div [
                                        prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween ]
                                        prop.children [
                                            Html.span [ prop.className "mixer-strip-name"; prop.style [ style.color "var(--steel)" ]; prop.text "AUX BUS" ]
                                            Html.span [ prop.className "format-tag wam2"; prop.text "SEND" ]
                                        ]
                                    ]
                                    Html.div [
                                        prop.className "mixer-controls-col"
                                        prop.style [ style.justifyContent.center; style.gap 8 ]
                                        prop.children [
                                            Components.paramSlider "aux-strip-rev" "Hall Decay" 0.3 6.0 0.1 model.Project.Master.AuxReverbDecay "s" false (fun v -> dispatch (SetAuxReverbDecay v))
                                            Html.div [
                                                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 6 ]
                                                prop.children [
                                                    Html.span [ prop.className "lcd-label"; prop.text "DELAY" ]
                                                    Html.select [
                                                        prop.className "lcd-select"
                                                        prop.value model.Project.Master.AuxDelayDivision
                                                        prop.onChange (fun (s: string) -> dispatch (SetAuxDelayDivision s))
                                                        prop.children [
                                                            for d in [ "1/4"; "1/8"; "1/8D"; "1/16"; "3/16" ] do
                                                                Html.option [ prop.value d; prop.text d ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                        ]
                                    ]
                                ]
                            ]

                            // Master Bus Channel Strip
                            Html.div [
                                prop.className "mixer-strip master"
                                prop.children [
                                    Html.div [
                                        prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween ]
                                        prop.children [
                                            Html.span [ prop.className "mixer-strip-name"; prop.style [ style.color "var(--amber)" ]; prop.text "MASTER BUS" ]
                                            Html.span [
                                                prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 10; style.color "var(--amber)" ]
                                                prop.text (sprintf "%.1fdB" model.Project.Master.VolumeDb)
                                            ]
                                        ]
                                    ]
                                    Html.div [
                                        prop.className "fader-meter-wrap"
                                        prop.children [
                                            Html.div [
                                                prop.className "v-meter"
                                                prop.children [
                                                    Html.div [
                                                        prop.className "v-meter-fill"
                                                        prop.style [ style.height (length.percent (min 100.0 (model.MasterLevel * 100.0))) ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "mixer-controls-col"
                                                prop.children [
                                                    Components.StudioSlider("master-volume-slider", -60.0, 6.0, 0.5, model.Project.Master.VolumeDb, true, Some "Master Volume", fun v -> dispatch (SetMasterVolume v))
                                                    Html.button [
                                                        prop.className (if model.Project.Master.LimiterEnabled then "hw-btn xs active-sage" else "hw-btn xs")
                                                        prop.onClick (fun _ -> dispatch ToggleMasterLimiter)
                                                        prop.text (sprintf "Limiter %.1fdB" model.Project.Master.LimiterCeilingDb)
                                                    ]
                                                    Html.button [
                                                        prop.className "hw-btn xs"
                                                        prop.onClick (fun _ -> dispatch (SetInspectorMaster true))
                                                        prop.text (sprintf "Master FX (%d)" model.Project.Master.FxChain.Length)
                                                    ]
                                                ]
                                            ]
                                        ]
                                    ]
                                ]
                            ]
                        ]
                    ]
                ]
            ]
