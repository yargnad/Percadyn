import { length, ofArray, map, isEmpty, tryFind } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { PluginFormat, VideoTrackConfig, PluginParameterDesc } from "../Percadyn.Domain/Types.js";
import { tryFind as tryFind_1, toList } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { createElement } from "react";
import { int32ToString, round, equals, createObj } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { MobileTab, Msg } from "../State.js";
import { StudioSlider, paramSlider, formatBadge } from "./Components.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { empty, map as map_1, collect, singleton, append, delay, toList as toList_1 } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { isNullOrEmpty, printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { videoEngineName } from "../Percadyn.Domain/Presets.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { FSharpRef } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { rangeDouble } from "../fable_modules/fable-library-js.4.24.0/Range.js";
import { defaultOf } from "../fable_modules/fable-library-js.4.24.0/Util.js";

function findPluginMeta(catalog, pluginId) {
    return tryFind((p) => (p.PluginId === pluginId), catalog);
}

function fxSlotCard(catalog, targetTrackId, slot, dispatch) {
    let m_1, elems_4, elems_2, elems, elems_1, elems_3;
    const metaOpt = findPluginMeta(catalog, slot.PluginId);
    const paramDescs = (metaOpt != null) ? (!isEmpty(metaOpt.Parameters) ? ((m_1 = metaOpt, m_1.Parameters)) : map((tupledArg) => {
        const k = tupledArg[0];
        const v = tupledArg[1];
        return new PluginParameterDesc(k, k, 0, max(1, v * 2), v, "");
    }, toList(slot.Params))) : map((tupledArg) => {
        const k = tupledArg[0];
        const v = tupledArg[1];
        return new PluginParameterDesc(k, k, 0, max(1, v * 2), v, "");
    }, toList(slot.Params));
    return createElement("div", createObj(ofArray([["key", slot.Id], ["className", slot.Enabled ? "rack-module" : "rack-module bypassed"], (elems_4 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_2 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems = [createElement("button", {
        className: slot.Enabled ? "hw-btn xs active-sage" : "hw-btn xs",
        title: "Bypass / Enable",
        onClick: (_arg) => {
            dispatch(new Msg(51, [targetTrackId, slot.Id]));
        },
        children: "⏻",
    }), createElement("span", {
        children: slot.Name,
        style: {
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
        },
    }), formatBadge(slot.Format)], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 2 + "px ",
    }], (elems_1 = [createElement("button", {
        className: "hw-btn xs ghost",
        title: "Move Up",
        onClick: (_arg_1) => {
            dispatch(new Msg(54, [targetTrackId, slot.Id, -1]));
        },
        children: "▲",
    }), createElement("button", {
        className: "hw-btn xs ghost",
        title: "Move Down",
        onClick: (_arg_2) => {
            dispatch(new Msg(54, [targetTrackId, slot.Id, 1]));
        },
        children: "▼",
    }), createElement("button", {
        className: "hw-btn xs ghost",
        title: "Remove FX",
        onClick: (_arg_3) => {
            dispatch(new Msg(55, [targetTrackId, slot.Id]));
        },
        children: "×",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_3 = toList_1(delay(() => append(singleton(paramSlider(toText(printf("fx-mix-%s"))(slot.Id), "Wet / Dry Mix", 0, 1, 0.01, slot.Mix, "", true, (v_1) => {
        dispatch(new Msg(52, [targetTrackId, slot.Id, v_1]));
    })), delay(() => collect((pd) => {
        const curVal = defaultArg(tryFind_1(pd.Id, slot.Params), pd.DefaultValue);
        const step = max(0.001, (pd.Max - pd.Min) / 200);
        return singleton(paramSlider(toText(printf("fx-%s-%s"))(slot.Id)(pd.Id), pd.Name, pd.Min, pd.Max, step, curVal, pd.Unit, false, (v_2) => {
            dispatch(new Msg(53, [targetTrackId, slot.Id, pd.Id, v_2]));
        }));
    }, paramDescs))))), ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])])));
}

/**
 * Right-hand Inspector Sidebar (Instrument synth/plugin + Modular FX Chain for selected Track or Master).
 */
export function inspectorView(model, selectedTrack, dispatch) {
    let elems_23, elems_1, elems, elems_22;
    return createElement("aside", createObj(ofArray([["className", equals(model.ActiveMobileTab, new MobileTab(2, [])) ? "inspector-sidebar mobile-pane-active" : "inspector-sidebar"], (elems_23 = [createElement("div", createObj(ofArray([["className", "pane-header"], (elems_1 = [createElement("span", {
        className: "pane-title",
        children: "SIGNAL RACK",
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 4 + "px ",
    }], (elems = [createElement("button", {
        id: "btn-inspect-track",
        className: !model.InspectorTargetMaster ? "hw-btn xs active-amber" : "hw-btn xs",
        onClick: (_arg) => {
            dispatch(new Msg(58, [false]));
        },
        children: "Track",
    }), createElement("button", {
        id: "btn-inspect-master",
        className: model.InspectorTargetMaster ? "hw-btn xs active-amber" : "hw-btn xs",
        onClick: (_arg_1) => {
            dispatch(new Msg(58, [true]));
        },
        children: "Master",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "inspector-scroll"], (elems_22 = toList_1(delay(() => {
        let elems_4, elems_2, elems_3, matchValue_1, elems_15, elems_13, elems_14, vcfg, elems_19, elems_17, elems_16, elems_18, inst, metaOpt, paramDescs, m_1, elems_12, elems_7, elems_6, elems_11;
        if (model.InspectorTargetMaster) {
            return append(singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_4 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_2 = [createElement("span", {
                className: "rack-module-title",
                children: "Master Bus Limiter & Aux",
            }), createElement("button", {
                className: model.Project.Master.LimiterEnabled ? "hw-btn xs active-sage" : "hw-btn xs",
                onClick: (_arg_2) => {
                    dispatch(new Msg(43, []));
                },
                children: model.Project.Master.LimiterEnabled ? "LIM ON" : "LIM OFF",
            })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_3 = [paramSlider("master-ceiling", "Limiter Ceiling", -12, 0, 0.1, model.Project.Master.LimiterCeilingDb, "dB", true, (v) => {
                dispatch(new Msg(44, [v]));
            }), paramSlider("aux-rev-decay", "Aux Reverb Decay", 0.3, 6, 0.1, model.Project.Master.AuxReverbDecay, "s", false, (v_1) => {
                dispatch(new Msg(45, [v_1]));
            })], ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))), delay(() => {
                let elems_5;
                return append(singleton(createElement("div", createObj(ofArray([["className", "fx-rack-grid"], (elems_5 = toList_1(delay(() => map_1((fx) => fxSlotCard(model.PluginCatalog, undefined, fx, dispatch), model.Project.Master.FxChain))), ["children", reactApi.Children.toArray(Array.from(elems_5))])])))), delay(() => singleton(createElement("button", {
                    id: "btn-add-master-fx",
                    className: "hw-btn",
                    style: {
                        width: 100 + "%",
                        flexShrink: 0,
                    },
                    onClick: (_arg_3) => {
                        dispatch(new Msg(94, ["__master__", false]));
                    },
                    children: "+ Add Master FX / Plugin",
                }))));
            }));
        }
        else {
            const matchValue = selectedTrack;
            if (matchValue != null) {
                const track = matchValue;
                return append((matchValue_1 = track.Kind, (matchValue_1.tag === 1) ? singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_15 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_13 = [createElement("span", {
                    className: "rack-module-title",
                    children: "Audio Input Strip",
                }), createElement("span", {
                    className: "format-tag audio",
                    children: "AUDIO",
                })], ["children", reactApi.Children.toArray(Array.from(elems_13))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_14 = [createElement("span", {
                    style: {
                        fontSize: 11.5 + "px",
                        color: "var(--text-secondary)",
                    },
                    children: "Recorded takes route directly through the insert FX chain below.",
                })], ["children", reactApi.Children.toArray(Array.from(elems_14))])])))], ["children", reactApi.Children.toArray(Array.from(elems_15))])])))) : ((matchValue_1.tag === 2) ? ((vcfg = matchValue_1.fields[0], singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_19 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_17 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems_16 = [createElement("span", {
                    className: "led-dot amber",
                }), createElement("span", {
                    children: videoEngineName(vcfg.Engine),
                })], ["children", reactApi.Children.toArray(Array.from(elems_16))])]))), createElement("span", {
                    className: "format-tag video",
                    children: "VIDEO SYNTH",
                })], ["children", reactApi.Children.toArray(Array.from(elems_17))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_18 = [paramSlider("vid-audio-react", "Audio Reactivity", 0, 2, 0.02, vcfg.AudioReactivity, "x", true, (v_5) => {
                    dispatch(new Msg(18, [track.Id, (c_1) => (new VideoTrackConfig(c_1.Engine, c_1.SourceTrackId, v_5, c_1.PcaCoupling, c_1.Feedback, c_1.Symmetry, c_1.Speed, c_1.HueShift, c_1.Scanlines, c_1.Bloom))]));
                }), paramSlider("vid-pca-couple", "PCA Coupling", 0, 2, 0.02, vcfg.PcaCoupling, "x", true, (v_6) => {
                    dispatch(new Msg(18, [track.Id, (c_2) => (new VideoTrackConfig(c_2.Engine, c_2.SourceTrackId, c_2.AudioReactivity, v_6, c_2.Feedback, c_2.Symmetry, c_2.Speed, c_2.HueShift, c_2.Scanlines, c_2.Bloom))]));
                }), paramSlider("vid-feedback", "Feedback / Trails", 0, 0.96, 0.01, vcfg.Feedback, "", false, (v_7) => {
                    dispatch(new Msg(18, [track.Id, (c_3) => (new VideoTrackConfig(c_3.Engine, c_3.SourceTrackId, c_3.AudioReactivity, c_3.PcaCoupling, v_7, c_3.Symmetry, c_3.Speed, c_3.HueShift, c_3.Scanlines, c_3.Bloom))]));
                }), paramSlider("vid-symmetry", "Symmetry Folds", 1, 16, 1, vcfg.Symmetry, "", false, (v_8) => {
                    dispatch(new Msg(18, [track.Id, (c_4) => (new VideoTrackConfig(c_4.Engine, c_4.SourceTrackId, c_4.AudioReactivity, c_4.PcaCoupling, c_4.Feedback, ~~round(v_8), c_4.Speed, c_4.HueShift, c_4.Scanlines, c_4.Bloom))]));
                }), paramSlider("vid-speed", "Warp Speed", 0.1, 3.5, 0.05, vcfg.Speed, "x", false, (v_9) => {
                    dispatch(new Msg(18, [track.Id, (c_5) => (new VideoTrackConfig(c_5.Engine, c_5.SourceTrackId, c_5.AudioReactivity, c_5.PcaCoupling, c_5.Feedback, c_5.Symmetry, v_9, c_5.HueShift, c_5.Scanlines, c_5.Bloom))]));
                }), paramSlider("vid-hue", "Hue Shift", 0, 360, 1, vcfg.HueShift, "°", false, (v_10) => {
                    dispatch(new Msg(18, [track.Id, (c_6) => (new VideoTrackConfig(c_6.Engine, c_6.SourceTrackId, c_6.AudioReactivity, c_6.PcaCoupling, c_6.Feedback, c_6.Symmetry, c_6.Speed, v_10, c_6.Scanlines, c_6.Bloom))]));
                }), paramSlider("vid-bloom", "Phosphor Bloom", 0, 1, 0.02, vcfg.Bloom, "", false, (v_11) => {
                    dispatch(new Msg(18, [track.Id, (c_7) => (new VideoTrackConfig(c_7.Engine, c_7.SourceTrackId, c_7.AudioReactivity, c_7.PcaCoupling, c_7.Feedback, c_7.Symmetry, c_7.Speed, c_7.HueShift, c_7.Scanlines, v_11))]));
                }), paramSlider("vid-scanlines", "CRT Scanlines", 0, 1, 0.02, vcfg.Scanlines, "", false, (v_12) => {
                    dispatch(new Msg(18, [track.Id, (c_8) => (new VideoTrackConfig(c_8.Engine, c_8.SourceTrackId, c_8.AudioReactivity, c_8.PcaCoupling, c_8.Feedback, c_8.Symmetry, c_8.Speed, c_8.HueShift, v_12, c_8.Bloom))]));
                })], ["children", reactApi.Children.toArray(Array.from(elems_18))])])))], ["children", reactApi.Children.toArray(Array.from(elems_19))])])))))) : ((inst = matchValue_1.fields[1], (metaOpt = findPluginMeta(model.PluginCatalog, inst.PluginId), (paramDescs = ((metaOpt != null) ? (!isEmpty(metaOpt.Parameters) ? ((m_1 = metaOpt, m_1.Parameters)) : map((tupledArg) => {
                    const k = tupledArg[0];
                    const v_2 = tupledArg[1];
                    return new PluginParameterDesc(k, k, 0, max(1, v_2 * 2), v_2, "");
                }, toList(inst.Params))) : map((tupledArg) => {
                    const k = tupledArg[0];
                    const v_2 = tupledArg[1];
                    return new PluginParameterDesc(k, k, 0, max(1, v_2 * 2), v_2, "");
                }, toList(inst.Params))), singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_12 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_7 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems_6 = [createElement("span", {
                    className: "led-dot amber",
                }), createElement("span", {
                    children: inst.Name,
                }), formatBadge(inst.Format)], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("button", {
                    id: "btn-swap-instrument",
                    className: "hw-btn xs",
                    onClick: (_arg_4) => {
                        dispatch(new Msg(94, [track.Id, true]));
                    },
                    children: "Swap",
                })], ["children", reactApi.Children.toArray(Array.from(elems_7))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_11 = toList_1(delay(() => {
                    let elems_10, elems_8, elems_9;
                    return append(equals(inst.Format, new PluginFormat(7, [])) ? singleton(createElement("div", createObj(ofArray([["style", {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8 + "px ",
                    }], (elems_10 = [createElement("span", {
                        className: "lcd-label",
                        children: "MIDI CH",
                    }), createElement("select", createObj(ofArray([["className", "lcd-select"], ["value", int32ToString(inst.MidiChannel)], ["onChange", (ev) => {
                        let matchValue_2;
                        let outArg = 0;
                        matchValue_2 = [tryParse(ev.target.value, 511, false, 32, new FSharpRef(() => outArg, (v_3) => {
                            outArg = (v_3 | 0);
                        })), outArg];
                        if (matchValue_2[0]) {
                            dispatch(new Msg(49, [track.Id, matchValue_2[1]]));
                        }
                    }], (elems_8 = toList_1(delay(() => map_1((ch) => createElement("option", {
                        value: int32ToString(ch),
                        children: toText(printf("Ch %d"))(ch),
                    }), rangeDouble(1, 1, 16)))), ["children", reactApi.Children.toArray(Array.from(elems_8))])]))), createElement("select", createObj(ofArray([["className", "lcd-select"], ["value", defaultArg(inst.MidiOutputId, "")], ["onChange", (ev_1) => {
                        const s_1 = ev_1.target.value;
                        dispatch(new Msg(50, [track.Id, isNullOrEmpty(s_1) ? undefined : s_1]));
                    }], (elems_9 = toList_1(delay(() => append(singleton(createElement("option", {
                        value: "",
                        children: "Auto MIDI Port",
                    })), delay(() => collect((matchValue_3) => singleton(createElement("option", {
                        value: matchValue_3[0],
                        children: matchValue_3[1],
                    })), model.MidiOutputs))))), ["children", reactApi.Children.toArray(Array.from(elems_9))])])))], ["children", reactApi.Children.toArray(Array.from(elems_10))])])))) : empty(), delay(() => collect((pd) => {
                        const curVal = defaultArg(tryFind_1(pd.Id, inst.Params), pd.DefaultValue);
                        const step = max(0.001, (pd.Max - pd.Min) / 200);
                        return singleton(paramSlider(toText(printf("inst-%s-%s"))(track.Id)(pd.Id), pd.Name, pd.Min, pd.Max, step, curVal, pd.Unit, true, (v_4) => {
                            dispatch(new Msg(48, [track.Id, pd.Id, v_4]));
                        }));
                    }, paramDescs)));
                })), ["children", reactApi.Children.toArray(Array.from(elems_11))])])))], ["children", reactApi.Children.toArray(Array.from(elems_12))])])))))))))), delay(() => {
                    let elems_20, arg_3;
                    return append(singleton(createElement("div", createObj(ofArray([["style", {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginTop: 4,
                    }], (elems_20 = [createElement("span", {
                        className: "pane-title",
                        children: (arg_3 = (length(track.FxChain) | 0), toText(printf("FX CHAIN (%d)"))(arg_3)),
                    }), createElement("button", {
                        id: "btn-add-track-fx",
                        className: "hw-btn xs active-sage",
                        onClick: (_arg_5) => {
                            dispatch(new Msg(94, [track.Id, false]));
                        },
                        children: "+ Add FX / Plugin",
                    })], ["children", reactApi.Children.toArray(Array.from(elems_20))])])))), delay(() => {
                        let elems_21;
                        return singleton(createElement("div", createObj(ofArray([["className", "fx-rack-grid"], (elems_21 = toList_1(delay(() => map_1((fx_1) => fxSlotCard(model.PluginCatalog, track.Id, fx_1, dispatch), track.FxChain))), ["children", reactApi.Children.toArray(Array.from(elems_21))])]))));
                    }));
                }));
            }
            else {
                return singleton(defaultOf());
            }
        }
    })), ["children", reactApi.Children.toArray(Array.from(elems_22))])])))], ["children", reactApi.Children.toArray(Array.from(elems_23))])])));
}

