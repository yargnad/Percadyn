#pragma once

#include <cstdint>
#include <cstddef>
#include <string>
#include <vector>
#include <unordered_map>

// ============================================================================
// Standard Binary-Compatible Plugin ABI Definitions for Percadyn Native Host:
//   - CLAP 1.2 (Free & Open Audio Plugin Standard)
//   - LADSPA 1.1 (Linux Audio Developer's Simple Plugin API)
//   - LV2 (LADSPA Version 2 Open Standard)
//   - VST3 (Steinberg COM Factory ABI Subset)
//   - Audio Units (CoreAudio AudioComponent on macOS)
// ============================================================================

extern "C" {

// --- CLAP 1.2 ABI Subset ---
typedef struct clap_version {
    uint32_t major;
    uint32_t minor;
    uint32_t revision;
} clap_version_t;

typedef struct clap_plugin_entry {
    clap_version_t clap_version;
    bool (*init)(const char *plugin_path);
    void (*deinit)(void);
    const void *(*get_factory)(const char *factory_id);
} clap_plugin_entry_t;

typedef struct clap_plugin_descriptor {
    clap_version_t clap_version;
    const char *id;
    const char *name;
    const char *vendor;
    const char *url;
    const char *manual_url;
    const char *support_url;
    const char *version;
    const char *description;
    const char *const *features;
} clap_plugin_descriptor_t;

typedef struct clap_host {
    clap_version_t clap_version;
    void *host_data;
    const char *name;
    const char *vendor;
    const char *url;
    const char *version;
    const void *(*get_extension)(const struct clap_host *host, const char *extension_id);
    void (*request_restart)(const struct clap_host *host);
    void (*request_process)(const struct clap_host *host);
    void (*request_callback)(const struct clap_host *host);
} clap_host_t;

typedef struct clap_audio_buffer {
    float **data32;
    double **data64;
    uint32_t channel_count;
    uint32_t latency;
    uint64_t constant_mask;
} clap_audio_buffer_t;

typedef struct clap_input_events {
    void *ctx;
    uint32_t (*size)(const struct clap_input_events *list);
    const void *(*get)(const struct clap_input_events *list, uint32_t index);
} clap_input_events_t;

typedef struct clap_output_events {
    void *ctx;
    bool (*try_push)(const struct clap_output_events *list, const void *event);
} clap_output_events_t;

typedef struct clap_process {
    int64_t steady_time;
    uint32_t frames_count;
    const void *transport;
    const clap_audio_buffer_t *audio_inputs;
    clap_audio_buffer_t *audio_outputs;
    uint32_t audio_inputs_count;
    uint32_t audio_outputs_count;
    const clap_input_events_t *in_events;
    const clap_output_events_t *out_events;
} clap_process_t;

typedef struct clap_plugin {
    const clap_plugin_descriptor_t *desc;
    void *plugin_data;
    bool (*init)(const struct clap_plugin *plugin);
    void (*destroy)(const struct clap_plugin *plugin);
    bool (*activate)(const struct clap_plugin *plugin, double sample_rate, uint32_t min_frames, uint32_t max_frames);
    void (*deactivate)(const struct clap_plugin *plugin);
    bool (*start_processing)(const struct clap_plugin *plugin);
    void (*stop_processing)(const struct clap_plugin *plugin);
    void (*reset)(const struct clap_plugin *plugin);
    int32_t (*process)(const struct clap_plugin *plugin, const clap_process_t *process);
    const void *(*get_extension)(const struct clap_plugin *plugin, const char *id);
    void (*on_main_thread)(const struct clap_plugin *plugin);
} clap_plugin_t;

typedef struct clap_plugin_factory {
    uint32_t (*get_plugin_count)(const struct clap_plugin_factory *factory);
    const clap_plugin_descriptor_t *(*get_plugin_descriptor)(const struct clap_plugin_factory *factory, uint32_t index);
    const clap_plugin_t *(*create_plugin)(const struct clap_plugin_factory *factory, const clap_host_t *host, const char *plugin_id);
} clap_plugin_factory_t;

typedef struct clap_param_info {
    uint32_t id;
    uint32_t flags;
    void *cookie;
    char name[256];
    char module[1024];
    double min_value;
    double max_value;
    double default_value;
} clap_param_info_t;

typedef struct clap_plugin_params {
    uint32_t (*count)(const clap_plugin_t *plugin);
    bool (*get_info)(const clap_plugin_t *plugin, uint32_t param_index, clap_param_info_t *param_info);
    bool (*get_value)(const clap_plugin_t *plugin, uint32_t param_id, double *out_value);
    bool (*value_to_text)(const clap_plugin_t *plugin, uint32_t param_id, double value, char *out_buffer, uint32_t out_buffer_capacity);
    bool (*text_to_value)(const clap_plugin_t *plugin, uint32_t param_id, const char *param_value_text, double *out_value);
    void (*flush)(const clap_plugin_t *plugin, const void *in, const void *out);
} clap_plugin_params_t;

// Percadyn optional direct param setter extension for immediate control
typedef struct percadyn_clap_direct_params {
    void (*set_value)(const clap_plugin_t *plugin, uint32_t param_id, double value);
} percadyn_clap_direct_params_t;

// --- LADSPA 1.1 ABI ---
typedef float LADSPA_Data;
typedef int LADSPA_Properties;
typedef int LADSPA_PortDescriptor;
typedef int LADSPA_PortRangeHintDescriptor;
typedef void *LADSPA_Handle;

static constexpr LADSPA_PortDescriptor LADSPA_PORT_INPUT   = 0x1;
static constexpr LADSPA_PortDescriptor LADSPA_PORT_OUTPUT  = 0x2;
static constexpr LADSPA_PortDescriptor LADSPA_PORT_CONTROL = 0x4;
static constexpr LADSPA_PortDescriptor LADSPA_PORT_AUDIO   = 0x8;

static constexpr LADSPA_PortRangeHintDescriptor LADSPA_HINT_BOUNDED_BELOW = 0x1;
static constexpr LADSPA_PortRangeHintDescriptor LADSPA_HINT_BOUNDED_ABOVE = 0x2;

typedef struct _LADSPA_PortRangeHint {
    LADSPA_PortRangeHintDescriptor HintDescriptor;
    LADSPA_Data LowerBound;
    LADSPA_Data UpperBound;
} LADSPA_PortRangeHint;

typedef struct _LADSPA_Descriptor {
    unsigned long UniqueID;
    const char *Label;
    LADSPA_Properties Properties;
    const char *Name;
    const char *Maker;
    const char *Copyright;
    unsigned long PortCount;
    const LADSPA_PortDescriptor *PortDescriptors;
    const char *const *PortNames;
    const LADSPA_PortRangeHint *PortRangeHints;
    void *ImplementationData;
    LADSPA_Handle (*instantiate)(const struct _LADSPA_Descriptor *Descriptor, unsigned long SampleRate);
    void (*connect_port)(LADSPA_Handle Instance, unsigned long Port, LADSPA_Data *DataLocation);
    void (*activate)(LADSPA_Handle Instance);
    void (*run)(LADSPA_Handle Instance, unsigned long SampleCount);
    void (*run_adding)(LADSPA_Handle Instance, unsigned long SampleCount);
    void (*set_run_adding_gain)(LADSPA_Handle Instance, LADSPA_Data Gain);
    void (*deactivate)(LADSPA_Handle Instance);
    void (*cleanup)(LADSPA_Handle Instance);
} LADSPA_Descriptor;

typedef const LADSPA_Descriptor *(*LADSPA_Descriptor_Function)(unsigned long Index);

// --- VST3 COM Factory ABI Subset (Steinberg IPluginFactory) ---
typedef char VST3_TUID[16];

struct VST3_PFactoryInfo {
    char vendor[64];
    char url[256];
    char email[128];
    int32_t flags;
};

struct VST3_PClassInfo {
    VST3_TUID cid;
    int32_t cardinality;
    char category[32];
    char name[64];
};

struct VST3_IPluginFactory;
struct VST3_IPluginFactoryVtbl {
    int32_t (*queryInterface)(VST3_IPluginFactory *self, const VST3_TUID iid, void **obj);
    uint32_t (*addRef)(VST3_IPluginFactory *self);
    uint32_t (*release)(VST3_IPluginFactory *self);
    int32_t (*getFactoryInfo)(VST3_IPluginFactory *self, VST3_PFactoryInfo *info);
    int32_t (*countClasses)(VST3_IPluginFactory *self);
    int32_t (*getClassInfo)(VST3_IPluginFactory *self, int32_t index, VST3_PClassInfo *info);
};

struct VST3_IPluginFactory {
    VST3_IPluginFactoryVtbl *vtbl;
};

typedef VST3_IPluginFactory *(*VST3_GetPluginFactoryFn)(void);

} // extern "C"

