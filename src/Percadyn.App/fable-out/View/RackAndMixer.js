import { length, filter, ofArray, map, isEmpty, tryFind } from "../fable_modules/fable-library-js.4.24.0/List.js";
import { min, max } from "../fable_modules/fable-library-js.4.24.0/Double.js";
import { VideoMasterConfig, PluginFormat, VideoBus, VideoTrackConfig, PluginParameterDesc } from "../Percadyn.Domain/Types.js";
import { tryFind as tryFind_1, toList } from "../fable_modules/fable-library-js.4.24.0/Map.js";
import { createElement } from "react";
import * as react from "react";
import { round, int32ToString, equals, createObj } from "../fable_modules/fable-library-js.4.24.0/Util.js";
import { MobileTab, Msg } from "../State.js";
import { StudioSlider, paramSlider, formatBadge } from "./Components.js";
import { reactApi } from "../fable_modules/Feliz.2.9.0/Interop.fs.js";
import { empty, map as map_1, collect, singleton, append, delay, toList as toList_1 } from "../fable_modules/fable-library-js.4.24.0/Seq.js";
import { isNullOrEmpty, isNullOrWhiteSpace, printf, toText } from "../fable_modules/fable-library-js.4.24.0/String.js";
import { bind, defaultArg } from "../fable_modules/fable-library-js.4.24.0/Option.js";
import { tryParse } from "../fable_modules/fable-library-js.4.24.0/Int32.js";
import { FSharpRef } from "../fable_modules/fable-library-js.4.24.0/Types.js";
import { blendModeFromString, blendModeToString } from "../Percadyn.Domain/ProjectCodec.js";
import { videoEngineName, allBlendModes } from "../Percadyn.Domain/Presets.js";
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
            dispatch(new Msg(68, [targetTrackId, slot.Id]));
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
            dispatch(new Msg(71, [targetTrackId, slot.Id, -1]));
        },
        children: "▲",
    }), createElement("button", {
        className: "hw-btn xs ghost",
        title: "Move Down",
        onClick: (_arg_2) => {
            dispatch(new Msg(71, [targetTrackId, slot.Id, 1]));
        },
        children: "▼",
    }), createElement("button", {
        className: "hw-btn xs ghost",
        title: "Remove FX",
        onClick: (_arg_3) => {
            dispatch(new Msg(72, [targetTrackId, slot.Id]));
        },
        children: "×",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_3 = toList_1(delay(() => append(singleton(paramSlider(toText(printf("fx-mix-%s"))(slot.Id), "Wet / Dry Mix", 0, 1, 0.01, slot.Mix, "", true, (v_1) => {
        dispatch(new Msg(69, [targetTrackId, slot.Id, v_1]));
    })), delay(() => collect((pd) => {
        const curVal = defaultArg(tryFind_1(pd.Id, slot.Params), pd.DefaultValue);
        const step = max(0.001, (pd.Max - pd.Min) / 200);
        return singleton(paramSlider(toText(printf("fx-%s-%s"))(slot.Id)(pd.Id), pd.Name, pd.Min, pd.Max, step, curVal, pd.Unit, false, (v_2) => {
            dispatch(new Msg(70, [targetTrackId, slot.Id, pd.Id, v_2]));
        }));
    }, paramDescs))))), ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])])));
}

