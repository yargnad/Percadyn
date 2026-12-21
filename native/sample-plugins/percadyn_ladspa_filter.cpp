#include "plugin_abi.hpp"
#include <cmath>
#include <algorithm>

// Real LADSPA 1.1 Binary Audio Effect Plugin: "Percadyn Warm Lowpass"
// Smooth one-pole analog-style lowpass filter compiled as a native shared library.

namespace {

struct FilterInstance {
    double sampleRate;
    LADSPA_Data *input = nullptr;
    LADSPA_Data *output = nullptr;
    LADSPA_Data *cutoffHz = nullptr;
    float z1 = 0.0f;
};

static const LADSPA_PortDescriptor kPortDescs[3] = {
    LADSPA_PORT_INPUT | LADSPA_PORT_AUDIO,
    LADSPA_PORT_OUTPUT | LADSPA_PORT_AUDIO,
    LADSPA_PORT_INPUT | LADSPA_PORT_CONTROL
};

static const char *const kPortNames[3] = { "Audio In", "Audio Out", "Cutoff (Hz)" };

static const LADSPA_PortRangeHint kPortHints[3] = {
    { 0, 0.0f, 0.0f },
    { 0, 0.0f, 0.0f },
    { LADSPA_HINT_BOUNDED_BELOW | LADSPA_HINT_BOUNDED_ABOVE, 120.0f, 12000.0f }
};

static LADSPA_Handle inst_create(const LADSPA_Descriptor *, unsigned long sr) {
    auto *f = new FilterInstance{};
    f->sampleRate = static_cast<double>(sr > 0 ? sr : 48000);
    return f;
}

static void inst_connect(LADSPA_Handle h, unsigned long port, LADSPA_Data *data) {
    auto *f = static_cast<FilterInstance *>(h);
    if (port == 0) f->input = data;
    else if (port == 1) f->output = data;
    else if (port == 2) f->cutoffHz = data;
}

static void inst_run(LADSPA_Handle h, unsigned long count) {
    auto *f = static_cast<FilterInstance *>(h);
    if (!f->input || !f->output) return;
    const float fc = f->cutoffHz ? std::clamp(*f->cutoffHz, 120.0f, 12000.0f) : 2400.0f;
    const float alpha = 1.0f - std::exp(-2.0f * 3.14159265f * fc / static_cast<float>(f->sampleRate));
    float z = f->z1;
    for (unsigned long i = 0; i < count; ++i) {
        z += alpha * (f->input[i] - z);
        f->output[i] = z;
    }
    f->z1 = z;
}

static void inst_cleanup(LADSPA_Handle h) {
    delete static_cast<FilterInstance *>(h);
}

static const LADSPA_Descriptor kLadspaDesc = {
    9478201,
    "percadyn_warm_lp",
    0,
    "Percadyn Warm Lowpass",
    "Percadyn Open DSP",
    "MIT",
    3,
    kPortDescs,
    kPortNames,
    kPortHints,
    nullptr,
    inst_create,
    inst_connect,
    nullptr,
    inst_run,
    nullptr,
    nullptr,
    nullptr,
    inst_cleanup
};

} // namespace

extern "C" {
#if defined(_WIN32)
__declspec(dllexport)
#else
__attribute__((visibility("default")))
#endif
const LADSPA_Descriptor *ladspa_descriptor(unsigned long index) {
    return index == 0 ? &kLadspaDesc : nullptr;
}
}
