import { bind, orElse, toArray, map, defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { countActive, ruleToString, phaseForGeneration } from "../Percadyn.Domain/Margolus.js";
import { createElement } from "react";
import { equals, createObj } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { collect, map as map_1, iterate, empty, singleton, append, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { videoEngineName, appVersion } from "../Percadyn.Domain/Presets.js";
import { MobileTab, Msg } from "../State.js";
import { PlayDirection, MargolusPhase } from "../Percadyn.Domain/Types.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { tryHead, tryFind as tryFind_1, length, ofArray } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { miniLatticePreview, formatBadge, miniScope, NumericCommitInput } from "./Components.js";
import { allScales, scaleFromString, scaleToString, allPitchClasses, pitchClassFromString, pitchClassToString } from "../Percadyn.Domain/Theory.js";
import { tryFind } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { min } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { pcaStageView, audioStageView } from "./PcaCanvas.js";
import { VideoStage } from "./VideoCanvas.js";
import { mixerDockView, inspectorView } from "./RackAndMixer.js";
import { render as render_1 } from "./Modals.js";

function transportBar(model, selectedPca, dispatch) {
    let elems_16;
    const gen = defaultArg(map((p) => p.Grid.Generation, selectedPca), 0) | 0;
    const phase = phaseForGeneration(gen);
    return createElement("header", createObj(ofArray([["className", "transport-bar"], (elems_16 = toList(delay(() => {
        let matchValue, rel, elems_2, elems, elems_1;
        const hasUpdate = model.AvailableUpdate != null;
        return append(singleton(createElement("button", createObj(ofArray([["id", "btn-brand-update"], ["type", "button"], ["className", hasUpdate ? "brand-lockup has-update" : "brand-lockup"], ["title", (matchValue = model.AvailableUpdate, (matchValue == null) ? toText(printf("Percadyn Studio v%s — click to check for updates"))(appVersion) : ((rel = matchValue, toText(printf("Update available (%s) — click to auto-update Percadyn Studio"))(rel.TagName))))], ["onClick", (_arg) => {
            dispatch(new Msg(104, []));
        }], (elems_2 = [createElement("div", createObj(ofArray([["className", hasUpdate ? "brand-mark update-ready" : "brand-mark"], (elems = toList(delay(() => append(singleton(createElement("span", {
            className: hasUpdate ? "lit-update" : (equals(phase, new MargolusPhase(0, [])) ? "lit" : ""),
        })), delay(() => append(singleton(createElement("span", {
            className: hasUpdate ? "lit-update" : (equals(phase, new MargolusPhase(1, [])) ? "lit-alt" : ""),
        })), delay(() => append(singleton(createElement("span", {
            className: hasUpdate ? "lit-update" : (equals(phase, new MargolusPhase(1, [])) ? "lit" : ""),
        })), delay(() => append(singleton(createElement("span", {
            className: hasUpdate ? "lit-update" : (equals(phase, new MargolusPhase(0, [])) ? "lit-alt" : ""),
        })), delay(() => (hasUpdate ? singleton(createElement("span", {
            className: "brand-update-badge",
            children: "↑",
        })) : empty()))))))))))), ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "brand-text"], (elems_1 = toList(delay(() => append(singleton(createElement("h1", {
            className: "brand-title",
            children: "PERCADYN",
        })), delay(() => {
            const matchValue_1 = model.AvailableUpdate;
            if (matchValue_1 == null) {
                return singleton(createElement("div", {
                    className: "brand-sub tablet-up",
                    children: toText(printf("v%s · PCA DAW"))(appVersion),
                }));
            }
            else {
                const rel_1 = matchValue_1;
                return singleton(createElement("div", {
                    className: "brand-sub update-text",
                    children: toText(printf("UPDATE %s ↑"))(rel_1.TagName),
                }));
            }
        })))), ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])])))), delay(() => {
            let elems_3;
            return append(singleton(createElement("div", createObj(ofArray([["className", "transport-group"], (elems_3 = toList(delay(() => append(singleton(createElement("button", {
                id: "btn-play-reverse",
                className: (model.IsPlaying && equals(model.Direction, new PlayDirection(1, []))) ? "hw-btn active-steel" : "hw-btn",
                title: "Play Backward in Time (Exact Margolus Inverse)",
                onClick: (_arg_1) => {
                    dispatch(new Msg(1, [new PlayDirection(1, [])]));
                },
                children: "◀ REV",
            })), delay(() => append(singleton(createElement("button", {
                id: "btn-stop",
                className: "hw-btn",
                title: "Stop Transport",
                onClick: (_arg_2) => {
                    dispatch(new Msg(2, []));
                },
                children: "■",
            })), delay(() => append(singleton(createElement("button", {
                id: "btn-play-forward",
                className: (model.IsPlaying && equals(model.Direction, new PlayDirection(0, []))) ? "hw-btn active-amber" : "hw-btn",
                title: "Play Forward",
                onClick: (_arg_3) => {
                    dispatch(new Msg(1, [new PlayDirection(0, [])]));
                },
                children: "▶ PLAY",
            })), delay(() => append(singleton(createElement("div", {
                className: "toolbar-divider tablet-up",
            })), delay(() => append(singleton(createElement("button", {
                id: "btn-step-back",
                className: "hw-btn sm tablet-up",
                title: "Step -1 Generation (Inverse)",
                onClick: (_arg_4) => {
                    dispatch(new Msg(3, [new PlayDirection(1, [])]));
                },
                children: "⏮ -1",
            })), delay(() => append(singleton(createElement("button", {
                id: "btn-step-forward",
                className: "hw-btn sm tablet-up",
                title: "Step +1 Generation (Forward)",
                onClick: (_arg_5) => {
                    dispatch(new Msg(3, [new PlayDirection(0, [])]));
                },
                children: "+1 ⏭",
            })), delay(() => append(singleton(createElement("button", {
                id: "btn-reset-seed",
                className: "hw-btn sm desktop-up",
                title: "Restore All Lattices to Seed (Generation 0)",
                onClick: (_arg_6) => {
                    dispatch(new Msg(4, []));
                },
                children: "↺ SEED",
            })), delay(() => append(singleton(createElement("div", {
                className: "toolbar-divider",
            })), delay(() => append(singleton(createElement("button", {
                id: "btn-header-record",
                className: model.IsRecording ? "hw-btn active-coral" : "hw-btn",
                title: "Record Master Bus or Armed Mic Input to WAV",
                onClick: (_arg_7) => {
                    dispatch(new Msg(60, []));
                },
                children: model.IsRecording ? "■ REC" : "● REC",
            })), delay(() => (model.LastWavAvailable ? singleton(createElement("button", {
                id: "btn-header-wav",
                className: "hw-btn sm active-sage",
                onClick: (_arg_8) => {
                    dispatch(new Msg(65, []));
                },
                children: "⬇ WAV",
            })) : empty()))))))))))))))))))))), ["children", reactApi.Children.toArray(Array.from(elems_3))])])))), delay(() => {
                let elems_12, elems_4, elems_8, elems_7, elems_5, elems_6, elems_9, elems_10, arg_5, elems_11, arg_6;
                return append(singleton(createElement("div", createObj(ofArray([["className", "lcd-strip"], (elems_12 = [createElement("div", createObj(ofArray([["className", "lcd-cell"], (elems_4 = [createElement("span", {
                    className: "lcd-label",
                    children: "BPM",
                }), createElement(NumericCommitInput, {
                    id: "input-bpm",
                    className: "lcd-input",
                    value: model.Project.Transport.Bpm,
                    minVal: 20,
                    maxVal: 300,
                    stepVal: 1,
                    decimals: 0,
                    widthPx: 48,
                    onCommit: (v) => {
                        dispatch(new Msg(6, [v]));
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "lcd-cell"], (elems_8 = [createElement("span", {
                    className: "lcd-label",
                    children: "KEY / SCALE",
                }), createElement("div", createObj(ofArray([["style", {
                    display: "flex",
                    gap: 4 + "px ",
                }], (elems_7 = [createElement("select", createObj(ofArray([["id", "select-root-note"], ["className", "lcd-select"], ["value", pitchClassToString(model.Project.Transport.RootNote)], ["onChange", (ev) => {
                    iterate((pc) => {
                        dispatch(new Msg(8, [pc]));
                    }, toArray(pitchClassFromString(ev.target.value)));
                }], (elems_5 = toList(delay(() => map_1((pc_1) => createElement("option", {
                    value: pitchClassToString(pc_1),
                    children: pitchClassToString(pc_1),
                }), allPitchClasses))), ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("select", createObj(ofArray([["id", "select-scale"], ["className", "lcd-select"], ["value", scaleToString(model.Project.Transport.Scale)], ["onChange", (ev_1) => {
                    iterate((sc) => {
                        dispatch(new Msg(9, [sc]));
                    }, toArray(scaleFromString(ev_1.target.value)));
                }], (elems_6 = toList(delay(() => map_1((sc_1) => createElement("option", {
                    value: scaleToString(sc_1),
                    children: scaleToString(sc_1),
                }), allScales))), ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])]))), createElement("div", createObj(ofArray([["className", "lcd-cell tablet-up"], (elems_9 = [createElement("span", {
                    className: "lcd-label",
                    children: "GEN",
                }), createElement("span", {
                    className: (gen < 0) ? "lcd-value steel" : "lcd-value",
                    children: toText(printf("%+04d"))(gen),
                })], ["children", reactApi.Children.toArray(Array.from(elems_9))])]))), createElement("div", createObj(ofArray([["className", "lcd-cell uhd-only"], (elems_10 = [createElement("span", {
                    className: "lcd-label",
                    children: "SWING",
                }), createElement("span", {
                    className: "lcd-value sage",
                    children: (arg_5 = (model.Project.Transport.Swing * 100), toText(printf("%.0f%%"))(arg_5)),
                })], ["children", reactApi.Children.toArray(Array.from(elems_10))])]))), createElement("div", createObj(ofArray([["className", "lcd-cell uhd-only"], (elems_11 = [createElement("span", {
                    className: "lcd-label",
                    children: "ENGINE",
                }), createElement("span", {
                    className: "lcd-value steel",
                    children: (arg_6 = (model.Project.Audio.SampleRate / 1000), toText(printf("%.1fkHz · %d"))(arg_6)(model.Project.Audio.BufferSize)),
                })], ["children", reactApi.Children.toArray(Array.from(elems_11))])]))), createElement("button", {
                    id: "btn-metronome",
                    className: model.Project.Transport.MetronomeEnabled ? "hw-btn xs active-amber tablet-up" : "hw-btn xs tablet-up",
                    onClick: (_arg_9) => {
                        dispatch(new Msg(10, []));
                    },
                    children: "CLICK",
                })], ["children", reactApi.Children.toArray(Array.from(elems_12))])])))), delay(() => {
                    let elems_15;
                    return singleton(createElement("div", createObj(ofArray([["className", "header-utilities"], (elems_15 = toList(delay(() => {
                        let elems_13;
                        return append(singleton(createElement("div", createObj(ofArray([["className", "desktop-up"], (elems_13 = [miniScope(model.ScopeSamples, model.MasterLevel)], ["children", reactApi.Children.toArray(Array.from(elems_13))])])))), delay(() => {
                            let elems_14, matchValue_2, h;
                            return append(singleton(createElement("button", createObj(ofArray([["id", "btn-host-status"], ["className", "hw-btn sm tablet-up"], ["title", "Click to probe or rescan local percadyn-host VST3/AU/CLAP/LV2 daemon"], ["onClick", (_arg_10) => {
                                dispatch(new Msg(66, []));
                            }], (elems_14 = [createElement("span", {
                                className: (model.NativeHost != null) ? "led-dot sage" : "led-dot amber",
                            }), (matchValue_2 = model.NativeHost, (matchValue_2 == null) ? "WEB DSP" : ((h = matchValue_2, toText(printf("HOST (%d)"))(h.ScannedCount))))], ["children", reactApi.Children.toArray(Array.from(elems_14))])])))), delay(() => append(singleton(createElement("button", {
                                id: "btn-open-plugins",
                                className: "hw-btn sm",
                                onClick: (_arg_11) => {
                                    dispatch(new Msg(94, [model.SelectedTrackId, false]));
                                },
                                children: "Plugins",
                            })), delay(() => append(singleton(createElement("button", {
                                id: "btn-open-settings",
                                className: "hw-btn sm",
                                onClick: (_arg_12) => {
                                    dispatch(new Msg(96, ["audio"]));
                                },
                                children: "Settings",
                            })), delay(() => append(singleton(createElement("button", {
                                id: "btn-open-json",
                                className: "hw-btn sm tablet-up",
                                onClick: (_arg_13) => {
                                    dispatch(new Msg(97, []));
                                },
                                children: "JSON",
                            })), delay(() => (!model.ShowMixer ? singleton(createElement("button", {
                                id: "btn-show-mixer",
                                className: "hw-btn sm desktop-up",
                                onClick: (_arg_14) => {
                                    dispatch(new Msg(57, []));
                                },
                                children: "Mixer ▴",
                            })) : empty())))))))));
                        }));
                    })), ["children", reactApi.Children.toArray(Array.from(elems_15))])]))));
                }));
            }));
        }));
    })), ["children", reactApi.Children.toArray(Array.from(elems_16))])])));
}

function trackSidebar(model, dispatch) {
    let elems_9, elems_1, arg, elems, elems_8;
    return createElement("aside", createObj(ofArray([["className", equals(model.ActiveMobileTab, new MobileTab(1, [])) ? "track-sidebar mobile-pane-active" : "track-sidebar"], (elems_9 = [createElement("div", createObj(ofArray([["className", "pane-header"], (elems_1 = [createElement("span", {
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
    }), createElement("button", {
        id: "btn-add-video-track",
        className: "hw-btn xs",
        onClick: (_arg_2) => {
            dispatch(new Msg(14, []));
        },
        children: "+ Video",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "track-list"], (elems_8 = toList(delay(() => collect((t) => {
        let arg_3, arg_4, arg_5, arg_1, arg_2, elems_7;
        const isSel = t.Id === model.SelectedTrackId;
        const lvl = defaultArg(tryFind(t.Id, model.TrackLevels), 0);
        let patternInput;
        const matchValue = t.Kind;
        switch (matchValue.tag) {
            case 1: {
                const clips = matchValue.fields[0];
                patternInput = [(arg_3 = (length(clips) | 0), (arg_4 = ((length(clips) === 1) ? "" : "s"), toText(printf("%d clip%s"))(arg_3)(arg_4))), createElement("span", {
                    className: "format-tag audio",
                    children: "AUDIO",
                }), undefined];
                break;
            }
            case 2: {
                patternInput = [(arg_5 = videoEngineName(matchValue.fields[0].Engine), toText(printf("%s · 60fps"))(arg_5)), createElement("span", {
                    className: "format-tag video",
                    children: "VIDEO",
                }), undefined];
                break;
            }
            default: {
                const pca = matchValue.fields[0];
                patternInput = [(arg_1 = ruleToString(pca.Rule), (arg_2 = (countActive(pca.Grid) | 0), toText(printf("%s · %d cells"))(arg_1)(arg_2))), formatBadge(matchValue.fields[1].Format), miniLatticePreview(pca.Grid, t.Color)];
            }
        }
        return singleton(createElement("div", createObj(ofArray([["key", t.Id], ["id", "track-card-" + t.Id], ["className", isSel ? "track-card selected" : "track-card"], ["onClick", (_arg_3) => {
            dispatch(new Msg(11, [t.Id]));
            dispatch(new Msg(47, [new MobileTab(0, [])]));
        }], (elems_7 = toList(delay(() => append(singleton(createElement("div", {
            className: "track-color-bar",
            style: {
                backgroundColor: t.Color,
            },
        })), delay(() => {
            let elems_2;
            return append(singleton(createElement("div", createObj(ofArray([["className", "track-card-top"], (elems_2 = [createElement("span", {
                className: "track-name",
                children: t.Name,
            }), patternInput[1]], ["children", reactApi.Children.toArray(Array.from(elems_2))])])))), delay(() => {
                let matchValue_1, svg;
                return append((matchValue_1 = patternInput[2], (matchValue_1 == null) ? singleton(defaultOf()) : ((svg = matchValue_1, singleton(createElement("div", {
                    className: "uhd-only",
                    children: reactApi.Children.toArray([svg]),
                }))))), delay(() => {
                    let elems_5, elems_4;
                    return append(singleton(createElement("div", createObj(ofArray([["className", "track-meta-row"], (elems_5 = [createElement("span", {
                        className: "track-sub",
                        children: patternInput[0],
                    }), createElement("div", createObj(ofArray([["className", "msr-row"], ["onClick", (ev) => {
                        ev.stopPropagation();
                    }], (elems_4 = [createElement("button", {
                        className: t.Mixer.Mute ? "msr-btn mute-on" : "msr-btn",
                        title: "Mute",
                        onClick: (_arg_4) => {
                            dispatch(new Msg(36, [t.Id]));
                        },
                        children: "M",
                    }), createElement("button", {
                        className: t.Mixer.Solo ? "msr-btn solo-on" : "msr-btn",
                        title: "Solo",
                        onClick: (_arg_5) => {
                            dispatch(new Msg(37, [t.Id]));
                        },
                        children: "S",
                    }), createElement("button", {
                        className: t.Mixer.RecordArm ? "msr-btn arm-on" : "msr-btn",
                        title: "Record Arm",
                        onClick: (_arg_6) => {
                            dispatch(new Msg(38, [t.Id]));
                        },
                        children: "R",
                    }), createElement("button", {
                        className: "msr-btn",
                        title: "Duplicate Track",
                        onClick: (_arg_7) => {
                            dispatch(new Msg(15, [t.Id]));
                        },
                        children: "+",
                    }), createElement("button", {
                        className: "msr-btn",
                        title: "Delete Track",
                        onClick: (_arg_8) => {
                            dispatch(new Msg(16, [t.Id]));
                        },
                        children: "×",
                    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))), delay(() => {
                        let elems_6;
                        return singleton(createElement("div", createObj(ofArray([["className", "mini-meter-track"], (elems_6 = [createElement("div", {
                            className: "mini-meter-fill",
                            style: {
                                width: min(100, lvl * 100) + "%",
                            },
                        })], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))));
                    }));
                }));
            }));
        })))), ["children", reactApi.Children.toArray(Array.from(elems_7))])]))));
    }, model.Project.Tracks))), ["children", reactApi.Children.toArray(Array.from(elems_8))])])))], ["children", reactApi.Children.toArray(Array.from(elems_9))])])));
}

function mobileNavBar(model, selectedTrackName, dispatch) {
    let elems, arg;
    const tabBtn = (id, label, tab) => createElement("button", {
        id: id,
        className: equals(model.ActiveMobileTab, tab) ? "mobile-nav-btn active" : "mobile-nav-btn",
        onClick: (_arg) => {
            dispatch(new Msg(47, [tab]));
        },
        children: label,
    });
    return createElement("nav", createObj(ofArray([["className", "mobile-nav-bar"], (elems = [tabBtn("nav-tab-lattice", "Stage · " + selectedTrackName, new MobileTab(0, [])), tabBtn("nav-tab-tracks", (arg = (length(model.Project.Tracks) | 0), toText(printf("Tracks (%d)"))(arg)), new MobileTab(1, [])), tabBtn("nav-tab-rack", "Synth & FX", new MobileTab(2, [])), tabBtn("nav-tab-mixer", "Mixer", new MobileTab(3, []))], ["children", reactApi.Children.toArray(Array.from(elems))])])));
}

export function render(model, dispatch) {
    let elems_3;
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
    const selectedName = defaultArg(map((t_2) => t_2.Name, selectedTrack), "Track");
    return createElement("div", createObj(ofArray([["className", "studio-shell"], (elems_3 = toList(delay(() => append(singleton(transportBar(model, selectedPca, dispatch)), delay(() => {
        let elems_1, elems;
        return append(singleton(createElement("main", createObj(ofArray([["className", equals(model.ActiveMobileTab, new MobileTab(3, [])) ? "workspace-main mobile-hidden" : "workspace-main"], (elems_1 = [trackSidebar(model, dispatch), createElement("div", createObj(ofArray([["className", equals(model.ActiveMobileTab, new MobileTab(0, [])) ? "stage-slot mobile-pane-active" : "stage-slot"], (elems = toList(delay(() => {
            if (selectedTrack == null) {
                return singleton(defaultOf());
            }
            else {
                const track = selectedTrack;
                const matchValue_1 = track.Kind;
                return (matchValue_1.tag === 1) ? singleton(audioStageView(model, track, matchValue_1.fields[0], dispatch)) : ((matchValue_1.tag === 2) ? singleton(createElement(VideoStage, {
                    track: track,
                    videoCfg: matchValue_1.fields[0],
                    allTracks: model.Project.Tracks,
                    isPlaying: model.IsPlaying,
                    bpm: model.Project.Transport.Bpm,
                    currentStep: model.PlayheadStep,
                    isRecordingVideo: model.IsRecordingVideo,
                    dispatch: dispatch,
                })) : singleton(pcaStageView(model, track, matchValue_1.fields[0], dispatch)));
            }
        })), ["children", reactApi.Children.toArray(Array.from(elems))])]))), inspectorView(model, selectedTrack, dispatch)], ["children", reactApi.Children.toArray(Array.from(elems_1))])])))), delay(() => append(singleton(mixerDockView(model, dispatch)), delay(() => append(singleton(mobileNavBar(model, selectedName, dispatch)), delay(() => append(singleton(render_1(model, dispatch)), delay(() => {
            let elems_2;
            const matchValue_2 = model.Toast;
            if (matchValue_2 == null) {
                return singleton(defaultOf());
            }
            else {
                const msg = matchValue_2;
                return singleton(createElement("div", createObj(ofArray([["className", "studio-toast"], (elems_2 = [createElement("span", {
                    className: "led-dot amber",
                }), createElement("span", {
                    children: msg,
                }), createElement("button", {
                    className: "hw-btn xs ghost",
                    onClick: (_arg) => {
                        dispatch(new Msg(110, []));
                    },
                    children: "×",
                })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))));
            }
        }))))))));
    })))), ["children", reactApi.Children.toArray(Array.from(elems_3))])])));
}

