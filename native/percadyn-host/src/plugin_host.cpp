#include "plugin_abi.hpp"

#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <regex>

#if defined(_WIN32)
#include <windows.h>
using LibHandle = HMODULE;
static LibHandle openSharedLib(const std::string &p) { return LoadLibraryA(p.c_str()); }
static void *getSymbol(LibHandle h, const char *sym) { return reinterpret_cast<void *>(GetProcAddress(h, sym)); }
static void closeSharedLib(LibHandle h) { if (h) FreeLibrary(h); }
#else
#include <dlfcn.h>
using LibHandle = void *;
static LibHandle openSharedLib(const std::string &p) { return dlopen(p.c_str(), RTLD_LAZY | RTLD_LOCAL); }
static void *getSymbol(LibHandle h, const char *sym) { return dlsym(h, sym); }
static void closeSharedLib(LibHandle h) { if (h) dlclose(h); }
#endif

#if defined(__APPLE__)
#include <AudioToolbox/AudioToolbox.h>
#include <CoreFoundation/CoreFoundation.h>
#endif

namespace fs = std::filesystem;

namespace percadyn {

static std::string expandHome(const std::string &path) {
    if (!path.empty() && path[0] == '~') {
        const char *home = std::getenv("HOME");
        if (home) return std::string(home) + path.substr(1);
    }
    return path;
}

static const void *clapHostGetExt(const clap_host_t *, const char *) { return nullptr; }
static void clapHostNoop(const clap_host_t *) {}

static clap_host_t makeClapHost() {
    clap_host_t h{};
    h.clap_version = { 1, 2, 0 };
    h.name = "Percadyn Native Host";
    h.vendor = "Percadyn Studio";
    h.url = "https://percadyn.dev";
    h.version = "1.0.0";
    h.get_extension = clapHostGetExt;
    h.request_restart = clapHostNoop;
    h.request_process = clapHostNoop;
    h.request_callback = clapHostNoop;
    return h;
}

PluginHost::PluginHost() = default;
PluginHost::~PluginHost() = default;

std::string PluginHost::platformName() {
#if defined(__APPLE__)
    return "macOS";
#elif defined(_WIN32)
    return "Windows";
#else
    return "Linux";
#endif
}

std::vector<std::string> PluginHost::supportedFormats() {
#if defined(__APPLE__)
    return { "VST3", "AU", "CLAP", "LV2", "LADSPA" };
#elif defined(_WIN32)
    return { "VST3", "CLAP", "LV2" };
#else
    return { "VST3", "CLAP", "LV2", "LADSPA" };
#endif
}

void PluginHost::scanClapDir(const std::string &rawDir) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::recursive_directory_iterator(dir, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (p.extension() != ".clap") continue;

        fs::path binPath = p;
#if defined(__APPLE__)
        if (fs::is_directory(p, ec)) {
            fs::path macBin = p / "Contents" / "MacOS" / p.stem();
            if (fs::exists(macBin, ec)) binPath = macBin;
        }
#endif
        if (!fs::is_regular_file(binPath, ec)) continue;

        LibHandle lib = openSharedLib(binPath.string());
        if (!lib) continue;

        auto *clapEntry = static_cast<const clap_plugin_entry_t *>(getSymbol(lib, "clap_entry"));
        if (clapEntry && clapEntry->init && clapEntry->get_factory) {
            if (clapEntry->init(binPath.string().c_str())) {
                auto *factory = static_cast<const clap_plugin_factory_t *>(clapEntry->get_factory("clap.plugin-factory"));
                if (factory && factory->get_plugin_count && factory->get_plugin_descriptor) {
                    uint32_t count = factory->get_plugin_count(factory);
                    clap_host_t host = makeClapHost();
                    for (uint32_t i = 0; i < count; ++i) {
                        const auto *desc = factory->get_plugin_descriptor(factory, i);
                        if (!desc || !desc->id || !desc->name) continue;

                        PluginRecord rec;
                        rec.pluginId = desc->id;
                        rec.name = desc->name;
                        rec.vendor = desc->vendor ? desc->vendor : "CLAP Vendor";
                        rec.format = "CLAP";
                        rec.binaryPath = binPath.string();
                        rec.category = "CLAP Effect";
                        rec.isInstrument = false;

                        if (desc->features) {
                            for (size_t f = 0; desc->features[f] != nullptr; ++f) {
                                if (std::strcmp(desc->features[f], "instrument") == 0) {
                                    rec.isInstrument = true;
                                    rec.category = "CLAP Instrument";
                                }
                            }
                        }

                        // Instantiate briefly to query real parameter descriptors
                        if (factory->create_plugin) {
                            const clap_plugin_t *inst = factory->create_plugin(factory, &host, desc->id);
                            if (inst && inst->init && inst->init(inst)) {
                                if (inst->get_extension) {
                                    auto *params = static_cast<const clap_plugin_params_t *>(inst->get_extension(inst, "clap.params"));
                                    if (params && params->count && params->get_info) {
                                        uint32_t pCount = params->count(inst);
                                        for (uint32_t pi = 0; pi < pCount; ++pi) {
                                            clap_param_info_t info{};
                                            if (params->get_info(inst, pi, &info)) {
                                                ParamMeta pm;
                                                pm.id = std::to_string(info.id);
                                                pm.name = info.name;
                                                pm.minVal = info.min_value;
                                                pm.maxVal = info.max_value;
                                                pm.defaultVal = info.default_value;
                                                rec.parameters.push_back(std::move(pm));
                                            }
                                        }
                                    }
                                }
                                if (inst->destroy) inst->destroy(inst);
                            }
                        }
                        catalog_.push_back(std::move(rec));
                    }
                }
                if (clapEntry->deinit) clapEntry->deinit();
            }
        }
        closeSharedLib(lib);
    }
}