function groupBusInspector(model, grp, dispatch) {
    let elems_5, elems_2, elems, elems_1, elems_4, elems_3, arg_1, arg_2, arg_3, arg_4, elems_11, elems_6, elems_10, elems_12, arg_8, elems_13;
    const members = filter((t) => equals(t.GroupId, grp.Id), model.Project.Tracks);
    const audioMembers = filter((t_1) => {
        if (t_1.Kind.tag === 2) {
            return false;
        }
        else {
            return true;
        }
    }, members);
    const videoMembers = filter((t_2) => {
        if (t_2.Kind.tag === 2) {
            return true;
        }
        else {
            return false;
        }
    }, members);
    const fxTarget = "__group__:" + grp.Id;
    const xs_31 = [createElement("div", createObj(ofArray([["className", "rack-module"], ["style", {
        borderTop: (((2 + "px ") + "solid") + " ") + grp.Color,
    }], (elems_5 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_2 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems = [createElement("span", {
        className: "led-dot sage",
    }), createElement("span", {
        children: grp.Name,
    }), createElement("span", {
        className: "format-tag video",
        children: "BUS GROUP",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 4 + "px ",
    }], (elems_1 = [createElement("button", {
        className: grp.Mute ? "msr-btn mute-on" : "msr-btn",
        onClick: (_arg) => {
            dispatch(new Msg(25, [grp.Id]));
        },
        children: "M",
    }), createElement("button", {
        className: grp.Solo ? "msr-btn solo-on" : "msr-btn",
        onClick: (_arg_1) => {
            dispatch(new Msg(26, [grp.Id]));
        },
        children: "S",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_4 = [createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        gap: 6 + "px ",
    }], (elems_3 = [createElement("span", {
        className: "lcd-label",
        children: "NAME",
    }), createElement("input", {
        id: "input-group-name",
        className: "field-input",
        value: grp.Name,
        onChange: (ev) => {
            dispatch(new Msg(31, [grp.Id, ev.target.value]));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), paramSlider(toText(printf("grp-vol-%s"))(grp.Id), "Bus Volume", -60, 12, 0.5, grp.VolumeDb, "dB", true, (v) => {
        dispatch(new Msg(27, [grp.Id, v]));
    }), createElement("span", {
        style: {
            fontSize: 11 + "px",
            color: "var(--text-secondary)",
        },
        children: (arg_1 = (length(audioMembers) | 0), (arg_2 = ((length(audioMembers) === 1) ? "" : "s"), (arg_3 = (length(videoMembers) | 0), (arg_4 = ((length(videoMembers) === 1) ? "" : "s"), toText(printf("%d audio/PCA subtrack%s → shared FX bus · %d video subtrack%s"))(arg_1)(arg_2)(arg_3)(arg_4))))),
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("div", createObj(ofArray([["className", "rack-module"], (elems_11 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_6 = [createElement("span", {
        className: "rack-module-title",
        children: "Video Auto-Crossfade (OBS)",
    }), createElement("button", {
        id: "btn-group-auto-crossfade",
        className: grp.AutoCrossfadeVideo ? "hw-btn xs active-sage" : "hw-btn xs",
        onClick: (_arg_2) => {
            dispatch(new Msg(28, [grp.Id, !grp.AutoCrossfadeVideo]));
        },
        children: grp.AutoCrossfadeVideo ? "● AUTO ON" : "○ AUTO OFF",
    })], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_10 = toList_1(delay(() => {
        let elems_8, elems_7;
        return append(singleton(createElement("div", createObj(ofArray([["style", {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8 + "px ",
        }], (elems_8 = [createElement("span", {
            className: "lcd-label",
            children: "SWITCH EVERY",
        }), createElement("select", createObj(ofArray([["id", "select-group-xf-bars"], ["className", "lcd-select"], ["value", int32ToString(grp.CrossfadeBars)], ["onChange", (ev_1) => {
            let matchValue_2;
            let outArg = 0;
            matchValue_2 = [tryParse(ev_1.target.value, 511, false, 32, new FSharpRef(() => outArg, (v_1) => {
                outArg = (v_1 | 0);
            })), outArg];
            if (matchValue_2[0]) {
                dispatch(new Msg(29, [grp.Id, matchValue_2[1]]));
            }
        }], (elems_7 = toList_1(delay(() => map_1((b_1) => {
            let arg_6;
            return createElement("option", {
                value: int32ToString(b_1),
                children: (arg_6 = ((b_1 === 1) ? "" : "s"), toText(printf("%d Bar%s"))(b_1)(arg_6)),
            });
        }, [1, 2, 4, 8, 16]))), ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])])))), delay(() => append(singleton(paramSlider(toText(printf("grp-xf-dur-%s"))(grp.Id), "Crossfade Duration", 0.15, 6, 0.05, grp.CrossfadeDurationSec, "s", false, (v_2) => {
            dispatch(new Msg(30, [grp.Id, v_2]));
        })), delay(() => {
            let elems_9;
            return !isEmpty(videoMembers) ? singleton(createElement("div", createObj(ofArray([["style", {
                display: "flex",
                flexWrap: "wrap",
                gap: 5 + "px ",
            }], (elems_9 = toList_1(delay(() => collect((vm) => singleton(createElement("button", {
                key: vm.Id,
                className: equals(model.Project.VideoMaster.ActiveSceneTrackId, vm.Id) ? "hw-btn xs active-amber" : "hw-btn xs",
                onClick: (_arg_3) => {
                    dispatch(new Msg(35, [vm.Id]));
                },
                children: "▶ " + vm.Name,
            })), videoMembers))), ["children", reactApi.Children.toArray(Array.from(elems_9))])])))) : singleton(createElement("span", {
                style: {
                    fontSize: 11 + "px",
                    color: "var(--text-muted)",
                },
                children: "Assign 2+ Video tracks to this group to auto-transition smoothly on bar boundaries.",
            }));
        }))));
    })), ["children", reactApi.Children.toArray(Array.from(elems_10))])])))], ["children", reactApi.Children.toArray(Array.from(elems_11))])]))), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 4,
    }], (elems_12 = [createElement("span", {
        className: "pane-title",
        children: (arg_8 = (length(grp.FxChain) | 0), toText(printf("SHARED GROUP FX (%d)"))(arg_8)),
    }), createElement("button", {
        id: "btn-add-group-fx",
        className: "hw-btn xs active-sage",
        onClick: (_arg_4) => {
            dispatch(new Msg(111, ["__group__:" + grp.Id, false]));
        },
        children: "+ Add Group FX",
    })], ["children", reactApi.Children.toArray(Array.from(elems_12))])]))), createElement("div", createObj(ofArray([["className", "fx-rack-grid"], (elems_13 = toList_1(delay(() => {
        let value_140;
        return isEmpty(grp.FxChain) ? singleton(createElement("div", createObj(ofArray([["style", {
            fontSize: 11 + "px",
            color: "var(--text-muted)",
            padding: ((6 + "px ") + 2) + "px",
        }], (value_140 = "No shared bus inserts yet. Add a Compressor, Reverb, Saturation, or VST3/CLAP plugin to process all audio/PCA subtracks in this group together.", ["children", value_140])])))) : map_1((fx) => fxSlotCard(model.PluginCatalog, fxTarget, fx, dispatch), grp.FxChain);
    })), ["children", reactApi.Children.toArray(Array.from(elems_13))])])))];
    return react.createElement(react.Fragment, {}, ...xs_31);
}

/**
 * Right-hand Inspector Sidebar (Instrument/Video Synth, Shared Group Bus FX, or Master Bus).
 */
export function inspectorView(model, selectedTrack, dispatch) {
    let elems_33, elems_1, elems, elems_32;
    const selectedGroup = bind((gid) => tryFind((g) => (g.Id === gid), model.Project.Groups), model.SelectedGroupId);
    return createElement("aside", createObj(ofArray([["className", equals(model.ActiveMobileTab, new MobileTab(2, [])) ? "inspector-sidebar mobile-pane-active" : "inspector-sidebar"], (elems_33 = [createElement("div", createObj(ofArray([["className", "pane-header"], (elems_1 = [createElement("span", {
        className: "pane-title",
        children: "SIGNAL RACK",
    }), createElement("div", createObj(ofArray([["style", {
        display: "flex",
        gap: 4 + "px ",
    }], (elems = toList_1(delay(() => append(singleton(createElement("button", {
        id: "btn-inspect-track",
        className: (!model.InspectorTargetMaster && (selectedGroup == null)) ? "hw-btn xs active-amber" : "hw-btn xs",
        onClick: (_arg) => {
            dispatch(new Msg(75, [false]));
            if (selectedGroup != null) {
                dispatch(new Msg(14, [model.SelectedTrackId]));
            }
        },
        children: "Track",
    })), delay(() => append((selectedGroup != null) ? singleton(createElement("button", {
        id: "btn-inspect-group",
        className: !model.InspectorTargetMaster ? "hw-btn xs active-sage" : "hw-btn xs",
        onClick: (_arg_1) => {
            dispatch(new Msg(75, [false]));
        },
        children: "Group",
    })) : empty(), delay(() => singleton(createElement("button", {
        id: "btn-inspect-master",
        className: model.InspectorTargetMaster ? "hw-btn xs active-amber" : "hw-btn xs",
        onClick: (_arg_2) => {
            dispatch(new Msg(75, [true]));
        },
        children: "Master",
    })))))))), ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "inspector-scroll"], (elems_32 = toList_1(delay(() => {
        let elems_4, elems_2, elems_3, elems_7, elems_6;
        if (model.InspectorTargetMaster) {
            return append(singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_4 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_2 = [createElement("span", {
                className: "rack-module-title",
                children: "Master Bus Limiter & Aux",
            }), createElement("button", {
                className: model.Project.Master.LimiterEnabled ? "hw-btn xs active-sage" : "hw-btn xs",
                onClick: (_arg_3) => {
                    dispatch(new Msg(60, []));
                },
                children: model.Project.Master.LimiterEnabled ? "LIM ON" : "LIM OFF",
            })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_3 = [paramSlider("master-ceiling", "Limiter Ceiling", -12, 0, 0.1, model.Project.Master.LimiterCeilingDb, "dB", true, (v) => {
                dispatch(new Msg(61, [v]));
            }), paramSlider("aux-rev-decay", "Aux Reverb Decay", 0.3, 6, 0.1, model.Project.Master.AuxReverbDecay, "s", false, (v_1) => {
                dispatch(new Msg(62, [v_1]));
            })], ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))), delay(() => {
                let elems_5;
                return append(singleton(createElement("div", createObj(ofArray([["className", "fx-rack-grid"], (elems_5 = toList_1(delay(() => map_1((fx) => fxSlotCard(model.PluginCatalog, undefined, fx, dispatch), model.Project.Master.FxChain))), ["children", reactApi.Children.toArray(Array.from(elems_5))])])))), delay(() => singleton(createElement("button", {
                    id: "btn-add-master-fx",
                    className: "hw-btn",
                    style: {
                        width: 100 + "%",
                        flexShrink: 0,
                    },
                    onClick: (_arg_4) => {
                        dispatch(new Msg(111, ["__master__", false]));
                    },
                    children: "+ Add Master FX / Plugin",
                }))));
            }));
        }
        else {
            const matchValue = selectedGroup;
            if (matchValue == null) {
                const matchValue_1 = selectedTrack;
                if (matchValue_1 != null) {
                    const track = matchValue_1;
                    return append(singleton(createElement("div", createObj(ofArray([["className", "group-assign-bar"], (elems_7 = [createElement("span", {
                        className: "lcd-label",
                        children: "GROUP BUS",
                    }), createElement("select", createObj(ofArray([["id", "select-track-group"], ["className", "lcd-select"], ["style", {
                        flexGrow: 1,
                    }], ["value", defaultArg(track.GroupId, "")], ["onChange", (ev) => {
                        const v_2 = ev.target.value;
                        dispatch(new Msg(32, [track.Id, isNullOrWhiteSpace(v_2) ? undefined : v_2]));
                    }], (elems_6 = toList_1(delay(() => append(singleton(createElement("option", {
                        value: "",
                        children: "None (Direct Master)",
                    })), delay(() => map_1((g_1) => createElement("option", {
                        value: g_1.Id,
                        children: "Bus · " + g_1.Name,
                    }), model.Project.Groups))))), ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])))), delay(() => {
                        let matchValue_2, elems_17, elems_15, elems_16, vcfg, xs_60, elems_25, elems_19, elems_18, elems_24, elems_21, elems_20, elems_23, elems_22, elems_29, elems_27, elems_26, elems_28, inst, metaOpt, paramDescs, m_1, elems_14, elems_9, elems_8, elems_13;
                        return append((matchValue_2 = track.Kind, (matchValue_2.tag === 1) ? singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_17 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_15 = [createElement("span", {
                            className: "rack-module-title",
                            children: "Audio Input Strip",
                        }), createElement("span", {
                            className: "format-tag audio",
                            children: "AUDIO",
                        })], ["children", reactApi.Children.toArray(Array.from(elems_15))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_16 = [createElement("span", {
                            style: {
                                fontSize: 11.5 + "px",
                                color: "var(--text-secondary)",
                            },
                            children: "Recorded takes route through the insert FX chain below and into your assigned Group Bus or Master.",
                        })], ["children", reactApi.Children.toArray(Array.from(elems_16))])])))], ["children", reactApi.Children.toArray(Array.from(elems_17))])])))) : ((matchValue_2.tag === 2) ? ((vcfg = matchValue_2.fields[0], singleton((xs_60 = [createElement("div", createObj(ofArray([["className", "rack-module"], (elems_25 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_19 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems_18 = [createElement("span", {
                            className: "led-dot sage",
                        }), createElement("span", {
                            children: "GPU Compositor & FX",
                        })], ["children", reactApi.Children.toArray(Array.from(elems_18))])]))), createElement("span", {
                            className: "format-tag video",
                            children: "WEBGL2",
                        })], ["children", reactApi.Children.toArray(Array.from(elems_19))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_24 = [createElement("div", createObj(ofArray([["style", {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 6 + "px ",
                        }], (elems_21 = [createElement("span", {
                            className: "lcd-label",
                            children: "VJ BUS",
                        }), createElement("div", createObj(ofArray([["style", {
                            display: "flex",
                            gap: 4 + "px ",
                        }], (elems_20 = toList_1(delay(() => collect((matchValue_5) => {
                            const label = matchValue_5[1];
                            const busVal = matchValue_5[0];
                            return singleton(createElement("button", {
                                key: label,
                                className: equals(vcfg.Bus, busVal) ? "hw-btn xs active-amber" : "hw-btn xs",
                                onClick: (_arg_6) => {
                                    dispatch(new Msg(33, [track.Id, (c_1) => (new VideoTrackConfig(c_1.Engine, c_1.SourceTrackId, c_1.AudioReactivity, c_1.PcaCoupling, c_1.Feedback, c_1.Symmetry, c_1.Speed, c_1.HueShift, c_1.Scanlines, c_1.Bloom, c_1.Opacity, c_1.BlendMode, busVal, c_1.ChromaSplit, c_1.Glitch))]));
                                },
                                children: label,
                            }));
                        }, [[new VideoBus(0, []), "Deck A"], [new VideoBus(1, []), "Deck B"], [new VideoBus(2, []), "Overlay"]]))), ["children", reactApi.Children.toArray(Array.from(elems_20))])])))], ["children", reactApi.Children.toArray(Array.from(elems_21))])]))), createElement("div", createObj(ofArray([["style", {
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 6 + "px ",
                        }], (elems_23 = [createElement("span", {
                            className: "lcd-label",
                            children: "BLEND MODE",
                        }), createElement("select", createObj(ofArray([["id", "select-video-blend"], ["className", "lcd-select"], ["value", blendModeToString(vcfg.BlendMode)], ["onChange", (ev_3) => {
                            const bm = blendModeFromString(ev_3.target.value);
                            dispatch(new Msg(33, [track.Id, (c_2) => (new VideoTrackConfig(c_2.Engine, c_2.SourceTrackId, c_2.AudioReactivity, c_2.PcaCoupling, c_2.Feedback, c_2.Symmetry, c_2.Speed, c_2.HueShift, c_2.Scanlines, c_2.Bloom, c_2.Opacity, bm, c_2.Bus, c_2.ChromaSplit, c_2.Glitch))]));
                        }], (elems_22 = toList_1(delay(() => collect((bm_1) => {
                            const s_2 = blendModeToString(bm_1);
                            return singleton(createElement("option", {
                                value: s_2,
                                children: s_2,
                            }));
                        }, allBlendModes))), ["children", reactApi.Children.toArray(Array.from(elems_22))])])))], ["children", reactApi.Children.toArray(Array.from(elems_23))])]))), paramSlider("vid-opacity", "Layer Opacity", 0, 1, 0.01, vcfg.Opacity, "", true, (v_7) => {
                            dispatch(new Msg(33, [track.Id, (c_3) => (new VideoTrackConfig(c_3.Engine, c_3.SourceTrackId, c_3.AudioReactivity, c_3.PcaCoupling, c_3.Feedback, c_3.Symmetry, c_3.Speed, c_3.HueShift, c_3.Scanlines, c_3.Bloom, v_7, c_3.BlendMode, c_3.Bus, c_3.ChromaSplit, c_3.Glitch))]));
                        }), paramSlider("vid-chroma", "Chroma Split (RGB)", 0, 1, 0.01, vcfg.ChromaSplit, "", false, (v_8) => {
                            dispatch(new Msg(33, [track.Id, (c_4) => (new VideoTrackConfig(c_4.Engine, c_4.SourceTrackId, c_4.AudioReactivity, c_4.PcaCoupling, c_4.Feedback, c_4.Symmetry, c_4.Speed, c_4.HueShift, c_4.Scanlines, c_4.Bloom, c_4.Opacity, c_4.BlendMode, c_4.Bus, v_8, c_4.Glitch))]));
                        }), paramSlider("vid-glitch", "Beat Glitch FX", 0, 1, 0.01, vcfg.Glitch, "", false, (v_9) => {
                            dispatch(new Msg(33, [track.Id, (c_5) => (new VideoTrackConfig(c_5.Engine, c_5.SourceTrackId, c_5.AudioReactivity, c_5.PcaCoupling, c_5.Feedback, c_5.Symmetry, c_5.Speed, c_5.HueShift, c_5.Scanlines, c_5.Bloom, c_5.Opacity, c_5.BlendMode, c_5.Bus, c_5.ChromaSplit, v_9))]));
                        })], ["children", reactApi.Children.toArray(Array.from(elems_24))])])))], ["children", reactApi.Children.toArray(Array.from(elems_25))])]))), createElement("div", createObj(ofArray([["className", "rack-module"], (elems_29 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_27 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems_26 = [createElement("span", {
                            className: "led-dot amber",
                        }), createElement("span", {
                            children: videoEngineName(vcfg.Engine),
                        })], ["children", reactApi.Children.toArray(Array.from(elems_26))])]))), createElement("span", {
                            className: "format-tag video",
                            children: "SHADER",
                        })], ["children", reactApi.Children.toArray(Array.from(elems_27))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_28 = [paramSlider("vid-audio-react", "Audio Reactivity", 0, 2, 0.02, vcfg.AudioReactivity, "x", true, (v_10) => {
                            dispatch(new Msg(33, [track.Id, (c_6) => (new VideoTrackConfig(c_6.Engine, c_6.SourceTrackId, v_10, c_6.PcaCoupling, c_6.Feedback, c_6.Symmetry, c_6.Speed, c_6.HueShift, c_6.Scanlines, c_6.Bloom, c_6.Opacity, c_6.BlendMode, c_6.Bus, c_6.ChromaSplit, c_6.Glitch))]));
                        }), paramSlider("vid-pca-couple", "PCA Coupling", 0, 2, 0.02, vcfg.PcaCoupling, "x", true, (v_11) => {
                            dispatch(new Msg(33, [track.Id, (c_7) => (new VideoTrackConfig(c_7.Engine, c_7.SourceTrackId, c_7.AudioReactivity, v_11, c_7.Feedback, c_7.Symmetry, c_7.Speed, c_7.HueShift, c_7.Scanlines, c_7.Bloom, c_7.Opacity, c_7.BlendMode, c_7.Bus, c_7.ChromaSplit, c_7.Glitch))]));
                        }), paramSlider("vid-feedback", "Feedback / Trails", 0, 0.96, 0.01, vcfg.Feedback, "", false, (v_12) => {
                            dispatch(new Msg(33, [track.Id, (c_8) => (new VideoTrackConfig(c_8.Engine, c_8.SourceTrackId, c_8.AudioReactivity, c_8.PcaCoupling, v_12, c_8.Symmetry, c_8.Speed, c_8.HueShift, c_8.Scanlines, c_8.Bloom, c_8.Opacity, c_8.BlendMode, c_8.Bus, c_8.ChromaSplit, c_8.Glitch))]));
                        }), paramSlider("vid-symmetry", "Symmetry Folds", 1, 16, 1, vcfg.Symmetry, "", false, (v_13) => {
                            dispatch(new Msg(33, [track.Id, (c_9) => (new VideoTrackConfig(c_9.Engine, c_9.SourceTrackId, c_9.AudioReactivity, c_9.PcaCoupling, c_9.Feedback, ~~round(v_13), c_9.Speed, c_9.HueShift, c_9.Scanlines, c_9.Bloom, c_9.Opacity, c_9.BlendMode, c_9.Bus, c_9.ChromaSplit, c_9.Glitch))]));
                        }), paramSlider("vid-speed", "Warp Speed", 0.1, 3.5, 0.05, vcfg.Speed, "x", false, (v_14) => {
                            dispatch(new Msg(33, [track.Id, (c_10) => (new VideoTrackConfig(c_10.Engine, c_10.SourceTrackId, c_10.AudioReactivity, c_10.PcaCoupling, c_10.Feedback, c_10.Symmetry, v_14, c_10.HueShift, c_10.Scanlines, c_10.Bloom, c_10.Opacity, c_10.BlendMode, c_10.Bus, c_10.ChromaSplit, c_10.Glitch))]));
                        }), paramSlider("vid-hue", "Hue Shift", 0, 360, 1, vcfg.HueShift, "°", false, (v_15) => {
                            dispatch(new Msg(33, [track.Id, (c_11) => (new VideoTrackConfig(c_11.Engine, c_11.SourceTrackId, c_11.AudioReactivity, c_11.PcaCoupling, c_11.Feedback, c_11.Symmetry, c_11.Speed, v_15, c_11.Scanlines, c_11.Bloom, c_11.Opacity, c_11.BlendMode, c_11.Bus, c_11.ChromaSplit, c_11.Glitch))]));
                        }), paramSlider("vid-bloom", "Phosphor Bloom", 0, 1, 0.02, vcfg.Bloom, "", false, (v_16) => {
                            dispatch(new Msg(33, [track.Id, (c_12) => (new VideoTrackConfig(c_12.Engine, c_12.SourceTrackId, c_12.AudioReactivity, c_12.PcaCoupling, c_12.Feedback, c_12.Symmetry, c_12.Speed, c_12.HueShift, c_12.Scanlines, v_16, c_12.Opacity, c_12.BlendMode, c_12.Bus, c_12.ChromaSplit, c_12.Glitch))]));
                        }), paramSlider("vid-scanlines", "CRT Scanlines", 0, 1, 0.02, vcfg.Scanlines, "", false, (v_17) => {
                            dispatch(new Msg(33, [track.Id, (c_13) => (new VideoTrackConfig(c_13.Engine, c_13.SourceTrackId, c_13.AudioReactivity, c_13.PcaCoupling, c_13.Feedback, c_13.Symmetry, c_13.Speed, c_13.HueShift, v_17, c_13.Bloom, c_13.Opacity, c_13.BlendMode, c_13.Bus, c_13.ChromaSplit, c_13.Glitch))]));
                        })], ["children", reactApi.Children.toArray(Array.from(elems_28))])])))], ["children", reactApi.Children.toArray(Array.from(elems_29))])])))], react.createElement(react.Fragment, {}, ...xs_60))))) : ((inst = matchValue_2.fields[1], (metaOpt = findPluginMeta(model.PluginCatalog, inst.PluginId), (paramDescs = ((metaOpt != null) ? (!isEmpty(metaOpt.Parameters) ? ((m_1 = metaOpt, m_1.Parameters)) : map((tupledArg) => {
                            const k = tupledArg[0];
                            const v_3 = tupledArg[1];
                            return new PluginParameterDesc(k, k, 0, max(1, v_3 * 2), v_3, "");
                        }, toList(inst.Params))) : map((tupledArg) => {
                            const k = tupledArg[0];
                            const v_3 = tupledArg[1];
                            return new PluginParameterDesc(k, k, 0, max(1, v_3 * 2), v_3, "");
                        }, toList(inst.Params))), singleton(createElement("div", createObj(ofArray([["className", "rack-module"], (elems_14 = [createElement("div", createObj(ofArray([["className", "rack-module-header"], (elems_9 = [createElement("div", createObj(ofArray([["className", "rack-module-title"], (elems_8 = [createElement("span", {
                            className: "led-dot amber",
                        }), createElement("span", {
                            children: inst.Name,
                        }), formatBadge(inst.Format)], ["children", reactApi.Children.toArray(Array.from(elems_8))])]))), createElement("button", {
                            id: "btn-swap-instrument",
                            className: "hw-btn xs",
                            onClick: (_arg_5) => {
                                dispatch(new Msg(111, [track.Id, true]));
                            },
                            children: "Swap",
                        })], ["children", reactApi.Children.toArray(Array.from(elems_9))])]))), createElement("div", createObj(ofArray([["className", "rack-module-body"], (elems_13 = toList_1(delay(() => {
                            let elems_12, elems_10, elems_11;
                            return append(equals(inst.Format, new PluginFormat(7, [])) ? singleton(createElement("div", createObj(ofArray([["style", {
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8 + "px ",
                            }], (elems_12 = [createElement("span", {
                                className: "lcd-label",
                                children: "MIDI CH",
                            }), createElement("select", createObj(ofArray([["className", "lcd-select"], ["value", int32ToString(inst.MidiChannel)], ["onChange", (ev_1) => {
                                let matchValue_3;
                                let outArg = 0;
                                matchValue_3 = [tryParse(ev_1.target.value, 511, false, 32, new FSharpRef(() => outArg, (v_4) => {
                                    outArg = (v_4 | 0);
                                })), outArg];
                                if (matchValue_3[0]) {
                                    dispatch(new Msg(66, [track.Id, matchValue_3[1]]));
                                }
                            }], (elems_10 = toList_1(delay(() => map_1((ch) => createElement("option", {
                                value: int32ToString(ch),
                                children: toText(printf("Ch %d"))(ch),
                            }), rangeDouble(1, 1, 16)))), ["children", reactApi.Children.toArray(Array.from(elems_10))])]))), createElement("select", createObj(ofArray([["className", "lcd-select"], ["value", defaultArg(inst.MidiOutputId, "")], ["onChange", (ev_2) => {
                                const s_1 = ev_2.target.value;
                                dispatch(new Msg(67, [track.Id, isNullOrEmpty(s_1) ? undefined : s_1]));
                            }], (elems_11 = toList_1(delay(() => append(singleton(createElement("option", {
                                value: "",
                                children: "Auto MIDI Port",
                            })), delay(() => collect((matchValue_4) => singleton(createElement("option", {
                                value: matchValue_4[0],
                                children: matchValue_4[1],
                            })), model.MidiOutputs))))), ["children", reactApi.Children.toArray(Array.from(elems_11))])])))], ["children", reactApi.Children.toArray(Array.from(elems_12))])])))) : empty(), delay(() => collect((pd) => {
                                const curVal = defaultArg(tryFind_1(pd.Id, inst.Params), pd.DefaultValue);
                                const step = max(0.001, (pd.Max - pd.Min) / 200);
                                return singleton(paramSlider(toText(printf("inst-%s-%s"))(track.Id)(pd.Id), pd.Name, pd.Min, pd.Max, step, curVal, pd.Unit, true, (v_5) => {
                                    dispatch(new Msg(65, [track.Id, pd.Id, v_5]));
                                }));
                            }, paramDescs)));
                        })), ["children", reactApi.Children.toArray(Array.from(elems_13))])])))], ["children", reactApi.Children.toArray(Array.from(elems_14))])])))))))))), delay(() => {
                            let elems_30, arg_3;
                            return append(singleton(createElement("div", createObj(ofArray([["style", {
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                marginTop: 4,
                            }], (elems_30 = [createElement("span", {
                                className: "pane-title",
                                children: (arg_3 = (length(track.FxChain) | 0), toText(printf("FX CHAIN (%d)"))(arg_3)),
                            }), createElement("button", {
                                id: "btn-add-track-fx",
                                className: "hw-btn xs active-sage",
                                onClick: (_arg_7) => {
                                    dispatch(new Msg(111, [track.Id, false]));
                                },
                                children: "+ Add FX / Plugin",
                            })], ["children", reactApi.Children.toArray(Array.from(elems_30))])])))), delay(() => {
                                let elems_31;
                                return singleton(createElement("div", createObj(ofArray([["className", "fx-rack-grid"], (elems_31 = toList_1(delay(() => map_1((fx_1) => fxSlotCard(model.PluginCatalog, track.Id, fx_1, dispatch), track.FxChain))), ["children", reactApi.Children.toArray(Array.from(elems_31))])]))));
                            }));
                        }));
                    }));
                }
                else {
                    return singleton(defaultOf());
                }
            }
            else {
                return singleton(groupBusInspector(model, matchValue, dispatch));
            }
        }
    })), ["children", reactApi.Children.toArray(Array.from(elems_32))])])))], ["children", reactApi.Children.toArray(Array.from(elems_33))])])));
}

