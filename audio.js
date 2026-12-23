/* 배경음악과 효과음. 소리 파일은 Ninja Adventure 자산(CC0)입니다. 첫 터치 뒤에 소리가 납니다. */
const Sound = {
  LOOP: { village: 72, field: 69.818, forest: 59.077, battle: 32, boss: 96 }, bufs: {}, want: null, now: null, fx: true, bgm: true,
  init() { if (this.ac) return this.ac.state !== 'running' && this.ac.resume(); try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    this.out = this.ac.createGain(); this.out.gain.value = .3; this.out.connect(this.ac.destination); this.ac.resume(); ['tick', 'ok', 'no', 'hit', 'coin', 'tap'].forEach(n => this.load(n)); this.music(this.want); },
  load(n) { return this.bufs[n] || (this.bufs[n] = fetch(`snd/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => this.ac.decodeAudioData(b, ok, no))).catch(() => { delete this.bufs[n]; return null; })); },
  async play(n, vol = .6) { if (!this.fx || !this.ac) return; const b = await this.load(n); if (!b) return; const s = this.ac.createBufferSource(), g = this.ac.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(this.ac.destination); s.start(); },
  async music(n) { this.want = n; if (!this.ac) return; const go = this.bgm ? n : null; if (this.now && this.now.n === go) return;
    if (this.now) { const { s, g } = this.now, t = this.ac.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .4); s.stop(t + .45); this.now = null; } if (!go) return;
    const b = await this.load(n); if (!b || this.want !== n || !this.bgm || this.now) return; const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(b.duration, this.LOOP[n] || b.duration); g.gain.value = 1; s.connect(g).connect(this.out); s.start(); this.now = { n, s, g }; },
  duck(sec) { if (!this.ac) return; const g = this.out.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.08, t, .05); g.setTargetAtTime(.3, t + sec, .3); }
};
addEventListener('pointerdown', () => Sound.init(), true); addEventListener('keydown', () => Sound.init(), true);
document.addEventListener('visibilitychange', () => { if (Sound.ac) document.hidden ? Sound.ac.suspend() : Sound.ac.resume(); });