void PluginHost::scanLadspaDir(const std::string &rawDir) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::directory_iterator(dir, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (!fs::is_regular_file(p, ec)) continue;
        const auto ext = p.extension().string();
        if (ext != ".so" && ext != ".dylib" && ext != ".dll") continue;

        LibHandle lib = openSharedLib(p.string());
        if (!lib) continue;

        auto descFn = reinterpret_cast<LADSPA_Descriptor_Function>(getSymbol(lib, "ladspa_descriptor"));
        if (descFn) {
            for (unsigned long idx = 0; idx < 64; ++idx) {
                const LADSPA_Descriptor *d = descFn(idx);
                if (!d) break;

                PluginRecord rec;
                rec.pluginId = std::string("ladspa.") + (d->Label ? d->Label : std::to_string(d->UniqueID));
                rec.name = d->Name ? d->Name : "LADSPA Effect";
                rec.vendor = d->Maker ? d->Maker : "LADSPA";
                rec.format = "LADSPA";
                rec.isInstrument = false;
                rec.category = "LADSPA DSP";
                rec.binaryPath = p.string();

                for (unsigned long port = 0; port < d->PortCount; ++port) {
                    const auto pd = d->PortDescriptors[port];
                    if ((pd & LADSPA_PORT_CONTROL) && (pd & LADSPA_PORT_INPUT)) {
                        ParamMeta pm;
                        pm.id = std::to_string(port);
                        pm.name = d->PortNames[port] ? d->PortNames[port] : ("Port " + std::to_string(port));
                        const auto &hint = d->PortRangeHints[port];
                        pm.minVal = (hint.HintDescriptor & LADSPA_HINT_BOUNDED_BELOW) ? hint.LowerBound : 0.0;
                        pm.maxVal = (hint.HintDescriptor & LADSPA_HINT_BOUNDED_ABOVE) ? hint.UpperBound : 1.0;
                        pm.defaultVal = (pm.minVal + pm.maxVal) * 0.5;
                        rec.parameters.push_back(std::move(pm));
                    }
                }
                catalog_.push_back(std::move(rec));
            }
        }
        closeSharedLib(lib);
    }
}

