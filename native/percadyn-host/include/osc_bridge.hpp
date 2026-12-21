#pragma once

#include <atomic>
#include <cstdint>
#include <cstring>
#include <deque>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

#if defined(_WIN32)
#include <winsock2.h>
#include <ws2tcpip.h>
#else
#include <arpa/inet.h>
#include <netdb.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <sys/time.h>
#include <unistd.h>
#endif

namespace percadyn {

struct OscArg {
    enum class Kind { Float, Int, String } kind = Kind::Float;
    float f = 0.0f;
    int32_t i = 0;
    std::string s;
};

struct OscEvent {
    std::string address;
    std::vector<OscArg> args;
};

struct OscConfig {
    bool enabled = true;
    int listenPort = 8000;
    std::string targetHost = "127.0.0.1";
    int targetPort = 9000;
};

class OscBridge {
public:
    OscBridge() = default;
    ~OscBridge() { stop(); }

    static void appendPaddedStr(std::vector<uint8_t> &buf, const std::string &str) {
        buf.insert(buf.end(), str.begin(), str.end());
        buf.push_back(0);
        while (buf.size() % 4 != 0) buf.push_back(0);
    }

    static void appendBe32(std::vector<uint8_t> &buf, uint32_t v) {
        buf.push_back(static_cast<uint8_t>((v >> 24) & 0xFF));
        buf.push_back(static_cast<uint8_t>((v >> 16) & 0xFF));
        buf.push_back(static_cast<uint8_t>((v >> 8) & 0xFF));
        buf.push_back(static_cast<uint8_t>(v & 0xFF));
    }

    static uint32_t readBe32(const uint8_t *p) {
        return (static_cast<uint32_t>(p[0]) << 24) |
               (static_cast<uint32_t>(p[1]) << 16) |
               (static_cast<uint32_t>(p[2]) << 8) |
               static_cast<uint32_t>(p[3]);
    }

    static std::vector<uint8_t> encodeMessage(const std::string &address, const std::vector<OscArg> &args) {
        std::vector<uint8_t> out;
        if (address.empty() || address[0] != '/') return out;
        appendPaddedStr(out, address);

        std::string tags = ",";
        for (const auto &a : args) {
            if (a.kind == OscArg::Kind::Float) tags.push_back('f');
            else if (a.kind == OscArg::Kind::Int) tags.push_back('i');
            else tags.push_back('s');
        }
        appendPaddedStr(out, tags);

        for (const auto &a : args) {
            if (a.kind == OscArg::Kind::Float) {
                uint32_t bits = 0;
                std::memcpy(&bits, &a.f, sizeof(bits));
                appendBe32(out, bits);
            } else if (a.kind == OscArg::Kind::Int) {
                uint32_t bits = static_cast<uint32_t>(a.i);
                appendBe32(out, bits);
            } else {
                appendPaddedStr(out, a.s);
            }
        }
        return out;
    }

    static bool readPaddedStr(const uint8_t *data, size_t len, size_t &off, std::string &out) {
        if (off >= len) return false;
        size_t start = off;
        while (off < len && data[off] != 0) ++off;
        if (off >= len) return false;
        out.assign(reinterpret_cast<const char *>(data + start), off - start);
        ++off; // skip null
        while (off % 4 != 0 && off < len) ++off;
        return true;
    }

    static void decodePacket(const uint8_t *data, size_t len, std::vector<OscEvent> &outEvents) {
        if (!data || len < 4) return;
        // Handle OSC #bundle recursively
        if (len >= 16 && std::memcmp(data, "#bundle\0", 8) == 0) {
            size_t off = 16; // skip "#bundle\0" + 8-byte timetag
            while (off + 4 <= len) {
                uint32_t elemSize = readBe32(data + off);
                off += 4;
                if (elemSize == 0 || off + elemSize > len) break;
                decodePacket(data + off, elemSize, outEvents);
                off += elemSize;
            }
            return;
        }

        size_t off = 0;
        OscEvent ev;
        if (!readPaddedStr(data, len, off, ev.address) || ev.address.empty() || ev.address[0] != '/') {
            return;
        }
        std::string tags;
        if (readPaddedStr(data, len, off, tags) && !tags.empty() && tags[0] == ',') {
            for (size_t i = 1; i < tags.size(); ++i) {
                char tag = tags[i];
                if (tag == 'f' && off + 4 <= len) {
                    uint32_t bits = readBe32(data + off);
                    off += 4;
                    OscArg a;
                    a.kind = OscArg::Kind::Float;
                    std::memcpy(&a.f, &bits, sizeof(bits));
                    ev.args.push_back(std::move(a));
                } else if (tag == 'i' && off + 4 <= len) {
                    uint32_t bits = readBe32(data + off);
                    off += 4;
                    OscArg a;
                    a.kind = OscArg::Kind::Int;
                    a.i = static_cast<int32_t>(bits);
                    ev.args.push_back(std::move(a));
                } else if (tag == 's') {
                    OscArg a;
                    a.kind = OscArg::Kind::String;
                    if (readPaddedStr(data, len, off, a.s)) {
                        ev.args.push_back(std::move(a));
                    }
                } else if (tag == 'T') {
                    OscArg a;
                    a.kind = OscArg::Kind::Int;
                    a.i = 1;
                    ev.args.push_back(std::move(a));
                } else if (tag == 'F') {
                    OscArg a;
                    a.kind = OscArg::Kind::Int;
                    a.i = 0;
                    ev.args.push_back(std::move(a));
                }
            }
        }
        outEvents.push_back(std::move(ev));
    }

