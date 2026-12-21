import { bind, orElse, toArray, map, defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { countActive, ruleToString, phaseForGeneration } from "../Percadyn.Domain/Margolus.js";
import { createElement } from "react";
import { equals, createObj } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { PlayDirection, MargolusPhase } from "../Percadyn.Domain/Types.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { tryHead, tryFind as tryFind_1, length, singleton, ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { collect, map as map_1, iterate, empty, singleton as singleton_1, append, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { Msg } from "../State.js";
import { allScales, scaleFromString, scaleToString, allPitchClasses, pitchClassFromString, pitchClassToString } from "../Percadyn.Domain/Theory.js";
import { printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { formatBadge, miniScope } from "./Components.js";
import { tryFind } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { min } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { pcaStageView, audioStageView } from "./PcaCanvas.js";
import { mixerDockView, inspectorView } from "./RackAndMixer.js";
import { render as render_1 } from "./Modals.js";

function transportBar(model, selectedPca, dispatch) {
    let elems_13, elems_2, elems, elems_1, elems_3, elems_10, elems_4, elems_8, elems_7, elems_5, elems_6, elems_9, elems_12;
    const gen = defaultArg(map((p) => p.Grid.Generation, selectedPca), 0) | 0;
    const phase = phaseForGeneration(gen);
    return createElement("header", createObj(ofArray([["className", "transport-bar"], (elems_13 = [createElement("div", createObj(ofArray([["className", "brand-lockup"], (elems_2 = [createElement("div", createObj(ofArray([["className", "brand-mark"], (elems = [createElement("span", {
        className: equals(phase, new MargolusPhase(0, [])) ? "lit" : "",
    }), createElement("span", {
        className: equals(phase, new MargolusPhase(1, [])) ? "lit-alt" : "",
    }), createElement("span", {
        className: equals(phase, new MargolusPhase(1, [])) ? "lit" : "",
    }), createElement("span", {
        className: equals(phase, new MargolusPhase(0, [])) ? "lit-alt" : "",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(singleton((elems_1 = [createElement("h1", {
        className: "brand-title",
        children: "PERCADYN",
    }), createElement("div", {
        className: "brand-sub",
        children: "Time-Symmetric PCA DAW",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))]))))], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "transport-group"], (elems_3 = toList(delay(() => append(singleton_1(createElement("button", {
        id: "btn-play-reverse",
        className: (model.IsPlaying && equals(model.Direction, new PlayDirection(1, []))) ? "hw-btn active-steel" : "hw-btn",
        title: "Play Backward in Time (Exact Margolus Inverse)",
        onClick: (_arg) => {
            dispatch(new Msg(1, [new PlayDirection(1, [])]));
        },
        children: "◀ REV",
    })), delay(() => append(singleton_1(createElement("button", {
        id: "btn-stop",
        className: "hw-btn",
        title: "Stop Transport",
        onClick: (_arg_1) => {
            dispatch(new Msg(2, []));
        },
        children: "■",
    })), delay(() => append(singleton_1(createElement("button", {
        id: "btn-play-forward",
        className: (model.IsPlaying && equals(model.Direction, new PlayDirection(0, []))) ? "hw-btn active-amber" : "hw-btn",
        title: "Play Forward",
        onClick: (_arg_2) => {
            dispatch(new Msg(1, [new PlayDirection(0, [])]));
        },
        children: "▶ PLAY",
    })), delay(() => append(singleton_1(createElement("div", {
        className: "toolbar-divider",
    })), delay(() => append(singleton_1(createElement("button", {
        id: "btn-step-back",
        className: "hw-btn sm",
        title: "Step -1 Generation (Inverse)",
        onClick: (_arg_3) => {
            dispatch(new Msg(3, [new PlayDirection(1, [])]));
        },
        children: "⏮ -1",
    })), delay(() => append(singleton_1(createElement("button", {
        id: "btn-step-forward",
        className: "hw-btn sm",
        title: "Step +1 Generation (Forward)",
        onClick: (_arg_4) => {
            dispatch(new Msg(3, [new PlayDirection(0, [])]));
        },
        children: "+1 ⏭",
    })), delay(() => append(singleton_1(createElement("button", {
        id: "btn-reset-seed",
        className: "hw-btn sm",
        title: "Restore All Lattices to Seed (Generation 0)",
        onClick: (_arg_5) => {
            dispatch(new Msg(4, []));
        },
        children: "↺ SEED",
    })), delay(() => append(singleton_1(createElement("div", {
        className: "toolbar-divider",
    })), delay(() => append(singleton_1(createElement("button", {
        id: "btn-header-record",
        className: model.IsRecording ? "hw-btn active-coral" : "hw-btn",
        title: "Record Master Bus or Armed Mic Input to WAV",
        onClick: (_arg_6) => {
            dispatch(new Msg(55, []));
        },
        children: model.IsRecording ? "■ REC" : "● REC",
    })), delay(() => (model.LastWavAvailable ? singleton_1(createElement("button", {
        id: "btn-header-wav",
        className: "hw-btn sm active-sage",
        onClick: (_arg_7) => {
            dispatch(new Msg(60, []));
        },
        children: "⬇ WAV",
    })) : empty()))))))))))))))))))))), ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["className", "lcd-strip"], (elems_10 = [createElement("div", createObj(ofArray([["className", "lcd-cell"], (elems_4 = [createElement("span", {
        className: "lcd-label",
        children: "BPM",
    }), createElement("input", {
        id: "input-bpm",
        type: "number",
        min: 20,
        max: 300,
        className: "lcd-input",
        value: model.Project.Transport.Bpm,
        onChange: (ev) => {
            const value_122 = ev.target.valueAsNumber;
            if (!(value_122 == null) && !Number.isNaN(value_122)) {
                dispatch(new Msg(6, [value_122]));
            }
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "lcd-cell"], (elems_8 = [createElement("span", {
        className: "lcd-label",
        children: "KEY / SCALE",
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 4 + "px ",
    }], (elems_7 = [createElement("select", createObj(ofArray([["id", "select-root-note"], ["className", "lcd-select"], ["value", pitchClassToString(model.Project.Transport.RootNote)], ["onChange", (ev_1) => {
        iterate((pc) => {
            dispatch(new Msg(8, [pc]));
        }, toArray(pitchClassFromString(ev_1.target.value)));
    }], (elems_5 = toList(delay(() => map_1((pc_1) => createElement("option", {
        value: pitchClassToString(pc_1),
        children: pitchClassToString(pc_1),
    }), allPitchClasses))), ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("select", createObj(ofArray([["id", "select-scale"], ["className", "lcd-select"], ["value", scaleToString(model.Project.Transport.Scale)], ["onChange", (ev_2) => {
        iterate((sc) => {
            dispatch(new Msg(9, [sc]));
        }, toArray(scaleFromString(ev_2.target.value)));
    }], (elems_6 = toList(delay(() => map_1((sc_1) => createElement("option", {
        value: scaleToString(sc_1),
        children: scaleToString(sc_1),
    }), allScales))), ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])]))), createElement("div", createObj(ofArray([["className", "lcd-cell"], (elems_9 = [createElement("span", {
        className: "lcd-label",
        children: "GEN",
    }), createElement("span", {
        className: (gen < 0) ? "lcd-value steel" : "lcd-value",
        children: toText(printf("%+04d"))(gen),
    })], ["children", reactApi.Children.toArray(Array.from(elems_9))])]))), createElement("button", {
        id: "btn-metronome",
        className: model.Project.Transport.MetronomeEnabled ? "hw-btn xs active-amber" : "hw-btn xs",
        onClick: (_arg_8) => {
            dispatch(new Msg(10, []));
        },
        children: "CLICK",
    })], ["children", reactApi.Children.toArray(Array.from(elems_10))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
    }], (elems_12 = toList(delay(() => append(singleton_1(miniScope(model.ScopeSamples, model.MasterLevel)), delay(() => {
        let elems_11, matchValue, h;
        return append(singleton_1(createElement("button", createObj(ofArray([["id", "btn-host-status"], ["className", "hw-btn sm"], ["title", "Click to probe or rescan local percadyn-host VST3/AU/CLAP/LV2 daemon"], ["onClick", (_arg_9) => {
            dispatch(new Msg(61, []));
        }], (elems_11 = [createElement("span", {
            className: (model.NativeHost != null) ? "led-dot sage" : "led-dot amber",
        }), (matchValue = model.NativeHost, (matchValue == null) ? "WEB DSP" : ((h = matchValue, toText(printf("HOST (%d)"))(h.ScannedCount))))], ["children", reactApi.Children.toArray(Array.from(elems_11))])])))), delay(() => append(singleton_1(createElement("button", {
            id: "btn-open-plugins",
            className: "hw-btn sm",
            onClick: (_arg_10) => {
                dispatch(new Msg(78, [model.SelectedTrackId, false]));
            },
            children: "Plugins",
        })), delay(() => append(singleton_1(createElement("button", {
            id: "btn-open-settings",
            className: "hw-btn sm",
            onClick: (_arg_11) => {
                dispatch(new Msg(80, ["audio"]));
            },
            children: "Settings",
        })), delay(() => append(singleton_1(createElement("button", {
            id: "btn-open-json",
            className: "hw-btn sm",
            onClick: (_arg_12) => {
                dispatch(new Msg(81, []));
            },
            children: "JSON",
        })), delay(() => (!model.ShowMixer ? singleton_1(createElement("button", {
            id: "btn-show-mixer",
            className: "hw-btn sm",
            onClick: (_arg_13) => {
                dispatch(new Msg(52, []));
            },
            children: "Mixer ▴",
        })) : empty())))))))));
    })))), ["children", reactApi.Children.toArray(Array.from(elems_12))])])))], ["children", reactApi.Children.toArray(Array.from(elems_13))])])));
}

function trackSidebar(model, dispatch) {
    let elems_8, elems_1, arg, elems, elems_7;
    return createElement("aside", createObj(ofArray([["className", "track-sidebar"], (elems_8 = [createElement("div", createObj(ofArray([["className", "pane-header"], (elems_1 = [createElement("span", {
        className: "pane-title",
        children: (arg = (length(model.Project.Tracks) | 0), toText(printf("TRACKS (%d)"))(arg)),
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 4 + "px ",
    }], (elems = [createElement("button", {
        id: "btn-add-pca-track",
        className: "hw-btn xs active-amber",
        onClick: (_arg) => {
            dispatch(new Msg(12, []));
        },
        children: "+ PCA",
    }), createElement("button", {
        id: "btn-add-audio-track",
        className: "hw-btn xs",
        onClick: (_arg_1) => {
            dispatch(new Msg(13, []));
        },
        children: "+ Audio",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "track-list"], (elems_7 = toList(delay(() => collect((t) => {
        let arg_3, arg_4, arg_1, arg_2, elems_6, elems_2, elems_4, elems_3, elems_5;
        const isSel = t.Id === model.SelectedTrackId;
        const lvl = defaultArg(tryFind(t.Id, model.TrackLevels), 0);
        let patternInput;
        const matchValue = t.Kind;
        if (matchValue.tag === 1) {
            const clips = matchValue.fields[0];
            patternInput = [(arg_3 = (length(clips) | 0), (arg_4 = ((length(clips) === 1) ? "" : "s"), toText(printf("%d clip%s"))(arg_3)(arg_4))), createElement("span", {
                className: "format-tag audio",
                children: "AUDIO",
            })];
        }
        else {
            const pca = matchValue.fields[0];
            patternInput = [(arg_1 = ruleToString(pca.Rule), (arg_2 = (countActive(pca.Grid) | 0), toText(printf("%s · %d cells"))(arg_1)(arg_2))), formatBadge(matchValue.fields[1].Format)];
        }
        return singleton_1(createElement("div", createObj(ofArray([["key", t.Id], ["id", "track-card-" + t.Id], ["className", isSel ? "track-card selected" : "track-card"], ["onClick", (_arg_2) => {
            dispatch(new Msg(11, [t.Id]));
        }], (elems_6 = [createElement("div", {
            className: "track-color-bar",
            style: {
                backgroundColor: t.Color,
            },
        }), createElement("div", createObj(ofArray([["className", "track-card-top"], (elems_2 = [createElement("span", {
            className: "track-name",
            children: t.Name,
        }), patternInput[1]], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "track-meta-row"], (elems_4 = [createElement("span", {
            className: "track-sub",
            children: patternInput[0],
        }), createElement("div", createObj(ofArray([["className", "msr-row"], ["onClick", (ev) => {
            ev.stopPropagation();
        }], (elems_3 = [createElement("button", {
            className: t.Mixer.Mute ? "msr-btn mute-on" : "msr-btn",
            title: "Mute",
            onClick: (_arg_3) => {
                dispatch(new Msg(33, [t.Id]));
            },
            children: "M",
        }), createElement("button", {
            className: t.Mixer.Solo ? "msr-btn solo-on" : "msr-btn",
            title: "Solo",
            onClick: (_arg_4) => {
                dispatch(new Msg(34, [t.Id]));
            },
            children: "S",
        }), createElement("button", {
            className: t.Mixer.RecordArm ? "msr-btn arm-on" : "msr-btn",
            title: "Record Arm",
            onClick: (_arg_5) => {
                dispatch(new Msg(35, [t.Id]));
            },
            children: "R",
        }), createElement("button", {
            className: "msr-btn",
            title: "Duplicate Track",
            onClick: (_arg_6) => {
                dispatch(new Msg(14, [t.Id]));
            },
            children: "+",
        }), createElement("button", {
            className: "msr-btn",
            title: "Delete Track",
            onClick: (_arg_7) => {
                dispatch(new Msg(15, [t.Id]));
            },
            children: "×",
        })], ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "mini-meter-track"], (elems_5 = [createElement("div", {
            className: "mini-meter-fill",
            style: {
                width: min(100, lvl * 100) + "%",
            },
        })], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))));
    }, model.Project.Tracks))), ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])])));
}

export function render(model, dispatch) {
    let elems_2;
    const selectedTrack = orElse(tryFind_1((t) => (t.Id === model.SelectedTrackId), model.Project.Tracks), tryHead(model.Project.Tracks));
    const selectedPca = bind((t_1) => {
        const matchValue = t_1.Kind;
        if (matchValue.tag === 0) {
            return matchValue.fields[0];
        }
        else {
            return undefined;
        }
    }, selectedTrack);
    return createElement("div", createObj(ofArray([["className", "studio-shell"], (elems_2 = toList(delay(() => append(singleton_1(transportBar(model, selectedPca, dispatch)), delay(() => {
        let elems;
        return append(singleton_1(createElement("main", createObj(ofArray([["className", "workspace-main"], (elems = toList(delay(() => append(singleton_1(trackSidebar(model, dispatch)), delay(() => {
            let matchValue_1, track, matchValue_2;
            return append((matchValue_1 = selectedTrack, (matchValue_1 == null) ? singleton_1(defaultOf()) : ((track = matchValue_1, (matchValue_2 = track.Kind, (matchValue_2.tag === 1) ? singleton_1(audioStageView(model, track, matchValue_2.fields[0], dispatch)) : singleton_1(pcaStageView(model, track, matchValue_2.fields[0], dispatch)))))), delay(() => singleton_1(inspectorView(model, selectedTrack, dispatch))));
        })))), ["children", reactApi.Children.toArray(Array.from(elems))])])))), delay(() => append(singleton_1(mixerDockView(model, dispatch)), delay(() => append(singleton_1(render_1(model, dispatch)), delay(() => {
            let elems_1;
            const matchValue_3 = model.Toast;
            if (matchValue_3 == null) {
                return singleton_1(defaultOf());
            }
            else {
                const msg = matchValue_3;
                return singleton_1(createElement("div", createObj(ofArray([["className", "studio-toast"], (elems_1 = [createElement("span", {
                    className: "led-dot amber",
                }), createElement("span", {
                    children: msg,
                }), createElement("button", {
                    className: "hw-btn xs ghost",
                    onClick: (_arg) => {
                        dispatch(new Msg(87, []));
                    },
                    children: "×",
                })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))));
            }
        }))))));
    })))), ["children", reactApi.Children.toArray(Array.from(elems_2))])])));
}

