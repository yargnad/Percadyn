namespace Percadyn.App.View

open System
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// Right-hand Instrument + Modular FX Rack Inspector AND Bottom Studio Mixing Console.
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

    /// Right-hand Inspector Sidebar (Instrument synth/plugin + Modular FX Chain for selected Track or Master).
    let inspectorView (model: Model) (selectedTrack: Track option) (dispatch: Msg -> unit) =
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
                                    prop.className (if not model.InspectorTargetMaster then "hw-btn xs active-amber" else "hw-btn xs")
                                    prop.onClick (fun _ -> dispatch (SetInspectorMaster false))
                                    prop.text "Track"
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
                            match selectedTrack with
                            | None -> Html.none
                            | Some track ->
                                // Instrument module for PCA tracks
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
                                                    Html.span [ prop.style [ style.fontSize 11.5; style.color "var(--text-secondary)" ]; prop.text "Recorded takes route directly through the insert FX chain below." ]
                                                ]
                                            ]
                                        ]
                                    ]
                                | VideoTrack vcfg ->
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
                                                    Html.span [ prop.className "format-tag video"; prop.text "VIDEO SYNTH" ]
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
