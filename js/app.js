// 메인 애플리케이션 진입점 및 전역 상태 관리 모듈
const App = {
  state: {
    completedStages: [false, false, false], // Stage 1, 2, 3 클리어 여부
    progress: 0,                           // 도시 복구율 (%)
    ideaRegistered: false                  // 최종 표준 제안 채택 완료 여부
  },

  init() {
    this.loadStateFromStorage();
    this.setupGlobalEvents();
    this.updateProgressUI();
    this.updateStageCards();
    
    // Lucide 아이콘 초기화
    lucide.createIcons();
  },

  // 로컬 스토리지에서 이전 진행 데이터 호출
  loadStateFromStorage() {
    const saved = localStorage.getItem("chaos-city-progress-v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.state.completedStages = parsed.completedStages || [false, false, false];
        this.state.progress = parsed.progress || 0;
        this.state.ideaRegistered = parsed.ideaRegistered || false;
      } catch (e) {
        console.error("저장 데이터 파싱 오류, 초기화합니다.", e);
      }
    }
  },

  // 진행 상태 저장
  saveStateToStorage() {
    localStorage.setItem("chaos-city-progress-v1", JSON.stringify(this.state));
  },

  // 글로벌 이벤트 바인딩
  setupGlobalEvents() {
    // 홈/로고 클릭 시 인트로로 이동
    document.getElementById("btn-home").onclick = () => {
      if (this.state.progress > 0) {
        this.changeScreen("screen-stages");
      } else {
        this.changeScreen("screen-intro");
      }
    };

    // 데이터 초기화 버튼
    document.getElementById("btn-reset-data").onclick = () => {
      if (confirm("모든 스테이지 클리어 정보와 제안한 표준 아이디어를 리셋하고 처음부터 시작하시겠습니까?")) {
        localStorage.removeItem("chaos-city-progress-v1");
        this.state = {
          completedStages: [false, false, false],
          progress: 0,
          ideaRegistered: false
        };
        this.updateProgressUI();
        this.updateStageCards();
        this.changeScreen("screen-intro");
      }
    };

    // 인트로 '도시 재건 시작하기'
    document.getElementById("btn-start-game").onclick = () => {
      this.changeScreen("screen-stages");
    };

    // 스테이지 카드 내 '진입하기' 버튼들
    document.querySelectorAll(".btn-stage-start").forEach(btn => {
      btn.onclick = () => {
        const stageNum = parseInt(btn.getAttribute("data-stage"));
        this.startStage(stageNum);
      };
    });

    // 구역 목록으로 돌아가기 버튼
    document.querySelectorAll(".btn-back-stages").forEach(btn => {
      btn.onclick = () => {
        this.changeScreen("screen-stages");
      };
    });

    // 힌트 보기 버튼
    document.getElementById("btn-show-hint").onclick = () => {
      const activeStageNum = GameEngine.activeStage;
      if (activeStageNum && STAGE_DATA[activeStageNum]) {
        alert(`[구역 ${activeStageNum} 힌트]\n${STAGE_DATA[activeStageNum].hint}`);
      }
    };

    // 스테이지 복구 완료 버튼
    document.getElementById("btn-complete-stage").onclick = () => {
      this.completeActiveStage();
    };

    // 최종 공모전 이동 버튼
    document.getElementById("btn-go-idea").onclick = () => {
      this.changeScreen("screen-idea");
      IdeaEngine.init();
    };

    // 최종 결과 화면에서 다시 하기 (아이디어 새로 쓰기)
    document.getElementById("btn-restart-all").onclick = () => {
      this.state.ideaRegistered = false;
      this.state.progress = 75; // 공모전 전단계 상태로 복원
      this.saveStateToStorage();
      this.updateProgressUI();
      this.changeScreen("screen-stages");
      this.updateStageCards();
    };
  },

  // 화면 전환 (SPA)
  changeScreen(screenId) {
    document.querySelectorAll(".app-screen").forEach(screen => {
      screen.classList.remove("active");
    });
    
    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add("active");
      target.scrollTop = 0;
    }
  },

  // 특정 스테이지 게임 시작
  startStage(stageNum) {
    this.changeScreen("screen-game");
    
    // 타이틀 및 텍스트 데이터 로드
    const data = STAGE_DATA[stageNum];
    document.getElementById("game-stage-indicator").textContent = data.indicator;
    document.getElementById("game-stage-title").textContent = data.title;
    document.getElementById("game-story-text").textContent = data.story;
    document.getElementById("game-concept-text").textContent = data.concept;

    // 게임 전용 인터랙션 엔진 실행
    GameEngine.init(stageNum);
  },

  // 활성화된 스테이지 복구 클리어 처리
  completeActiveStage() {
    const stageNum = GameEngine.activeStage;
    this.state.completedStages[stageNum - 1] = true;

    // 단계별 복구율 계산 (개별 스테이지당 25%, 최종 공모전 통과 시 100%)
    let completedCount = this.state.completedStages.filter(Boolean).length;
    this.state.progress = completedCount * 25;

    this.saveStateToStorage();
    this.updateProgressUI();
    this.updateStageCards();
    this.changeScreen("screen-stages");
  },

  // 상단 진행률 바 갱신
  updateProgressUI() {
    const percentage = this.state.progress;
    document.getElementById("progress-percentage").textContent = `${percentage}%`;
    document.getElementById("main-progress-bar").style.width = `${percentage}%`;
  },

  // 스테이지 카드 락/해제 상태 갱신
  updateStageCards() {
    const cards = [
      document.getElementById("stage-card-1"),
      document.getElementById("stage-card-2"),
      document.getElementById("stage-card-3")
    ];

    cards.forEach((card, idx) => {
      const stageNum = idx + 1;
      const startBtn = card.querySelector(".btn-stage-start");
      const statusText = card.querySelector(".status-text");

      if (this.state.completedStages[idx]) {
        // 이미 깬 경우
        card.className = "stage-card completed";
        statusText.textContent = "복구 완료 (100%)";
        startBtn.textContent = "다시 실습";
        startBtn.disabled = false;
      } else {
        // 깨지 않은 경우
        if (idx === 0 || this.state.completedStages[idx - 1]) {
          // 열려 있는 경우
          card.className = "stage-card active";
          statusText.textContent = "작업 대기 중";
          startBtn.textContent = "진입하기";
          startBtn.disabled = false;
        } else {
          // 잠겨 있는 경우
          card.className = "stage-card locked";
          statusText.textContent = `구역 ${idx} 완료 시 해제`;
          startBtn.textContent = "진입 불가";
          startBtn.disabled = true;
        }
      }
    });

    // 최종 공모전 배너 언락 여부
    const banner = document.getElementById("contest-banner");
    const goIdeaBtn = document.getElementById("btn-go-idea");
    
    // 3개 구역 다 깼는지 체크
    const allStagesCleared = this.state.completedStages.every(Boolean);

    if (allStagesCleared) {
      banner.className = "contest-unlock-banner";
      goIdeaBtn.disabled = false;
      
      if (this.state.progress < 100 && this.state.ideaRegistered) {
        this.state.progress = 100;
        this.updateProgressUI();
      }
    } else {
      banner.className = "contest-unlock-banner locked";
      goIdeaBtn.disabled = true;
    }
  }
};

// 윈도우 로드 시 즉시 이니셜라이즈
window.addEventListener("DOMContentLoaded", () => {
  App.init();
});
