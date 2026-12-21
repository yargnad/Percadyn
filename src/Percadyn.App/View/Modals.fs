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
                                        Html.h2 [
                                            prop.className "modal-title"
                                            prop.text (
                                                if forInstrument then "Instrument Plugin Browser"
                                                elif targetTrackId.StartsWith("__group__:") then "Group Bus Shared FX Browser"
                                                elif targetTrackId = "__master__" then "Master Bus FX Browser"
                                                else "FX & Plugin Rack Browser"
                                            )
                                        ]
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
                                            prop.id "btn-toggle-safe-scan"
                                            prop.className (if model.Project.Audio.SafePluginScan then "hw-btn sm active-sage" else "hw-btn sm")
                                            prop.title "Safe Scan reads VST3 moduleinfo.json / bundle metadata without invoking LoadLibrary/InitDll (prevents iLok/license auth popups)"
                                            prop.onClick (fun _ -> dispatch ToggleSafePluginScan)
                                            prop.text (if model.Project.Audio.SafePluginScan then "🛡 Safe Scan: ON" else "⚠ Deep DLL Scan")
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
                                else
                                    Html.div [
                                        prop.style [
                                            style.display.flex
                                            style.alignItems.center
                                            style.justifyContent.spaceBetween
                                            style.gap 8
                                            style.padding (7, 11)
                                            style.borderRadius 6
                                            style.backgroundColor "rgba(91, 185, 140, 0.08)"
                                            style.border (1, borderStyle.solid, "rgba(91, 185, 140, 0.22)")
                                            style.fontSize 11
                                            style.color "var(--text-secondary)"
                                        ]
                                        prop.children [
                                            Html.span [
                                                prop.text (
                                                    if model.Project.Audio.SafePluginScan then
                                                        sprintf "Safe Scan ON (zero license/iLok DLL popups) · %d skipped pattern(s). Click ⊘ Skip on any plugin to permanently ignore it." model.Project.Audio.IgnoredPlugins.Length
                                                    else
                                                        sprintf "Deep DLL Probe mode · %d skipped pattern(s)." model.Project.Audio.IgnoredPlugins.Length
                                                )
                                            ]
                                            Html.button [
                                                prop.className "hw-btn xs"
                                                prop.onClick (fun _ -> dispatch (OpenSettings "plugins"))
                                                prop.text (sprintf "Manage Skipped (%d)" model.Project.Audio.IgnoredPlugins.Length)
                                            ]
                                        ]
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
                                                let isNativePlugin = p.Format <> BuiltIn && p.Format <> WAM2 && p.Format <> MIDI
                                                Html.div [
                                                    prop.key (p.PluginId + ProjectCodec.formatToString p.Format)
                                                    prop.className "plugin-item"
                                                    prop.onClick (fun _ -> dispatch (InstallPlugin (targetOpt, forInstrument, p)))
                                                    prop.children [
                                                        Html.div [
                                                            prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween; style.gap 6 ]
                                                            prop.children [
                                                                Html.span [ prop.style [ style.fontWeight 700; style.fontSize 12.5 ]; prop.text p.Name ]
                                                                Html.div [
                                                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 4 ]
                                                                    prop.children [
                                                                        Components.formatBadge p.Format
                                                                        if isNativePlugin then
                                                                            Html.button [
                                                                                prop.className "hw-btn xs ghost plugin-skip-btn"
                                                                                prop.title (sprintf "Permanently skip '%s' during future plugin scans (prevents auth popups)" p.Name)
                                                                                prop.onClick (fun ev ->
                                                                                    ev.stopPropagation()
                                                                                    dispatch (SkipPluginPattern p.Name))
                                                                                prop.text "⊘ Skip"
                                                                            ]
                                                                    ]
                                                                ]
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
                                    prop.style [ style.display.flex; style.alignItems.center; style.flexWrap.wrap; style.gap 6 ]
                                    prop.children [
                                        Html.h2 [ prop.className "modal-title"; prop.text "DAW Settings" ]
                                        tabBtn "audio" "Audio & I/O"
                                        tabBtn "project" "Project & Clock"
                                        tabBtn "plugins" "Plugins & Skip List"
                                        tabBtn "osc" "OSC (UDP)"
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
                                                    Components.NumericCommitInput("settings-tuning", "field-input", model.Project.Audio.TuningHz, 415.0, 466.0, 0.5, 1, None, fun v -> dispatch (SetTuningHz v))
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Global Tempo (BPM)" ]
                                                    Components.NumericCommitInput("settings-bpm", "field-input", model.Project.Transport.Bpm, 20.0, 300.0, 1.0, 0, None, fun v -> dispatch (SetBpm v))
                                                ]
                                            ]
                                            Html.div [
                                                prop.className "field-group"
                                                prop.children [
                                                    Html.label [ prop.className "field-label"; prop.text "Groove Swing (0.00 – 0.75)" ]
                                                    Components.NumericCommitInput("settings-swing", "field-input", model.Project.Transport.Swing, 0.0, 0.75, 0.02, 2, None, fun v -> dispatch (SetSwing v))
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
                                                    prop.rows 2
                                                    prop.value (String.concat "\n" paths)
                                                    prop.onChange (fun (s: string) -> dispatch (UpdatePluginPathText (fmt, s)))
                                                ]
                                            ]
                                        ]
                                    Html.div [
                                        prop.style [ style.display.flex; style.flexDirection.column; style.gap 12 ]
                                        prop.children [
                                            // Safe Scan & Persistent Ignore List Panel
                                            Html.div [
                                                prop.className "rack-module"
                                                prop.children [
                                                    Html.div [
                                                        prop.className "rack-module-header"
                                                        prop.children [
                                                            Html.span [ prop.className "rack-module-title"; prop.text "Safe Scan & Permanently Skipped Plugins" ]
                                                            Html.div [
                                                                prop.style [ style.display.flex; style.gap 6 ]
                                                                prop.children [
                                                                    Html.button [
                                                                        prop.id "btn-settings-safe-scan"
                                                                        prop.className (if model.Project.Audio.SafePluginScan then "hw-btn xs active-sage" else "hw-btn xs")
                                                                        prop.onClick (fun _ -> dispatch ToggleSafePluginScan)
                                                                        prop.text (if model.Project.Audio.SafePluginScan then "🛡 Safe Scan ON" else "Safe Scan OFF")
                                                                    ]
                                                                    Html.button [
                                                                        prop.id "btn-settings-deep-probe"
                                                                        prop.className "hw-btn xs"
                                                                        prop.title "Force one-time DLL factory probe on non-skipped plugins"
                                                                        prop.onClick (fun _ -> dispatch DeepProbeNativePlugins)
                                                                        prop.text "Deep Probe Non-Skipped"
                                                                    ]
                                                                ]
                                                            ]
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "rack-module-body"
                                                        prop.children [
                                                            Html.span [
                                                                prop.style [ style.fontSize 11.5; style.color "var(--text-secondary)" ]
                                                                prop.text "Add any plugin name, vendor, or filename substring (e.g. 'Waves', 'iLok', 'DemoSynth') to skip it before the DLL is ever touched. Saved persistently to plugin-ignore.json on the native host."
                                                            ]
                                                            Html.div [
                                                                prop.style [ style.display.flex; style.gap 6 ]
                                                                prop.children [
                                                                    Html.input [
                                                                        prop.id "input-ignore-pattern"
                                                                        prop.className "field-input"
                                                                        prop.placeholder "Plugin name or substring to skip (e.g. Waves, iLok, Demo)..."
                                                                        prop.value model.NewIgnoreDraft
                                                                        prop.onChange (fun (s: string) -> dispatch (SetNewIgnoreDraft s))
                                                                    ]
                                                                    Html.button [
                                                                        prop.id "btn-add-ignore-pattern"
                                                                        prop.className "hw-btn sm active-amber"
                                                                        prop.onClick (fun _ ->
                                                                            let trimmed = model.NewIgnoreDraft.Trim()
                                                                            if trimmed.Length > 0 then
                                                                                dispatch (SkipPluginPattern trimmed)
                                                                                dispatch (SetNewIgnoreDraft ""))
                                                                        prop.text "+ Skip Pattern"
                                                                    ]
                                                                ]
                                                            ]
                                                            Html.div [
                                                                prop.className "ignore-chip-list"
                                                                prop.children [
                                                                    if model.Project.Audio.IgnoredPlugins.IsEmpty then
                                                                        Html.span [ prop.style [ style.fontSize 11; style.color "var(--text-muted)" ]; prop.text "No skipped plugins yet." ]
                                                                    else
                                                                        for pat in model.Project.Audio.IgnoredPlugins do
                                                                            Html.span [
                                                                                prop.key pat
                                                                                prop.className "ignore-chip"
                                                                                prop.children [
                                                                                    Html.span [ prop.text pat ]
                                                                                    Html.button [
                                                                                        prop.className "ignore-chip-remove"
                                                                                        prop.title ("Un-skip " + pat)
                                                                                        prop.onClick (fun _ -> dispatch (UnskipPluginPattern pat))
                                                                                        prop.text "×"
                                                                                    ]
                                                                                ]
                                                                            ]
                                                                ]
                                                            ]
                                                        ]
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
                                        ]
                                    ]
                                | "osc" ->
                                    let osc = model.Project.Audio.Osc
                                    Html.div [
                                        prop.style [ style.display.flex; style.flexDirection.column; style.gap 12 ]
                                        prop.children [
                                            Html.div [
                                                prop.className "settings-grid"
                                                prop.children [
                                                    Html.div [
                                                        prop.className "field-group"
                                                        prop.children [
                                                            Html.label [ prop.className "field-label"; prop.text "UDP OSC 1.0 Bridge" ]
                                                            Html.button [
                                                                prop.id "btn-osc-toggle"
                                                                prop.className (if osc.Enabled then "hw-btn sm active-sage" else "hw-btn sm")
                                                                prop.onClick (fun _ -> dispatch (UpdateOscSettings (fun o -> { o with Enabled = not o.Enabled })))
                                                                prop.text (if osc.Enabled then "● OSC Enabled" else "○ OSC Disabled")
                                                            ]
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "field-group"
                                                        prop.children [
                                                            Html.label [ prop.className "field-label"; prop.text "Inbound Listen Port (UDP)" ]
                                                            Components.NumericCommitInput("osc-listen-port", "field-input", float osc.ListenPort, 1024.0, 65535.0, 1.0, 0, None, fun v ->
                                                                dispatch (UpdateOscSettings (fun o -> { o with ListenPort = int (Math.Round v) })))
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "field-group"
                                                        prop.children [
                                                            Html.label [ prop.className "field-label"; prop.text "Outbound Target Host" ]
                                                            Html.input [
                                                                prop.id "osc-target-host"
                                                                prop.className "field-input"
                                                                prop.value osc.TargetHost
                                                                prop.onChange (fun (s: string) -> dispatch (UpdateOscSettings (fun o -> { o with TargetHost = s })))
                                                            ]
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "field-group"
                                                        prop.children [
                                                            Html.label [ prop.className "field-label"; prop.text "Outbound Target Port (UDP)" ]
                                                            Components.NumericCommitInput("osc-target-port", "field-input", float osc.TargetPort, 1024.0, 65535.0, 1.0, 0, None, fun v ->
                                                                dispatch (UpdateOscSettings (fun o -> { o with TargetPort = int (Math.Round v) })))
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "field-group"
                                                        prop.children [
                                                            Html.label [ prop.className "field-label"; prop.text "Broadcast Outbound Notes" ]
                                                            Html.button [
                                                                prop.className (if osc.SendNotes then "hw-btn sm active-amber" else "hw-btn sm")
                                                                prop.onClick (fun _ -> dispatch (UpdateOscSettings (fun o -> { o with SendNotes = not o.SendNotes })))
                                                                prop.text (if osc.SendNotes then "Send /percadyn/note ON" else "Send Notes OFF")
                                                            ]
                                                        ]
                                                    ]
                                                    Html.div [
                                                        prop.className "field-group"
                                                        prop.children [
                                                            Html.label [ prop.className "field-label"; prop.text "Broadcast Outbound Clock" ]
                                                            Html.button [
                                                                prop.className (if osc.SendClock then "hw-btn sm active-amber" else "hw-btn sm")
                                                                prop.onClick (fun _ -> dispatch (UpdateOscSettings (fun o -> { o with SendClock = not o.SendClock })))
                                                                prop.text (if osc.SendClock then "Send /percadyn/step ON" else "Send Clock OFF")
                                                            ]
                                                        ]
                                                    ]
                                                ]
                                            ]
                                            Html.div [
                                                prop.style [ style.display.flex; style.alignItems.center; style.gap 8 ]
                                                prop.children [
                                                    Html.button [ prop.id "btn-apply-osc"; prop.className "hw-btn sm active-sage"; prop.onClick (fun _ -> dispatch ApplyOscConfig); prop.text "Apply OSC Ports to Native Host" ]
                                                    Html.button [ prop.id "btn-test-osc"; prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch SendOscTest); prop.text "Send Test Ping (/percadyn/ping)" ]
                                                    match model.LastOscMessage with
                                                    | Some last -> Html.span [ prop.style [ style.fontFamily "var(--font-mono)"; style.fontSize 11; style.color "var(--sage)" ]; prop.text ("Last RX: " + last) ]
                                                    | None -> Html.none
                                                ]
                                            ]
                                            Html.pre [
                                                prop.className "osc-ref-box"
                                                prop.text (
                                                    "INBOUND OSC (TouchOSC / Max / SuperCollider / Pure Data -> UDP :" + string osc.ListenPort + ")\n" +
                                                    "  /percadyn/bpm <float>            Set project BPM (20..300)\n" +
                                                    "  /percadyn/play                   Start forward playback\n" +
                                                    "  /percadyn/reverse                Start reverse-time Margolus playback\n" +
                                                    "  /percadyn/stop                   Stop transport\n" +
                                                    "  /percadyn/step <float>           Step +1 (>=0) or -1 (<0) generation\n" +
                                                    "  /percadyn/track/<idx>/mute       Toggle mute on track index (0-based)\n" +
                                                    "  /percadyn/track/<idx>/vol <f>    Set track volume (0..1 fader or dB)\n" +
                                                    "  /percadyn/cell <x> <y> [vel]     Toggle/paint cell on selected PCA track\n\n" +
                                                    "OUTBOUND OSC (Percadyn -> " + osc.TargetHost + ":" + string osc.TargetPort + ")\n" +
                                                    "  /percadyn/step <step> <bpm>      Clock step & tempo pulse\n" +
                                                    "  /percadyn/note <midi> <vel> <t>  Note trigger from PCA lattice"
                                                )
                                            ]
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
                                                    Components.NumericCommitInput("settings-lookahead", "field-input", model.Project.Audio.LookaheadMs, 20.0, 400.0, 10.0, 0, None, fun v -> dispatch (SetLookaheadMs v))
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
                                        Html.button [ prop.id "btn-copy-json"; prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch (CopyText ("project JSON", draftJson))); prop.text "Copy JSON" ]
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

    let private updateModal (model: Model) (dispatch: Msg -> unit) =
        let winCmd = "irm \"https://raw.githubusercontent.com/yargnad/Percadyn/main/install.ps1?auto=1\" | iex"
        let unixCmd = "curl -fsSL \"https://raw.githubusercontent.com/yargnad/Percadyn/main/install.sh?auto=1\" | bash"
        let releaseOpt = model.AvailableUpdate |> Option.orElse model.LatestRelease

        Html.div [
            prop.className "modal-backdrop"
            prop.onClick (fun _ -> if not model.IsUpdating then dispatch CloseModal)
            prop.children [
                Html.div [
                    prop.id "modal-update"
                    prop.className "modal-card"
                    prop.style [ style.maxWidth 600 ]
                    prop.onClick (fun ev -> ev.stopPropagation())
                    prop.children [
                        Html.div [
                            prop.className "modal-header"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 10 ]
                                    prop.children [
                                        Html.h2 [ prop.className "modal-title"; prop.text "Percadyn Studio Software Update" ]
                                        Html.span [
                                            prop.className (if model.AvailableUpdate.IsSome then "format-tag vst3" else "format-tag")
                                            prop.text (sprintf "INSTALLED v%s" Presets.appVersion)
                                        ]
                                    ]
                                ]
                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch CloseModal); prop.text "× Close" ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-body"
                            prop.children [
                                match model.AvailableUpdate with
                                | Some rel ->
                                    Html.div [
                                        prop.style [
                                            style.padding (12, 14)
                                            style.borderRadius 8
                                            style.backgroundColor "rgba(91, 185, 140, 0.12)"
                                            style.border (1, borderStyle.solid, "rgba(91, 185, 140, 0.35)")
                                            style.display.flex
                                            style.flexDirection.column
                                            style.gap 6
                                        ]
                                        prop.children [
                                            Html.div [
                                                prop.style [ style.display.flex; style.alignItems.center; style.justifyContent.spaceBetween ]
                                                prop.children [
                                                    Html.span [ prop.style [ style.fontWeight 700; style.fontSize 14; style.color "var(--sage)" ]; prop.text (sprintf "New version available: %s" rel.TagName) ]
                                                    Html.a [
                                                        prop.href rel.HtmlUrl
                                                        prop.target "_blank"
                                                        prop.style [ style.color "var(--amber)"; style.fontFamily "var(--font-mono)"; style.fontSize 11 ]
                                                        prop.text "View Release Notes ↗"
                                                    ]
                                                ]
                                            ]
                                            Html.span [ prop.style [ style.fontSize 12; style.color "var(--text-secondary)" ]; prop.text (sprintf "Upgrade from v%s → %s (%s)." Presets.appVersion rel.TagName rel.Title) ]
                                            if not (String.IsNullOrWhiteSpace rel.Body) then
                                                Html.pre [
                                                    prop.style [
                                                        style.margin 0
                                                        style.marginTop 4
                                                        style.padding 10
                                                        style.maxHeight 140
                                                        style.overflowY.auto
                                                        style.backgroundColor "#0e1013"
                                                        style.borderRadius 5
                                                        style.fontFamily "var(--font-mono)"
                                                        style.fontSize 11
                                                        style.color "var(--text-secondary)"
                                                        style.whitespace.prewrap
                                                    ]
                                                    prop.text rel.Body
                                                ]
                                        ]
                                    ]
                                | None ->
                                    Html.div [
                                        prop.style [
                                            style.padding (12, 14)
                                            style.borderRadius 8
                                            style.backgroundColor "var(--bg-elevated)"
                                            style.border (1, borderStyle.solid, "var(--border-hairline)")
                                            style.display.flex
                                            style.alignItems.center
                                            style.justifyContent.spaceBetween
                                        ]
                                        prop.children [
                                            Html.div [
                                                prop.style [ style.display.flex; style.flexDirection.column; style.gap 3 ]
                                                prop.children [
                                                    Html.span [ prop.style [ style.fontWeight 700; style.fontSize 13.5 ]; prop.text (sprintf "Percadyn Studio v%s is up to date" Presets.appVersion) ]
                                                    match releaseOpt with
                                                    | Some r -> Html.span [ prop.style [ style.fontSize 11.5; style.color "var(--text-secondary)" ]; prop.text (sprintf "Latest GitHub release: %s" r.TagName) ]
                                                    | None -> Html.span [ prop.style [ style.fontSize 11.5; style.color "var(--text-secondary)" ]; prop.text "Checks github.com/yargnad/Percadyn releases automatically." ]
                                                ]
                                            ]
                                            Html.button [
                                                prop.id "btn-check-updates-now"
                                                prop.className "hw-btn sm"
                                                prop.onClick (fun _ -> dispatch CheckForUpdates)
                                                prop.text (if model.IsCheckingUpdate then "Checking..." else "↻ Check Now")
                                            ]
                                        ]
                                    ]

                                match model.UpdateStatusMsg with
                                | Some st ->
                                    Html.div [
                                        prop.style [
                                            style.padding (10, 12)
                                            style.borderRadius 6
                                            style.backgroundColor "rgba(232, 155, 60, 0.12)"
                                            style.border (1, borderStyle.solid, "rgba(232, 155, 60, 0.35)")
                                            style.fontFamily "var(--font-mono)"
                                            style.fontSize 11.5
                                            style.color "var(--text-primary)"
                                        ]
                                        prop.text st
                                    ]
                                | None -> Html.none

                                // Manual one-line copyable commands
                                Html.div [
                                    prop.style [ style.display.flex; style.flexDirection.column; style.gap 8 ]
                                    prop.children [
                                        Html.span [ prop.className "field-label"; prop.text "Manual One-Line Update Commands" ]
                                        Html.div [
                                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                                            prop.children [
                                                Html.input [ prop.className "field-input"; prop.readOnly true; prop.value winCmd ]
                                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch (CopyText ("Windows update command", winCmd))); prop.text "Copy Win" ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.style [ style.display.flex; style.alignItems.center; style.gap 6 ]
                                            prop.children [
                                                Html.input [ prop.className "field-input"; prop.readOnly true; prop.value unixCmd ]
                                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch (CopyText ("macOS/Linux update command", unixCmd))); prop.text "Copy Mac/Linux" ]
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
                                    prop.text (match model.NativeHost with Some h -> sprintf "Host connected (%s v%s) — auto-update ready" h.Platform h.Version | None -> "Connect local percadyn-host to enable 1-click auto-update")
                                ]
                                Html.div [
                                    prop.style [ style.display.flex; style.gap 8 ]
                                    prop.children [
                                        Html.button [
                                            prop.id "btn-recheck-updates"
                                            prop.className "hw-btn sm"
                                            prop.onClick (fun _ -> dispatch CheckForUpdates)
                                            prop.text (if model.IsCheckingUpdate then "Checking..." else "↻ Check Again")
                                        ]
                                        if model.NativeHost.IsSome then
                                            Html.button [
                                                prop.id "btn-trigger-autoupdate"
                                                prop.className "hw-btn sm active-sage"
                                                prop.disabled model.IsUpdating
                                                prop.onClick (fun _ -> dispatch TriggerAutoUpdate)
                                                prop.text (if model.IsUpdating then "Updating..." else "⚡ Auto-Update & Relaunch")
                                            ]
                                    ]
                                ]
                            ]
                        ]
                    ]
                ]
            ]
        ]

    let private shortcutsModal (dispatch: Msg -> unit) =
        let row (keys: string) (desc: string) =
            Html.div [
                prop.className "shortcut-row"
                prop.children [
                    Html.kbd [ prop.className "shortcut-kbd"; prop.text keys ]
                    Html.span [ prop.className "shortcut-desc"; prop.text desc ]
                ]
            ]

        Html.div [
            prop.className "modal-backdrop"
            prop.onClick (fun _ -> dispatch CloseModal)
            prop.children [
                Html.div [
                    prop.id "modal-shortcuts"
                    prop.className "modal-card"
                    prop.style [ style.maxWidth 680 ]
                    prop.onClick (fun ev -> ev.stopPropagation())
                    prop.children [
                        Html.div [
                            prop.className "modal-header"
                            prop.children [
                                Html.div [
                                    prop.style [ style.display.flex; style.alignItems.center; style.gap 10 ]
                                    prop.children [
                                        Html.h2 [ prop.className "modal-title"; prop.text "DAW Keyboard Shortcuts" ]
                                        Html.span [ prop.className "format-tag vst3"; prop.text "GLOBAL KEYS" ]
                                    ]
                                ]
                                Html.button [ prop.className "hw-btn sm"; prop.onClick (fun _ -> dispatch CloseModal); prop.text "× Close" ]
                            ]
                        ]
                        Html.div [
                            prop.className "modal-body"
                            prop.children [
                                Html.div [
                                    prop.className "shortcuts-grid"
                                    prop.children [
                                        Html.div [
                                            prop.className "rack-module"
                                            prop.children [
                                                Html.div [ prop.className "rack-module-header"; prop.children [ Html.span [ prop.className "rack-module-title"; prop.text "Transport & Time-Symmetry" ] ] ]
                                                Html.div [
                                                    prop.className "rack-module-body"
                                                    prop.children [
                                                        row "Space" "Play / Stop"
                                                        row "Shift + Space" "Play Reverse (Exact Inverse)"
                                                        row "0 / Home / Enter" "Return to Zero (Restore Seed Gen 0)"
                                                        row "R" "Start / Stop Audio Recording"
                                                        row "C" "Toggle Metronome Click"
                                                        row ", / ←" "Manual Step -1 Generation"
                                                        row ". / →" "Manual Step +1 Generation"
                                                    ]
                                                ]
                                            ]
                                        ]
                                        Html.div [
                                            prop.className "rack-module"
                                            prop.children [
                                                Html.div [ prop.className "rack-module-header"; prop.children [ Html.span [ prop.className "rack-module-title"; prop.text "Editing, Undo & Tracks" ] ] ]
                                                Html.div [
                                                    prop.className "rack-module-body"
                                                    prop.children [
                                                        row "Ctrl / Cmd + Z" "Undo (up to 60 steps)"
                                                        row "Ctrl / Cmd + Shift + Z / Y" "Redo"
                                                        row "Ctrl / Cmd + S" "Export .percadyn.json"
                                                        row "M / S" "Mute / Solo Selected Track or Group"
                                                        row "B / W / E" "Note Brush / Wall Brush / Eraser"
                                                        row "1 – 9" "Select Track 1 through 9"
                                                        row "? / Esc" "Open Shortcuts / Close Modal"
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
        ]

    let render (model: Model) (dispatch: Msg -> unit) =
        match model.Modal with
        | NoModal -> Html.none
        | PluginBrowserModal (tid, forInst, fmt, q) -> pluginBrowserModal model tid forInst fmt q dispatch
        | SettingsModal tab -> settingsModal model tab dispatch
        | ProjectJsonModal (draft, err) -> projectJsonModal draft err dispatch
        | UpdateModal -> updateModal model dispatch
        | ShortcutsModal -> shortcutsModal dispatch

