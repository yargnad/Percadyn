import { ofArray, iterateIndexed, head, isEmpty, choose, filter } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { item } from "../fable_modules/fable-library-js.4.24.0/Array.js";
import { createElement } from "react";
import React from "react";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { createObj, defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { videoEngineFromString, videoEngineToString } from "../Percadyn.Domain/ProjectCodec.js";
import { useEffectDisposableOnce } from "../fable_modules/Feliz.2.9.0/Internal.fs.js";
import { videoSynth } from "../../js/videoSynth.js";
import { VideoTrackConfig } from "../Percadyn.Domain/Types.js";
import { Msg } from "../State.js";
import { empty, collect, singleton, append, map, delay, toList } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { videoEngineDescription, allVideoEngines, videoEngineName } from "../Percadyn.Domain/Presets.js";
import { defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { printf, toText, isNullOrWhiteSpace } from "../fable_modules/fable-library-js.4.24.0/String.js";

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
    let elems_9, elems_5, elems_1, elems, elems_3, elems_2, elems_4, elems_7, elems_6, elems_8;
    const dispatch = videoStageInputProps.dispatch;
    const isRecordingVideo = videoStageInputProps.isRecordingVideo;
    const currentStep = videoStageInputProps.currentStep;
    const bpm = videoStageInputProps.bpm;
    const isPlaying = videoStageInputProps.isPlaying;
    const allTracks = videoStageInputProps.allTracks;
    const videoCfg = videoStageInputProps.videoCfg;
    const track = videoStageInputProps.track;
    const canvasRef = reactApi.useRef(undefined);
    const stageRef = reactApi.useRef(undefined);
    let stateRef;
    const initialValue_2 = defaultOf();
    stateRef = (reactApi.useRef(initialValue_2));
    const patternInput = buildCellPayload(allTracks, videoCfg.SourceTrackId);
    const gw = patternInput[0] | 0;
    const gen = patternInput[2] | 0;
    const stepCol = ((gw > 0) ? (((currentStep % gw) + gw) % gw) : 0) | 0;
    stateRef.current = {
        engine: videoEngineToString(videoCfg.Engine),
        audioReactivity: videoCfg.AudioReactivity,
        pcaCoupling: videoCfg.PcaCoupling,
        feedback: videoCfg.Feedback,
        symmetry: videoCfg.Symmetry,
        speed: videoCfg.Speed,
        hueShift: videoCfg.HueShift,
        scanlines: videoCfg.Scanlines,
        bloom: videoCfg.Bloom,
        isPlaying: isPlaying,
        bpm: bpm,
        stepCol: stepCol,
        gridWidth: gw,
        gridHeight: patternInput[1],
        generation: gen,
        cells: patternInput[3],
    };
    useEffectDisposableOnce(() => {
        const matchValue = canvasRef.current;
        if (matchValue == null) {
            return {
                Dispose() {
                },
            };
        }
        else {
            const canvasEl = matchValue;
            const unmount = videoSynth.mount(canvasEl, stateRef);
            return {
                Dispose() {
                    unmount();
                },
            };
        }
    });
    const pcaSources = choose((t) => {
        if (t.Kind.tag === 0) {
            return [t.Id, t.Name];
        }
        else {
            return undefined;
        }
    }, allTracks);
    return createElement("section", createObj(ofArray([["className", "center-stage video-stage"], ["ref", (el) => {
        stageRef.current = ((el == null) ? undefined : el);
    }], (elems_9 = [createElement("div", createObj(ofArray([["className", "canvas-toolbar"], (elems_5 = [createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
    }], (elems_1 = [createElement("span", {
        className: "lcd-label",
        children: "ENGINE",
    }), createElement("select", createObj(ofArray([["id", "select-video-engine"], ["className", "lcd-select"], ["value", videoEngineToString(videoCfg.Engine)], ["onChange", (ev) => {
        const eng = videoEngineFromString(ev.target.value);
        dispatch(new Msg(18, [track.Id, (cfg) => (new VideoTrackConfig(eng, cfg.SourceTrackId, cfg.AudioReactivity, cfg.PcaCoupling, cfg.Feedback, cfg.Symmetry, cfg.Speed, cfg.HueShift, cfg.Scanlines, cfg.Bloom))]));
    }], (elems = toList(delay(() => map((eng_1) => createElement("option", {
        value: videoEngineToString(eng_1),
        children: videoEngineName(eng_1),
    }), allVideoEngines))), ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", {
        className: "toolbar-divider",
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
    }], (elems_3 = [createElement("span", {
        className: "lcd-label",
        children: "PCA SOURCE",
    }), createElement("select", createObj(ofArray([["id", "select-video-source"], ["className", "lcd-select"], ["value", defaultArg(videoCfg.SourceTrackId, "")], ["onChange", (ev_1) => {
        const v_1 = ev_1.target.value;
        const srcOpt = isNullOrWhiteSpace(v_1) ? undefined : v_1;
        dispatch(new Msg(18, [track.Id, (cfg_1) => (new VideoTrackConfig(cfg_1.Engine, srcOpt, cfg_1.AudioReactivity, cfg_1.PcaCoupling, cfg_1.Feedback, cfg_1.Symmetry, cfg_1.Speed, cfg_1.HueShift, cfg_1.Scanlines, cfg_1.Bloom))]));
    }], (elems_2 = toList(delay(() => append(singleton(createElement("option", {
        value: "",
        children: "All PCA Tracks",
    })), delay(() => collect((matchValue_2) => singleton(createElement("option", {
        value: matchValue_2[0],
        children: matchValue_2[1],
    })), pcaSources))))), ["children", reactApi.Children.toArray(Array.from(elems_2))])])))], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
        marginLeft: "auto",
    }], (elems_4 = [createElement("button", {
        id: "btn-video-record",
        className: isRecordingVideo ? "hw-btn sm active-coral" : "hw-btn sm",
        onClick: (_arg) => {
            dispatch(new Msg(19, []));
        },
        children: isRecordingVideo ? "■ Stop Video" : "● Rec Video (.webm)",
    }), createElement("button", {
        id: "btn-video-fullscreen",
        className: "hw-btn sm active-amber",
        onClick: (_arg_1) => {
            const matchValue_3 = stageRef.current;
            if (matchValue_3 == null) {
            }
            else {
                const el_1 = matchValue_3;
                videoSynth.toggleFullscreen(el_1);
            }
        },
        children: "⛶ Fullscreen VJ",
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("div", createObj(ofArray([["className", "video-viewport"], (elems_7 = [createElement("canvas", {
        id: "percadyn-video-canvas",
        className: "video-canvas",
        ref: (el_2) => {
            canvasRef.current = ((el_2 == null) ? undefined : el_2);
        },
    }), createElement("div", createObj(ofArray([["className", "video-hud"], (elems_6 = toList(delay(() => append(singleton(createElement("span", {
        className: "hud-pill",
        children: videoEngineName(videoCfg.Engine),
    })), delay(() => append(singleton(createElement("span", {
        className: "hud-pill",
        children: toText(printf("GEN %+04d"))(gen),
    })), delay(() => append(singleton(createElement("span", {
        className: "hud-pill",
        children: toText(printf("%.0f BPM"))(bpm),
    })), delay(() => (isRecordingVideo ? singleton(createElement("span", {
        className: "hud-pill hud-rec",
        children: "● REC WEBM",
    })) : empty()))))))))), ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])]))), createElement("div", createObj(ofArray([["className", "video-stage-footer"], (elems_8 = [createElement("span", {
        children: videoEngineDescription(videoCfg.Engine),
    }), createElement("span", {
        children: "60fps Audio-FFT + PCA Video Synth · Adjust parameters in Signal Rack →",
    })], ["children", reactApi.Children.toArray(Array.from(elems_8))])])))], ["children", reactApi.Children.toArray(Array.from(elems_9))])])));
}

