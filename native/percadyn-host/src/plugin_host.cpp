#include "plugin_abi.hpp"

#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <regex>
#include <unordered_set>

#if defined(_WIN32)
#include <windows.h>
using LibHandle = HMODULE;
static LibHandle openSharedLib(const std::string &p) {
    return LoadLibraryExA(p.c_str(), nullptr, LOAD_WITH_ALTERED_SEARCH_PATH);
}
static void *getSymbol(LibHandle h, const char *sym) {
    return reinterpret_cast<void *>(GetProcAddress(h, sym));
}
static void closeSharedLib(LibHandle h) {
    if (h) FreeLibrary(h);
}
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
#if defined(_WIN32)
        if (!home) home = std::getenv("USERPROFILE");
#endif
        if (home) return std::string(home) + path.substr(1);
    }
    return path;
}

static std::string toLowerCopy(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
    return s;
}

static bool isIgnoredText(const std::string &candidate, const std::vector<std::string> &ignored) {
    if (candidate.empty() || ignored.empty()) return false;
    const std::string lowerCand = toLowerCopy(candidate);
    for (const auto &rawPat : ignored) {
        if (rawPat.empty()) continue;
        const std::string pat = toLowerCopy(rawPat);
        if (lowerCand.find(pat) != std::string::npos) {
            return true;
        }
    }
    return false;
}

static const void *clapHostGetExt(const clap_host_t *, const char *) { return nullptr; }
static void clapHostNoop(const clap_host_t *) {}

static clap_host_t makeClapHost() {
    clap_host_t h{};
    h.clap_version = { 1, 2, 0 };
    h.name = "Percadyn Native Host";
    h.vendor = "Percadyn Studio";
    h.url = "https://percadyn.dev";
    h.version = "1.2.0";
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
    return { "VST3", "CLAP", "LV2", "LADSPA" };
#else
    return { "VST3", "CLAP", "LV2", "LADSPA" };
#endif
}

void PluginHost::scanClapDir(const std::string &rawDir, const std::vector<std::string> &ignored) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::recursive_directory_iterator(dir, fs::directory_options::skip_permission_denied, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (toLowerCopy(p.extension().string()) != ".clap") continue;
        if (isIgnoredText(p.string(), ignored) || isIgnoredText(p.stem().string(), ignored)) continue;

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

void PluginHost::scanLadspaDir(const std::string &rawDir, const std::vector<std::string> &ignored) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::recursive_directory_iterator(dir, fs::directory_options::skip_permission_denied, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (!fs::is_regular_file(p, ec)) continue;
        const auto ext = toLowerCopy(p.extension().string());
        if (ext != ".so" && ext != ".dylib" && ext != ".dll") continue;
        if (isIgnoredText(p.string(), ignored) || isIgnoredText(p.stem().string(), ignored)) continue;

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
                if (!isIgnoredText(rec.name, ignored) && !isIgnoredText(rec.pluginId, ignored)) {
                    catalog_.push_back(std::move(rec));
                }
            }
        }
        closeSharedLib(lib);
    }
}

void PluginHost::scanLv2Dir(const std::string &rawDir, const std::vector<std::string> &ignored) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    for (const auto &entry : fs::directory_iterator(dir, fs::directory_options::skip_permission_denied, ec)) {
        if (ec) break;
        const auto p = entry.path();
        if (!fs::is_directory(p, ec) || toLowerCopy(p.extension().string()) != ".lv2") continue;
        if (isIgnoredText(p.string(), ignored) || isIgnoredText(p.stem().string(), ignored)) continue;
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
        if (!isIgnoredText(rec.name, ignored) && !isIgnoredText(rec.pluginId, ignored)) {
            catalog_.push_back(std::move(rec));
        }
    }
}

