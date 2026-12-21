// Percadyn Studio — Web Audio DSP Engine, Lookahead Scheduler, FX Rack,
// Live Microphone & Master Bus WAV Recorder, and Cached Web MIDI Output.

class PercadynAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.masterLimiter = null;
    this.masterAnalyser = null;
    this.masterDest = null;
    this.auxReverb = null;
    this.auxReverbGain = null;
    this.auxDelay = null;
    this.auxDelayFb = null;
    this.auxDelayGain = null;
    this.impulseBuffer = null;

    this.tracks = new Map(); // trackId -> channel strip nodes
    this.groups = new Map(); // groupId -> shared group FX bus nodes
    this.audioClips = new Map(); // clipId -> AudioBuffer
    this.activeClipSources = [];

    // Cached Web MIDI ports (O(1) dispatch — no per-note enumeration)
    this.midiAccess = null;
    this.midiOutputs = new Map();

    // Lookahead scheduler state
    this.isPlaying = false;
    this.direction = 'forward';
    this.bpm = 118;
    this.swing = 0.08;
    this.lookaheadMs = 100;
    this.metronomeEnabled = false;
    this.nextStepTime = 0;
    this.stepIndex = 0;
    this.schedulerTimer = null;
    this.onStepCallback = null;

    // Recording state (Mic or Master Bus bounce)
    this.isRecording = false;
    this.recordSource = 'master'; // 'master' | 'mic'
    this.micStream = null;
    this.micSourceNode = null;
    this.recBuffersL = [];
    this.recBuffersR = [];
    this.recProcessor = null;
    this.recStartTime = 0;
    this.lastRecordingWavUrl = null;

    // Metering buffers
    this.meterArray = new Float32Array(256);
    this.scopeArray = new Float32Array(256);

    // iOS/iPadOS Safari audio unlock state
    this.iosUnlocked = false;
    this.unlockAudioEl = null;
    this.installGestureUnlock();
  }

  installGestureUnlock() {
    if (typeof window === 'undefined') return;
    const onGesture = () => {
      this.unlockIosAudio();
      if (this.ctx && this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('touchstart', onGesture, { capture: true, passive: true });
    window.addEventListener('pointerdown', onGesture, { capture: true, passive: true });
    window.addEventListener('click', onGesture, { capture: true, passive: true });
  }

  unlockIosAudio() {
    // 1. iPadOS / iOS 17+ AudioSession API: route Web Audio to Media Playback so Silent Mode does not mute it
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch {}

    // 2. HTML5 <audio> tiny silent WAV nudge (switches Safari AVAudioSession to Playback even when Silent Mode is on)
    if (!this.iosUnlocked && typeof Audio !== 'undefined') {
      try {
        if (!this.unlockAudioEl) {
          // 1-sample silent PCM WAV data URI
          const silentWav =
            'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
          this.unlockAudioEl = new Audio(silentWav);
          this.unlockAudioEl.setAttribute('playsinline', 'true');
          this.unlockAudioEl.preload = 'auto';
        }
        const p = this.unlockAudioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => { this.iosUnlocked = true; }).catch(() => {});
        } else {
          this.iosUnlocked = true;
        }
      } catch {}
    }

    // 3. Synchronously play a 1-sample silent Web Audio buffer if context already exists
    if (this.ctx) {
      try {
        if (this.ctx.state !== 'running') {
          this.ctx.resume().catch(() => {});
        }
        const buf = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch {}
    }
  }

  ensureContext(sampleRate = 48000) {
    this.unlockIosAudio();
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const isAppleTouch =
        typeof navigator !== 'undefined' &&
        (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
          (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
      try {
        // On iPadOS/iOS Safari, let CoreAudio pick its native hardware sample rate to avoid suspended/silent contexts
        this.ctx = isAppleTouch
          ? new AudioCtx()
          : new AudioCtx({ sampleRate, latencyHint: 'interactive' });
      } catch {
        this.ctx = new AudioCtx();
      }

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;

      this.masterLimiter = this.ctx.createDynamicsCompressor();
      this.masterLimiter.threshold.value = -1.0;
      this.masterLimiter.knee.value = 0.0;
      this.masterLimiter.ratio.value = 20.0;
      this.masterLimiter.attack.value = 0.002;
      this.masterLimiter.release.value = 0.06;

      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 512;
      this.masterAnalyser.smoothingTimeConstant = 0.78;
      this.freqArray = new Uint8Array(this.masterAnalyser.frequencyBinCount);

      this.masterGain.connect(this.masterLimiter);
      this.masterLimiter.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.ctx.destination);

      // Optional MediaStreamAudioDestinationNode so Video Synth can mux live master audio into .webm recordings
      try {
        if (typeof this.ctx.createMediaStreamDestination === 'function') {
          this.masterStreamDest = this.ctx.createMediaStreamDestination();
          this.masterLimiter.connect(this.masterStreamDest);
        }
      } catch {
        this.masterStreamDest = null;
      }

      // Aux Algorithmic Hall Reverb
      this.impulseBuffer = this.buildReverbImpulse(2.6, 2.2);
      this.auxReverb = this.ctx.createConvolver();
      this.auxReverb.buffer = this.impulseBuffer;
      this.auxReverbGain = this.ctx.createGain();
      this.auxReverbGain.gain.value = 0.65;
      this.auxReverb.connect(this.auxReverbGain);
      this.auxReverbGain.connect(this.masterGain);

      // Aux Stereo Feedback Delay
      this.auxDelay = this.ctx.createDelay(2.0);
      this.auxDelay.delayTime.value = 0.375;
      this.auxDelayFb = this.ctx.createGain();
      this.auxDelayFb.gain.value = 0.4;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 3400;
      this.auxDelayGain = this.ctx.createGain();
      this.auxDelayGain.gain.value = 0.55;

      this.auxDelay.connect(delayFilter);
      delayFilter.connect(this.auxDelayFb);
      this.auxDelayFb.connect(this.auxDelay);
      delayFilter.connect(this.auxDelayGain);
      this.auxDelayGain.connect(this.masterGain);

      // Play a 1-sample silent buffer immediately on creation to unlock iOS/iPadOS audio graph
      try {
        const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const s = this.ctx.createBufferSource();
        s.buffer = b;
        s.connect(this.ctx.destination);
        s.start(0);
      } catch {}

      this.initMidi();
    }
    if (this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  buildReverbImpulse(durationSec = 2.5, decay = 2.2) {
    const rate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(rate * durationSec));
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return impulse;
  }

  async initMidi() {
    if (!navigator.requestMIDIAccess) return [];
    try {
      this.midiAccess = await navigator.requestMIDIAccess();
      this.refreshMidiPorts();
      this.midiAccess.onstatechange = () => this.refreshMidiPorts();
      return this.listMidiOutputs();
    } catch {
      return [];
    }
  }

  refreshMidiPorts() {
    this.midiOutputs.clear();
    if (!this.midiAccess) return;
    for (const [id, port] of this.midiAccess.outputs.entries()) {
      this.midiOutputs.set(id, port);
    }
  }

  listMidiOutputs() {
    const res = [];
    for (const [id, port] of this.midiOutputs.entries()) {
      res.push({ id, name: port.name || 'MIDI Out' });
    }
    return res;
  }

  async listAudioDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return { inputs: [{ id: 'default', label: 'Default Audio Input' }], outputs: [{ id: 'default', label: 'Default Audio Output' }] };
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const inputs = devices
        .filter((d) => d.kind === 'audioinput')
        .map((d, i) => ({ id: d.deviceId || `in-${i}`, label: d.label || `Audio Input ${i + 1}` }));
      const outputs = devices
        .filter((d) => d.kind === 'audiooutput')
        .map((d, i) => ({ id: d.deviceId || `out-${i}`, label: d.label || `Audio Output ${i + 1}` }));
      if (inputs.length === 0) inputs.push({ id: 'default', label: 'System Default Input' });
      if (outputs.length === 0) outputs.push({ id: 'default', label: 'System Default Output' });
      return { inputs, outputs };
    } catch {
      return { inputs: [{ id: 'default', label: 'Default Audio Input' }], outputs: [{ id: 'default', label: 'Default Audio Output' }] };
    }
  }

  dbToGain(db) {
    return db <= -59.5 ? 0 : Math.pow(10, db / 20);
  }

  makeSaturationCurve(amount = 0.35) {
    const k = Math.max(1, amount * 80);
    const n = 512;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  ensureTrackStrip(trackId) {
    this.ensureContext();
    if (this.tracks.has(trackId)) return this.tracks.get(trackId);

    const input = this.ctx.createGain();
    const fxIn = this.ctx.createGain();
    const fxOut = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner();
    const gain = this.ctx.createGain();
    const analyser = this.ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;

    const sendRev = this.ctx.createGain();
    sendRev.gain.value = 0.2;
    const sendDel = this.ctx.createGain();
    sendDel.gain.value = 0.1;

    input.connect(fxIn);
    fxIn.connect(fxOut);
    fxOut.connect(panner);
    panner.connect(gain);
    gain.connect(analyser);
    analyser.connect(this.masterGain);
    gain.connect(sendRev);
    sendRev.connect(this.auxReverb);
    gain.connect(sendDel);
    sendDel.connect(this.auxDelay);

    const strip = {
      input,
      fxIn,
      fxOut,
      fxNodes: [],
      fxSignature: '',
      panner,
      gain,
      analyser,
      sendRev,
      sendDel,
      routedGroupId: ''
    };
    this.tracks.set(trackId, strip);
    return strip;
  }

  ensureGroupBus(groupId) {
    this.ensureContext();
    if (this.groups.has(groupId)) return this.groups.get(groupId);

    const input = this.ctx.createGain();
    const fxIn = this.ctx.createGain();
    const fxOut = this.ctx.createGain();
    const gain = this.ctx.createGain();
    input.connect(fxIn);
    fxIn.connect(fxOut);
    fxOut.connect(gain);
    gain.connect(this.masterGain);

    const bus = {
      input,
      fxIn,
      fxOut,
      fxNodes: [],
      fxSignature: '',
      gain
    };
    this.groups.set(groupId, bus);
    return bus;
  }

  rebuildTrackFx(strip, fxChain) {
    const sig = JSON.stringify(fxChain.map((f) => [f.id, f.pluginId, f.enabled, f.mix, f.params]));
    if (strip.fxSignature === sig) return;
    strip.fxSignature = sig;

    try { strip.fxIn.disconnect(); } catch {}
    for (const node of strip.fxNodes) {
      try { node.disconnect(); } catch {}
    }
    strip.fxNodes = [];

    let prev = strip.fxIn;
    const activeFx = fxChain.filter((f) => f.enabled);
    for (const fx of activeFx) {
      const p = fx.params || {};
      const wet = Math.max(0, Math.min(1, fx.mix ?? 1.0));
      const dryGain = this.ctx.createGain();
      const wetGain = this.ctx.createGain();
      const merge = this.ctx.createGain();
      dryGain.gain.value = 1 - wet * 0.85;
      wetGain.gain.value = wet;

      let stageIn = null;
      let stageOut = null;

      if (fx.pluginId === 'percadyn.fx.eq3') {
        const low = this.ctx.createBiquadFilter();
        low.type = 'lowshelf';
        low.frequency.value = 180;
        low.gain.value = p.lowGain ?? 0;

        const mid = this.ctx.createBiquadFilter();
        mid.type = 'peaking';
        mid.frequency.value = p.midFreq ?? 1400;
        mid.Q.value = 1.2;
        mid.gain.value = p.midGain ?? 0;

        const high = this.ctx.createBiquadFilter();
        high.type = 'highshelf';
        high.frequency.value = 4800;
        high.gain.value = p.highGain ?? 0;

        low.connect(mid);
        mid.connect(high);
        stageIn = low;
        stageOut = high;
        strip.fxNodes.push(low, mid, high);
      } else if (fx.pluginId === 'percadyn.fx.filter') {
        const flt = this.ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = p.cutoff ?? 2800;
        flt.Q.value = p.resonance ?? 2.5;
        stageIn = flt;
        stageOut = flt;
        strip.fxNodes.push(flt);
      } else if (fx.pluginId === 'percadyn.fx.saturation' || fx.format === 'WAM2') {
        const shaper = this.ctx.createWaveShaper();
        shaper.curve = this.makeSaturationCurve(p.drive ?? 0.35);
        shaper.oversample = '2x';
        const tone = this.ctx.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.value = p.tone ?? 2600;
        shaper.connect(tone);
        stageIn = shaper;
        stageOut = tone;
        strip.fxNodes.push(shaper, tone);
      } else if (fx.pluginId === 'percadyn.fx.compressor') {
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = p.threshold ?? -16;
        comp.ratio.value = p.ratio ?? 4;
        comp.attack.value = p.attack ?? 0.01;
        comp.release.value = p.release ?? 0.15;
        stageIn = comp;
        stageOut = comp;
        strip.fxNodes.push(comp);
      } else if (fx.pluginId === 'percadyn.fx.delay') {
        const del = this.ctx.createDelay(2.0);
        del.delayTime.value = Math.max(0.02, Math.min(1.5, p.time ?? 0.375));
        const fb = this.ctx.createGain();
        fb.gain.value = Math.max(0, Math.min(0.88, p.feedback ?? 0.42));
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = p.tone ?? 3200;
        del.connect(lp);
        lp.connect(fb);
        fb.connect(del);
        stageIn = del;
        stageOut = lp;
        strip.fxNodes.push(del, fb, lp);
      } else if (fx.pluginId === 'percadyn.fx.reverb') {
        const conv = this.ctx.createConvolver();
        conv.buffer = this.impulseBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = p.damping ?? 4200;
        conv.connect(lp);
        stageIn = conv;
        stageOut = lp;
        strip.fxNodes.push(conv, lp);
      } else if (fx.pluginId === 'percadyn.fx.chorus') {
        const del = this.ctx.createDelay(0.1);
        del.delayTime.value = 0.014;
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = p.rate ?? 1.1;
        const depth = this.ctx.createGain();
        depth.gain.value = p.depth ?? 0.004;
        lfo.connect(depth);
        depth.connect(del.delayTime);
        lfo.start();
        stageIn = del;
        stageOut = del;
        strip.fxNodes.push(del, lfo, depth);
      } else {
        // Fallback transparent gain node for native-hosted slots in Web Audio mode
        const passthrough = this.ctx.createGain();
        stageIn = passthrough;
        stageOut = passthrough;
        strip.fxNodes.push(passthrough);
      }

      prev.connect(dryGain);
      dryGain.connect(merge);
      prev.connect(stageIn);
      stageOut.connect(wetGain);
      wetGain.connect(merge);
      strip.fxNodes.push(dryGain, wetGain, merge);
      prev = merge;
    }

    prev.connect(strip.fxOut);
  }

  syncMixerState(mixerPayload) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const groups = mixerPayload.groups || [];
    const anyTrackSolo = mixerPayload.tracks.some((t) => t.solo);
    const anyGroupSolo = groups.some((g) => g.solo);
    const anySolo = anyTrackSolo || anyGroupSolo;
    const groupMap = new Map();

    this.masterGain.gain.setTargetAtTime(this.dbToGain(mixerPayload.masterVolumeDb), now, 0.015);
    this.masterLimiter.threshold.setTargetAtTime(
      mixerPayload.limiterEnabled ? mixerPayload.limiterCeilingDb : 0.0,
      now,
      0.02
    );
    this.masterLimiter.ratio.setTargetAtTime(mixerPayload.limiterEnabled ? 20.0 : 1.0, now, 0.02);

    // Sync Shared Group FX Buses
    for (const g of groups) {
      groupMap.set(g.id, g);
      const bus = this.ensureGroupBus(g.id);
      const gAudible = !g.mute && (!anyGroupSolo || g.solo);
      bus.gain.gain.setTargetAtTime(gAudible ? this.dbToGain(g.volumeDb) : 0, now, 0.015);
      if (g.fxChain) {
        this.rebuildTrackFx(bus, g.fxChain);
      }
    }

    // Sync Tracks & Route Subtracks Through Their Group FX Bus
    for (const t of mixerPayload.tracks) {
      const strip = this.ensureTrackStrip(t.id);
      const gid = t.groupId && groupMap.has(t.groupId) ? t.groupId : '';
      if (strip.routedGroupId !== gid) {
        try { strip.analyser.disconnect(); } catch {}
        if (gid) {
          const bus = this.ensureGroupBus(gid);
          strip.analyser.connect(bus.input);
        } else {
          strip.analyser.connect(this.masterGain);
        }
        strip.routedGroupId = gid;
      }

      const grp = gid ? groupMap.get(gid) : null;
      const groupSoloActive = grp && grp.solo;
      const audible = !t.mute && (!grp || !grp.mute) && (!anySolo || t.solo || groupSoloActive);
      const targetGain = audible ? this.dbToGain(t.volumeDb) : 0;
      strip.gain.gain.setTargetAtTime(targetGain, now, 0.015);
      strip.panner.pan.setTargetAtTime(Math.max(-1, Math.min(1, t.pan)), now, 0.015);
      strip.sendRev.gain.setTargetAtTime(audible ? t.sendReverb : 0, now, 0.02);
      strip.sendDel.gain.setTargetAtTime(audible ? t.sendDelay : 0, now, 0.02);
      if (t.fxChain) {
        this.rebuildTrackFx(strip, t.fxChain);
      }
    }
  }

  triggerNote(trackId, pluginId, format, freq, midiNote, velocity, scheduledTime, params, rowIndex, midiChannel, midiOutputId) {
    const ctx = this.ensureContext();
    const t = Math.max(ctx.currentTime, scheduledTime || ctx.currentTime);
    const vel = Math.max(0.1, Math.min(1.0, velocity));
    const p = params || {};

    // External Web MIDI Output (O(1) cached lookup!)
    if (format === 'MIDI' || pluginId === 'percadyn.midi.out') {
      const port = midiOutputId ? this.midiOutputs.get(midiOutputId) : this.midiOutputs.values().next().value;
      if (port) {
        const ch = Math.max(0, Math.min(15, (midiChannel || 1) - 1));
        const velByte = Math.max(1, Math.min(127, Math.round(vel * 127)));
        const gateMs = p.gateMs ?? 180;
        const delayMs = Math.max(0, (t - ctx.currentTime) * 1000);
        const nowPerf = performance.now() + delayMs;
        port.send([0x90 | ch, midiNote, velByte], nowPerf);
        port.send([0x80 | ch, midiNote, 0], nowPerf + gateMs);
      }
      return;
    }

    const strip = this.ensureTrackStrip(trackId);

    if (pluginId === 'percadyn.synth.percussion') {
      this.synthPercussion(strip.input, t, vel, rowIndex ?? 0, p);
    } else if (pluginId === 'percadyn.synth.analog') {
      this.synthAnalog(strip.input, t, freq, vel, p);
    } else if (pluginId === 'percadyn.synth.pad') {
      this.synthPad(strip.input, t, freq, vel, p);
    } else {
      // Default: FM Glass Pluck (also serves as audition fallback for native plugins when offline)
      this.synthFmBell(strip.input, t, freq, vel, p);
    }
  }

  synthFmBell(dest, t, freq, vel, p) {
    const ctx = this.ctx;
    const harm = p.harmonicity ?? 2.0;
    const modIndex = p.modIndex ?? 3.2;
    const attack = Math.max(0.002, p.attack ?? 0.005);
    const decay = Math.max(0.05, p.decay ?? 0.42);
    const release = Math.max(0.05, p.release ?? 0.55);
    const cutoff = p.cutoff ?? 4200;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const flt = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, t);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * harm, t);

    modGain.gain.setValueAtTime(freq * modIndex * vel, t);
    modGain.gain.exponentialRampToValueAtTime(0.01, t + decay);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(16000, cutoff * (0.6 + vel * 0.7)), t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.28), t + decay + release);

    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(vel * 0.32, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay + release);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(flt);
    flt.connect(amp);
    amp.connect(dest);

    carrier.start(t);
    mod.start(t);
    const stopAt = t + attack + decay + release + 0.03;
    carrier.stop(stopAt);
    mod.stop(stopAt);
  }

  synthAnalog(dest, t, freq, vel, p) {
    const ctx = this.ctx;
    const detune = p.detune ?? 8;
    const cutoff = p.cutoff ?? 680;
    const resonance = p.resonance ?? 3.5;
    const attack = Math.max(0.002, p.attack ?? 0.01);
    const decay = Math.max(0.04, p.decay ?? 0.28);
    const release = Math.max(0.04, p.release ?? 0.22);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 0.5, t);
    osc1.detune.setValueAtTime(detune, t);
    osc2.detune.setValueAtTime(-detune * 0.5, t);

    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.Q.setValueAtTime(resonance, t);
    flt.frequency.setValueAtTime(Math.min(12000, cutoff * (1.2 + vel * 2.2)), t);
    flt.frequency.exponentialRampToValueAtTime(Math.max(90, cutoff * 0.55), t + decay + release);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(vel * 0.34, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay + release);

    osc1.connect(flt);
    osc2.connect(flt);
    flt.connect(amp);
    amp.connect(dest);

    osc1.start(t);
    osc2.start(t);
    const stopAt = t + attack + decay + release + 0.03;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  synthPad(dest, t, freq, vel, p) {
    const ctx = this.ctx;
    const detune = p.detune ?? 16;
    const cutoff = p.cutoff ?? 2100;
    const attack = Math.max(0.02, p.attack ?? 0.18);
    const release = Math.max(0.1, p.release ?? 1.1);

    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, t);
    flt.Q.value = 1.1;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(vel * 0.22, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);

    flt.connect(amp);
    amp.connect(dest);

    [-detune, 0, detune].forEach((d, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.setValueAtTime(d, t);
      osc.connect(flt);
      osc.start(t);
      osc.stop(t + attack + release + 0.05);
    });
  }

  synthPercussion(dest, t, vel, row, p) {
    const ctx = this.ctx;
    const punch = p.punch ?? 0.78;
    const tone = p.tone ?? 0.52;
    const decayScale = p.decay ?? 0.32;

    if (row >= 9) {
      // Deep 808 Kick
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140 + punch * 80, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
      amp.gain.setValueAtTime(vel * 0.72, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.18 + decayScale * 0.9);
      osc.connect(amp);
      amp.connect(dest);
      osc.start(t);
      osc.stop(t + 0.25 + decayScale);
    } else if (row >= 6) {
      // Snare / Rim
      const len = Math.floor(ctx.sampleRate * (0.1 + decayScale * 0.35));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400 + tone * 2000;
      bp.Q.value = 1.2;
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(vel * 0.42, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.1 + decayScale * 0.3);
      noise.connect(bp);
      bp.connect(amp);
      amp.connect(dest);
      noise.start(t);

      const body = ctx.createOscillator();
      const bodyAmp = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(210, t);
      body.frequency.exponentialRampToValueAtTime(115, t + 0.06);
      bodyAmp.gain.setValueAtTime(vel * 0.32, t);
      bodyAmp.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      body.connect(bodyAmp);
      bodyAmp.connect(dest);
      body.start(t);
      body.stop(t + 0.11);
    } else if (row >= 3) {
      // Metallic FM Perc / Woodblock
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480 + (6 - row) * 140 + tone * 260, t);
      amp.gain.setValueAtTime(vel * 0.28, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.08 + decayScale * 0.22);
      osc.connect(amp);
      amp.connect(dest);
      osc.start(t);
      osc.stop(t + 0.12 + decayScale * 0.25);
    } else {
      // Crisp Hi-Hat / Shaker
      const len = Math.floor(ctx.sampleRate * (0.04 + decayScale * 0.14));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6500 + tone * 3000;
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(vel * 0.24, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.035 + decayScale * 0.12);
      noise.connect(hp);
      hp.connect(amp);
      amp.connect(dest);
      noise.start(t);
    }
  }

  triggerMetronome(scheduledTime, isDownbeat) {
    const ctx = this.ensureContext();
    const t = Math.max(ctx.currentTime, scheduledTime);
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDownbeat ? 1320 : 880, t);
    amp.gain.setValueAtTime(0.14, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(amp);
    amp.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  // --- Lookahead Transport Scheduler ---

  startTransport(bpm, swing, lookaheadMs, metronomeEnabled, direction, onStep) {
    const ctx = this.ensureContext();
    this.bpm = bpm;
    this.swing = swing;
    this.lookaheadMs = lookaheadMs || 100;
    this.metronomeEnabled = metronomeEnabled;
    this.direction = direction;
    this.onStepCallback = onStep;

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.nextStepTime = ctx.currentTime + 0.03;

    const tick = () => {
      if (!this.isPlaying) return;
      if (this.ctx.state !== 'running') {
        this.ctx.resume().catch(() => {});
        this.nextStepTime = this.ctx.currentTime + 0.03;
        this.schedulerTimer = window.setTimeout(tick, 25);
        return;
      }
      // If Safari lagged or resumed after a pause, re-anchor instead of bursting stale steps
      if (this.nextStepTime < this.ctx.currentTime - 0.25) {
        this.nextStepTime = this.ctx.currentTime + 0.03;
      }
      const horizon = this.ctx.currentTime + this.lookaheadMs / 1000;
      while (this.nextStepTime < horizon) {
        const sixteenthDur = 60.0 / Math.max(20, this.bpm) / 4.0;
        const isOddStep = Math.abs(this.stepIndex) % 2 === 1;
        const swingOffset = isOddStep ? sixteenthDur * this.swing * 0.5 : 0;
        const scheduled = this.nextStepTime + swingOffset;

        if (this.metronomeEnabled && Math.abs(this.stepIndex) % 4 === 0) {
          this.triggerMetronome(scheduled, Math.abs(this.stepIndex) % 16 === 0);
        }

        if (this.onStepCallback) {
          this.onStepCallback(this.stepIndex, scheduled);
        }

        this.nextStepTime += sixteenthDur;
        this.stepIndex += this.direction === 'reverse' ? -1 : 1;
      }
      this.schedulerTimer = window.setTimeout(tick, 22);
    };
    tick();
  }

  updateTransportParams(bpm, swing, lookaheadMs, metronomeEnabled, direction) {
    this.bpm = bpm;
    this.swing = swing;
    this.lookaheadMs = lookaheadMs || 100;
    this.metronomeEnabled = metronomeEnabled;
    this.direction = direction;
  }

  stopTransport() {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.stopAllAudioClips();
  }

  resetStepIndex() {
    this.stepIndex = 0;
  }

  // --- Audio Recording (Master Bus Bounce OR Live Microphone Input) ---

  async startRecording(sourceMode = 'master', inputDeviceId = 'default', monitorInput = false) {
    const ctx = this.ensureContext();
    if (this.isRecording) return { ok: true, mode: this.recordSource };

    this.recordSource = sourceMode;
    this.recBuffersL = [];
    this.recBuffersR = [];

    let tapNode = this.masterLimiter;
    if (sourceMode === 'mic') {
      try {
        const constraints = {
          audio: {
            deviceId: inputDeviceId && inputDeviceId !== 'default' ? { exact: inputDeviceId } : undefined,
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        };
        this.micStream = await navigator.mediaDevices.getUserMedia(constraints);
        this.micSourceNode = ctx.createMediaStreamSource(this.micStream);
        tapNode = this.micSourceNode;
        if (monitorInput) {
          this.micSourceNode.connect(this.masterGain);
        }
      } catch (err) {
        return { ok: false, error: `Microphone unavailable (${err.message || err}). Switch source to Master Bus to bounce Percadyn audio.` };
      }
    }

    // ScriptProcessorNode provides synchronous stereo Float32 capture across every browser
    const processor = ctx.createScriptProcessor(2048, 2, 2);
    processor.onaudioprocess = (ev) => {
      if (!this.isRecording) return;
      const inL = ev.inputBuffer.getChannelData(0);
      const inR = ev.inputBuffer.numberOfChannels > 1 ? ev.inputBuffer.getChannelData(1) : inL;
      this.recBuffersL.push(new Float32Array(inL));
      this.recBuffersR.push(new Float32Array(inR));
    };
    const silentSink = ctx.createGain();
    silentSink.gain.value = 0;
    tapNode.connect(processor);
    processor.connect(silentSink);
    silentSink.connect(ctx.destination);

    this.recProcessor = { processor, tapNode, silentSink };
    this.recStartTime = ctx.currentTime;
    this.isRecording = true;
    return { ok: true, mode: sourceMode };
  }

  stopRecording(clipId, clipName) {
    if (!this.isRecording) return null;
    this.isRecording = false;

    if (this.recProcessor) {
      try {
        this.recProcessor.tapNode.disconnect(this.recProcessor.processor);
        this.recProcessor.processor.disconnect();
        this.recProcessor.silentSink.disconnect();
      } catch {}
      this.recProcessor = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((tr) => tr.stop());
      this.micStream = null;
      this.micSourceNode = null;
    }

    const totalSamples = this.recBuffersL.reduce((acc, b) => acc + b.length, 0);
    if (totalSamples === 0) return null;

    const left = new Float32Array(totalSamples);
    const right = new Float32Array(totalSamples);
    let offset = 0;
    for (let i = 0; i < this.recBuffersL.length; i++) {
      left.set(this.recBuffersL[i], offset);
      right.set(this.recBuffersR[i], offset);
      offset += this.recBuffersL[i].length;
    }

    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(2, totalSamples, sampleRate);
    buffer.copyToChannel(left, 0);
    buffer.copyToChannel(right, 1);
    this.audioClips.set(clipId, buffer);

    // Compute 120-bar normalized waveform peaks for crisp UI display
    const numBars = 120;
    const step = Math.max(1, Math.floor(totalSamples / numBars));
    const peaks = [];
    for (let i = 0; i < numBars; i++) {
      let maxVal = 0;
      const start = i * step;
      const end = Math.min(totalSamples, start + step);
      for (let j = start; j < end; j++) {
        const v = Math.max(Math.abs(left[j]), Math.abs(right[j]));
        if (v > maxVal) maxVal = v;
      }
      peaks.push(Math.min(1, maxVal));
    }

    const wavBlob = this.encodeWav(left, right, sampleRate);
    if (this.lastRecordingWavUrl) URL.revokeObjectURL(this.lastRecordingWavUrl);
    this.lastRecordingWavUrl = URL.createObjectURL(wavBlob);

    return {
      id: clipId,
      name: clipName,
      durationSec: Number((totalSamples / sampleRate).toFixed(2)),
      sampleRate,
      peaks,
      wavUrl: this.lastRecordingWavUrl
    };
  }

  playAudioClip(trackId, clipId, loop = false, gainDb = 0) {
    const buffer = this.audioClips.get(clipId);
    if (!buffer) return;
    const ctx = this.ensureContext();
    const strip = this.ensureTrackStrip(trackId);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loop;
    const clipGain = ctx.createGain();
    clipGain.gain.value = this.dbToGain(gainDb);
    src.connect(clipGain);
    clipGain.connect(strip.input);
    src.start();
    this.activeClipSources.push(src);
    src.onended = () => {
      this.activeClipSources = this.activeClipSources.filter((s) => s !== src);
    };
  }

  stopAllAudioClips() {
    for (const src of this.activeClipSources) {
      try { src.stop(); } catch {}
    }
    this.activeClipSources = [];
  }

  downloadLatestWav(filename = 'percadyn-take.wav') {
    if (!this.lastRecordingWavUrl) return false;
    const a = document.createElement('a');
    a.href = this.lastRecordingWavUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  }

  encodeWav(left, right, sampleRate) {
    const numChannels = 2;
    const bitsPerSample = 16;
    const bytesPerSample = bitsPerSample / 8;
    const dataBytes = left.length * numChannels * bytesPerSample;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);

    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
    view.setUint16(32, numChannels * bytesPerSample, true);
    view.setUint16(34, bitsPerSample, true);
    writeStr(36, 'data');
    view.setUint32(40, dataBytes, true);

    let offset = 44;
    for (let i = 0; i < left.length; i++) {
      const l = Math.max(-1, Math.min(1, left[i]));
      const r = Math.max(-1, Math.min(1, right[i]));
      view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
      offset += 2;
      view.setInt16(offset, r < 0 ? r * 0x8000 : r * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  // --- Real-Time Peak Metering & Master Oscilloscope ---

  getMeters() {
    const levels = {};
    if (!this.ctx) return { master: 0, tracks: levels, scope: [] };

    const computeRms = (analyser) => {
      analyser.getFloatTimeDomainData(this.meterArray);
      let sum = 0;
      for (let i = 0; i < this.meterArray.length; i++) {
        const s = this.meterArray[i];
        sum += s * s;
      }
      const rms = Math.sqrt(sum / this.meterArray.length);
      return Math.min(1, rms * 3.2);
    };

    const master = computeRms(this.masterAnalyser);
    for (const [id, strip] of this.tracks.entries()) {
      levels[id] = computeRms(strip.analyser);
    }

    this.masterAnalyser.getFloatTimeDomainData(this.scopeArray);
    const scope = [];
    for (let i = 0; i < 64; i++) {
      scope.push(this.scopeArray[i * 4]);
    }
    return { master, tracks: levels, scope };
  }

  getMasterAudioStream() {
    return this.masterStreamDest ? this.masterStreamDest.stream : null;
  }

  getVisualData() {
    if (!this.ctx || !this.masterAnalyser) {
      return {
        master: 0,
        bass: 0,
        mid: 0,
        high: 0,
        spectrum: new Array(64).fill(0),
        waveform: new Array(128).fill(0)
      };
    }

    if (!this.freqArray || this.freqArray.length !== this.masterAnalyser.frequencyBinCount) {
      this.freqArray = new Uint8Array(this.masterAnalyser.frequencyBinCount);
    }
    this.masterAnalyser.getByteFrequencyData(this.freqArray);
    this.masterAnalyser.getFloatTimeDomainData(this.scopeArray);

    const bins = this.freqArray.length;
    const spectrum = new Array(64);
    const step = Math.max(1, Math.floor(bins / 64));
    for (let i = 0; i < 64; i++) {
      let acc = 0;
      for (let j = 0; j < step; j++) {
        acc += this.freqArray[Math.min(bins - 1, i * step + j)];
      }
      spectrum[i] = acc / (step * 255);
    }

    let bass = 0;
    for (let i = 0; i < 6; i++) bass += spectrum[i];
    bass /= 6;

    let mid = 0;
    for (let i = 6; i < 24; i++) mid += spectrum[i];
    mid /= 18;

    let high = 0;
    for (let i = 24; i < 56; i++) high += spectrum[i];
    high /= 32;

    const waveform = new Array(128);
    for (let i = 0; i < 128; i++) {
      waveform[i] = this.scopeArray[i * 2] || 0;
    }

    const master = Math.min(1, bass * 0.5 + mid * 0.35 + high * 0.25);
    return { master, bass, mid, high, spectrum, waveform };
  }
}

export const audioEngine = new PercadynAudioEngine();

export function downloadTextFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