namespace percadyn {

struct ParamMeta {
    std::string id;
    std::string name;
    double minVal = 0.0;
    double maxVal = 1.0;
    double defaultVal = 0.5;
    std::string unit;
};

struct PluginRecord {
    std::string pluginId;
    std::string name;
    std::string vendor;
    std::string format; // "VST3" | "AU" | "CLAP" | "LV2" | "LADSPA"
    bool isInstrument = false;
    std::string category;
    std::string binaryPath;
    std::vector<ParamMeta> parameters;
};

struct ScanPaths {
    std::vector<std::string> vst3;
    std::vector<std::string> au;
    std::vector<std::string> clap;
    std::vector<std::string> lv2;
    std::vector<std::string> ladspa;
    bool safeScan = true;
    std::vector<std::string> ignoredPatterns;
};

class PluginHost {
public:
    PluginHost();
    ~PluginHost();

    std::vector<PluginRecord> scanAll(const ScanPaths &paths);
    const std::vector<PluginRecord> &catalog() const { return catalog_; }

    bool setParameter(const std::string &slotId, const std::string &pluginId, const std::string &paramId, double value);
    bool processTestBlock(const std::string &pluginId, float *left, float *right, uint32_t numFrames, double sampleRate);

    static std::string platformName();
    static std::vector<std::string> supportedFormats();

private:
    std::vector<PluginRecord> catalog_;
    std::unordered_map<std::string, std::unordered_map<std::string, double>> paramOverrides_;

    void scanClapDir(const std::string &dir, const std::vector<std::string> &ignored);
    void scanLadspaDir(const std::string &dir, const std::vector<std::string> &ignored);
    void scanLv2Dir(const std::string &dir, const std::vector<std::string> &ignored);
    void scanVst3Dir(const std::string &dir, bool safeScan, const std::vector<std::string> &ignored);
    void scanAuSystem(const std::vector<std::string> &ignored);
};

} // namespace percadyn