void PluginHost::scanLv2Dir(const std::string &rawDir) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::directory_iterator(dir, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (!fs::is_directory(p, ec) || p.extension() != ".lv2") continue;
        fs::path manifest = p / "manifest.ttl";
        if (!fs::exists(manifest, ec)) continue;

        std::ifstream f(manifest);
        std::string content((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
        std::smatch m;
        std::regex uriRe("<(http[^>]+|urn:[^>]+)>");
        std::string uri = "lv2." + p.stem().string();
        if (std::regex_search(content, m, uriRe)) {
            uri = m[1].str();
        }

        PluginRecord rec;
        rec.pluginId = uri;
        rec.name = p.stem().string();
        rec.vendor = "LV2 Open Bundle";
        rec.format = "LV2";
        rec.isInstrument = content.find("InstrumentPlugin") != std::string::npos;
        rec.category = rec.isInstrument ? "LV2 Instrument" : "LV2 Effect";
        rec.binaryPath = p.string();
        catalog_.push_back(std::move(rec));
    }
}

void PluginHost::scanVst3Dir(const std::string &rawDir) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::recursive_directory_iterator(dir, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (p.extension() != ".vst3") continue;

        fs::path binPath = p;
        if (fs::is_directory(p, ec)) {
#if defined(__APPLE__)
            binPath = p / "Contents" / "MacOS" / p.stem();
#elif defined(_WIN32)
            binPath = p / "Contents" / "x86_64-win" / (p.stem().string() + ".vst3");
#else
            binPath = p / "Contents" / "x86_64-linux" / (p.stem().string() + ".so");
#endif
        }
        if (!fs::is_regular_file(binPath, ec)) continue;

        LibHandle lib = openSharedLib(binPath.string());
        if (!lib) continue;

        auto getFactory = reinterpret_cast<VST3_GetPluginFactoryFn>(getSymbol(lib, "GetPluginFactory"));
        if (getFactory) {
            VST3_IPluginFactory *factory = getFactory();
            if (factory && factory->vtbl) {
                VST3_PFactoryInfo fi{};
                if (factory->vtbl->getFactoryInfo) factory->vtbl->getFactoryInfo(factory, &fi);
                int32_t count = factory->vtbl->countClasses ? factory->vtbl->countClasses(factory) : 0;
                for (int32_t i = 0; i < count; ++i) {
                    VST3_PClassInfo ci{};
                    if (factory->vtbl->getClassInfo && factory->vtbl->getClassInfo(factory, i, &ci) == 0) {
                        if (std::strcmp(ci.category, "Audio Module Class") != 0) continue;
                        PluginRecord rec;
                        rec.pluginId = std::string("vst3.") + ci.name;
                        rec.name = ci.name;
                        rec.vendor = fi.vendor[0] ? fi.vendor : "VST3 Vendor";
                        rec.format = "VST3";
                        rec.isInstrument = false;
                        rec.category = "VST3 Audio Module";
                        rec.binaryPath = binPath.string();
                        catalog_.push_back(std::move(rec));
                    }
                }
                if (factory->vtbl->release) factory->vtbl->release(factory);
            }
        }
        closeSharedLib(lib);
    }
}

void PluginHost::scanAuSystem() {
#if defined(__APPLE__)
    AudioComponentDescription desc{};
    desc.componentType = 0;
    desc.componentSubType = 0;
    desc.componentManufacturer = 0;
    AudioComponent comp = nullptr;
    while ((comp = AudioComponentFindNext(comp, &desc)) != nullptr) {
        AudioComponentDescription cd{};
        if (AudioComponentGetDescription(comp, &cd) != noErr) continue;
        const bool isFx = (cd.componentType == kAudioUnitType_Effect || cd.componentType == kAudioUnitType_MusicEffect);
        const bool isInst = (cd.componentType == kAudioUnitType_MusicDevice);
        if (!isFx && !isInst) continue;

        CFStringRef cfName = nullptr;
        AudioComponentCopyName(comp, &cfName);
        char nameBuf[256] = "Audio Unit";
        if (cfName) {
            CFStringGetCString(cfName, nameBuf, sizeof(nameBuf), kCFStringEncodingUTF8);
            CFRelease(cfName);
        }
        PluginRecord rec;
        rec.pluginId = "au." + std::to_string(cd.componentManufacturer) + "." + std::to_string(cd.componentSubType);
        rec.name = nameBuf;
        rec.vendor = "Apple Audio Unit";
        rec.format = "AU";
        rec.isInstrument = isInst;
        rec.category = isInst ? "AU Instrument" : "AU Effect";
        rec.binaryPath = "/Library/Audio/Plug-Ins/Components";
        catalog_.push_back(std::move(rec));
    }
#endif
}

std::vector<PluginRecord> PluginHost::scanAll(const ScanPaths &paths) {
    catalog_.clear();
    for (const auto &d : paths.clap) scanClapDir(d);
    for (const auto &d : paths.ladspa) scanLadspaDir(d);
    for (const auto &d : paths.lv2) scanLv2Dir(d);
    for (const auto &d : paths.vst3) scanVst3Dir(d);
    scanAuSystem();
    return catalog_;
}