// Parse Steinberg VST3 3.7.5+ Contents/moduleinfo.json safely without loading binary DLLs
static bool parseVst3ModuleInfo(
    const fs::path &bundleDir,
    const fs::path &binPath,
    const std::vector<std::string> &ignored,
    std::vector<PluginRecord> &out) {
    std::error_code ec;
    fs::path infoPath = bundleDir / "Contents" / "Resources" / "moduleinfo.json";
    if (!fs::exists(infoPath, ec)) {
        infoPath = bundleDir / "Contents" / "moduleinfo.json";
        if (!fs::exists(infoPath, ec)) return false;
    }

    std::ifstream f(infoPath);
    if (!f) return false;
    std::string text((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());

    std::string vendor = "VST3 Vendor";
    std::smatch vm;
    std::regex vendorRe("\"Vendor\"\\s*:\\s*\"([^\"]+)\"");
    if (std::regex_search(text, vm, vendorRe)) vendor = vm[1].str();

    // Find Audio Module Class entries inside "Classes"
    std::regex classRe("\\{[^{}]*\"Category\"\\s*:\\s*\"Audio Module Class\"[^{}]*\\}");
    bool foundAny = false;
    auto begin = std::sregex_iterator(text.begin(), text.end(), classRe);
    auto end = std::sregex_iterator();
    for (auto it = begin; it != end; ++it) {
        std::string block = it->str();
        std::smatch nm;
        std::string name = bundleDir.stem().string();
        if (std::regex_search(block, nm, std::regex("\"Name\"\\s*:\\s*\"([^\"]+)\""))) {
            name = nm[1].str();
        }
        std::string cid = name;
        if (std::regex_search(block, nm, std::regex("\"CID\"\\s*:\\s*\"([^\"]+)\""))) {
            cid = nm[1].str();
        }
        bool isInst = block.find("Instrument") != std::string::npos || block.find("Synth") != std::string::npos;

        PluginRecord rec;
        rec.pluginId = "vst3." + cid;
        rec.name = name;
        rec.vendor = vendor;
        rec.format = "VST3";
        rec.isInstrument = isInst;
        rec.category = isInst ? "VST3 Instrument" : "VST3 Effect";
        rec.binaryPath = binPath.empty() ? bundleDir.string() : binPath.string();
        if (!isIgnoredText(rec.name, ignored) && !isIgnoredText(rec.pluginId, ignored) && !isIgnoredText(rec.vendor, ignored)) {
            out.push_back(std::move(rec));
        }
        foundAny = true;
    }
    return foundAny;
}

static fs::path resolveVst3Binary(const fs::path &bundlePath) {
    std::error_code ec;
    if (fs::is_regular_file(bundlePath, ec)) return bundlePath;
    if (!fs::is_directory(bundlePath, ec)) return {};

#if defined(__APPLE__)
    fs::path macDir = bundlePath / "Contents" / "MacOS";
    fs::path exact = macDir / bundlePath.stem();
    if (fs::is_regular_file(exact, ec)) return exact;
    if (fs::is_directory(macDir, ec)) {
        for (const auto &e : fs::directory_iterator(macDir, ec)) {
            if (fs::is_regular_file(e.path(), ec)) return e.path();
        }
    }
#elif defined(_WIN32)
    // Prefer architecture matching this host binary first, then fall back cleanly
    std::vector<fs::path> archDirs = {
        bundlePath / "Contents" / "x86_64-win",
        bundlePath / "Contents" / "arm64ec-win",
        bundlePath / "Contents" / "arm64-win"
    };
    for (const auto &ad : archDirs) {
        if (!fs::is_directory(ad, ec)) continue;
        fs::path exact = ad / (bundlePath.stem().string() + ".vst3");
        if (fs::is_regular_file(exact, ec)) return exact;
        for (const auto &e : fs::directory_iterator(ad, ec)) {
            if (fs::is_regular_file(e.path(), ec) && toLowerCopy(e.path().extension().string()) == ".vst3") {
                return e.path();
            }
        }
    }
#else
    std::vector<fs::path> archDirs = {
        bundlePath / "Contents" / "x86_64-linux",
        bundlePath / "Contents" / "aarch64-linux"
    };
    for (const auto &ad : archDirs) {
        if (!fs::is_directory(ad, ec)) continue;
        fs::path exact = ad / (bundlePath.stem().string() + ".so");
        if (fs::is_regular_file(exact, ec)) return exact;
        for (const auto &e : fs::directory_iterator(ad, ec)) {
            if (fs::is_regular_file(e.path(), ec) && toLowerCopy(e.path().extension().string()) == ".so") {
                return e.path();
            }
        }
    }
#endif
    return {};
}

static bool probeVst3FactorySafe(
    LibHandle lib,
    const fs::path &binPath,
    const std::vector<std::string> &ignored,
    std::vector<PluginRecord> &out) {
#if defined(_WIN32)
    using InitDllFn = bool (*)(void);
    using ExitDllFn = bool (*)(void);
    auto initDll = reinterpret_cast<InitDllFn>(getSymbol(lib, "InitDll"));
    auto exitDll = reinterpret_cast<ExitDllFn>(getSymbol(lib, "ExitDll"));
    if (initDll) {
        if (!initDll()) return false;
    }
#endif
    bool foundAny = false;
    auto getFactory = reinterpret_cast<VST3_GetPluginFactoryFn>(getSymbol(lib, "GetPluginFactory"));
    if (getFactory) {
        VST3_IPluginFactory *factory = getFactory();
        if (factory && factory->vtbl) {
            VST3_PFactoryInfo fi{};
            if (factory->vtbl->getFactoryInfo) factory->vtbl->getFactoryInfo(factory, &fi);
            int32_t count = factory->vtbl->countClasses ? factory->vtbl->countClasses(factory) : 0;
            for (int32_t i = 0; i < count && i < 128; ++i) {
                VST3_PClassInfo ci{};
                if (factory->vtbl->getClassInfo && factory->vtbl->getClassInfo(factory, i, &ci) == 0) {
                    if (std::strcmp(ci.category, "Audio Module Class") != 0) continue;
                    PluginRecord rec;
                    rec.pluginId = std::string("vst3.") + ci.name;
                    rec.name = ci.name;
                    rec.vendor = fi.vendor[0] ? fi.vendor : "VST3 Vendor";
                    rec.format = "VST3";
                    std::string lowerName = toLowerCopy(rec.name);
                    rec.isInstrument =
                        lowerName.find("synth") != std::string::npos ||
                        lowerName.find("piano") != std::string::npos ||
                        lowerName.find("drum") != std::string::npos ||
                        lowerName.find("bass") != std::string::npos ||
                        lowerName.find("sampler") != std::string::npos;
                    rec.category = rec.isInstrument ? "VST3 Instrument" : "VST3 Effect";
                    rec.binaryPath = binPath.string();
                    if (!isIgnoredText(rec.name, ignored) && !isIgnoredText(rec.pluginId, ignored) && !isIgnoredText(rec.vendor, ignored)) {
                        out.push_back(std::move(rec));
                    }
                    foundAny = true;
                }
            }
            if (factory->vtbl->release) factory->vtbl->release(factory);
        }
    }
#if defined(_WIN32)
    if (exitDll) exitDll();
#endif
    return foundAny;
}

void PluginHost::scanVst3Dir(const std::string &rawDir, bool safeScan, const std::vector<std::string> &ignored) {
    std::error_code ec;
    fs::path dir(expandHome(rawDir));
    if (!fs::exists(dir, ec) || !fs::is_directory(dir, ec)) return;

    std::vector<fs::path> bundles;
    for (auto it = fs::recursive_directory_iterator(dir, fs::directory_options::skip_permission_denied, ec);
         it != fs::recursive_directory_iterator(); it.increment(ec)) {
        if (ec) break;
        const auto p = it->path();
        if (toLowerCopy(p.extension().string()) == ".vst3") {
            bundles.push_back(p);
            // Do not descend inside a .vst3 bundle directory (prevents double-scanning Contents/x86_64-win/*.vst3)
            if (fs::is_directory(p, ec)) {
                it.disable_recursion_pending();
            }
        }
    }

    for (const auto &p : bundles) {
        // Check skip/ignore list BEFORE touching or loading any DLL (prevents iLok/license auth popups!)
        if (isIgnoredText(p.string(), ignored) || isIgnoredText(p.stem().string(), ignored)) {
            continue;
        }

        fs::path binPath = resolveVst3Binary(p);

        // 1. Prefer crash-safe & popup-safe VST3 moduleinfo.json if present in the bundle
        if (fs::is_directory(p, ec) && parseVst3ModuleInfo(p, binPath, ignored, catalog_)) {
            continue;
        }

        // 2. Only probe the native DLL via LoadLibrary + InitDll when Safe Scan is explicitly disabled (Deep Probe)
        if (!safeScan && !binPath.empty() && fs::is_regular_file(binPath, ec)) {
            LibHandle lib = openSharedLib(binPath.string());
            if (lib) {
                bool ok = probeVst3FactorySafe(lib, binPath, ignored, catalog_);
                closeSharedLib(lib);
                if (ok) continue;
            }
        }

        // 3. Safe Index: register the .vst3 bundle from filesystem metadata with zero DLL loading or auth dialogs
        PluginRecord rec;
        rec.pluginId = "vst3.bundle." + p.stem().string();
        rec.name = p.stem().string();
        rec.vendor = "VST3 Bundle";
        rec.format = "VST3";
        std::string lowerStem = toLowerCopy(rec.name);
        rec.isInstrument =
            lowerStem.find("synth") != std::string::npos ||
            lowerStem.find("piano") != std::string::npos ||
            lowerStem.find("drum") != std::string::npos ||
            lowerStem.find("keys") != std::string::npos ||
            lowerStem.find("sampler") != std::string::npos;
        rec.category = binPath.empty()
            ? "VST3 (Check Arch)"
            : (safeScan ? "VST3 (Safe Indexed)" : "VST3 Audio Module");
        rec.binaryPath = binPath.empty() ? p.string() : binPath.string();
        catalog_.push_back(std::move(rec));
    }
}

void PluginHost::scanAuSystem(const std::vector<std::string> &ignored) {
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
        if (!isIgnoredText(rec.name, ignored) && !isIgnoredText(rec.pluginId, ignored)) {
            catalog_.push_back(std::move(rec));
        }
    }
#else
    (void)ignored;
#endif
}

