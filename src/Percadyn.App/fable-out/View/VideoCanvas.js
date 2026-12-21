import { length, ofArray, tryFind, map, toArray, exists, iterateIndexed, head, isEmpty, choose, filter } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { item } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { createElement } from "react";
import React from "react";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { int32ToString, createObj, defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { orElse, bind, map as map_1, defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { videoEngineFromString, videoBusToString, blendModeToString, videoEngineToString } from "../Percadyn.Domain/ProjectCodec.js";
import { useEffectDisposableOnce } from "../fable_modules/Feliz.2.9.0/Internal.fs.js";
import { videoSynth } from "../../js/videoSynth.js";
import { getVideoRendererBadge } from "../Audio/AudioBridge.js";
import { VideoMasterConfig, VideoTrackConfig } from "../Percadyn.Domain/Types.js";
import { Msg } from "../State.js";
import { empty, collect, singleton, append, map as map_2, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { videoEngineDescription, allVideoEngines, videoEngineName } from "../Percadyn.Domain/Presets.js";
import { printf, toText, isNullOrWhiteSpace } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { StudioSlider } from "./Components.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { FSharpRef } from "../fable_modules/fable-library-js.4.24.0/Types.js";

function buildCellPayload(tracks, sourceTrackId) {
    const pcaTracks = filter((tupledArg) => {
        let matchResult, sid_1;
        if (sourceTrackId != null) {
            if (sourceTrackId !== "") {
                matchResult = 0;
                sid_1 = sourceTrackId;
            }
            else {
                matchResult = 1;
            }
        }
        else {
            matchResult = 1;
        }
        switch (matchResult) {
            case 0:
                return tupledArg[0] === sid_1;
            default:
                return true;
        }
    }, choose((t) => {
        const matchValue = t.Kind;
        if (matchValue.tag === 0) {
            return [t.Id, matchValue.fields[0]];
        }
        else {
            return undefined;
        }
    }, tracks));
    let patternInput;
    if (isEmpty(pcaTracks)) {
        patternInput = [16, 12, 0];
    }
    else {
        const first = head(pcaTracks)[1];
        patternInput = [first.Grid.Width, first.Grid.Height, first.Grid.Generation];
    }
    const items = [];
    iterateIndexed((tIdx, tupledArg_1) => {
        const g = tupledArg_1[1].Grid;
        for (let y = 0; y <= (g.Height - 1); y++) {
            for (let x = 0; x <= (g.Width - 1); x++) {
                const matchValue_1 = item((y * g.Width) + x, g.Cells);
                switch (matchValue_1.tag) {
                    case 2: {
                        void (items.push({
                            x: x,
                            y: y,
                            vel: 9,
                            isWall: true,
                            trackIdx: tIdx,
                        }));
                        break;
                    }
                    case 1: {
                        void (items.push({
                            x: x,
                            y: y,
                            vel: matchValue_1.fields[0],
                            isWall: false,
                            trackIdx: tIdx,
                        }));
                        break;
                    }
                    default:
                        undefined;
                }
            }
        }
    }, pcaTracks);
    return [patternInput[0], patternInput[1], patternInput[2], items.slice()];
}

export function VideoStage(videoStageInputProps) {
    let elems_17, elems_6, elems_1, elems, elems_2, elems_4, elems_3, elems_5, elems_13, elems_15, elems_14, elems_16, arg_11, arg_12;
    const dispatch = videoStageInputProps.dispatch;
    const isRecordingVideo = videoStageInputProps.isRecordingVideo;
    const currentStep = videoStageInputProps.currentStep;
    const bpm = videoStageInputProps.bpm;
    const isPlaying = videoStageInputProps.isPlaying;
    const videoMaster = videoStageInputProps.videoMaster;
    const groups = videoStageInputProps.groups;
    const allTracks = videoStageInputProps.allTracks;
    const videoCfg = videoStageInputProps.videoCfg;
    const track = videoStageInputProps.track;
    const canvasRef = reactApi.useRef(undefined);
    const stageRef = reactApi.useRef(undefined);
    let stateRef;
    const initialValue_2 = defaultOf();
    stateRef = (reactApi.useRef(initialValue_2));
    const patternInput = reactApi.useState("GPU WebGL2");
    const rendererBadge = patternInput[0];
    const patternInput_1 = buildCellPayload(allTracks, videoCfg.SourceTrackId);
    const gw = patternInput_1[0] | 0;
    const gen = patternInput_1[2] | 0;
    const stepCol = ((gw > 0) ? (((currentStep % gw) + gw) % gw) : 0) | 0;
    const videoTracks = choose((t) => {
        const matchValue = t.Kind;
        if (matchValue.tag === 2) {
            return [t, matchValue.fields[0]];
        }
        else {
            return undefined;
        }
    }, allTracks);
    const anyGroupAuto = exists((g) => {
        if (g.AutoCrossfadeVideo) {
            return !g.Mute;
        }
        else {
            return false;
        }
    }, groups);
    const sceneMode = !videoMaster.CompositeAll;
    const layerObjs = toArray(map((tupledArg) => {
        const t_1 = tupledArg[0];
        const cfg_1 = tupledArg[1];
        return {
            trackId: t_1.Id,
            name: t_1.Name,
            muted: t_1.Mixer.Mute ? true : defaultArg(map_1((g_2) => g_2.Mute, bind((gid) => tryFind((g_1) => (g_1.Id === gid), groups), t_1.GroupId)), false),
            engine: videoEngineToString(cfg_1.Engine),
            blendMode: blendModeToString(cfg_1.BlendMode),
            bus: videoBusToString(cfg_1.Bus),
            opacity: cfg_1.Opacity,
            audioReactivity: cfg_1.AudioReactivity,
            pcaCoupling: cfg_1.PcaCoupling,
            feedback: cfg_1.Feedback,
            symmetry: cfg_1.Symmetry,
            speed: cfg_1.Speed,
            hueShift: cfg_1.HueShift,
            scanlines: cfg_1.Scanlines,
            bloom: cfg_1.Bloom,
            chromaSplit: cfg_1.ChromaSplit,
            glitch: cfg_1.Glitch,
        };
    }, videoTracks));
    stateRef.current = {
        layers: layerObjs,
        compositeAll: videoMaster.CompositeAll,
        crossfader: videoMaster.Crossfader,
        activeSceneTrackId: defaultArg(videoMaster.ActiveSceneTrackId, track.Id),
        sceneMode: sceneMode,
        transitionSec: videoMaster.TransitionSec,
        focusedTrackId: track.Id,
        masterBloom: videoMaster.MasterBloom,
        masterScanlines: videoMaster.MasterScanlines,
        isPlaying: isPlaying,
        bpm: bpm,
        stepCol: stepCol,
        gridWidth: gw,
        gridHeight: patternInput_1[1],
        generation: gen,
        cells: patternInput_1[3],
    };
    useEffectDisposableOnce(() => {
        const matchValue_1 = canvasRef.current;
        if (matchValue_1 == null) {
            return {
                Dispose() {
                },
            };
        }
        else {
            const canvasEl = matchValue_1;
            const unmount = videoSynth.mount(canvasEl, stateRef);
            patternInput[1](getVideoRendererBadge());
            return {
                Dispose() {
                    unmount();
                },
            };
        }
    });
    const pcaSources = choose((t_2) => {
        if (t_2.Kind.tag === 0) {
            return [t_2.Id, t_2.Name];
        }
        else {
            return undefined;
        }
    }, allTracks);
    const activeSceneId = defaultArg(videoMaster.ActiveSceneTrackId, track.Id);
    return createElement("section", createObj(ofArray([["className", "center-stage video-stage"], ["ref", (el) => {
        stageRef.current = ((el == null) ? undefined : el);
    }], (elems_17 = [createElement("div", createObj(ofArray([["className", "canvas-toolbar"], (elems_6 = [createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
    }], (elems_1 = [createElement("span", {
        className: "lcd-label",
        children: "ENGINE",
    }), createElement("select", createObj(ofArray([["id", "select-video-engine"], ["className", "lcd-select"], ["value", videoEngineToString(videoCfg.Engine)], ["onChange", (ev) => {
        const eng = videoEngineFromString(ev.target.value);
        dispatch(new Msg(33, [track.Id, (cfg_2) => (new VideoTrackConfig(eng, cfg_2.SourceTrackId, cfg_2.AudioReactivity, cfg_2.PcaCoupling, cfg_2.Feedback, cfg_2.Symmetry, cfg_2.Speed, cfg_2.HueShift, cfg_2.Scanlines, cfg_2.Bloom, cfg_2.Opacity, cfg_2.BlendMode, cfg_2.Bus, cfg_2.ChromaSplit, cfg_2.Glitch))]));
    }], (elems = toList(delay(() => map_2((eng_1) => createElement("option", {
        value: videoEngineToString(eng_1),
        children: videoEngineName(eng_1),
    }), allVideoEngines))), ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", {
        className: "toolbar-divider",
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 4 + "px ",
    }], (elems_2 = [createElement("button", {
        id: "btn-video-mode-composite",
        className: videoMaster.CompositeAll ? "hw-btn xs active-amber" : "hw-btn xs",
        title: "Composite all unmuted video tracks using Blend Modes + A/B VJ Crossfader",
        onClick: (_arg) => {
            dispatch(new Msg(34, [(vm) => (new VideoMasterConfig(true, vm.Crossfader, vm.ActiveSceneTrackId, vm.AutoCycleEnabled, vm.AutoCycleBars, vm.TransitionSec, vm.MasterBloom, vm.MasterScanlines))]));
        },
        children: "COMPOSITE A/B",
    }), createElement("button", {
        id: "btn-video-mode-scene",
        className: !videoMaster.CompositeAll ? "hw-btn xs active-steel" : "hw-btn xs",
        title: "OBS-style Scene Switcher with smooth crossfade transitions between Video Tracks",
        onClick: (_arg_1) => {
            dispatch(new Msg(34, [(vm_1) => (new VideoMasterConfig(false, vm_1.Crossfader, orElse(vm_1.ActiveSceneTrackId, track.Id), vm_1.AutoCycleEnabled, vm_1.AutoCycleBars, vm_1.TransitionSec, vm_1.MasterBloom, vm_1.MasterScanlines))]));
        },
        children: "OBS SCENES",
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", {
        className: "toolbar-divider tablet-up",
    }), createElement("div", createObj(ofArray([["className", "tablet-up"], ["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
    }], (elems_4 = [createElement("span", {
        className: "lcd-label",
        children: "PCA",
    }), createElement("select", createObj(ofArray([["id", "select-video-source"], ["className", "lcd-select"], ["value", defaultArg(videoCfg.SourceTrackId, "")], ["onChange", (ev_1) => {
        const v_1 = ev_1.target.value;
        const srcOpt = isNullOrWhiteSpace(v_1) ? undefined : v_1;
        dispatch(new Msg(33, [track.Id, (cfg_3) => (new VideoTrackConfig(cfg_3.Engine, srcOpt, cfg_3.AudioReactivity, cfg_3.PcaCoupling, cfg_3.Feedback, cfg_3.Symmetry, cfg_3.Speed, cfg_3.HueShift, cfg_3.Scanlines, cfg_3.Bloom, cfg_3.Opacity, cfg_3.BlendMode, cfg_3.Bus, cfg_3.ChromaSplit, cfg_3.Glitch))]));
    }], (elems_3 = toList(delay(() => append(singleton(createElement("option", {
        value: "",
        children: "All PCA Tracks",
    })), delay(() => collect((matchValue_3) => singleton(createElement("option", {
        value: matchValue_3[0],
        children: matchValue_3[1],
    })), pcaSources))))), ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
        marginLeft: "auto",
    }], (elems_5 = [createElement("button", {
        id: "btn-video-record",
        className: isRecordingVideo ? "hw-btn sm active-coral" : "hw-btn sm",
        onClick: (_arg_2) => {
            dispatch(new Msg(36, []));
        },
        children: isRecordingVideo ? "■ Stop Video" : "● Rec Video",
    }), createElement("button", {
        id: "btn-video-fullscreen",
        className: "hw-btn sm active-amber",
        onClick: (_arg_3) => {
            const matchValue_4 = stageRef.current;
            if (matchValue_4 == null) {
            }
            else {
                const el_1 = matchValue_4;
                videoSynth.toggleFullscreen(el_1);
            }
        },
        children: "⛶ Fullscreen VJ",
    })], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("div", createObj(ofArray([["className", "video-scene-bar"], (elems_13 = toList(delay(() => {
        let elems_8, elems_7, arg;
        return append(videoMaster.CompositeAll ? append(singleton(createElement("div", createObj(ofArray([["className", "video-xfader-wrap"], (elems_8 = [createElement("span", {
            className: "xfader-deck-tag deck-a",
            children: "A",
        }), createElement("div", createObj(ofArray([["style", {
            width: 132,
        }], (elems_7 = [createElement(StudioSlider, {
            id: "video-ab-crossfader",
            minVal: 0,
            maxVal: 1,
            stepVal: 0.01,
            value: videoMaster.Crossfader,
            accentAmber: true,
            title: "VJ A/B Video Crossfader",
            onChange: (v_2) => {
                dispatch(new Msg(34, [(vm_2) => (new VideoMasterConfig(vm_2.CompositeAll, v_2, vm_2.ActiveSceneTrackId, vm_2.AutoCycleEnabled, vm_2.AutoCycleBars, vm_2.TransitionSec, vm_2.MasterBloom, vm_2.MasterScanlines))]));
            },
        })], ["children", reactApi.Children.toArray(Array.from(elems_7))])]))), createElement("span", {
            className: "xfader-deck-tag deck-b",
            children: "B",
        }), createElement("span", {
            style: {
                fontFamily: "var(--font-mono)",
                fontSize: 10 + "px",
                color: "var(--text-muted)",
                minWidth: 36,
            },
            children: (arg = (videoMaster.Crossfader * 100), toText(printf("%.0f%%"))(arg)),
        })], ["children", reactApi.Children.toArray(Array.from(elems_8))])])))), delay(() => singleton(createElement("div", {
            className: "toolbar-divider",
        })))) : empty(), delay(() => append(singleton(createElement("span", {
            className: "lcd-label",
            children: "SCENES",
        })), delay(() => {
            let elems_10;
            return append(singleton(createElement("div", createObj(ofArray([["className", "scene-pills-row"], (elems_10 = toList(delay(() => collect((matchValue_5) => {
                let arg_2, arg_3, elems_9;
                const vt = matchValue_5[0];
                const vcfg = matchValue_5[1];
                const isActive = (!videoMaster.CompositeAll && (activeSceneId === vt.Id)) ? true : (videoMaster.CompositeAll && !vt.Mixer.Mute);
                let busLabel;
                const matchValue_6 = vcfg.Bus;
                busLabel = ((matchValue_6.tag === 1) ? "B" : ((matchValue_6.tag === 2) ? "OVL" : "A"));
                return singleton(createElement("button", createObj(ofArray([["key", vt.Id], ["id", "scene-pill-" + vt.Id], ["className", (!videoMaster.CompositeAll && (activeSceneId === vt.Id)) ? "scene-pill active" : (vt.Mixer.Mute ? "scene-pill muted" : "scene-pill")], ["title", (arg_2 = videoEngineName(vcfg.Engine), (arg_3 = blendModeToString(vcfg.BlendMode), toText(printf("Crossfade to %s (%s · %s)"))(vt.Name)(arg_2)(arg_3)))], ["onClick", (_arg_4) => {
                    dispatch(new Msg(35, [vt.Id]));
                }], (elems_9 = [createElement("span", {
                    className: isActive ? "led-dot sage" : "led-dot",
                }), createElement("span", {
                    className: "scene-bus-tag",
                    children: busLabel,
                }), createElement("span", {
                    children: vt.Name,
                })], ["children", reactApi.Children.toArray(Array.from(elems_9))])]))));
            }, videoTracks))), ["children", reactApi.Children.toArray(Array.from(elems_10))])])))), delay(() => {
                let elems_12, elems_11;
                return singleton(createElement("div", createObj(ofArray([["style", {
                    display: "flex",
                    alignItems: "center",
                    gap: 5 + "px ",
                    marginLeft: "auto",
                }], (elems_12 = [createElement("button", {
                    id: "btn-video-autocycle",
                    className: (videoMaster.AutoCycleEnabled ? true : anyGroupAuto) ? "hw-btn xs active-sage" : "hw-btn xs",
                    title: "Auto-transition smoothly between video scenes on bar boundaries",
                    onClick: (_arg_5) => {
                        dispatch(new Msg(34, [(vm_3) => {
                            const nextEn = !vm_3.AutoCycleEnabled;
                            return new VideoMasterConfig(nextEn ? false : vm_3.CompositeAll, vm_3.Crossfader, vm_3.ActiveSceneTrackId, nextEn, vm_3.AutoCycleBars, vm_3.TransitionSec, vm_3.MasterBloom, vm_3.MasterScanlines);
                        }]));
                    },
                    children: anyGroupAuto ? "↻ GROUP AUTO" : (videoMaster.AutoCycleEnabled ? toText(printf("↻ AUTO %dB"))(videoMaster.AutoCycleBars) : "↻ Auto-Cycle"),
                }), createElement("select", createObj(ofArray([["id", "select-video-autocycle-bars"], ["className", "lcd-select"], ["value", int32ToString(videoMaster.AutoCycleBars)], ["onChange", (ev_2) => {
                    let matchValue_7;
                    let outArg = 0;
                    matchValue_7 = [tryParse(ev_2.target.value, 511, false, 32, new FSharpRef(() => outArg, (v_3) => {
                        outArg = (v_3 | 0);
                    })), outArg];
                    if (matchValue_7[0]) {
                        dispatch(new Msg(34, [(vm_4) => (new VideoMasterConfig(vm_4.CompositeAll, vm_4.Crossfader, vm_4.ActiveSceneTrackId, vm_4.AutoCycleEnabled, matchValue_7[1], vm_4.TransitionSec, vm_4.MasterBloom, vm_4.MasterScanlines))]));
                    }
                }], (elems_11 = toList(delay(() => map_2((b_1) => {
                    let arg_6;
                    return createElement("option", {
                        value: int32ToString(b_1),
                        children: (arg_6 = ((b_1 === 1) ? "" : "s"), toText(printf("%d Bar%s"))(b_1)(arg_6)),
                    });
                }, [1, 2, 4, 8, 16]))), ["children", reactApi.Children.toArray(Array.from(elems_11))])])))], ["children", reactApi.Children.toArray(Array.from(elems_12))])]))));
            }));
        }))));
    })), ["children", reactApi.Children.toArray(Array.from(elems_13))])]))), createElement("div", createObj(ofArray([["className", "video-viewport"], (elems_15 = [createElement("canvas", {
        id: "percadyn-video-canvas",
        className: "video-canvas",
        ref: (el_2) => {
            canvasRef.current = ((el_2 == null) ? undefined : el_2);
        },
    }), createElement("div", createObj(ofArray([["className", "video-hud"], (elems_14 = toList(delay(() => append(singleton(createElement("span", {
        id: "video-gpu-badge",
        className: (rendererBadge.indexOf("WebGL2") >= 0) ? "hud-pill gpu-badge" : "hud-pill",
        children: (rendererBadge.indexOf("WebGL2") >= 0) ? ("⚡ " + rendererBadge) : rendererBadge,
    })), delay(() => {
        let arg_7, arg_8;
        return append(singleton(createElement("span", {
            className: "hud-pill",
            children: videoMaster.CompositeAll ? ((arg_7 = (length(filter((tupledArg_1) => !tupledArg_1[0].Mixer.Mute, videoTracks)) | 0), toText(printf("COMPOSITE · %d LAYERS"))(arg_7))) : ((arg_8 = defaultArg(map_1((tupledArg_3) => tupledArg_3[0].Name, tryFind((tupledArg_2) => (tupledArg_2[0].Id === activeSceneId), videoTracks)), track.Name), toText(printf("SCENE · %s"))(arg_8))),
        })), delay(() => append(singleton(createElement("span", {
            className: "hud-pill",
            children: toText(printf("GEN %+04d"))(gen),
        })), delay(() => append(singleton(createElement("span", {
            className: "hud-pill",
            children: toText(printf("%.0f BPM"))(bpm),
        })), delay(() => (isRecordingVideo ? singleton(createElement("span", {
            className: "hud-pill hud-rec",
            children: "● REC HW",
        })) : empty())))))));
    })))), ["children", reactApi.Children.toArray(Array.from(elems_14))])])))], ["children", reactApi.Children.toArray(Array.from(elems_15))])]))), createElement("div", createObj(ofArray([["className", "video-stage-footer"], (elems_16 = [createElement("span", {
        children: videoEngineDescription(videoCfg.Engine),
    }), createElement("span", {
        children: (arg_11 = videoBusToString(videoCfg.Bus), (arg_12 = blendModeToString(videoCfg.BlendMode), toText(printf("Bus %s · %s · Adjust FX, Blend & Opacity in Signal Rack →"))(arg_11)(arg_12))),
    })], ["children", reactApi.Children.toArray(Array.from(elems_16))])])))], ["children", reactApi.Children.toArray(Array.from(elems_17))])])));
}

