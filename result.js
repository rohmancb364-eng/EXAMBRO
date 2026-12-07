window.ResultView = {
  show(participant, result, elapsed, reason) {
    const duration = window.ExamTimer.format(elapsed);
    document.getElementById("result-score").textContent = result.score;
    document.getElementById("result-name").textContent = participant.name;
    document.getElementById("result-school").textContent = participant.school;
    document.getElementById("result-duration").textContent = duration;
    document.getElementById("correct-count").textContent = result.correct;
    document.getElementById("wrong-count").textContent = result.wrong;
    document.getElementById("result-status").textContent = reason || "Selesai";
    const list = document.getElementById("review-list");
    list.innerHTML = window.EXAM_QUESTIONS.map((q, i) => {
      const userAnswer = result.answers[i];
      const correct = userAnswer === q.a;
      const yourText = userAnswer === undefined ? "Belum dijawab" : `${String.fromCharCode(65+userAnswer)}. ${q.o[userAnswer]}`;
      const correctText = `${String.fromCharCode(65+q.a)}. ${q.o[q.a]}`;
      return `<article class="review-item">
        <h3>${i+1}. ${ExamEngine.escape(q.q)}</h3>
        <div class="review-answer ${correct ? "good" : "bad"}">${correct ? "✓ Jawaban kamu benar" : "✗ Jawaban kamu belum tepat"}: ${ExamEngine.escape(yourText)}</div>
        <p><b>Jawaban benar:</b> ${ExamEngine.escape(correctText)}</p>
        <p class="explanation"><b>Pembahasan:</b> ${ExamEngine.escape(q.e)}</p>
      </article>`;
    }).join("");
    document.getElementById("review-panel").classList.add("hidden");
    const record = {
      participant, result, elapsed, reason, completedAt: new Date().toISOString()
    };
    try { localStorage.setItem("exambro_aep_last_result", JSON.stringify(record)); } catch(e) {}
  }
};
