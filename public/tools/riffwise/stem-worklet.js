// Plays every stem from one sample counter, so stems can never drift apart.
// Each stem gets its own stereo output (EQ/pan/gain happen in the main graph).
// PCM is kept as Int16 to halve memory versus Float32 AudioBuffers.
class StemPlayer extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.stems = []; // [{ l: Int16Array, r: Int16Array }]
    this.length = 0;
    this.playing = false;
    this.pos = 0; // next frame to play
    this.startFrame = 0; // context frame at which playback (re)starts
    this.loop = null; // { a, b } in frames
    this.port.onmessage = (e) => {
      const m = e.data;
      switch (m.type) {
        case "stems":
          this.stems = m.stems;
          this.length = m.length;
          break;
        case "play":
          this.pos = m.from;
          this.startFrame = Math.round(m.at * sampleRate);
          this.playing = true;
          break;
        case "stop":
          this.playing = false;
          break;
        case "loop":
          this.loop = m.loop;
          break;
        case "dispose":
          this.disposed = true;
          this.stems = [];
          this.playing = false;
          break;
      }
    };
  }

  process(_inputs, outputs) {
    if (this.disposed) return false;
    if (!this.playing || !this.stems.length) return true;
    const n = outputs[0][0].length;
    let i = 0;
    if (currentFrame + n <= this.startFrame) return true;
    if (currentFrame < this.startFrame) i = this.startFrame - currentFrame;
    const S = 1 / 32768;
    const stems = this.stems;
    const ns = Math.min(stems.length, outputs.length);
    const loop = this.loop;
    let p = this.pos;
    for (; i < n; i++) {
      if (loop && p >= loop.b) p = loop.a;
      if (p >= this.length) {
        this.playing = false;
        this.port.postMessage({ type: "ended" });
        break;
      }
      for (let s = 0; s < ns; s++) {
        const o = outputs[s];
        const st = stems[s];
        o[0][i] = st.l[p] * S;
        if (o.length > 1) o[1][i] = st.r[p] * S;
      }
      p++;
    }
    this.pos = p;
    return true;
  }
}

registerProcessor("stem-player", StemPlayer);
