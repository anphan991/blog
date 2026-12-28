export type SfxKind =
  | 'boop'
  | 'pat'
  | 'zap'
  | 'parry'
  | 'breach'
  | 'overclock'
  | 'flag'
  | 'yeet'
  | 'mod';


export const DEFAULT_SITE_BGM_URL = '/music/theme.mp3';
export const DEFAULT_SITE_BGM_LABEL = 'theme.mp3';
const BGM_MUTE_STORAGE_KEY = 'ap-bgm-muted';

export interface MemePadItem {
  id: string;
  src: string;
  burst: string;
  burstColor: string;
  armorMod: 'halo' | 'drones' | 'overdrive';
  fx: 'overclock' | 'halo' | 'abduct' | 'spin';
}


export const MEME_SOUND_PADS: MemePadItem[] = [
  {
    id: 'pad-1',
    src: '/music/Download.mp3',
    burst: '⚡ SPARK!',
    burstColor: '#F2BF1D',
    armorMod: 'overdrive',
    fx: 'overclock',
  },
  {
    id: 'pad-2',
    src: '/music/Download1.mp3',
    burst: '✦ HALO!',
    burstColor: '#B8FF3B',
    armorMod: 'halo',
    fx: 'halo',
  },
  {
    id: 'pad-3',
    src: '/music/com-rang-nau-voi-bo.mp3',
    burst: '🐮 UFO!',
    burstColor: '#FF3B8B',
    armorMod: 'drones',
    fx: 'abduct',
  },
  {
    id: 'pad-4',
    src: '/music/helicopter-meme-song.mp3',
    burst: '🚁 SPIN!',
    burstColor: '#38BDF8',
    armorMod: 'overdrive',
    fx: 'spin',
  },
];

export interface AudioEngineSnapshot {
  bgmPlaying: boolean;
  bgmLabel: string;
  isCustomBgm: boolean;
  awaitingGesture: boolean;
  activeMemeId: string | null;
}

class CompanionAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private bgmEl: HTMLAudioElement | null = null;
  private bgmPlaying = false;
  private bgmLabel = DEFAULT_SITE_BGM_LABEL;
  private isCustomBgm = false;
  private customObjectUrl: string | null = null;
  private userMuted = false;
  private awaitingGesture = false;
  private gestureArmed = false;
  private bgmInitialized = false;
  private wasBgmPausedByMeme = false;
  private gestureCleanup: (() => void) | null = null;

  private memeEl: HTMLAudioElement | null = null;
  private memeSrc: MediaElementAudioSourceNode | null = null;
  private activeMemeId: string | null = null;

  private listeners = new Set<(snap: AudioEngineSnapshot) => void>();

  private notify(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((cb) => cb(snap));
  }

  getSnapshot(): AudioEngineSnapshot {
    return {
      bgmPlaying: this.bgmPlaying,
      bgmLabel: this.bgmLabel,
      isCustomBgm: this.isCustomBgm,
      awaitingGesture: this.awaitingGesture,
      activeMemeId: this.activeMemeId,
    };
  }

  subscribe(cb: (snap: AudioEngineSnapshot) => void): () => void {
    this.listeners.add(cb);
    cb(this.getSnapshot());
    return () => {
      this.listeners.delete(cb);
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private ensureBgmElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgmEl) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.34;
      audio.src = encodeURI(DEFAULT_SITE_BGM_URL);
      this.bgmEl = audio;
    }
    return this.bgmEl;
  }

  private ensureMemeElement(ctx: AudioContext | null): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.memeEl) {
      const audio = new Audio();
      audio.loop = false;
      audio.preload = 'none';
      audio.volume = 0.72;
      this.memeEl = audio;

      if (ctx && this.masterGain) {
        try {
          this.memeSrc = ctx.createMediaElementSource(audio);
          this.memeSrc.connect(this.masterGain);
        } catch {
          this.memeSrc = null;
        }
      }
    }
    return this.memeEl;
  }

  private armFirstGestureUnlock(): void {
    if (typeof window === 'undefined' || this.gestureArmed) return;
    this.gestureArmed = true;

    const unlock = (ev: Event) => {
      this.gestureArmed = false;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);

      const target = ev.target as HTMLElement | null;
      // Nếu người dùng bấm trực tiếp vào nút mute trên headbar hoặc pad meme thì để handler riêng tự xử lý
      if (target?.closest('[data-audio-control="true"]')) {
        this.awaitingGesture = false;
        this.notify();
        return;
      }

      if (!this.userMuted && !this.bgmPlaying && !this.activeMemeId) {
        this.playBgm();
      } else {
        this.awaitingGesture = false;
        this.notify();
      }
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    this.gestureCleanup = () => {
      this.gestureArmed = false;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
  }

  initDefaultBgm(): void {
    if (typeof window === 'undefined' || this.bgmInitialized) return;
    this.bgmInitialized = true;

    let savedMuted = false;
    try {
      savedMuted = window.localStorage.getItem(BGM_MUTE_STORAGE_KEY) === '1';
    } catch {
      savedMuted = false;
    }

    if (savedMuted) {
      this.userMuted = true;
      this.bgmPlaying = false;
      this.awaitingGesture = false;
      this.ensureBgmElement();
      this.notify();
      return;
    }

    this.userMuted = false;
    const el = this.ensureBgmElement();
    if (!el) return;

    void el
      .play()
      .then(() => {
        this.bgmPlaying = true;
        this.awaitingGesture = false;
        this.notify();
      })
      .catch(() => {
        this.bgmPlaying = false;
        this.awaitingGesture = true;
        this.armFirstGestureUnlock();
        this.notify();
      });
  }

  playBgm(): void {
    const el = this.ensureBgmElement();
    if (!el) return;
    this.userMuted = false;
    this.awaitingGesture = false;
    try {
      window.localStorage.setItem(BGM_MUTE_STORAGE_KEY, '0');
    } catch {
      // ignore storage errors
    }
    if (this.activeMemeId) {
      this.stopMeme(false);
    }
    void el
      .play()
      .then(() => {
        this.bgmPlaying = true;
        this.notify();
      })
      .catch(() => {
        this.bgmPlaying = false;
        this.notify();
      });
  }

  pauseBgm(explicitUserMute = true): void {
    if (explicitUserMute) {
      this.userMuted = true;
      this.awaitingGesture = false;
      try {
        window.localStorage.setItem(BGM_MUTE_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }
    if (this.bgmEl && !this.bgmEl.paused) {
      this.bgmEl.pause();
    }
    this.bgmPlaying = false;
    this.notify();
  }

  toggleBgm(): void {
    if (this.bgmPlaying) {
      this.pauseBgm(true);
    } else {
      this.playBgm();
    }
  }

  setCustomBgmFile(file: File): string | null {
    if (typeof window === 'undefined') return null;
    const isAudio =
      file.type.startsWith('audio/') ||
      /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(file.name);
    if (!isAudio) return null;

    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    if (this.activeMemeId) {
      this.stopMeme(false);
    }

    const blobUrl = URL.createObjectURL(file);
    this.customObjectUrl = blobUrl;
    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 18) || 'Custom';

    const el = this.ensureBgmElement();
    if (el) {
      el.src = blobUrl;
      el.currentTime = 0;
    }
    this.isCustomBgm = true;
    this.bgmLabel = cleanName;
    this.playBgm();
    return cleanName;
  }

  resetDefaultBgm(): void {
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    const el = this.ensureBgmElement();
    if (el) {
      el.src = encodeURI(DEFAULT_SITE_BGM_URL);
      el.currentTime = 0;
    }
    this.isCustomBgm = false;
    this.bgmLabel = DEFAULT_SITE_BGM_LABEL;
    if (!this.userMuted) {
      this.playBgm();
    } else {
      this.notify();
    }
  }

  playSfx(kind: SfxKind, enabled: boolean): void {
    if (!enabled) return;
    const ctx = this.ensureContext();
    const master = this.masterGain;
    if (!ctx || !master) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(master);
    const now = ctx.currentTime;

    if (kind === 'boop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (kind === 'pat') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(660, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (kind === 'mod') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.05);
      osc.frequency.setValueAtTime(783.99, now + 0.1);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (kind === 'zap') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (kind === 'parry') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'breach') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (kind === 'yeet') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(1240, now + 0.18);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554, now + 0.06);
      osc.frequency.setValueAtTime(659, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  playMemePad(pad: MemePadItem, onEnded?: () => void): void {
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.5, ctx.currentTime, 0.02);
    }

    if (this.bgmPlaying) {
      this.wasBgmPausedByMeme = true;
      if (this.bgmEl && !this.bgmEl.paused) {
        this.bgmEl.pause();
      }
      this.bgmPlaying = false;
    }

    const audio = this.ensureMemeElement(ctx);
    if (!audio) {
      onEnded?.();
      return;
    }

    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    this.activeMemeId = pad.id;
    this.notify();

    const finish = () => {
      audio.onended = null;
      audio.onerror = null;
      if (this.activeMemeId === pad.id) {
        this.activeMemeId = null;
        if (this.wasBgmPausedByMeme && !this.userMuted) {
          this.wasBgmPausedByMeme = false;
          this.playBgm();
        } else {
          this.notify();
        }
      }
      onEnded?.();
    };

    audio.onended = finish;
    audio.onerror = finish;
    audio.src = encodeURI(pad.src);
    audio.currentTime = 0;
    void audio.play().catch(finish);
  }

  stopMeme(resumeBgm = true): void {
    if (this.memeEl) {
      this.memeEl.onended = null;
      this.memeEl.onerror = null;
      this.memeEl.pause();
      this.memeEl.currentTime = 0;
    }
    this.activeMemeId = null;
    if (resumeBgm && this.wasBgmPausedByMeme && !this.userMuted) {
      this.wasBgmPausedByMeme = false;
      this.playBgm();
    } else {
      this.wasBgmPausedByMeme = false;
      this.notify();
    }
  }

  getAudioLevel(): number {
    if (!this.analyser || !this.freqData) return 0;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    const bins = Math.min(12, this.freqData.length);
    for (let i = 0; i < bins; i++) {
      sum += this.freqData[i];
    }
    return bins > 0 ? Math.min(1, sum / (bins * 175)) : 0;
  }

  dispose(): void {
    this.gestureCleanup?.();
    this.gestureCleanup = null;
    this.pauseBgm(false);
    this.stopMeme(false);
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    this.bgmEl = null;
    this.memeEl = null;
    this.memeSrc = null;
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.freqData = null;
    this.bgmInitialized = false;
  }
}

export const companionAudio = new CompanionAudioEngine();
