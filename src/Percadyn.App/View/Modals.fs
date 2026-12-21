namespace Percadyn.App.View

open System
open Browser.Dom
open Browser.Types
open Feliz
open Percadyn.Domain
open Percadyn.App.State

/// DAW Modals: Unified Plugin Browser (VST3/AU/CLAP/LV2/LADSPA/WAM2), DAW Audio/Project/Plugin Settings, and Project JSON Inspector.
module Modals =

    let private pluginBrowserModal (model: Model) (targetTrackId: string) (forInstrument: bool) (formatFilter: string) (searchQuery: string) (dispatch: Msg -> unit) =
        let formats = [ "ALL"; "BuiltIn"; "VST3"; "AU"; "CLAP"; "LV2"; "LADSPA"; "WAM2"; "MIDI" ]
        let q = searchQuery.Trim().ToLowerInvariant()
        let filtered =
            model.PluginCatalog
            |> List.filter (fun p ->
                let roleOk = if forInstrument then p.IsInstrument else not p.IsInstrument
                let fmtOk = formatFilter = "ALL" || ProjectCodec.formatToString p.Format = formatFilter
                let qOk =
                    String.IsNullOrEmpty q
                    || p.Name.ToLowerInvariant().Contains(q)
                    || p.Vendor.ToLowerInvariant().Contains(q)
                    || p.Category.ToLowerInvariant().Contains(q)
                roleOk && fmtOk && qOk)

        let targetOpt = if targetTrackId = "__master__" then None else Some targetTrackId

        Html.div [
            prop.className "modal-backdrop"
            prop.onClick (fun _ -> dispatch CloseModal)
            prop.children [
                Html.div [
                    prop.id "modal-plugin-browser"
                    prop.className "modal-card"
                    prop.onClick (fun ev -> ev.stopPropagation())
                    prop.children [
                        Html.div [
                            prop.className "modal-header"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 10 ]
                                    prop.children [
                                        Html.h2 [ prop.className "modal-title"; prop.text (if forInstrument then "Instrument Plugin Browser" else "FX & Plugin Rack Browser") ]
                                        Html.span [
                                            prop.className (if model.NativeHost.IsSome then "format-tag vst3" else "format-tag")
                                            prop.text (match model.NativeHost with Some h -> sprintf "NATIVE HOST · %s" h.Platform | None -> "WEB AUDIO + WAM2 MODE")
                                        ]
                                    ]
                                ]
                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch CloseModal); prop.text "× Close" ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-body"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.flexWrap.wrap; style.alignItems.center; style.gap 6 ]
                                    prop.children [
                                        Html.input [
                                            prop.id "plugin-search-input"
                                            prop.className "field-input"
                                            prop.style [ style.width 220 ]
                                            prop.placeholder "Search plugins, vendors..."
                                            prop.value searchQuery
                                            prop.onChange (fun (s: string) -> dispatch (SetPluginBrowserFilter (formatFilter, s)))
                                        ]
                                        for fmt in formats do
                                            Html.button [
                                                prop.key fmt
                                                prop.className (if formatFilter = fmt then "hw-btn sm active-amber" else "hw-btn sm")
                                                prop.onClick (fun _ -> dispatch (SetPluginBrowserFilter (fmt, searchQuery)))
                                                prop.text fmt
                                            ]
                                        Html.button [
                                            prop.id "btn-rescan-native-plugins"
                                            prop.className "hw-btn sm active-sage"
                                            prop.style [ style.marginLeft length.auto ]
                                            prop.onClick (fun _ -> dispatch PollNativeHost)
                                            prop.text (if model.IsScanningPlugins then "Scanning..." else "↻ Rescan Host")
                                        ]
                                    ]
                                ]

                                if model.NativeHost.IsNone then
                                    Html.div [
                                        prop.style [
                                            style.padding (8, 12)
                                            style.borderRadius 6
                                            style.backgroundColor "rgba(107, 163, 199, 0.1)"
                                            style.border (1, borderStyle.solid, "rgba(107, 163, 199, 0.25)")
                                            style.fontSize 11.5
                                            style.color "var(--text-secondary)"
                                        ]
                                        prop.text (sprintf "Native percadyn-host not detected at %s. Built-in DSP synths, FX, MIDI, and WAM2 plugins are active. Start percadyn-host to scan local VST3, AU, CLAP, LV2, and LADSPA binaries." model.Project.Audio.NativeHostUrl)
                                    ]

                                Html.div [
                                    prop.className "plugin-grid"
                                    prop.children [
                                        if filtered.IsEmpty then
                                            Html.div [
                                                prop.style [ style.color "var(--text-muted)"; style.padding 18 ]
                                                prop.text "No plugins match the current format filter. Try switching to ALL or scanning with percadyn-host."
                                            ]
                                        else
                                            for p in filtered do
                                                Html.div [
                                                    prop.key (p.PluginId + ProjectCodec.formatToString p.Format)
                                                    prop.className "plugin-item"
                                                    prop.onClick (fun _ -> dispatch (InstallPlugin (targetOpt, forInstrument, p)))
                                                    prop.children [
                                                        Html.div [
                                                            prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 6 ]
                                                            prop.children [
                                                                Html.span [ prop.style [ style.fontWeight 700; style.fontSize 12.5 ]; prop.text p.Name ]
                                                                Components.formatBadge p.Format
                                                            ]
                                                        ]
                                                        Html.span [ prop.style [ style.fontSize 11; style.color "var(--text-secondary)" ]; prop.text (sprintf "%s · %s" p.Vendor p.Category) ]
                                                        Html.span [
                                                            prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 9.5; style.color "var(--text-muted)" ]
                                                            prop.text (sprintf "%d params · %s" p.Parameters.Length p.PluginId)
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

    let private settingsModal (model: Model) (activeTab: string) (dispatch: Msg -> unit) =
        let tabBtn (id: string) (label: string) =
            Html.button [
                prop.id ("settings-tab-" + id)
                prop.className (if activeTab = id then "hw-btn sm active-amber" else "hw-btn sm")
                prop.onClick (fun _ -> dispatch (OpenSettings id))
                prop.text label
            ]

        Html.div [
            prop.className "modal-backdrop"
            prop.onClick (fun _ -> dispatch CloseModal)
            prop.children [
                Html.div [
                    prop.id "modal-daw-settings"
                    prop.className "modal-card"
                    prop.onClick (fun ev -> ev.stopPropagation())
                    prop.children [
                        Html.div [
                            prop.className "modal-header"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 8 ]
                                    prop.children [
                                        Html.h2 [ prop.className "modal-title"; prop.text "DAW & Audio Engine Settings" ]
                                        tabBtn "audio" "Audio & I/O"
                                        tabBtn "project" "Project & Clock"
                                        tabBtn "plugins" "Plugin Paths (VST3/AU/CLAP/LV2)"
                                    ]
                                ]
                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch CloseModal); prop.text "× Close" ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-body"
                            prop.children [
                                match activeTab with
                                | "project" ->
                                    Html.div [
                                        prop.className "settings-grid"
                                        prop.children [
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Project Title" ]
                                                    Html.input [
                                                        prop.className "field-input"
                                                        prop.value model.Project.Meta.Title
                                                        prop.onChange (fun (s: string) -> dispatch (SetProjectTitle s))
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Concert A4 Tuning (Hz)" ]
                                                    Html.input [
                                                        prop.type'.number; prop.min 415; prop.max 466; prop.step 0.5
                                                        prop.className "field-input"
                                                        prop.value model.Project.Audio.TuningHz
                                                        prop.onChange (fun (v: float) -> dispatch (SetTuningHz v))
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Global Tempo (BPM)" ]
                                                    Html.input [
                                                        prop.type'.number; prop.min 20; prop.max 300
                                                        prop.className "field-input"
                                                        prop.value model.Project.Transport.Bpm
                                                        prop.onChange (fun (v: float) -> dispatch (SetBpm v))
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Groove Swing (0.0 – 0.75)" ]
                                                    Html.input [
                                                        prop.type'.number; prop.min 0.0; prop.max 0.75; prop.step 0.02
                                                        prop.className "field-input"
                                                        prop.value model.Project.Transport.Swing
                                                        prop.onChange (fun (v: float) -> dispatch (SetSwing v))
                                                    ]
                                                ]
                                            ]
                                        ]
                                    ]
                                | "plugins" ->
                                    let pathBox (fmt: string) (title: string) (paths: string list) =
                                        Html.div [
                                            prop.className "field-group"
                                            prop.children [
                                                Html.label [ prop.className "field-label"; prop.text title ]
                                                Html.textarea [
                                                    prop.className "field-textarea"
                                                    prop.rows 3
                                                    prop.value (String.concat "\n" paths)
                                                    prop.onChange (fun (s: string) -> dispatch (UpdatePluginPathText (fmt, s)))
                                                ]
                                            ]
                                        ]
                                    Html.div [
                                        prop.className "settings-grid"
                                        prop.children [
                                            pathBox "VST3" "VST3 Directories (.vst3)" model.Project.Audio.PluginPaths.Vst3
                                            pathBox "AU" "macOS Audio Units (.component)" model.Project.Audio.PluginPaths.Au
                                            pathBox "CLAP" "CLAP Open Standard (.clap)" model.Project.Audio.PluginPaths.Clap
                                            pathBox "LV2" "LV2 Open Standard (.lv2)" model.Project.Audio.PluginPaths.Lv2
                                            pathBox "LADSPA" "LADSPA Directories (.so/.dylib)" model.Project.Audio.PluginPaths.Ladspa
                                            pathBox "WAM2" "WAM2 Web Audio Module URLs" model.Project.Audio.PluginPaths.Wam2
                                        ]
                                    ]
                                | _ ->
                                    Html.div [
                                        prop.className "settings-grid"
                                        prop.children [
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Audio Backend Mode" ]
                                                    Html.select [
                                                        prop.className "field-input"
                                                        prop.value (ProjectCodec.backendToString model.Project.Audio.Backend)
                                                        prop.onChange (fun (s: string) -> dispatch (SetAudioBackend (ProjectCodec.backendFromString s)))
                                                        prop.children [
                                                            Html.option [ prop.value "hybrid"; prop.text "Hybrid (Native Host + Web Audio Fallback)" ]
                                                            Html.option [ prop.value "web-audio"; prop.text "Web Audio DSP + WAM2 Only" ]
                                                            Html.option [ prop.value "native-host"; prop.text "Native Host Daemon Only" ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Native percadyn-host Bridge URL" ]
                                                    Html.input [
                                                        prop.className "field-input"
                                                        prop.value model.Project.Audio.NativeHostUrl
                                                        prop.onChange (fun (s: string) -> dispatch (SetNativeHostUrl s))
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Sample Rate" ]
                                                    Html.select [
                                                        prop.className "field-input"
                                                        prop.value (string model.Project.Audio.SampleRate)
                                                        prop.onChange (fun (s: string) -> match Int32.TryParse s with true, v -> dispatch (SetSampleRate v) | _ -> ())
                                                        prop.children [
                                                            for sr in [ 44100; 48000; 88200; 96000 ] do
                                                                Html.option [ prop.value (string sr); prop.text (sprintf "%d Hz" sr) ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Buffer Size (Samples)" ]
                                                    Html.select [
                                                        prop.className "field-input"
                                                        prop.value (string model.Project.Audio.BufferSize)
                                                        prop.onChange (fun (s: string) -> match Int32.TryParse s with true, v -> dispatch (SetBufferSize v) | _ -> ())
                                                        prop.children [
                                                            for bs in [ 64; 128; 256; 512; 1024 ] do
                                                                Html.option [ prop.value (string bs); prop.text (sprintf "%d samples (%.1f ms)" bs (float bs / float model.Project.Audio.SampleRate * 1000.0)) ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Recording Bit Depth" ]
                                                    Html.select [
                                                        prop.className "field-input"
                                                        prop.value (string model.Project.Audio.BitDepth)
                                                        prop.onChange (fun (s: string) -> match Int32.TryParse s with true, v -> dispatch (SetBitDepth v) | _ -> ())
                                                        prop.children [
                                                            Html.option [ prop.value "16"; prop.text "16-bit PCM WAV" ]
                                                            Html.option [ prop.value "24"; prop.text "24-bit PCM WAV" ]
                                                            Html.option [ prop.value "32"; prop.text "32-bit Float" ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Lookahead Scheduler Window (ms)" ]
                                                    Html.input [
                                                        prop.type'.number; prop.min 20; prop.max 400; prop.step 10
                                                        prop.className "field-input"
                                                        prop.value model.Project.Audio.LookaheadMs
                                                        prop.onChange (fun (v: float) -> dispatch (SetLookaheadMs v))
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Audio Capture Input Device" ]
                                                    Html.select [
                                                        prop.className "field-input"
                                                        prop.value model.Project.Audio.InputDeviceId
                                                        prop.onChange (fun (s: string) -> dispatch (SetInputDevice s))
                                                        prop.children [
                                                            for id, label in model.AudioInputs do
                                                                Html.option [ prop.value id; prop.text label ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Audio Playback Output Device" ]
                                                    Html.select [
                                                        prop.className "field-input"
                                                        prop.value model.Project.Audio.OutputDeviceId
                                                        prop.onChange (fun (s: string) -> dispatch (SetOutputDevice s))
                                                        prop.children [
                                                            for id, label in model.AudioOutputs do
                                                                Html.option [ prop.value id; prop.text label ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                        ]
                                    ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-footer"
                            prop.children [
                                Html.span [
                                    prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 11; style.color "var(--text-secondary)" ]
                                    prop.text (match model.NativeHost with Some h -> sprintf "Connected to percadyn-host v%s (%s · %d scanned plugins)" h.Version h.Platform h.ScannedCount | None -> "Native host offline · Web Audio DSP active")
                                ]
                                Html.div [
                                    prop.style [ style.display.flex; style.gap 8 ]
                                    prop.children [
                                        Html.button [ prop.className "hw-btn sm active-sage"; prop.onClick (fun _ -> dispatch PollNativeHost); prop.text "Reconnect & Scan Native Host" ]
                                        Html.button [ prop.className "hw-btn sm active-amber"; prop.onClick (fun _ -> dispatch CloseModal); prop.text "Done" ]
                                    ]
                                ]
                            ]
                        ]
                    ]
                ]
            ]
        ]

    let private projectJsonModal (draftJson: string) (errOpt: string option) (dispatch: Msg -> unit) =
        Html.div [
            prop.className "modal-backdrop"
            prop.onClick (fun _ -> dispatch CloseModal)
            prop.children [
                Html.div [
                    prop.id "modal-project-json"
                    prop.className "modal-card"
                    prop.onClick (fun ev -> ev.stopPropagation())
                    prop.children [
                        Html.div [
                            prop.className "modal-header"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 10 ]
                                    prop.children [
                                        Html.h2 [ prop.className "modal-title"; prop.text "Human-Readable Project File (.percadyn.json)" ]
                                        Html.span [ prop.className "format-tag vst3"; prop.text "VS CODE JSON SCHEMA 2020-12" ]
                                    ]
                                ]
                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch CloseModal); prop.text "× Close" ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-body"
                            prop.children [
                                Html.span [
                                    prop.style [ style.fontSize 12; style.color "var(--text-secondary)" ]
                                    prop.text "Every track, ASCII PCA lattice ('.' silent, '1'-'9' velocity, 'W' wall), Margolus rule, FX rack, VST3/AU/CLAP/LV2 plugin slot, and audio setting is serialized to clean JSON validated by schemas/percadyn.project.schema.json."
                                ]
                                match errOpt with
                                | Some err -> Html.div [ prop.className "error-banner"; prop.text err ]
                                | None -> Html.none
                                Html.textarea [
                                    prop.id "project-json-textarea"
                                    prop.className "json-editor"
                                    prop.custom("spellCheck", false)
                                    prop.value draftJson
                                    prop.onChange (fun (s: string) -> dispatch (UpdateProjectJsonDraft s))
                                ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-footer"
                            prop.children [
                                Html.label [
                                    prop.className "hw-btn sm"
                                    prop.children [
                                        Html.text "⬆ Import .percadyn.json"
                                        Html.input [
                                            prop.type'.file
                                            prop.accept ".json,.percadyn.json"
                                            prop.style [ style.display.none ]
                                            prop.onChange (fun (ev: Event) ->
                                                let input = ev.target :?> HTMLInputElement
                                                if not (isNull input.files) && input.files.length > 0 then
                                                    let file = input.files.[0]
                                                    let reader = FileReader.Create()
                                                    reader.onload <- fun _ -> dispatch (ImportProjectJsonFile (string reader.result))
                                                    reader.readAsText(file))
                                        ]
                                    ]
                                ]
                                Html.div [
                                    prop.style [ style.display.flex; style.gap 8 ]
                                    prop.children [
                                        Html.button [ prop.id "btn-download-json"; prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch DownloadProjectJson); prop.text "⬇ Download .percadyn.json" ]
                                        Html.button [ prop.id "btn-apply-json"; prop.className "hw-btn sm active-amber"; prop.onClick (fun _ -> dispatch ApplyProjectJsonDraft); prop.text "Validate & Apply Changes" ]
                                    ]
                                ]
                            ]
                        ]
                    ]
                ]
            ]
        ]

    let render (model: Model) (dispatch: Msg -> unit) =
        match model.Modal with
        | NoModal -> Html.none
        | PluginBrowserModal (tid, forInst, fmt, q) -> pluginBrowserModal model tid forInst fmt q dispatch
        | SettingsModal tab -> settingsModal model tab dispatch
        | ProjectJsonModal (draft, err) -> projectJsonModal draft err dispatch
