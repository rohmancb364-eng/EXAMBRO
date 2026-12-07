window.ExamTimer = {
  duration: 30 * 60,
  remaining: 30 * 60,
  interval: null,
  onTick: null,
  onEnd: null,
  start() {
    this.stop();
    this.interval = setInterval(() => {
      this.remaining = Math.max(0, this.remaining - 1);
      if (typeof this.onTick === "function") this.onTick(this.remaining);
      if (this.remaining <= 0) {
        this.stop();
        if (typeof this.onEnd === "function") this.onEnd();
      }
    }, 1000);
  },
  stop() {
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  },
  reset() { this.stop(); this.remaining = this.duration; },
  elapsed() { return this.duration - this.remaining; },
  format(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }
};
