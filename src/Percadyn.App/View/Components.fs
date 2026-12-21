namespace Percadyn.App.View

open System
open Feliz
open Percadyn.Domain

/// Reusable tactile hardware controls for Percadyn Studio.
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
                Html.input [
                    prop.id id
                    prop.type'.range
                    prop.className (if accentAmber then "studio-slider amber" else "studio-slider")
                    prop.min minVal
                    prop.max maxVal
                    prop.step stepVal
                    prop.value value
                    prop.onChange (fun (v: float) -> onChange v)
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
            prop.style [
                style.display.flex
                style.alignItems.center
                style.gap 6
                style.padding (3, 7)
                style.backgroundColor "#0b0d10"
                style.borderRadius 5
                style.border (1, borderStyle.solid, "rgba(255,255,255,0.08)")
            ]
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
