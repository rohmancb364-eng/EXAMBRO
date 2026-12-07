(() => {
  const $ = id => document.getElementById(id);
  let participant = {name:"", school:""};
  let completed = false;

  function showPage(name) {
    document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
    $(`page-${name}`).classList.add("active");
    window.scrollTo({top:0, behavior:"smooth"});
  }

  function startExam() {
    completed = false;
    ExamEngine.init();
    ExamTimer.reset();
    AntiCheat.start();
    $("candidate-name").textContent = participant.name;
    $("candidate-school").textContent = participant.school;
    $("candidate-avatar").textContent = participant.name.trim().charAt(0).toUpperCase() || "P";
    $("timer").textContent = "30:00";
    showPage("exam");
    ExamTimer.onTick = seconds => {
      $("timer").textContent = ExamTimer.format(seconds);
      $("timer").parentElement.classList.toggle("urgent", seconds <= 300);
    };
    ExamTimer.onEnd = () => finishExam("Waktu ujian habis");
    ExamTimer.start();
  }

  window.finishExam = function(reason = "Selesai") {
    if (completed) return;
    completed = true;
    AntiCheat.stop();
    ExamTimer.stop();
    const elapsed = ExamTimer.elapsed();
    const result = ExamEngine.getResult();
    ResultView.show(participant, result, elapsed, reason);
    showPage("result");
  };

  $("identity-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("full-name").value.trim();
    const school = $("school-name").value.trim();
    if (!name || !school) return;
    participant = {name, school};
    try { localStorage.setItem("exambro_aep_participant", JSON.stringify(participant)); } catch(e) {}
    $("subject-student-name").textContent = participant.name;
    $("subject-student-school").textContent = participant.school;
    showPage("subject");
  });

  $("start-exam-btn").addEventListener("click", () => $("confirm-start").classList.remove("hidden"));
  $("cancel-start").addEventListener("click", () => $("confirm-start").classList.add("hidden"));
  $("confirm-start-btn").addEventListener("click", () => {
    $("confirm-start").classList.add("hidden");
    startExam();
  });

  $("prev-btn").addEventListener("click", () => { if (ExamEngine.current > 0) ExamEngine.select(ExamEngine.current - 1); });
  $("next-btn").addEventListener("click", () => { if (ExamEngine.current < EXAM_QUESTIONS.length - 1) ExamEngine.select(ExamEngine.current + 1); });
  $("doubt-btn").addEventListener("click", () => ExamEngine.toggleDoubt());

  $("finish-btn").addEventListener("click", () => $("confirm-finish").classList.remove("hidden"));
  $("cancel-finish").addEventListener("click", () => $("confirm-finish").classList.add("hidden"));
  $("confirm-finish-btn").addEventListener("click", () => {
    $("confirm-finish").classList.add("hidden");
    finishExam("Dikumpulkan oleh peserta");
  });
  $("ack-warning").addEventListener("click", () => AntiCheat.acknowledge());

  $("review-btn").addEventListener("click", () => {
    $("review-panel").classList.toggle("hidden");
    $("review-btn").textContent = $("review-panel").classList.contains("hidden") ? "LIHAT PEMBAHASAN" : "SEMBUNYIKAN PEMBAHASAN";
    if (!$("review-panel").classList.contains("hidden")) $("review-panel").scrollIntoView({behavior:"smooth", block:"start"});
  });

  $("new-attempt-btn").addEventListener("click", () => {
    participant = {name:"", school:""};
    $("full-name").value = "";
    $("school-name").value = "";
    $("review-panel").classList.add("hidden");
    try { localStorage.removeItem("exambro_aep_participant"); } catch(e) {}
    showPage("identity");
  });

  AntiCheat.init();
})();
