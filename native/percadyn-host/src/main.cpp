#include "plugin_abi.hpp"
#include "osc_bridge.hpp"

#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_set>
#include <vector>

#if defined(_WIN32)
#include <winsock2.h>
#include <ws2tcpip.h>
using SockFd = SOCKET;
static void closeSock(SockFd s) { closesocket(s); }
#else
#include <arpa/inet.h>
#include <netdb.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>
using SockFd = int;
static constexpr SockFd INVALID_SOCKET = -1;
static void closeSock(SockFd s) { close(s); }
#endif

namespace fs = std::filesystem;

static std::string jsonEscape(const std::string &s) {
    std::string out;
    out.reserve(s.size() + 4);
    for (char c : s) {
        switch (c) {
            case '"': out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n"; break;
            case '\r': out += "\\r"; break;
            case '\t': out += "\\t"; break;
            default: out += c; break;
        }
    }
    return out;
}

static std::string serializeStringArray(const std::vector<std::string> &items) {
    std::ostringstream oss;
    oss << "[";
    for (size_t i = 0; i < items.size(); ++i) {
        if (i > 0) oss << ",";
        oss << "\"" << jsonEscape(items[i]) << "\"";
    }
    oss << "]";
    return oss.str();
}

static std::string serializePlugins(const std::vector<percadyn::PluginRecord> &plugins) {
    std::ostringstream oss;
    oss << "{\"plugins\":[";
    for (size_t i = 0; i < plugins.size(); ++i) {
        const auto &p = plugins[i];
        if (i > 0) oss << ",";
        oss << "{"
            << "\"pluginId\":\"" << jsonEscape(p.pluginId) << "\","
            << "\"name\":\"" << jsonEscape(p.name) << "\","
            << "\"vendor\":\"" << jsonEscape(p.vendor) << "\","
            << "\"format\":\"" << jsonEscape(p.format) << "\","
            << "\"isInstrument\":" << (p.isInstrument ? "true" : "false") << ","
            << "\"category\":\"" << jsonEscape(p.category) << "\","
            << "\"binaryPath\":\"" << jsonEscape(p.binaryPath) << "\","
            << "\"parameters\":[";
        for (size_t j = 0; j < p.parameters.size(); ++j) {
            const auto &pm = p.parameters[j];
            if (j > 0) oss << ",";
            oss << "{"
                << "\"id\":\"" << jsonEscape(pm.id) << "\","
                << "\"name\":\"" << jsonEscape(pm.name) << "\","
                << "\"min\":" << pm.minVal << ","
                << "\"max\":" << pm.maxVal << ","
                << "\"defaultValue\":" << pm.defaultVal << ","
                << "\"unit\":\"" << jsonEscape(pm.unit) << "\""
                << "}";
        }
        oss << "]}";
    }
    oss << "]}";
    return oss.str();
}

static std::string serializeOscEvents(const std::vector<percadyn::OscEvent> &events) {
    std::ostringstream oss;
    oss << "{\"events\":[";
    for (size_t i = 0; i < events.size(); ++i) {
        if (i > 0) oss << ",";
        oss << "{\"address\":\"" << jsonEscape(events[i].address) << "\",\"args\":[";
        for (size_t j = 0; j < events[i].args.size(); ++j) {
            if (j > 0) oss << ",";
            const auto &a = events[i].args[j];
            if (a.kind == percadyn::OscArg::Kind::Float) oss << a.f;
            else if (a.kind == percadyn::OscArg::Kind::Int) oss << a.i;
            else oss << "\"" << jsonEscape(a.s) << "\"";
        }
        oss << "]}";
    }
    oss << "]}";
    return oss.str();
}

