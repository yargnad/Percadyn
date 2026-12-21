#include "plugin_abi.hpp"
#include <cmath>
#include <cstring>
#include <cstdio>
#include <algorithm>

// Real CLAP 1.2 Binary Audio Effect Plugin: "Percadyn Analog Warmth"
// Soft-clipping harmonic tape saturator + output trim compiled as a native .clap library.

namespace {

struct WarmthState {
    double drive = 0.45;
    double mix = 0.85;
    double outputGain = 0.9;
    double sampleRate = 48000.0;
};

static const char *const kFeatures[] = { "audio-effect", "distortion", "stereo", nullptr };

static const clap_plugin_descriptor_t kDescriptor = {
    { 1, 2, 0 },
    "dev.percadyn.clap.analog-warmth",
    "Percadyn Analog Warmth",
    "Percadyn Open DSP",
    "https://percadyn.dev",
    "",
    "",
    "1.0.0",
    "Warm asymmetric tanh tape saturator built on the open CLAP 1.2 ABI.",
    kFeatures
};

static uint32_t params_count(const clap_plugin_t *) { return 3; }

static bool params_get_info(const clap_plugin_t *, uint32_t index, clap_param_info_t *info) {
    std::memset(info, 0, sizeof(*info));
    if (index == 0) {
        info->id = 0;
        std::snprintf(info->name, sizeof(info->name), "Drive");
        info->min_value = 0.0; info->max_value = 1.0; info->default_value = 0.45;
        return true;
    }
    if (index == 1) {
        info->id = 1;
        std::snprintf(info->name, sizeof(info->name), "Wet Mix");
        info->min_value = 0.0; info->max_value = 1.0; info->default_value = 0.85;
        return true;
    }
    if (index == 2) {
        info->id = 2;
        std::snprintf(info->name, sizeof(info->name), "Output Gain");
        info->min_value = 0.0; info->max_value = 1.5; info->default_value = 0.9;
        return true;
    }
    return false;
}

static bool params_get_value(const clap_plugin_t *plugin, uint32_t param_id, double *out_value) {
    auto *st = static_cast<WarmthState *>(plugin->plugin_data);
    if (!st || !out_value) return false;
    if (param_id == 0) { *out_value = st->drive; return true; }
    if (param_id == 1) { *out_value = st->mix; return true; }
    if (param_id == 2) { *out_value = st->outputGain; return true; }
    return false;
}

static void direct_set_value(const clap_plugin_t *plugin, uint32_t param_id, double value) {
    auto *st = static_cast<WarmthState *>(plugin->plugin_data);
    if (!st) return;
    if (param_id == 0) st->drive = std::clamp(value, 0.0, 1.0);
    else if (param_id == 1) st->mix = std::clamp(value, 0.0, 1.0);
    else if (param_id == 2) st->outputGain = std::clamp(value, 0.0, 1.5);
}

static const clap_plugin_params_t kParamsExt = {
    params_count, params_get_info, params_get_value, nullptr, nullptr, nullptr
};

static const percadyn_clap_direct_params_t kDirectExt = {
    direct_set_value
};

static bool plugin_init(const clap_plugin_t *) { return true; }
static void plugin_destroy(const clap_plugin_t *p) {
    delete static_cast<WarmthState *>(p->plugin_data);
    delete p;
}
static bool plugin_activate(const clap_plugin_t *p, double sr, uint32_t, uint32_t) {
    static_cast<WarmthState *>(p->plugin_data)->sampleRate = sr;
    return true;
}
static void plugin_deactivate(const clap_plugin_t *) {}
static bool plugin_start_processing(const clap_plugin_t *) { return true; }
static void plugin_stop_processing(const clap_plugin_t *) {}
static void plugin_reset(const clap_plugin_t *) {}

static int32_t plugin_process(const clap_plugin_t *p, const clap_process_t *proc) {
    auto *st = static_cast<WarmthState *>(p->plugin_data);
    if (!proc || proc->audio_inputs_count == 0 || proc->audio_outputs_count == 0) return 0;
    const auto &in = proc->audio_inputs[0];
    auto &out = proc->audio_outputs[0];
    const uint32_t chs = std::min(in.channel_count, out.channel_count);
    const float preGain = static_cast<float>(1.0 + st->drive * 6.0);
    const float wet = static_cast<float>(st->mix);
    const float dry = 1.0f - wet;
    const float outGain = static_cast<float>(st->outputGain);

    for (uint32_t ch = 0; ch < chs; ++ch) {
        const float *src = in.data32[ch];
        float *dst = out.data32[ch];
        for (uint32_t i = 0; i < proc->frames_count; ++i) {
            const float x = src[i];
            const float sat = std::tanh(x * preGain) / std::tanh(preGain);
            dst[i] = (x * dry + sat * wet) * outGain;
        }
    }
    return 1; // CLAP_PROCESS_CONTINUE
}

static const void *plugin_get_extension(const clap_plugin_t *, const char *id) {
    if (std::strcmp(id, "clap.params") == 0) return &kParamsExt;
    if (std::strcmp(id, "percadyn.direct_params") == 0) return &kDirectExt;
    return nullptr;
}
static void plugin_on_main_thread(const clap_plugin_t *) {}

static uint32_t factory_count(const clap_plugin_factory_t *) { return 1; }
static const clap_plugin_descriptor_t *factory_desc(const clap_plugin_factory_t *, uint32_t idx) {
    return idx == 0 ? &kDescriptor : nullptr;
}
static const clap_plugin_t *factory_create(const clap_plugin_factory_t *, const clap_host_t *, const char *id) {
    if (!id || std::strcmp(id, kDescriptor.id) != 0) return nullptr;
    auto *plug = new clap_plugin_t{};
    plug->desc = &kDescriptor;
    plug->plugin_data = new WarmthState{};
    plug->init = plugin_init;
    plug->destroy = plugin_destroy;
    plug->activate = plugin_activate;
    plug->deactivate = plugin_deactivate;
    plug->start_processing = plugin_start_processing;
    plug->stop_processing = plugin_stop_processing;
    plug->reset = plugin_reset;
    plug->process = plugin_process;
    plug->get_extension = plugin_get_extension;
    plug->on_main_thread = plugin_on_main_thread;
    return plug;
}

static const clap_plugin_factory_t kFactory = { factory_count, factory_desc, factory_create };

static bool entry_init(const char *) { return true; }
static void entry_deinit(void) {}
static const void *entry_get_factory(const char *factory_id) {
    if (factory_id && std::strcmp(factory_id, "clap.plugin-factory") == 0) return &kFactory;
    return nullptr;
}

} // namespace

extern "C" {
#if defined(_WIN32)
__declspec(dllexport)
#else
__attribute__((visibility("default")))
#endif
extern const clap_plugin_entry_t clap_entry = {
    { 1, 2, 0 },
    entry_init,
    entry_deinit,
    entry_get_factory
};
}
