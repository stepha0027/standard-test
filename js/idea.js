// 표준 제안 마법사 및 모의 공모전 제어 로직
const IdeaEngine = {
  currentStep: 1,
  selectedDomain: "",
  proposalData: {
    domain: "",
    domainKo: "",
    title: "",
    problem: "",
    rules: "",
    effect: ""
  },
  
  // 심사 관련 상태
  currentRound: 1, // 1: 김테크, 2: 이지안, 3: 박원기
  judgeScores: { 1: 50, 2: 50, 3: 50 },

  init() {
    this.currentStep = 1;
    this.selectedDomain = "";
    this.currentRound = 1;
    this.judgeScores = { 1: 50, 2: 50, 3: 50 };

    this.resetWizardUI();
    this.setupWizardEvents();
  },

  resetWizardUI() {
    this.currentStep = 1;
    document.querySelectorAll(".form-step").forEach(step => step.classList.add("hidden"));
    document.getElementById("form-step-1").classList.remove("hidden");
    document.getElementById("form-step-1").classList.add("active");

    document.querySelectorAll(".w-step").forEach(ind => ind.classList.remove("active"));
    document.getElementById("w-indicator-1").classList.add("active");

    document.getElementById("btn-wizard-prev").disabled = true;
    document.getElementById("btn-wizard-next").classList.remove("hidden");
    document.getElementById("btn-wizard-submit").classList.add("hidden");

    // 폼 클리어
    document.querySelectorAll(".domain-card").forEach(c => c.classList.remove("selected"));
    document.getElementById("idea-problem").value = "";
    document.getElementById("idea-title").value = "";
    document.getElementById("idea-rules").value = "";
    document.getElementById("idea-effect").value = "";
  },

  setupWizardEvents() {
    // 1단계 분야 선택 카드 클릭 이벤트
    const domainCards = document.querySelectorAll(".domain-card");
    domainCards.forEach(card => {
      card.onclick = () => {
        domainCards.forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        this.selectedDomain = card.getAttribute("data-domain");
        this.proposalData.domain = this.selectedDomain;
        this.proposalData.domainKo = card.querySelector("h4").textContent;
      };
    });

    // 버튼 제어
    const btnNext = document.getElementById("btn-wizard-next");
    const btnPrev = document.getElementById("btn-wizard-prev");
    const btnSubmit = document.getElementById("btn-wizard-submit");

    btnNext.onclick = () => {
      if (this.validateStep(this.currentStep)) {
        this.goToStep(this.currentStep + 1);
      }
    };

    btnPrev.onclick = () => {
      this.goToStep(this.currentStep - 1);
    };

    btnSubmit.onclick = () => {
      if (this.validateStep(3)) {
        // 최종 기획서 임시 저장
        this.proposalData.title = document.getElementById("idea-title").value.trim();
        this.proposalData.problem = document.getElementById("idea-problem").value.trim();
        this.proposalData.rules = document.getElementById("idea-rules").value.trim();
        this.proposalData.effect = document.getElementById("idea-effect").value.trim();

        // 공모전 화면으로 전환
        App.changeScreen("screen-contest");
        this.startMockContest();
      }
    };
  },

  validateStep(step) {
    if (step === 1) {
      if (!this.selectedDomain) {
        alert("표준을 적용할 도메인 분야를 선택해 주세요!");
        return false;
      }
      return true;
    }
    if (step === 2) {
      const problem = document.getElementById("idea-problem").value.trim();
      const title = document.getElementById("idea-title").value.trim();
      if (!problem || problem.length < 10) {
        alert("해결하고자 하는 불편함을 최소 10자 이상 성의 있게 적어주세요.");
        return false;
      }
      if (!title || title.length < 3) {
        alert("제안할 표준 명칭을 3자 이상 입력해 주세요.");
        return false;
      }
      return true;
    }
    if (step === 3) {
      const rules = document.getElementById("idea-rules").value.trim();
      const effect = document.getElementById("idea-effect").value.trim();
      if (!rules || rules.length < 10) {
        alert("구체적인 표준 규칙/스펙을 10자 이상 구체적으로 적어주세요.");
        return false;
      }
      if (!effect || effect.length < 10) {
        alert("표준의 기대 효과를 10자 이상 설명해 주세요.");
        return false;
      }
      return true;
    }
    return false;
  },

  goToStep(stepNum) {
    // 폼 숨김
    document.querySelectorAll(".form-step").forEach(step => {
      step.classList.remove("active");
      step.classList.add("hidden");
    });
    // 지정 폼 노출
    const targetStep = document.getElementById(`form-step-${stepNum}`);
    targetStep.classList.remove("hidden");
    targetStep.classList.add("active");

    // 인디케이터 조정
    document.querySelectorAll(".w-step").forEach((ind, idx) => {
      if (idx + 1 <= stepNum) ind.classList.add("active");
      else ind.classList.remove("active");
    });

    this.currentStep = stepNum;

    // 이전/다음 버튼 활성 제어
    const btnNext = document.getElementById("btn-wizard-next");
    const btnPrev = document.getElementById("btn-wizard-prev");
    const btnSubmit = document.getElementById("btn-wizard-submit");
    const tipText = document.getElementById("wizard-tip-text");

    if (this.currentStep === 1) {
      btnPrev.disabled = true;
      btnNext.classList.remove("hidden");
      btnSubmit.classList.add("hidden");
      tipText.textContent = "가장 참신하고 실제로 규칙이 정해졌을 때 학교나 일상이 편해질 것 같은 도메인을 선택하세요.";
    } else if (this.currentStep === 2) {
      btnPrev.disabled = false;
      btnNext.classList.remove("hidden");
      btnSubmit.classList.add("hidden");
      tipText.textContent = "표준 명칭은 보통 '[대상] [규칙 속성] 표준안' 형식으로 지으면 직관적입니다. 예: '온라인 교육 비디오 음량 표준 크기 규정'";
    } else if (this.currentStep === 3) {
      btnPrev.disabled = false;
      btnNext.classList.add("hidden");
      btnSubmit.classList.remove("hidden");
      tipText.textContent = "미터(m)나 초(s)처럼 실제 활용할 규격 수치를 예시 형식으로 기재하면 심사에서 고득점을 획득할 확률이 올라갑니다.";
    }
  },

  // ==========================================
  // 모의 공모전 진행 제어
  // ==========================================
  startMockContest() {
    this.currentRound = 1;
    this.judgeScores = { 1: 50, 2: 50, 3: 50 };

    // 내 제안서 요약 채우기
    document.getElementById("contest-proposal-title").textContent = this.proposalData.title;
    document.getElementById("contest-proposal-domain").textContent = this.proposalData.domainKo;
    document.getElementById("contest-proposal-problem").textContent = this.proposalData.problem;
    document.getElementById("contest-proposal-rules").textContent = this.proposalData.rules;
    document.getElementById("contest-proposal-effect").textContent = this.proposalData.effect;

    this.updateJudgeScoreUI();
    this.loadQuestion();
  },

  updateJudgeScoreUI() {
    for (let i = 1; i <= 3; i++) {
      const fill = document.getElementById(`score-judge-${i}`);
      const text = fill.nextElementSibling;
      const score = this.judgeScores[i];
      
      fill.style.width = `${score}%`;
      text.textContent = score;

      // 점수 수준별 카드 배경 강조 연동
      const card = document.getElementById(`judge-${i}`);
      if (score >= 80) {
        card.style.borderColor = "var(--neon-green)";
      } else if (score < 40) {
        card.style.borderColor = "var(--neon-red)";
      } else {
        card.style.borderColor = "var(--border-color)";
      }
    }
  },

  loadQuestion() {
    const judgeIdx = this.currentRound - 1;
    if (this.currentRound > 3) {
      // 심사 완료 처리
      this.finishContest();
      return;
    }

    const judge = JUDGE_DATA[judgeIdx];
    const domain = this.proposalData.domain;

    // 질문 로드
    const titleText = document.getElementById("speaker-title-text");
    const questionText = document.getElementById("judge-question-text");
    
    titleText.textContent = `${judge.name}의 공세적 질의:`;
    questionText.textContent = judge.questions[domain];

    // 방어 버튼 옵션 로드
    const optionsBox = document.getElementById("defense-options-box");
    optionsBox.innerHTML = "";

    const options = judge.defenseOptions[domain];
    options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.className = "btn-defense-option";
      btn.textContent = opt.text;
      
      btn.onclick = () => {
        this.submitDefense(opt);
      };
      
      optionsBox.appendChild(btn);
    });

    // 주관식 소명 인풋 초기화
    document.getElementById("input-defense-custom").value = "";

    // 포커싱 아바타 강조
    for (let i = 1; i <= 3; i++) {
      const card = document.getElementById(`judge-${i}`);
      if (i === this.currentRound) {
        card.classList.add("active-judge");
        card.style.boxShadow = "0 0 15px var(--neon-cyan)";
      } else {
        card.classList.remove("active-judge");
        card.style.boxShadow = "none";
      }
    }
  },

  submitDefense(selectedOption) {
    const customText = document.getElementById("input-defense-custom").value.trim();
    let bonus = 0;

    // 주관식 텍스트 보너스 판정 로직
    if (customText.length > 5) {
      const keywords = ["안전", "호환", "협의", "규격", "비용", "오차", "수치", "국제", "편리", "누구나", "동기", "정밀"];
      let matchCount = 0;
      keywords.forEach(kw => {
        if (customText.includes(kw)) matchCount++;
      });
      // 키워드 개수에 따라 보너스 가중치 (+1 ~ +6)
      bonus = Math.min(matchCount * 2, 6);
    }

    // 선택 옵션 가중치 적용
    const judgeId = this.currentRound;
    const baseScore = selectedOption.value;
    const finalScoreChange = baseScore + bonus;

    // 현재 심사위원의 신뢰도 증가
    this.judgeScores[judgeId] = Math.min(this.judgeScores[judgeId] + finalScoreChange, 100);

    // 타 심사위원들의 간접 변화 (현실적 밸런스 반영: 경제성을 챙기면 안전에 영향이 가거나, 과학성을 증명하면 호환성에 소폭 상승 등)
    if (judgeId === 1) { // 테크 중심 해결
      this.judgeScores[3] = Math.min(this.judgeScores[3] + 5, 100); // 박원기 연구원 긍정적
    } else if (judgeId === 2) { // 소비자 중심
      this.judgeScores[1] = Math.max(this.judgeScores[1] - 3, 0); // 산업계 비용 측면 소폭 부담
    } else if (judgeId === 3) { // 과학 측정 중심
      this.judgeScores[2] = Math.min(this.judgeScores[2] + 4, 100); // 안전도 향상
    }

    this.updateJudgeScoreUI();

    // 심사위원 답변 피드백을 버블로 노출
    const titleText = document.getElementById("speaker-title-text");
    const questionText = document.getElementById("judge-question-text");
    const optionsBox = document.getElementById("defense-options-box");

    titleText.textContent = `${JUDGE_DATA[judgeId - 1].name}의 평가 반응:`;
    questionText.innerHTML = `<strong>"${selectedOption.feedback}"</strong> ${bonus > 0 ? `<br><span class='neon-text-cyan' style='font-size: 0.8rem;'>[주관식 추가 논리 확인: 신뢰성 보너스 +${bonus}점 획득!]</span>` : ""}`;
    optionsBox.innerHTML = ""; // 기존 옵션 숨김

    // 다음 질문으로 가기 버튼 생성
    const nextBtn = document.createElement("button");
    nextBtn.className = "btn btn-cyan btn-full";
    nextBtn.textContent = this.currentRound === 3 ? "심사 최종 결과 집계하기" : "다음 심사위원 질문 받기";
    nextBtn.onclick = () => {
      this.currentRound++;
      this.loadQuestion();
    };
    optionsBox.appendChild(nextBtn);
  },

  finishContest() {
    const avgScore = Math.round((this.judgeScores[1] + this.judgeScores[2] + this.judgeScores[3]) / 3);

    if (avgScore >= 60) {
      // 심사 통과: 인증서 발급 화면
      App.changeScreen("screen-certificate");
      this.generateCertificate(avgScore);
    } else {
      // 심사 탈락 경고 후 마법사 복귀
      alert(`국가 표준 위원회 최종 심사 평균 점수가 기준치(60점)를 넘지 못했습니다. (내 평균 점수: ${avgScore}점)\n제안서의 오차 한계를 명확히 하거나 호환 비용을 낮출 수 있도록 표준 기획안을 보완하여 다시 공모전에 도전하세요!`);
      App.changeScreen("screen-idea");
      this.resetWizardUI();
    }
  },

  generateCertificate(avgScore) {
    document.getElementById("cert-standard-title").textContent = this.proposalData.title;
    document.getElementById("cert-standard-domain").textContent = `${this.proposalData.domainKo} 기술 표준 부문`;
    
    // 핵심 사양 텍스트 포맷팅
    document.getElementById("cert-standard-rules").textContent = this.proposalData.rules;

    // 세부 성적 노출
    document.getElementById("stat-score-1").textContent = `${this.judgeScores[1]} / 100`;
    document.getElementById("stat-score-2").textContent = `${this.judgeScores[2]} / 100`;
    document.getElementById("stat-score-3").textContent = `${this.judgeScores[3]} / 100`;

    // 날짜
    const today = new Date();
    const dateStr = `발행일: ${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
    document.getElementById("cert-date-text").textContent = dateStr;

    // 문서 일련번호 생성
    const randomNo = Math.floor(Math.random() * 89999) + 10000;
    document.getElementById("cert-no").textContent = `등록 코드: KS-${today.getFullYear()}-${randomNo}`;

    // 인쇄 버튼 이벤트 연결
    document.getElementById("btn-print-cert").onclick = () => {
      window.print();
    };
  }
};