static std::vector<std::string> extractJsonStrArray(const std::string &body, const std::string &key) {
    std::vector<std::string> out;
    std::string needle = "\"" + key + "\"";
    auto pos = body.find(needle);
    if (pos == std::string::npos) return out;
    pos = body.find('[', pos + needle.size());
    if (pos == std::string::npos) return out;
    auto end = body.find(']', pos + 1);
    if (end == std::string::npos) return out;
    std::string slice = body.substr(pos + 1, end - pos - 1);
    size_t i = 0;
    while (i < slice.size()) {
        auto q1 = slice.find('"', i);
        if (q1 == std::string::npos) break;
        std::string cur;
        size_t j = q1 + 1;
        while (j < slice.size() && slice[j] != '"') {
            if (slice[j] == '\\' && j + 1 < slice.size()) {
                ++j;
                if (slice[j] == '\\') cur.push_back('\\');
                else if (slice[j] == '"') cur.push_back('"');
                else if (slice[j] == '/') cur.push_back('/');
                else cur.push_back(slice[j]);
            } else {
                cur.push_back(slice[j]);
            }
            ++j;
        }
        if (!cur.empty()) out.push_back(std::move(cur));
        i = j + 1;
    }
    return out;
}

static std::vector<double> extractJsonNumArray(const std::string &body, const std::string &key) {
    std::vector<double> out;
    std::string needle = "\"" + key + "\"";
    auto pos = body.find(needle);
    if (pos == std::string::npos) return out;
    pos = body.find('[', pos + needle.size());
    if (pos == std::string::npos) return out;
    auto end = body.find(']', pos + 1);
    if (end == std::string::npos) return out;
    std::string slice = body.substr(pos + 1, end - pos - 1);
    std::istringstream iss(slice);
    std::string tok;
    while (std::getline(iss, tok, ',')) {
        try {
            out.push_back(std::stod(tok));
        } catch (...) {}
    }
    return out;
}

static std::string extractJsonStr(const std::string &body, const std::string &key) {
    std::string needle = "\"" + key + "\"";
    auto pos = body.find(needle);
    if (pos == std::string::npos) return "";
    pos = body.find(':', pos + needle.size());
    if (pos == std::string::npos) return "";
    pos = body.find('"', pos + 1);
    if (pos == std::string::npos) return "";
    std::string cur;
    size_t j = pos + 1;
    while (j < body.size() && body[j] != '"') {
        if (body[j] == '\\' && j + 1 < body.size()) {
            ++j;
            cur.push_back(body[j]);
        } else {
            cur.push_back(body[j]);
        }
        ++j;
    }
    return cur;
}

static double extractJsonNum(const std::string &body, const std::string &key, double def) {
    std::string needle = "\"" + key + "\"";
    auto pos = body.find(needle);
    if (pos == std::string::npos) return def;
    pos = body.find(':', pos + needle.size());
    if (pos == std::string::npos) return def;
    try {
        return std::stod(body.substr(pos + 1));
    } catch (...) {
        return def;
    }
}

static bool extractJsonBool(const std::string &body, const std::string &key, bool def) {
    std::string needle = "\"" + key + "\"";
    auto pos = body.find(needle);
    if (pos == std::string::npos) return def;
    pos = body.find(':', pos + needle.size());
    if (pos == std::string::npos) return def;
    ++pos;
    while (pos < body.size() && (body[pos] == ' ' || body[pos] == '\t' || body[pos] == '\n' || body[pos] == '\r')) ++pos;
    if (body.compare(pos, 4, "true") == 0) return true;
    if (body.compare(pos, 5, "false") == 0) return false;
    return def;
}