std::vector<PluginRecord> PluginHost::scanAll(const ScanPaths &paths) {
    catalog_.clear();

    auto dedupePaths = [](const std::vector<std::string> &in) {
        std::vector<std::string> out;
        std::unordered_set<std::string> seen;
        for (const auto &raw : in) {
            std::string exp = expandHome(raw);
            if (!exp.empty() && seen.insert(toLowerCopy(exp)).second) {
                out.push_back(exp);
            }
        }
        return out;
    };

    for (const auto &d : dedupePaths(paths.clap)) scanClapDir(d, paths.ignoredPatterns);
    for (const auto &d : dedupePaths(paths.ladspa)) scanLadspaDir(d, paths.ignoredPatterns);
    for (const auto &d : dedupePaths(paths.lv2)) scanLv2Dir(d, paths.ignoredPatterns);
    for (const auto &d : dedupePaths(paths.vst3)) scanVst3Dir(d, paths.safeScan, paths.ignoredPatterns);
    scanAuSystem(paths.ignoredPatterns);

    // Deduplicate discovered plugins by (format + pluginId) and double-check ignore list
    std::vector<PluginRecord> uniqueCatalog;
    std::unordered_set<std::string> seenIds;
    for (auto &rec : catalog_) {
        if (isIgnoredText(rec.name, paths.ignoredPatterns) ||
            isIgnoredText(rec.pluginId, paths.ignoredPatterns) ||
            isIgnoredText(rec.binaryPath, paths.ignoredPatterns)) {
            continue;
        }
        std::string key = rec.format + "::" + rec.pluginId;
        if (seenIds.insert(key).second) {
            uniqueCatalog.push_back(std::move(rec));
        }
    }
    catalog_ = std::move(uniqueCatalog);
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
                    static auto emptyInSize = [](const clap_input_events_t *) -> uint32_t { return 0; };
                    static auto emptyInGet = [](const clap_input_events_t *, uint32_t) -> const void * { return nullptr; };
                    static auto emptyOutPush = [](const clap_output_events_t *, const void *) -> bool { return true; };
                    clap_input_events_t inEvents{ nullptr, emptyInSize, emptyInGet };
                    clap_output_events_t outEvents{ nullptr, emptyOutPush };

                    if (inst->start_processing) inst->start_processing(inst);
                    std::vector<float> outL(numFrames, 0.0f), outR(numFrames, 0.0f);
                    float *inPtrs[2] = { left, right };
                    float *outPtrs[2] = { outL.data(), outR.data() };
                    clap_audio_buffer_t inBuf{ inPtrs, nullptr, 2, 0, 0 };
                    clap_audio_buffer_t outBuf{ outPtrs, nullptr, 2, 0, 0 };
                    clap_process_t proc{ 0, numFrames, nullptr, &inBuf, &outBuf, 1, 1, &inEvents, &outEvents };
                    inst->process(inst, &proc);
                    std::copy(outL.begin(), outL.end(), left);
                    std::copy(outR.begin(), outR.end(), right);
                    if (inst->stop_processing) inst->stop_processing(inst);
                    if (inst->deactivate) inst->deactivate(inst);
                    if (inst->destroy) inst->destroy(inst);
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
