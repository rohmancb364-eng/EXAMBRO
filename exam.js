window.ExamEngine = {
  answers: {},
  doubtful: new Set(),
  current: 0,
  startedAt: null,
  finished: false,
  init() {
    this.answers = {};
    this.doubtful = new Set();
    this.current = 0;
    this.startedAt = Date.now();
    this.finished = false;
    this.render();
  },
  select(index) {
    this.current = index;
    this.render();
  },
  setAnswer(value) {
    this.answers[this.current] = Number(value);
    this.render();
  },
  toggleDoubt() {
    if (this.doubtful.has(this.current)) this.doubtful.delete(this.current);
    else this.doubtful.add(this.current);
    this.render();
  },
  render() {
    const q = window.EXAM_QUESTIONS[this.current];
    if (!q) return;
    document.getElementById("question-number").textContent = `SOAL NOMOR ${this.current + 1}`;
    document.getElementById("question-text").textContent = q.q;
    const chosen = this.answers[this.current];
    const status = document.getElementById("answer-status");
    status.textContent = this.doubtful.has(this.current) ? "Ragu-ragu" : (chosen === undefined ? "Belum dijawab" : "Sudah dijawab");
    document.getElementById("options").innerHTML = q.o.map((option, i) => `
      <label class="option ${chosen === i ? "selected" : ""}">
        <input type="radio" name="answer" value="${i}" ${chosen === i ? "checked" : ""}>
        <span><b>${String.fromCharCode(65+i)}.</b> ${this.escape(option)}</span>
      </label>`).join("");
    document.querySelectorAll('#options input[name="answer"]').forEach(input => {
      input.addEventListener("change", e => this.setAnswer(e.target.value));
    });
    document.getElementById("prev-btn").disabled = this.current === 0;
    document.getElementById("next-btn").disabled = this.current === window.EXAM_QUESTIONS.length - 1;
    document.getElementById("doubt-btn").textContent = this.doubtful.has(this.current) ? "Hapus tanda ragu" : "Tandai ragu-ragu";
    this.renderGrid();
  },
  renderGrid() {
    const grid = document.getElementById("question-grid");
    grid.innerHTML = window.EXAM_QUESTIONS.map((_, i) => {
      const answered = this.answers[i] !== undefined;
      const doubtful = this.doubtful.has(i);
      const cls = `${answered ? "answered" : ""} ${doubtful ? "doubt" : ""} ${this.current === i ? "current" : ""}`;
      return `<button class="number-btn ${cls}" data-index="${i}" aria-label="Soal ${i+1}">${i+1}</button>`;
    }).join("");
    grid.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => this.select(Number(btn.dataset.index))));
  },
  getResult() {
    const total = window.EXAM_QUESTIONS.length;
    let correct = 0;
    window.EXAM_QUESTIONS.forEach((q, i) => { if (this.answers[i] === q.a) correct++; });
    return { total, correct, wrong: total - correct, score: Math.round(correct / total * 100), answers: {...this.answers} };
  },
  escape(value) {
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
};