// Persistent plugin ignore list stored next to percadyn-host
static std::vector<std::string> loadIgnoredFile(const fs::path &filePath) {
    std::ifstream f(filePath);
    if (!f) return {};
    std::string content((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
    return extractJsonStrArray(content, "ignored");
}

static void saveIgnoredFile(const fs::path &filePath, const std::vector<std::string> &ignored) {
    std::ofstream f(filePath, std::ios::trunc);
    if (!f) return;
    f << "{\"ignored\":" << serializeStringArray(ignored) << "}\n";
}

static std::vector<std::string> dedupeStrings(const std::vector<std::string> &in) {
    std::vector<std::string> out;
    std::unordered_set<std::string> seen;
    for (const auto &s : in) {
        if (!s.empty() && seen.insert(s).second) out.push_back(s);
    }
    return out;
}

static percadyn::ScanPaths defaultScanPaths(
    const fs::path &extraPluginRoot,
    const std::vector<std::string> &persistedIgnored,
    const std::string &jsonBody = "") {
    percadyn::ScanPaths sp;
    sp.vst3 = {
        "/Library/Audio/Plug-Ins/VST3", "~/.vst3", "/usr/lib/vst3", "/usr/local/lib/vst3",
        "C:\\Program Files\\Common Files\\VST3",
        "C:\\Program Files (x86)\\Common Files\\VST3"
    };
    sp.au = { "/Library/Audio/Plug-Ins/Components", "~/Library/Audio/Plug-Ins/Components" };
    sp.clap = {
        "/Library/Audio/Plug-Ins/CLAP", "~/.clap", "/usr/lib/clap", "/usr/local/lib/clap",
        "C:\\Program Files\\Common Files\\CLAP"
    };
    sp.lv2 = {
        "/Library/Audio/Plug-Ins/LV2", "~/.lv2", "/usr/lib/lv2", "/usr/local/lib/lv2",
        "C:\\Program Files\\Common Files\\LV2"
    };
    sp.ladspa = {
        "/usr/lib/ladspa", "/usr/local/lib/ladspa", "~/.ladspa",
        "C:\\Program Files\\Common Files\\LADSPA"
    };
    sp.safeScan = true;
    sp.ignoredPatterns = persistedIgnored;

#if defined(_WIN32)
    if (const char *localApp = std::getenv("LOCALAPPDATA")) {
        sp.vst3.push_back(std::string(localApp) + "\\Programs\\Common\\VST3");
        sp.clap.push_back(std::string(localApp) + "\\Programs\\Common\\CLAP");
    }
    if (const char *appData = std::getenv("APPDATA")) {
        sp.lv2.push_back(std::string(appData) + "\\LV2");
    }
    if (const char *commonFiles = std::getenv("COMMONPROGRAMFILES")) {
        sp.vst3.push_back(std::string(commonFiles) + "\\VST3");
        sp.clap.push_back(std::string(commonFiles) + "\\CLAP");
        sp.lv2.push_back(std::string(commonFiles) + "\\LV2");
    }
#endif

    if (!jsonBody.empty()) {
        auto append = [](std::vector<std::string> &dst, const std::vector<std::string> &extra) {
            dst.insert(dst.end(), extra.begin(), extra.end());
        };
        append(sp.vst3, extractJsonStrArray(jsonBody, "vst3"));
        append(sp.au, extractJsonStrArray(jsonBody, "au"));
        append(sp.clap, extractJsonStrArray(jsonBody, "clap"));
        append(sp.lv2, extractJsonStrArray(jsonBody, "lv2"));
        append(sp.ladspa, extractJsonStrArray(jsonBody, "ladspa"));
        append(sp.ignoredPatterns, extractJsonStrArray(jsonBody, "ignored"));
        sp.safeScan = extractJsonBool(jsonBody, "safeScan", true);
    }
    sp.ignoredPatterns = dedupeStrings(sp.ignoredPatterns);

    if (!extraPluginRoot.empty()) {
        sp.clap.insert(sp.clap.begin(), (extraPluginRoot / "clap").string());
        sp.ladspa.insert(sp.ladspa.begin(), (extraPluginRoot / "ladspa").string());
        sp.vst3.insert(sp.vst3.begin(), (extraPluginRoot / "vst3").string());
        sp.lv2.insert(sp.lv2.begin(), (extraPluginRoot / "lv2").string());
    }
    return sp;
}

static bool resolvesToLoopback(const std::string &hostname) {
    struct addrinfo hints{}, *res = nullptr;
    hints.ai_family = AF_INET;
    hints.ai_socktype = SOCK_STREAM;
    if (getaddrinfo(hostname.c_str(), nullptr, &hints, &res) != 0 || !res) {
        return false;
    }
    bool ok = false;
    for (auto *p = res; p != nullptr; p = p->ai_next) {
        if (p->ai_family == AF_INET) {
            auto *sin = reinterpret_cast<sockaddr_in *>(p->ai_addr);
            uint32_t ip = ntohl(sin->sin_addr.s_addr);
            if ((ip & 0xFF000000u) == 0x7F000000u) { // 127.x.x.x
                ok = true;
                break;
            }
        }
    }
    freeaddrinfo(res);
    return ok;
}

static int runSelfTest(percadyn::PluginHost &host, const fs::path &pluginRoot) {
    std::cout << "[percadyn-host] Running native plugin + OSC self-test (platform=" << percadyn::PluginHost::platformName() << ")\n";
    percadyn::ScanPaths paths;
    paths.safeScan = true;
    paths.clap = { (pluginRoot / "clap").string() };
    paths.ladspa = { (pluginRoot / "ladspa").string() };
    auto found = host.scanAll(paths);
    std::cout << "[percadyn-host] Discovered " << found.size() << " bundled self-test plugins:\n";
    for (const auto &p : found) {
        std::cout << "  - [" << p.format << "] " << p.name << " (" << p.pluginId << ") params=" << p.parameters.size() << "\n";
    }
    if (found.size() < 2) {
        std::cerr << "[percadyn-host] FAIL: Expected at least 2 compiled sample plugins (CLAP + LADSPA)\n";
        return 1;
    }

    // Generate 256-sample 440Hz sine test buffer and verify DSP processing through bundled sample CLAP/LADSPA plugins
    constexpr uint32_t N = 256;
    for (const auto &p : found) {
        if (p.format != "CLAP" && p.format != "LADSPA") continue;
        std::vector<float> bufL(N), bufR(N);
        for (uint32_t i = 0; i < N; ++i) {
            float s = 0.65f * std::sin(2.0f * 3.14159265f * 440.0f * static_cast<float>(i) / 48000.0f);
            bufL[i] = s;
            bufR[i] = s;
        }
        host.setParameter("selftest", p.pluginId, "0", 0.75);
        if (!host.processTestBlock(p.pluginId, bufL.data(), bufR.data(), N, 48000.0)) {
            std::cerr << "[percadyn-host] FAIL: Audio processing failed for " << p.pluginId << "\n";
            return 1;
        }
        double energy = 0.0;
        for (float v : bufL) energy += static_cast<double>(v) * v;
        std::cout << "  ✓ DSP Verified [" << p.format << "] " << p.name << " -> output RMS=" << std::sqrt(energy / N) << "\n";
        if (energy <= 1e-6) {
            std::cerr << "[percadyn-host] FAIL: Zero output energy from " << p.pluginId << "\n";
            return 1;
        }
    }

    // Verify OSC 1.0 binary encoder/decoder round-trip
    percadyn::OscArg a1; a1.kind = percadyn::OscArg::Kind::Float; a1.f = 128.5f;
    auto packet = percadyn::OscBridge::encodeMessage("/percadyn/bpm", { a1 });
    std::vector<percadyn::OscEvent> decoded;
    percadyn::OscBridge::decodePacket(packet.data(), packet.size(), decoded);
    if (decoded.size() != 1 || decoded[0].address != "/percadyn/bpm" ||
        decoded[0].args.size() != 1 || std::fabs(decoded[0].args[0].f - 128.5f) > 0.001f) {
        std::cerr << "[percadyn-host] FAIL: OSC 1.0 codec round-trip failed\n";
        return 1;
    }
    std::cout << "  ✓ OSC 1.0 Verified (/percadyn/bpm -> " << decoded[0].args[0].f << ")\n";

    // Verify Ignore List skips matching plugins cleanly
    percadyn::ScanPaths filteredPaths = paths;
    filteredPaths.ignoredPatterns = { "Analog Warmth" };
    auto filtered = host.scanAll(filteredPaths);
    for (const auto &p : filtered) {
        if (p.name.find("Analog Warmth") != std::string::npos) {
            std::cerr << "[percadyn-host] FAIL: Ignored plugin was not filtered out\n";
            return 1;
        }
    }
    std::cout << "  ✓ Ignore List Verified (filtered count=" << filtered.size() << ")\n";
    std::cout << "[percadyn-host] SELF-TEST PASSED!\n";
    return 0;
}

static std::string mimeTypeFor(const fs::path &p) {
    const auto ext = p.extension().string();
    if (ext == ".html") return "text/html; charset=utf-8";
    if (ext == ".js" || ext == ".mjs") return "application/javascript; charset=utf-8";
    if (ext == ".css") return "text/css; charset=utf-8";
    if (ext == ".json") return "application/json; charset=utf-8";
    if (ext == ".webmanifest") return "application/manifest+json; charset=utf-8";
    if (ext == ".svg") return "image/svg+xml";
    if (ext == ".png") return "image/png";
    if (ext == ".ico") return "image/x-icon";
    if (ext == ".wasm") return "application/wasm";
    if (ext == ".wav") return "audio/wav";
    return "application/octet-stream";
}

static bool sendAll(SockFd sock, const char *data, size_t len) {
    size_t sent = 0;
    while (sent < len) {
        int n = static_cast<int>(send(sock, data + sent, static_cast<int>(std::min<size_t>(len - sent, 65536)), 0));
        if (n <= 0) return false;
        sent += static_cast<size_t>(n);
    }
    return true;
}

static void openBrowserUrl(const std::string &url) {
#if defined(__APPLE__)
    std::string cmd = "open \"" + url + "\" >/dev/null 2>&1 &";
    std::system(cmd.c_str());
#elif defined(_WIN32)
    std::string cmd = "start \"\" \"" + url + "\"";
    std::system(cmd.c_str());
#else
    std::string cmd = "xdg-open \"" + url + "\" >/dev/null 2>&1 &";
    std::system(cmd.c_str());
#endif
}

int main(int argc, char **argv) {
    int port = 47820;
    bool selfTest = false;
    bool autoOpen = false;
    bool bindLan = false;
    fs::path exeDir = fs::path(argv[0]).parent_path();
    if (exeDir.empty()) exeDir = fs::current_path();
    fs::path pluginRoot = exeDir / "plugins";
    fs::path webDir = exeDir / "web";
    fs::path ignoreFile = exeDir / "plugin-ignore.json";

    for (int i = 1; i < argc; ++i) {
        std::string arg = argv[i];
        if (arg == "--self-test") selfTest = true;
        else if (arg == "--open") autoOpen = true;
        else if (arg == "--lan") bindLan = true;
        else if (arg == "--port" && i + 1 < argc) port = std::stoi(argv[++i]);
        else if (arg == "--plugin-dir" && i + 1 < argc) pluginRoot = argv[++i];
        else if (arg == "--web-dir" && i + 1 < argc) webDir = argv[++i];
    }

    percadyn::PluginHost host;
    if (selfTest) {
        return runSelfTest(host, pluginRoot);
    }

#if defined(_WIN32)
    WSADATA wsaData;
    WSAStartup(MAKEWORD(2, 2), &wsaData);
#endif

    std::vector<std::string> persistedIgnored = loadIgnoredFile(ignoreFile);
    host.scanAll(defaultScanPaths(pluginRoot, persistedIgnored));

    // Start bidirectional UDP OSC 1.0 bridge (default listen :8000 -> target 127.0.0.1:9000)
    percadyn::OscBridge osc;
    percadyn::OscConfig oscCfg;
    osc.configure(oscCfg);

    std::error_code ec;
    const bool hasWebDir = fs::exists(webDir / "index.html", ec);
    const fs::path canonicalWebDir = hasWebDir ? fs::weakly_canonical(webDir, ec) : fs::path{};

    SockFd server = socket(AF_INET, SOCK_STREAM, 0);
    if (server == INVALID_SOCKET) {
        std::cerr << "[percadyn-host] Failed to create socket\n";
        return 1;
    }

    int opt = 1;
#if !defined(_WIN32)
    setsockopt(server, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
#endif

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = htonl(bindLan ? INADDR_ANY : INADDR_LOOPBACK);
    addr.sin_port = htons(static_cast<uint16_t>(port));

    if (bind(server, reinterpret_cast<sockaddr *>(&addr), sizeof(addr)) < 0) {
        std::cerr << "[percadyn-host] Failed to bind port " << port << "\n";
        closeSock(server);
        return 1;
    }
    listen(server, 32);

    const bool hasLocalDomain = resolvesToLoopback("percadyn.local");
    const std::string baseUrl = hasLocalDomain
        ? ("http://percadyn.local:" + std::to_string(port))
        : ("http://127.0.0.1:" + std::to_string(port));

    std::cout << "[percadyn-host] v1.3.1 listening on " << baseUrl
              << " (" << percadyn::PluginHost::platformName()
              << ", " << host.catalog().size() << " native plugins ready, "
              << persistedIgnored.size() << " ignored"
              << (osc.isListening() ? (", OSC UDP :" + std::to_string(osc.config().listenPort)) : ", OSC idle")
              << (hasWebDir ? ", standalone UI enabled" : ", API-only mode") << ")\n" << std::flush;

    if (autoOpen) {
        openBrowserUrl(baseUrl);
    }

    while (true) {
        SockFd client = accept(server, nullptr, nullptr);
        if (client == INVALID_SOCKET) continue;

        // Set short receive timeout so malformed clients never stall the loop
#if defined(_WIN32)
        DWORD rcvTimeout = 2000;
        setsockopt(client, SOL_SOCKET, SO_RCVTIMEO, reinterpret_cast<const char *>(&rcvTimeout), sizeof(rcvTimeout));
#else
        timeval rcvTimeout{};
        rcvTimeout.tv_sec = 2;
        rcvTimeout.tv_usec = 0;
        setsockopt(client, SOL_SOCKET, SO_RCVTIMEO, &rcvTimeout, sizeof(rcvTimeout));
#endif
        std::string req;
        req.reserve(4096);
        char buf[8192];
        size_t headerEnd = std::string::npos;
        size_t expectedBodyLen = 0;
        bool parsedHeaders = false;

        while (req.size() < 1024 * 1024) {
            int n = static_cast<int>(recv(client, buf, sizeof(buf), 0));
            if (n <= 0) break;
            req.append(buf, static_cast<size_t>(n));
            if (!parsedHeaders) {
                headerEnd = req.find("\r\n\r\n");
                if (headerEnd != std::string::npos) {
                    parsedHeaders = true;
                    std::string lowerHdr = req.substr(0, headerEnd);
                    std::transform(lowerHdr.begin(), lowerHdr.end(), lowerHdr.begin(),
                                   [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
                    auto clPos = lowerHdr.find("content-length:");
                    if (clPos != std::string::npos) {
                        try {
                            expectedBodyLen = static_cast<size_t>(std::stoul(lowerHdr.substr(clPos + 15)));
                        } catch (...) {
                            expectedBodyLen = 0;
                        }
                    }
                }
            }
            if (parsedHeaders && (req.size() - (headerEnd + 4)) >= expectedBodyLen) {
                break;
            }
        }

        if (req.empty()) {
            closeSock(client);
            continue;
        }
        std::istringstream iss(req);
        std::string method, rawPath;
        iss >> method >> rawPath;

        // Strip query string
        std::string path = rawPath;
        auto qPos = path.find('?');
        if (qPos != std::string::npos) path = path.substr(0, qPos);

        // Normalize /native-api/* -> /api/* so standalone dist/ works identically to Vite proxy
        if (path.rfind("/native-api/", 0) == 0) {
            path = "/api/" + path.substr(12);
        }

        std::string body;
        if (headerEnd != std::string::npos) {
            body = req.substr(headerEnd + 4);
            if (expectedBodyLen > 0 && body.size() > expectedBodyLen) {
                body.resize(expectedBodyLen);
            }
        }

        std::string payload;
        std::string contentType = "application/json";
        int status = 200;

        if (method == "OPTIONS") {
            payload = "";
            status = 204;
        } else if (path == "/api/health") {
            auto oc = osc.config();
            std::ostringstream oss;
            oss << "{"
                << "\"version\":\"1.3.1\","
                << "\"platform\":\"" << percadyn::PluginHost::platformName() << "\","
                << "\"audioBackend\":\"native-host\","
                << "\"scannedCount\":" << host.catalog().size() << ","
                << "\"ignoredCount\":" << persistedIgnored.size() << ","
                << "\"localUri\":\"" << jsonEscape(baseUrl) << "\","
                << "\"hasLocalDomain\":" << (hasLocalDomain ? "true" : "false") << ","
                << "\"oscEnabled\":" << (oc.enabled ? "true" : "false") << ","
                << "\"oscListening\":" << (osc.isListening() ? "true" : "false") << ","
                << "\"oscListenPort\":" << oc.listenPort << ","
                << "\"oscTargetHost\":\"" << jsonEscape(oc.targetHost) << "\","
                << "\"oscTargetPort\":" << oc.targetPort << ","
                << "\"supportedFormats\":[";
            auto fmts = percadyn::PluginHost::supportedFormats();
            for (size_t i = 0; i < fmts.size(); ++i) {
                if (i > 0) oss << ",";
                oss << "\"" << fmts[i] << "\"";
            }
            oss << "]}";
            payload = oss.str();
        } else if (path == "/api/plugins/scan") {
            auto sp = defaultScanPaths(pluginRoot, persistedIgnored, body);
            auto found = host.scanAll(sp);
            std::cout << "[percadyn-host] Scanned " << found.size() << " native plugins (safeScan="
                      << (sp.safeScan ? "true" : "false") << ", ignored=" << sp.ignoredPatterns.size() << ").\n" << std::flush;
            payload = serializePlugins(found);
        } else if (path == "/api/plugins/ignore") {
            if (method == "POST") {
                std::string action = extractJsonStr(body, "action");
                std::string pat = extractJsonStr(body, "pattern");
                if (action == "add" && !pat.empty()) {
                    persistedIgnored.push_back(pat);
                    persistedIgnored = dedupeStrings(persistedIgnored);
                } else if (action == "remove" && !pat.empty()) {
                    persistedIgnored.erase(
                        std::remove(persistedIgnored.begin(), persistedIgnored.end(), pat),
                        persistedIgnored.end());
                } else if (action == "replace") {
                    persistedIgnored = dedupeStrings(extractJsonStrArray(body, "ignored"));
                }
                saveIgnoredFile(ignoreFile, persistedIgnored);
                host.scanAll(defaultScanPaths(pluginRoot, persistedIgnored));
            }
            payload = "{\"ok\":true,\"ignored\":" + serializeStringArray(persistedIgnored) + "}";
        } else if (path == "/api/plugins/param") {
            std::string slotId = extractJsonStr(body, "slotId");
            std::string pluginId = extractJsonStr(body, "pluginId");
            std::string paramId = extractJsonStr(body, "paramId");
            double val = extractJsonNum(body, "value", 0.5);
            host.setParameter(slotId, pluginId, paramId, val);
            payload = "{\"ok\":true}";
        } else if (path == "/api/osc/config" && method == "POST") {
            percadyn::OscConfig next = osc.config();
            next.enabled = extractJsonBool(body, "enabled", next.enabled);
            next.listenPort = static_cast<int>(extractJsonNum(body, "listenPort", next.listenPort));
            std::string th = extractJsonStr(body, "targetHost");
            if (!th.empty()) next.targetHost = th;
            next.targetPort = static_cast<int>(extractJsonNum(body, "targetPort", next.targetPort));
            bool ok = osc.configure(next);
            std::ostringstream oss;
            oss << "{\"ok\":" << (ok ? "true" : "false")
                << ",\"listening\":" << (osc.isListening() ? "true" : "false")
                << ",\"listenPort\":" << next.listenPort
                << ",\"targetHost\":\"" << jsonEscape(next.targetHost) << "\""
                << ",\"targetPort\":" << next.targetPort << "}";
            payload = oss.str();
        } else if (path == "/api/osc/events") {
            auto evs = osc.drainEvents();
            payload = serializeOscEvents(evs);
        } else if (path == "/api/osc/send" && method == "POST") {
            std::string address = extractJsonStr(body, "address");
            auto nums = extractJsonNumArray(body, "args");
            std::vector<percadyn::OscArg> args;
            for (double v : nums) {
                percadyn::OscArg a;
                a.kind = percadyn::OscArg::Kind::Float;
                a.f = static_cast<float>(v);
                args.push_back(a);
            }
            bool sent = osc.sendMessage(address, args);
            payload = sent ? "{\"ok\":true}" : "{\"ok\":false}";
        } else if (method == "POST" && path == "/api/update") {
            payload = "{\"ok\":true,\"status\":\"updating\",\"message\":\"Detached updater launched; host exiting for safe replacement.\"}";
            std::ostringstream uhdr;
            uhdr << "HTTP/1.1 200 OK\r\n"
                 << "Access-Control-Allow-Origin: *\r\n"
                 << "Access-Control-Allow-Private-Network: true\r\n"
                 << "Content-Type: application/json\r\n"
                 << "Content-Length: " << payload.size() << "\r\n"
                 << "Connection: close\r\n\r\n";
            std::string uStr = uhdr.str();
            sendAll(client, uStr.data(), uStr.size());
            sendAll(client, payload.data(), payload.size());
            closeSock(client);
            closeSock(server);
            osc.stop();
            std::cout << "[percadyn-host] Launching detached auto-updater and exiting...\n" << std::flush;
#if defined(_WIN32)
            std::string cmd =
                "start \"Percadyn Studio Updater\" powershell -NoProfile -ExecutionPolicy Bypass -Command "
                "\"Write-Host '[percadyn] Waiting for host to close...' -ForegroundColor Yellow; "
                "Start-Sleep -Seconds 2; "
                "irm 'https://raw.githubusercontent.com/yargnad/Percadyn/main/install.ps1?auto=1' | iex; "
                "& \\\"$env:LOCALAPPDATA\\PercadynStudio\\percadyn-studio.cmd\\\"\"";
            std::system(cmd.c_str());
#elif defined(__APPLE__)
            std::string cmd =
                "nohup bash -c 'sleep 2; curl -fsSL \"https://raw.githubusercontent.com/yargnad/Percadyn/main/install.sh?auto=1\" | bash && open \"$HOME/Applications/Percadyn Studio.app\"' >/tmp/percadyn-update.log 2>&1 &";
            (void)std::system(cmd.c_str());
#else
            std::string cmd =
                "nohup bash -c 'sleep 2; curl -fsSL \"https://raw.githubusercontent.com/yargnad/Percadyn/main/install.sh?auto=1\" | bash && \"$HOME/.local/bin/percadyn-studio\" &' >/tmp/percadyn-update.log 2>&1 &";
            (void)std::system(cmd.c_str());
#endif
            return 0;
        } else if (method == "GET" && hasWebDir && path.rfind("/api/", 0) != 0) {
            std::string rel = (path == "/" || path.empty()) ? "index.html" : path.substr(1);
            if (rel.find("..") != std::string::npos) {
                status = 403;
                payload = "{\"error\":\"Forbidden\"}";
            } else {
                fs::path candidate = fs::weakly_canonical(canonicalWebDir / rel, ec);
                if (ec || !fs::is_regular_file(candidate, ec)) {
                    candidate = canonicalWebDir / "index.html";
                }
                auto relCheck = candidate.lexically_relative(canonicalWebDir);
                if (relCheck.empty() || relCheck.string().rfind("..", 0) == 0) {
                    status = 403;
                    payload = "{\"error\":\"Forbidden\"}";
                } else {
                    std::ifstream f(candidate, std::ios::binary);
                    if (f) {
                        payload.assign((std::istreambuf_iterator<char>(f)), std::istreambuf_iterator<char>());
                        contentType = mimeTypeFor(candidate);
                    } else {
                        status = 404;
                        payload = "{\"error\":\"File not found\"}";
                    }
                }
            }
        } else {
            status = 404;
            payload = "{\"error\":\"Not found\"}";
        }

        const char *reason = (status == 200) ? "OK" : (status == 204 ? "No Content" : (status == 403 ? "Forbidden" : "Not Found"));
        std::ostringstream hdr;
        hdr << "HTTP/1.1 " << status << " " << reason << "\r\n"
            << "Access-Control-Allow-Origin: *\r\n"
            << "Access-Control-Allow-Private-Network: true\r\n"
            << "Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n"
            << "Access-Control-Allow-Headers: Content-Type\r\n"
            << "Cache-Control: no-cache, no-store, must-revalidate\r\n"
            << "Pragma: no-cache\r\n"
            << "Content-Type: " << contentType << "\r\n"
            << "Content-Length: " << payload.size() << "\r\n"
            << "Connection: close\r\n\r\n";
        std::string hdrStr = hdr.str();
        sendAll(client, hdrStr.data(), hdrStr.size());
        if (!payload.empty()) {
            sendAll(client, payload.data(), payload.size());
        }
        closeSock(client);
    }
    return 0;
}