/**
 * Bottom Studio Mixing Console (full console on Desktop/4K; full-height tab pane on Phone/Tablet).
 */
export function mixerDockView(model, dispatch) {
    let elems_25, elems, elems_24;
    const isMobileMixer = equals(model.ActiveMobileTab, new MobileTab(3, []));
    if (!model.ShowMixer && !isMobileMixer) {
        return defaultOf();
    }
    else {
        return createElement("section", createObj(ofArray([["className", isMobileMixer ? "mixer-dock mobile-pane-active" : "mixer-dock"], (elems_25 = [createElement("div", createObj(ofArray([["className", "pane-header"], ["style", {
            padding: ((5 + "px ") + 12) + "px",
        }], (elems = [createElement("span", {
            className: "pane-title",
            children: "STUDIO MIXER CONSOLE",
        }), createElement("button", {
            id: "btn-hide-mixer",
            className: "hw-btn xs ghost desktop-up",
            onClick: (_arg) => {
                dispatch(new Msg(57, []));
            },
            children: "Hide Mixer ▾",
        })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "mixer-channels"], (elems_24 = toList_1(delay(() => append(collect((t) => {
            let elems_13, elems_1, elems_11, elems_2, elems_10, elems_4, elems_3, elems_6, elems_5, arg_2, arg_3, elems_9, elems_7, elems_8, elems_12;
            const lvl = defaultArg(tryFind_1(t.Id, model.TrackLevels), 0);
            return singleton(createElement("div", createObj(ofArray([["key", t.Id], ["className", "mixer-strip"], ["style", {
                borderTop: (((2 + "px ") + "solid") + " ") + t.Color,
            }], (elems_13 = [createElement("div", createObj(ofArray([["style", {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 4 + "px ",
            }], (elems_1 = [createElement("span", {
                className: "mixer-strip-name",
                children: t.Name,
            }), createElement("span", {
                style: {
                    fontFamily: "var(--font-mono)",
                    fontSize: 9.5 + "px",
                    color: "var(--text-muted)",
                    whiteSpace: "nowrap",
                },
                children: toText(printf("%.1fdB"))(t.Mixer.VolumeDb),
            })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "fader-meter-wrap"], (elems_11 = [createElement("div", createObj(ofArray([["className", "v-meter"], (elems_2 = [createElement("div", {
                className: "v-meter-fill",
                style: {
                    height: min(100, lvl * 100) + "%",
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], (elems_10 = [createElement("div", createObj(ofArray([["className", "param-row"], (elems_4 = [createElement("div", createObj(ofArray([["className", "param-row-head"], (elems_3 = [createElement("span", {
                children: "VOL",
            })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement(StudioSlider, {
                id: toText(printf("mix-vol-%s"))(t.Id),
                minVal: -60,
                maxVal: 6,
                stepVal: 0.5,
                value: t.Mixer.VolumeDb,
                accentAmber: true,
                title: "Track Volume",
                onChange: (v) => {
                    dispatch(new Msg(34, [t.Id, v]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "param-row"], (elems_6 = [createElement("div", createObj(ofArray([["className", "param-row-head"], (elems_5 = [createElement("span", {
                children: "PAN",
            }), createElement("span", {
                children: (Math.abs(t.Mixer.Pan) < 0.05) ? "C" : ((t.Mixer.Pan < 0) ? ((arg_2 = (Math.abs(t.Mixer.Pan) * 100), toText(printf("L%.0f"))(arg_2))) : ((arg_3 = (t.Mixer.Pan * 100), toText(printf("R%.0f"))(arg_3)))),
            })], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement(StudioSlider, {
                id: toText(printf("mix-pan-%s"))(t.Id),
                minVal: -1,
                maxVal: 1,
                stepVal: 0.05,
                value: t.Mixer.Pan,
                accentAmber: false,
                title: "Track Pan",
                onChange: (v_1) => {
                    dispatch(new Msg(35, [t.Id, v_1]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("div", createObj(ofArray([["style", {
                display: "flex",
                gap: 6 + "px ",
            }], (elems_9 = [createElement("div", createObj(ofArray([["style", {
                flexGrow: 1,
            }], (elems_7 = [createElement(StudioSlider, {
                id: toText(printf("mix-rev-%s"))(t.Id),
                minVal: 0,
                maxVal: 1,
                stepVal: 0.02,
                value: t.Mixer.SendReverb,
                accentAmber: false,
                title: "Reverb Send",
                onChange: (v_2) => {
                    dispatch(new Msg(40, [t.Id, v_2]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_7))])]))), createElement("div", createObj(ofArray([["style", {
                flexGrow: 1,
            }], (elems_8 = [createElement(StudioSlider, {
                id: toText(printf("mix-del-%s"))(t.Id),
                minVal: 0,
                maxVal: 1,
                stepVal: 0.02,
                value: t.Mixer.SendDelay,
                accentAmber: false,
                title: "Delay Send",
                onChange: (v_3) => {
                    dispatch(new Msg(41, [t.Id, v_3]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_8))])])))], ["children", reactApi.Children.toArray(Array.from(elems_9))])])))], ["children", reactApi.Children.toArray(Array.from(elems_10))])])))], ["children", reactApi.Children.toArray(Array.from(elems_11))])]))), createElement("div", createObj(ofArray([["className", "msr-row"], (elems_12 = [createElement("button", {
                className: t.Mixer.Mute ? "msr-btn mute-on" : "msr-btn",
                onClick: (_arg_1) => {
                    dispatch(new Msg(36, [t.Id]));
                },
                children: "M",
            }), createElement("button", {
                className: t.Mixer.Solo ? "msr-btn solo-on" : "msr-btn",
                onClick: (_arg_2) => {
                    dispatch(new Msg(37, [t.Id]));
                },
                children: "S",
            }), createElement("button", {
                className: t.Mixer.RecordArm ? "msr-btn arm-on" : "msr-btn",
                onClick: (_arg_3) => {
                    dispatch(new Msg(38, [t.Id]));
                },
                children: "R",
            }), createElement("span", {
                style: {
                    fontFamily: "var(--font-mono)",
                    fontSize: 9 + "px",
                    color: "var(--text-muted)",
                    marginLeft: "auto",
                },
                children: "REV/DEL",
            })], ["children", reactApi.Children.toArray(Array.from(elems_12))])])))], ["children", reactApi.Children.toArray(Array.from(elems_13))])]))));
        }, model.Project.Tracks), delay(() => {
            let elems_18, elems_14, elems_17, elems_16, elems_15;
            return append(singleton(createElement("div", createObj(ofArray([["className", "mixer-strip aux desktop-up"], (elems_18 = [createElement("div", createObj(ofArray([["style", {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
            }], (elems_14 = [createElement("span", {
                className: "mixer-strip-name",
                style: {
                    color: "var(--steel)",
                },
                children: "AUX BUS",
            }), createElement("span", {
                className: "format-tag wam2",
                children: "SEND",
            })], ["children", reactApi.Children.toArray(Array.from(elems_14))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], ["style", {
                justifyContent: "center",
                gap: 8 + "px ",
            }], (elems_17 = [paramSlider("aux-strip-rev", "Hall Decay", 0.3, 6, 0.1, model.Project.Master.AuxReverbDecay, "s", false, (v_4) => {
                dispatch(new Msg(45, [v_4]));
            }), createElement("div", createObj(ofArray([["style", {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 6 + "px ",
            }], (elems_16 = [createElement("span", {
                className: "lcd-label",
                children: "DELAY",
            }), createElement("select", createObj(ofArray([["className", "lcd-select"], ["value", model.Project.Master.AuxDelayDivision], ["onChange", (ev) => {
                dispatch(new Msg(46, [ev.target.value]));
            }], (elems_15 = toList_1(delay(() => map_1((d) => createElement("option", {
                value: d,
                children: d,
            }), ["1/4", "1/8", "1/8D", "1/16", "3/16"]))), ["children", reactApi.Children.toArray(Array.from(elems_15))])])))], ["children", reactApi.Children.toArray(Array.from(elems_16))])])))], ["children", reactApi.Children.toArray(Array.from(elems_17))])])))], ["children", reactApi.Children.toArray(Array.from(elems_18))])])))), delay(() => {
                let elems_23, elems_19, elems_22, elems_20, elems_21, arg_9;
                return singleton(createElement("div", createObj(ofArray([["className", "mixer-strip master"], (elems_23 = [createElement("div", createObj(ofArray([["style", {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }], (elems_19 = [createElement("span", {
                    className: "mixer-strip-name",
                    style: {
                        color: "var(--amber)",
                    },
                    children: "MASTER BUS",
                }), createElement("span", {
                    style: {
                        fontFamily: "var(--font-mono)",
                        fontSize: 10 + "px",
                        color: "var(--amber)",
                    },
                    children: toText(printf("%.1fdB"))(model.Project.Master.VolumeDb),
                })], ["children", reactApi.Children.toArray(Array.from(elems_19))])]))), createElement("div", createObj(ofArray([["className", "fader-meter-wrap"], (elems_22 = [createElement("div", createObj(ofArray([["className", "v-meter"], (elems_20 = [createElement("div", {
                    className: "v-meter-fill",
                    style: {
                        height: min(100, model.MasterLevel * 100) + "%",
                    },
                })], ["children", reactApi.Children.toArray(Array.from(elems_20))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], (elems_21 = [createElement(StudioSlider, {
                    id: "master-volume-slider",
                    minVal: -60,
                    maxVal: 6,
                    stepVal: 0.5,
                    value: model.Project.Master.VolumeDb,
                    accentAmber: true,
                    title: "Master Volume",
                    onChange: (v_5) => {
                        dispatch(new Msg(42, [v_5]));
                    },
                }), createElement("button", {
                    className: model.Project.Master.LimiterEnabled ? "hw-btn xs active-sage" : "hw-btn xs",
                    onClick: (_arg_4) => {
                        dispatch(new Msg(43, []));
                    },
                    children: toText(printf("Limiter %.1fdB"))(model.Project.Master.LimiterCeilingDb),
                }), createElement("button", {
                    className: "hw-btn xs",
                    onClick: (_arg_5) => {
                        dispatch(new Msg(58, [true]));
                    },
                    children: (arg_9 = (length(model.Project.Master.FxChain) | 0), toText(printf("Master FX (%d)"))(arg_9)),
                })], ["children", reactApi.Children.toArray(Array.from(elems_21))])])))], ["children", reactApi.Children.toArray(Array.from(elems_22))])])))], ["children", reactApi.Children.toArray(Array.from(elems_23))])]))));
            }));
        })))), ["children", reactApi.Children.toArray(Array.from(elems_24))])])))], ["children", reactApi.Children.toArray(Array.from(elems_25))])])));
    }
}