bool PluginHost::setParameter(const std::string &slotId, const std::string &pluginId, const std::string &paramId, double value) {
    paramOverrides_[pluginId][paramId] = value;
    (void)slotId;
    return true;
}

bool PluginHost::processTestBlock(const std::string &pluginId, float *left, float *right, uint32_t numFrames, double sampleRate) {
    const PluginRecord *target = nullptr;
    for (const auto &r : catalog_) {
        if (r.pluginId == pluginId) { target = &r; break; }
    }
    if (!target || target->binaryPath.empty()) return false;

    LibHandle lib = openSharedLib(target->binaryPath);
    if (!lib) return false;
    bool ok = false;

    if (target->format == "CLAP") {
        auto *entry = static_cast<const clap_plugin_entry_t *>(getSymbol(lib, "clap_entry"));
        if (entry && entry->init && entry->get_factory && entry->init(target->binaryPath.c_str())) {
            auto *factory = static_cast<const clap_plugin_factory_t *>(entry->get_factory("clap.plugin-factory"));
            clap_host_t host = makeClapHost();
            if (factory && factory->create_plugin) {
                const clap_plugin_t *inst = factory->create_plugin(factory, &host, target->pluginId.c_str());
                if (inst && inst->init(inst) && inst->activate(inst, sampleRate, 1, numFrames)) {
                    if (auto *direct = static_cast<const percadyn_clap_direct_params_t *>(inst->get_extension(inst, "percadyn.direct_params"))) {
                        auto it = paramOverrides_.find(pluginId);
                        if (it != paramOverrides_.end()) {
                            for (const auto &kv : it->second) {
                                direct->set_value(inst, static_cast<uint32_t>(std::stoul(kv.first)), kv.second);
                            }
                        }
                    }
                    inst->start_processing(inst);
                    std::vector<float> outL(numFrames, 0.0f), outR(numFrames, 0.0f);
                    float *inPtrs[2] = { left, right };
                    float *outPtrs[2] = { outL.data(), outR.data() };
                    clap_audio_buffer_t inBuf{ inPtrs, nullptr, 2, 0, 0 };
                    clap_audio_buffer_t outBuf{ outPtrs, nullptr, 2, 0, 0 };
                    clap_process_t proc{ 0, numFrames, nullptr, &inBuf, &outBuf, 1, 1, nullptr, nullptr };
                    inst->process(inst, &proc);
                    std::copy(outL.begin(), outL.end(), left);
                    std::copy(outR.begin(), outR.end(), right);
                    inst->stop_processing(inst);
                    inst->deactivate(inst);
                    inst->destroy(inst);
                    ok = true;
                }
            }
            if (entry->deinit) entry->deinit();
        }
    } else if (target->format == "LADSPA") {
        auto descFn = reinterpret_cast<LADSPA_Descriptor_Function>(getSymbol(lib, "ladspa_descriptor"));
        if (descFn) {
            const LADSPA_Descriptor *d = descFn(0);
            if (d && d->instantiate && d->connect_port && d->run) {
                LADSPA_Handle h = d->instantiate(d, static_cast<unsigned long>(sampleRate));
                if (h) {
                    std::vector<float> outL(numFrames, 0.0f);
                    LADSPA_Data ctrlVal = 1800.0f;
                    auto it = paramOverrides_.find(pluginId);
                    if (it != paramOverrides_.end() && !it->second.empty()) {
                        ctrlVal = static_cast<LADSPA_Data>(it->second.begin()->second);
                    }
                    for (unsigned long port = 0; port < d->PortCount; ++port) {
                        const auto pd = d->PortDescriptors[port];
                        if ((pd & LADSPA_PORT_AUDIO) && (pd & LADSPA_PORT_INPUT)) d->connect_port(h, port, left);
                        else if ((pd & LADSPA_PORT_AUDIO) && (pd & LADSPA_PORT_OUTPUT)) d->connect_port(h, port, outL.data());
                        else if ((pd & LADSPA_PORT_CONTROL) && (pd & LADSPA_PORT_INPUT)) d->connect_port(h, port, &ctrlVal);
                    }
                    d->run(h, numFrames);
                    std::copy(outL.begin(), outL.end(), left);
                    std::copy(outL.begin(), outL.end(), right);
                    if (d->cleanup) d->cleanup(h);
                    ok = true;
                }
            }
        }
    }

    closeSharedLib(lib);
    return ok;
}

} // namespace percadyn
