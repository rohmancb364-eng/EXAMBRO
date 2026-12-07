window.AntiCheat = {
  violations: 0,
  active: false,
  warningOpen: false,
  lastViolationAt: 0,
  init() {
    document.addEventListener("visibilitychange", () => {
      if (this.active && document.visibilityState === "hidden") this.violate("Anda berpindah tab atau meninggalkan halaman ujian.");
    });
    window.addEventListener("blur", () => {
      if (this.active) this.violate("Jendela ujian kehilangan fokus. Tetap fokus pada halaman ujian.");
    });
    window.addEventListener("pagehide", () => {
      if (this.active) this.violate("Halaman ujian sedang ditinggalkan.");
    });
    window.addEventListener("beforeunload", e => {
      if (this.active) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    document.addEventListener("contextmenu", e => {
      if (this.active) e.preventDefault();
    });
  },
  start() { this.violations = 0; this.active = true; this.warningOpen = false; },
  stop() { this.active = false; },
  violate(message) {
    if (!this.active || this.warningOpen) return;
    const now = Date.now();
    if (now - this.lastViolationAt < 1200) return;
    this.lastViolationAt = now;
    this.violations++;
    this.warningOpen = true;
    const modal = document.getElementById("warning-modal");
    document.getElementById("violation-count").textContent = `${this.violations} / 3`;
    document.getElementById("violation-message").textContent = message;
    modal.classList.remove("hidden");
    const audio = document.getElementById("warning-audio");
    audio.currentTime = 0;
    audio.play().catch(() => {
      // Browser dapat memerlukan interaksi pengguna sebelum audio diizinkan.
    });
    if (this.violations >= 3) {
      document.getElementById("ack-warning").textContent = "IYA, KUMPULKAN UJIAN";
      document.getElementById("warning-explain").textContent = "Batas pelanggaran tercapai. Ujian akan dikumpulkan otomatis.";
    }
  },
  acknowledge() {
    const audio = document.getElementById("warning-audio");
    audio.pause();
    audio.currentTime = 0;
    document.getElementById("warning-modal").classList.add("hidden");
    this.warningOpen = false;
    if (this.violations >= 3) {
      this.active = false;
      window.finishExam("Otomatis dikumpulkan karena mencapai 3 pelanggaran");
    }
    document.getElementById("ack-warning").textContent = "IYA, SAYA MENGERTI";
  }
};