/**
 * Bottom Studio Mixing Console (full console on Desktop/4K; full-height tab pane on Phone/Tablet).
 */
export function mixerDockView(model, dispatch) {
    let elems_32, elems, elems_31;
    const isMobileMixer = equals(model.ActiveMobileTab, new MobileTab(3, []));
    if (!model.ShowMixer && !isMobileMixer) {
        return defaultOf();
    }
    else {
        const videoCount = length(filter((t) => {
            if (t.Kind.tag === 2) {
                return true;
            }
            else {
                return false;
            }
        }, model.Project.Tracks)) | 0;
        return createElement("section", createObj(ofArray([["className", isMobileMixer ? "mixer-dock mobile-pane-active" : "mixer-dock"], (elems_32 = [createElement("div", createObj(ofArray([["className", "pane-header"], ["style", {
            padding: ((5 + "px ") + 12) + "px",
        }], (elems = [createElement("span", {
            className: "pane-title",
            children: "STUDIO MIXER CONSOLE",
        }), createElement("button", {
            id: "btn-hide-mixer",
            className: "hw-btn xs ghost desktop-up",
            onClick: (_arg) => {
                dispatch(new Msg(74, []));
            },
            children: "Hide Mixer ▾",
        })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "mixer-channels"], (elems_31 = toList_1(delay(() => append(collect((t_1) => {
            let elems_13, elems_1, elems_11, elems_2, elems_10, elems_4, elems_3, elems_6, elems_5, arg_2, arg_3, elems_9, elems_7, elems_8, elems_12;
            const lvl = defaultArg(tryFind_1(t_1.Id, model.TrackLevels), 0);
            return singleton(createElement("div", createObj(ofArray([["key", t_1.Id], ["className", "mixer-strip"], ["style", {
                borderTop: (((2 + "px ") + "solid") + " ") + t_1.Color,
            }], (elems_13 = [createElement("div", createObj(ofArray([["style", {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 4 + "px ",
            }], (elems_1 = [createElement("span", {
                className: "mixer-strip-name",
                children: t_1.Name,
            }), createElement("span", {
                style: {
                    fontFamily: "var(--font-mono)",
                    fontSize: 9.5 + "px",
                    color: "var(--text-muted)",
                    whiteSpace: "nowrap",
                },
                children: toText(printf("%.1fdB"))(t_1.Mixer.VolumeDb),
            })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "fader-meter-wrap"], (elems_11 = [createElement("div", createObj(ofArray([["className", "v-meter"], (elems_2 = [createElement("div", {
                className: "v-meter-fill",
                style: {
                    height: min(100, lvl * 100) + "%",
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], (elems_10 = [createElement("div", createObj(ofArray([["className", "param-row"], (elems_4 = [createElement("div", createObj(ofArray([["className", "param-row-head"], (elems_3 = [createElement("span", {
                children: "VOL",
            })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement(StudioSlider, {
                id: toText(printf("mix-vol-%s"))(t_1.Id),
                minVal: -60,
                maxVal: 6,
                stepVal: 0.5,
                value: t_1.Mixer.VolumeDb,
                accentAmber: true,
                title: "Track Volume",
                onChange: (v) => {
                    dispatch(new Msg(51, [t_1.Id, v]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "param-row"], (elems_6 = [createElement("div", createObj(ofArray([["className", "param-row-head"], (elems_5 = [createElement("span", {
                children: "PAN",
            }), createElement("span", {
                children: (Math.abs(t_1.Mixer.Pan) < 0.05) ? "C" : ((t_1.Mixer.Pan < 0) ? ((arg_2 = (Math.abs(t_1.Mixer.Pan) * 100), toText(printf("L%.0f"))(arg_2))) : ((arg_3 = (t_1.Mixer.Pan * 100), toText(printf("R%.0f"))(arg_3)))),
            })], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement(StudioSlider, {
                id: toText(printf("mix-pan-%s"))(t_1.Id),
                minVal: -1,
                maxVal: 1,
                stepVal: 0.05,
                value: t_1.Mixer.Pan,
                accentAmber: false,
                title: "Track Pan",
                onChange: (v_1) => {
                    dispatch(new Msg(52, [t_1.Id, v_1]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))), createElement("div", createObj(ofArray([["style", {
                display: "flex",
                gap: 6 + "px ",
            }], (elems_9 = [createElement("div", createObj(ofArray([["style", {
                flexGrow: 1,
            }], (elems_7 = [createElement(StudioSlider, {
                id: toText(printf("mix-rev-%s"))(t_1.Id),
                minVal: 0,
                maxVal: 1,
                stepVal: 0.02,
                value: t_1.Mixer.SendReverb,
                accentAmber: false,
                title: "Reverb Send",
                onChange: (v_2) => {
                    dispatch(new Msg(57, [t_1.Id, v_2]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_7))])]))), createElement("div", createObj(ofArray([["style", {
                flexGrow: 1,
            }], (elems_8 = [createElement(StudioSlider, {
                id: toText(printf("mix-del-%s"))(t_1.Id),
                minVal: 0,
                maxVal: 1,
                stepVal: 0.02,
                value: t_1.Mixer.SendDelay,
                accentAmber: false,
                title: "Delay Send",
                onChange: (v_3) => {
                    dispatch(new Msg(58, [t_1.Id, v_3]));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_8))])])))], ["children", reactApi.Children.toArray(Array.from(elems_9))])])))], ["children", reactApi.Children.toArray(Array.from(elems_10))])])))], ["children", reactApi.Children.toArray(Array.from(elems_11))])]))), createElement("div", createObj(ofArray([["className", "msr-row"], (elems_12 = [createElement("button", {
                className: t_1.Mixer.Mute ? "msr-btn mute-on" : "msr-btn",
                onClick: (_arg_1) => {
                    dispatch(new Msg(53, [t_1.Id]));
                },
                children: "M",
            }), createElement("button", {
                className: t_1.Mixer.Solo ? "msr-btn solo-on" : "msr-btn",
                onClick: (_arg_2) => {
                    dispatch(new Msg(54, [t_1.Id]));
                },
                children: "S",
            }), createElement("button", {
                className: t_1.Mixer.RecordArm ? "msr-btn arm-on" : "msr-btn",
                onClick: (_arg_3) => {
                    dispatch(new Msg(55, [t_1.Id]));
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
        }, model.Project.Tracks), delay(() => append(map_1((g) => {
            let elems_17, elems_14, elems_15, arg_8, elems_16;
            return createElement("div", createObj(ofArray([["key", g.Id], ["className", "mixer-strip group-bus"], ["style", {
                borderTop: (((2 + "px ") + "solid") + " ") + g.Color,
            }], (elems_17 = [createElement("div", createObj(ofArray([["style", {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 4 + "px ",
            }], (elems_14 = [createElement("span", {
                className: "mixer-strip-name",
                style: {
                    color: g.Color,
                },
                children: g.Name,
            }), createElement("span", {
                className: "format-tag video",
                children: "BUS",
            })], ["children", reactApi.Children.toArray(Array.from(elems_14))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], ["style", {
                justifyContent: "center",
                gap: 6 + "px ",
            }], (elems_15 = [createElement(StudioSlider, {
                id: toText(printf("mix-grp-%s"))(g.Id),
                minVal: -60,
                maxVal: 12,
                stepVal: 0.5,
                value: g.VolumeDb,
                accentAmber: true,
                title: "Group Bus Volume",
                onChange: (v_4) => {
                    dispatch(new Msg(27, [g.Id, v_4]));
                },
            }), createElement("button", {
                className: equals(model.SelectedGroupId, g.Id) ? "hw-btn xs active-sage" : "hw-btn xs",
                onClick: (_arg_4) => {
                    dispatch(new Msg(22, [g.Id]));
                },
                children: (arg_8 = (length(g.FxChain) | 0), toText(printf("Bus FX (%d)"))(arg_8)),
            })], ["children", reactApi.Children.toArray(Array.from(elems_15))])]))), createElement("div", createObj(ofArray([["className", "msr-row"], (elems_16 = toList_1(delay(() => append(singleton(createElement("button", {
                className: g.Mute ? "msr-btn mute-on" : "msr-btn",
                onClick: (_arg_5) => {
                    dispatch(new Msg(25, [g.Id]));
                },
                children: "M",
            })), delay(() => append(singleton(createElement("button", {
                className: g.Solo ? "msr-btn solo-on" : "msr-btn",
                onClick: (_arg_6) => {
                    dispatch(new Msg(26, [g.Id]));
                },
                children: "S",
            })), delay(() => (g.AutoCrossfadeVideo ? singleton(createElement("span", {
                style: {
                    fontFamily: "var(--font-mono)",
                    fontSize: 9 + "px",
                    color: "var(--sage)",
                    marginLeft: "auto",
                },
                children: toText(printf("XF %dB"))(g.CrossfadeBars),
            })) : empty()))))))), ["children", reactApi.Children.toArray(Array.from(elems_16))])])))], ["children", reactApi.Children.toArray(Array.from(elems_17))])])));
        }, model.Project.Groups), delay(() => {
            let elems_20, elems_18, elems_19;
            return append((videoCount >= 2) ? singleton(createElement("div", createObj(ofArray([["className", "mixer-strip aux"], ["style", {
                borderTop: (((2 + "px ") + "solid") + " ") + "#C8A86B",
            }], (elems_20 = [createElement("div", createObj(ofArray([["style", {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
            }], (elems_18 = [createElement("span", {
                className: "mixer-strip-name",
                style: {
                    color: "#e6c684",
                },
                children: "VJ MIXER",
            }), createElement("span", {
                className: "format-tag video",
                children: "A↔B",
            })], ["children", reactApi.Children.toArray(Array.from(elems_18))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], ["style", {
                justifyContent: "center",
                gap: 6 + "px ",
            }], (elems_19 = [createElement(StudioSlider, {
                id: "mixer-vj-xfader",
                minVal: 0,
                maxVal: 1,
                stepVal: 0.01,
                value: model.Project.VideoMaster.Crossfader,
                accentAmber: true,
                title: "Video Crossfader A/B",
                onChange: (v_5) => {
                    dispatch(new Msg(34, [(vm) => (new VideoMasterConfig(true, v_5, vm.ActiveSceneTrackId, vm.AutoCycleEnabled, vm.AutoCycleBars, vm.TransitionSec, vm.MasterBloom, vm.MasterScanlines))]));
                },
            }), createElement("button", {
                className: model.Project.VideoMaster.CompositeAll ? "hw-btn xs active-amber" : "hw-btn xs active-steel",
                onClick: (_arg_7) => {
                    dispatch(new Msg(34, [(vm_1) => (new VideoMasterConfig(!vm_1.CompositeAll, vm_1.Crossfader, vm_1.ActiveSceneTrackId, vm_1.AutoCycleEnabled, vm_1.AutoCycleBars, vm_1.TransitionSec, vm_1.MasterBloom, vm_1.MasterScanlines))]));
                },
                children: model.Project.VideoMaster.CompositeAll ? "Mode: A/B Blend" : "Mode: OBS Scene",
            })], ["children", reactApi.Children.toArray(Array.from(elems_19))])])))], ["children", reactApi.Children.toArray(Array.from(elems_20))])])))) : empty(), delay(() => {
                let elems_25, elems_21, elems_24, elems_23, elems_22;
                return append(singleton(createElement("div", createObj(ofArray([["className", "mixer-strip aux desktop-up"], (elems_25 = [createElement("div", createObj(ofArray([["style", {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }], (elems_21 = [createElement("span", {
                    className: "mixer-strip-name",
                    style: {
                        color: "var(--steel)",
                    },
                    children: "AUX BUS",
                }), createElement("span", {
                    className: "format-tag wam2",
                    children: "SEND",
                })], ["children", reactApi.Children.toArray(Array.from(elems_21))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], ["style", {
                    justifyContent: "center",
                    gap: 8 + "px ",
                }], (elems_24 = [paramSlider("aux-strip-rev", "Hall Decay", 0.3, 6, 0.1, model.Project.Master.AuxReverbDecay, "s", false, (v_6) => {
                    dispatch(new Msg(62, [v_6]));
                }), createElement("div", createObj(ofArray([["style", {
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6 + "px ",
                }], (elems_23 = [createElement("span", {
                    className: "lcd-label",
                    children: "DELAY",
                }), createElement("select", createObj(ofArray([["className", "lcd-select"], ["value", model.Project.Master.AuxDelayDivision], ["onChange", (ev) => {
                    dispatch(new Msg(63, [ev.target.value]));
                }], (elems_22 = toList_1(delay(() => map_1((d) => createElement("option", {
                    value: d,
                    children: d,
                }), ["1/4", "1/8", "1/8D", "1/16", "3/16"]))), ["children", reactApi.Children.toArray(Array.from(elems_22))])])))], ["children", reactApi.Children.toArray(Array.from(elems_23))])])))], ["children", reactApi.Children.toArray(Array.from(elems_24))])])))], ["children", reactApi.Children.toArray(Array.from(elems_25))])])))), delay(() => {
                    let elems_30, elems_26, elems_29, elems_27, elems_28, arg_12;
                    return singleton(createElement("div", createObj(ofArray([["className", "mixer-strip master"], (elems_30 = [createElement("div", createObj(ofArray([["style", {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }], (elems_26 = [createElement("span", {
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
                    })], ["children", reactApi.Children.toArray(Array.from(elems_26))])]))), createElement("div", createObj(ofArray([["className", "fader-meter-wrap"], (elems_29 = [createElement("div", createObj(ofArray([["className", "v-meter"], (elems_27 = [createElement("div", {
                        className: "v-meter-fill",
                        style: {
                            height: min(100, model.MasterLevel * 100) + "%",
                        },
                    })], ["children", reactApi.Children.toArray(Array.from(elems_27))])]))), createElement("div", createObj(ofArray([["className", "mixer-controls-col"], (elems_28 = [createElement(StudioSlider, {
                        id: "master-volume-slider",
                        minVal: -60,
                        maxVal: 6,
                        stepVal: 0.5,
                        value: model.Project.Master.VolumeDb,
                        accentAmber: true,
                        title: "Master Volume",
                        onChange: (v_7) => {
                            dispatch(new Msg(59, [v_7]));
                        },
                    }), createElement("button", {
                        className: model.Project.Master.LimiterEnabled ? "hw-btn xs active-sage" : "hw-btn xs",
                        onClick: (_arg_8) => {
                            dispatch(new Msg(60, []));
                        },
                        children: toText(printf("Limiter %.1fdB"))(model.Project.Master.LimiterCeilingDb),
                    }), createElement("button", {
                        className: "hw-btn xs",
                        onClick: (_arg_9) => {
                            dispatch(new Msg(75, [true]));
                        },
                        children: (arg_12 = (length(model.Project.Master.FxChain) | 0), toText(printf("Master FX (%d)"))(arg_12)),
                    })], ["children", reactApi.Children.toArray(Array.from(elems_28))])])))], ["children", reactApi.Children.toArray(Array.from(elems_29))])])))], ["children", reactApi.Children.toArray(Array.from(elems_30))])]))));
                }));
            }));
        })))))), ["children", reactApi.Children.toArray(Array.from(elems_31))])])))], ["children", reactApi.Children.toArray(Array.from(elems_32))])])));
    }
}