    bool configure(const OscConfig &cfg) {
        bool needRestart = false;
        {
            std::lock_guard<std::mutex> lk(cfgMu_);
            if (cfg_.enabled != cfg.enabled || cfg_.listenPort != cfg.listenPort) {
                needRestart = true;
            }
            cfg_ = cfg;
        }
        if (needRestart || (cfg.enabled && !running_.load())) {
            stop();
            if (cfg.enabled) {
                return startListener(cfg.listenPort);
            }
        }
        return true;
    }

    OscConfig config() const {
        std::lock_guard<std::mutex> lk(cfgMu_);
        return cfg_;
    }

    bool isListening() const { return listening_.load(); }

    void stop() {
        running_.store(false);
        if (listenerThread_.joinable()) {
            listenerThread_.join();
        }
        listening_.store(false);
    }

    bool sendMessage(const std::string &address, const std::vector<OscArg> &args) {
        OscConfig c = config();
        if (!c.enabled || c.targetPort <= 0 || c.targetHost.empty()) return false;
        auto bytes = encodeMessage(address, args);
        if (bytes.empty()) return false;

        auto sock = socket(AF_INET, SOCK_DGRAM, 0);
#if defined(_WIN32)
        if (sock == INVALID_SOCKET) return false;
#else
        if (sock < 0) return false;
#endif
        sockaddr_in dst{};
        dst.sin_family = AF_INET;
        dst.sin_port = htons(static_cast<uint16_t>(c.targetPort));
        if (inet_pton(AF_INET, c.targetHost.c_str(), &dst.sin_addr) <= 0) {
            struct addrinfo hints{}, *res = nullptr;
            hints.ai_family = AF_INET;
            hints.ai_socktype = SOCK_DGRAM;
            if (getaddrinfo(c.targetHost.c_str(), nullptr, &hints, &res) == 0 && res) {
                dst.sin_addr = reinterpret_cast<sockaddr_in *>(res->ai_addr)->sin_addr;
                freeaddrinfo(res);
            } else {
                if (res) freeaddrinfo(res);
#if defined(_WIN32)
                closesocket(sock);
#else
                close(sock);
#endif
                return false;
            }
        }

        int sent = static_cast<int>(sendto(
            sock,
            reinterpret_cast<const char *>(bytes.data()),
            static_cast<int>(bytes.size()),
            0,
            reinterpret_cast<const sockaddr *>(&dst),
            sizeof(dst)));
#if defined(_WIN32)
        closesocket(sock);
#else
        close(sock);
#endif
        return sent == static_cast<int>(bytes.size());
    }

    std::vector<OscEvent> drainEvents() {
        std::lock_guard<std::mutex> lk(evMu_);
        std::vector<OscEvent> out(events_.begin(), events_.end());
        events_.clear();
        return out;
    }

private:
    bool startListener(int port) {
        auto sock = socket(AF_INET, SOCK_DGRAM, 0);
#if defined(_WIN32)
        if (sock == INVALID_SOCKET) return false;
        DWORD tv = 150;
        setsockopt(sock, SOL_SOCKET, SO_RCVTIMEO, reinterpret_cast<const char *>(&tv), sizeof(tv));
#else
        if (sock < 0) return false;
        int opt = 1;
        setsockopt(sock, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
        timeval tv{};
        tv.tv_sec = 0;
        tv.tv_usec = 150000;
        setsockopt(sock, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
#endif
        sockaddr_in addr{};
        addr.sin_family = AF_INET;
        addr.sin_addr.s_addr = htonl(INADDR_ANY);
        addr.sin_port = htons(static_cast<uint16_t>(port));

        if (bind(sock, reinterpret_cast<sockaddr *>(&addr), sizeof(addr)) < 0) {
#if defined(_WIN32)
            closesocket(sock);
#else
            close(sock);
#endif
            return false;
        }

        running_.store(true);
        listening_.store(true);
        listenerThread_ = std::thread([this, sock]() {
            uint8_t buf[4096];
            while (running_.load()) {
                int n = static_cast<int>(recvfrom(sock, reinterpret_cast<char *>(buf), sizeof(buf), 0, nullptr, nullptr));
                if (n > 0) {
                    std::vector<OscEvent> parsed;
                    decodePacket(buf, static_cast<size_t>(n), parsed);
                    if (!parsed.empty()) {
                        std::lock_guard<std::mutex> lk(evMu_);
                        for (auto &e : parsed) {
                            if (events_.size() >= 256) events_.pop_front();
                            events_.push_back(std::move(e));
                        }
                    }
                }
            }
#if defined(_WIN32)
            closesocket(sock);
#else
            close(sock);
#endif
        });
        return true;
    }

    mutable std::mutex cfgMu_;
    OscConfig cfg_{};
    std::mutex evMu_;
    std::deque<OscEvent> events_;
    std::atomic<bool> running_{ false };
    std::atomic<bool> listening_{ false };
    std::thread listenerThread_;
};

} // namespace percadyn
