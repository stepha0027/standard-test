// 카오스 시티 시뮬레이션 게임 플레이 제어 엔진
const GameEngine = {
  activeStage: null,
  stageStatus: { 1: false, 2: false, 3: false },

  // 게임 초기화
  init(stageNum) {
    this.activeStage = stageNum;
    this.resetWorkspaceUI();

    // 스테이지별 초기화 호출
    if (stageNum === 1) {
      this.initStage1();
    } else if (stageNum === 2) {
      this.initStage2();
    } else if (stageNum === 3) {
      this.initStage3();
    }

    // 공통 UI 업데이트
    const statusMsg = document.getElementById("stage-status-msg");
    statusMsg.textContent = "작업 공간 로드 완료. 표준 사양을 조절해 복구를 시도하세요.";
    statusMsg.className = "stage-status-msg";
    
    const completeBtn = document.getElementById("btn-complete-stage");
    completeBtn.classList.add("hidden");

    const simBadge = document.getElementById("sim-status-badge");
    simBadge.textContent = "로컬 시뮬레이션 가동 중";
    simBadge.className = "sim-badge active-sim";
  },

  // 워크스페이스 노출 리셋
  resetWorkspaceUI() {
    document.querySelectorAll(".stage-workspace").forEach(ws => {
      ws.classList.add("hidden");
    });
    const activeWorkspace = document.getElementById(`game-stage-${this.activeStage}-workspace`);
    if (activeWorkspace) {
      activeWorkspace.classList.remove("hidden");
    }
  },

  // ==========================================
  // STAGE 1: 호환성 표준 (충전 규격 포트 디자인)
  // ==========================================
  initStage1() {
    const sliderWidth = document.getElementById("slider-width");
    const sliderHeight = document.getElementById("slider-height");
    const sliderRadius = document.getElementById("slider-radius");
    const sliderPins = document.getElementById("slider-pins");
    const btnDeclare = document.getElementById("btn-declare-standard-1");
    const cableArea = document.getElementById("cable-area-container");

    // 기본 레이아웃 가시성 초기화
    cableArea.classList.add("hidden");
    document.getElementById("device-smartphone").setAttribute("data-connected", "false");
    document.getElementById("device-laptop").setAttribute("data-connected", "false");
    document.getElementById("drop-smart").className = "device-port-dropzone";
    document.getElementById("drop-smart").textContent = "포트 드롭";
    document.getElementById("drop-laptop").className = "device-port-dropzone";
    document.getElementById("drop-laptop").textContent = "포트 드롭";

    // 목표 규격
    const goal = STAGE_DATA[1].goal;

    // 슬라이더 변경 감지
    const updatePreview = () => {
      const w = parseInt(sliderWidth.value);
      const h = parseInt(sliderHeight.value);
      const r = parseInt(sliderRadius.value);
      const p = parseInt(sliderPins.value);

      // 프리뷰 값 텍스트 노출
      document.getElementById("val-width").textContent = `${w}mm`;
      document.getElementById("val-height").textContent = `${h}mm`;
      document.getElementById("val-radius").textContent = `${r}mm`;
      document.getElementById("val-pins").textContent = `${p} Pin`;
      document.getElementById("val-dim-summary").textContent = `${w} x ${h}, 둥글기 ${r}`;

      // SVG 포트 구멍 실시간 크기 조절
      const userPort = document.getElementById("user-port-hole");
      // 중앙 좌표가 (110, 75)인 사각형 크기 매핑
      const x = 110 - (w / 2);
      const y = 75 - (h / 2);
      userPort.setAttribute("x", x);
      userPort.setAttribute("y", y);
      userPort.setAttribute("width", w);
      userPort.setAttribute("height", h);
      userPort.setAttribute("rx", r);

      // 내부 핀 렌더링
      const pinsGroup = document.getElementById("port-pins");
      pinsGroup.innerHTML = "";
      const pinWidth = (w - 20) / (p / 2);
      const pinY1 = 70;
      const pinY2 = 80;
      for (let i = 0; i < p / 2; i++) {
        const pinX = (110 - w/2 + 10) + (i * pinWidth);
        // 상단 핀
        const line1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line1.setAttribute("x1", pinX);
        line1.setAttribute("y1", pinY1);
        line1.setAttribute("x2", pinX + pinWidth/2);
        line1.setAttribute("y2", pinY1);
        line1.setAttribute("stroke", "#00F2FE");
        line1.setAttribute("stroke-width", "2");
        pinsGroup.appendChild(line1);
        // 하단 핀
        const line2 = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line2.setAttribute("x1", pinX);
        line2.setAttribute("y1", pinY2);
        line2.setAttribute("x2", pinX + pinWidth/2);
        line2.setAttribute("y2", pinY2);
        line2.setAttribute("stroke", "#00F2FE");
        line2.setAttribute("stroke-width", "2");
        pinsGroup.appendChild(line2);
      }
    };

    sliderWidth.oninput = updatePreview;
    sliderHeight.oninput = updatePreview;
    sliderRadius.oninput = updatePreview;
    sliderPins.oninput = updatePreview;
    
    updatePreview(); // 첫 렌더링

    // 표준 선언 버튼 이벤트
    btnDeclare.onclick = () => {
      const w = parseInt(sliderWidth.value);
      const h = parseInt(sliderHeight.value);
      const r = parseInt(sliderRadius.value);
      const p = parseInt(sliderPins.value);

      const statusMsg = document.getElementById("stage-status-msg");

      if (w === goal.width && h === goal.height && r === goal.radius && p === goal.pins) {
        statusMsg.textContent = "표준 규격 선언 성공! 표준 케이블이 충전 포트 사양과 일치합니다. 기기들을 충전기에 연결하세요.";
        statusMsg.className = "stage-status-msg text-success";
        cableArea.classList.remove("hidden");
        // 드래그 앤 드롭 활성화
        this.setupCableDragAndDrop();
      } else {
        statusMsg.textContent = `규격 불일치: 표준 크기와 맞지 않습니다. 팁: 가로 ${goal.width}, 세로 ${goal.height}, 곡률 ${goal.radius}, 핀 ${goal.pins}개로 맞춰 보세요.`;
        statusMsg.className = "stage-status-msg text-error";
        cableArea.classList.add("hidden");
      }
    };
  },

  setupCableDragAndDrop() {
    const cable = document.getElementById("cable-plug");
    const drops = [document.getElementById("drop-smart"), document.getElementById("drop-laptop")];

    // 드래그앤드롭 이벤트
    cable.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", "standard-cable");
    });

    // 모바일/테스트 편의용 클릭 폴백
    let cableSelected = false;
    cable.onclick = () => {
      cableSelected = !cableSelected;
      if (cableSelected) {
        cable.style.boxShadow = "0 0 15px var(--neon-cyan)";
        cable.style.borderColor = "#fff";
      } else {
        cable.style.boxShadow = "0 0 10px rgba(0, 242, 254, 0.2)";
        cable.style.borderColor = "var(--neon-cyan)";
      }
    };

    const triggerConnect = (dropzone) => {
      dropzone.classList.add("connected");
      dropzone.textContent = "연결 성공";
      
      const deviceCard = dropzone.closest(".device-target");
      deviceCard.setAttribute("data-connected", "true");
      deviceCard.querySelector(".device-name").textContent = deviceCard.id === "device-smartphone" ? "스마트폰 (충전 중 - 100%)" : "노트북 (충전 중 - 100%)";

      // 두 기기 모두 충전되었는지 검사
      const sConnect = document.getElementById("device-smartphone").getAttribute("data-connected") === "true";
      const lConnect = document.getElementById("device-laptop").getAttribute("data-connected") === "true";

      if (sConnect && lConnect) {
        const statusMsg = document.getElementById("stage-status-msg");
        statusMsg.textContent = "모든 정보통신 기기가 표준 호환 충전기에 원활히 연결되었습니다! IT 빌딩 정전 상태 복구 완료.";
        statusMsg.className = "stage-status-msg text-success";
        
        document.getElementById("btn-complete-stage").classList.remove("hidden");
        document.getElementById("sim-status-badge").textContent = "복구 성공";
        document.getElementById("sim-status-badge").className = "sim-badge completed-sim";
      }
    };

    drops.forEach(dropzone => {
      // 드래그앤드롭
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });

      dropzone.addEventListener("dragleave", () => {
        dropzone.classList.remove("dragover");
      });

      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        const data = e.dataTransfer.getData("text/plain");
        if (data === "standard-cable") {
          triggerConnect(dropzone);
        }
      });

      // 클릭 폴백
      dropzone.onclick = () => {
        if (cableSelected && !dropzone.classList.contains("connected")) {
          triggerConnect(dropzone);
          // 해제
          cableSelected = false;
          cable.style.boxShadow = "0 0 10px rgba(0, 242, 254, 0.2)";
          cable.style.borderColor = "var(--neon-cyan)";
        }
      };
    });
  },

  // ==========================================
  // STAGE 2: 안전/상징 표준 (교통 표지판 매칭)
  // ==========================================
  initStage2() {
    const boards = {
      stop: document.getElementById("board-stop"),
      exit: document.getElementById("board-exit")
    };
    
    // 초기화
    this.resetSignsState(boards);

    let selectedTool = null; // { type, value }
    const toolboxItems = document.querySelectorAll(".elements-toolbox [draggable='true']");
    
    toolboxItems.forEach(item => {
      // 드래그앤드롭
      item.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("type", item.getAttribute("data-type"));
        e.dataTransfer.setData("value", item.getAttribute("data-color") || item.getAttribute("data-pic"));
      });

      // 클릭 폴백
      item.onclick = () => {
        toolboxItems.forEach(t => t.style.boxShadow = "none");
        
        selectedTool = {
          type: item.getAttribute("data-type"),
          value: item.getAttribute("data-color") || item.getAttribute("data-pic")
        };
        item.style.boxShadow = "0 0 10px var(--neon-cyan)";
      };
    });

    Object.keys(boards).forEach(key => {
      const board = boards[key];
      
      board.addEventListener("dragover", (e) => {
        e.preventDefault();
        board.style.borderColor = "var(--neon-cyan)";
      });

      board.addEventListener("dragleave", () => {
        board.style.borderColor = "var(--border-color)";
      });

      board.addEventListener("drop", (e) => {
        e.preventDefault();
        board.style.borderColor = "var(--border-color)";
        
        const type = e.dataTransfer.getData("type");
        const val = e.dataTransfer.getData("value");

        if (type === "color") {
          board.classList.remove("bg-red", "bg-green", "bg-blue");
          board.classList.add(`bg-${val}`);
          board.setAttribute("data-color", val);
          board.classList.add("has-color");
        } else if (type === "pic") {
          const existingIcon = board.querySelector(".board-icon");
          if (existingIcon) existingIcon.remove();
          
          const placeholder = board.querySelector(".board-placeholder");
          if (placeholder) placeholder.style.display = "none";

          let iconName = "octagon";
          if (val === "running") iconName = "log-out";
          else if (val === "arrow") iconName = "arrow-right-left";

          const icon = document.createElement("i");
          icon.setAttribute("data-lucide", iconName);
          icon.className = "board-icon";
          board.appendChild(icon);
          board.setAttribute("data-pic", val);
          lucide.createIcons();
        }

        this.checkStage2Status();
      });

      // 클릭 폴백 처리
      board.onclick = () => {
        if (selectedTool) {
          const type = selectedTool.type;
          const val = selectedTool.value;

          if (type === "color") {
            board.classList.remove("bg-red", "bg-green", "bg-blue");
            board.classList.add(`bg-${val}`);
            board.setAttribute("data-color", val);
            board.classList.add("has-color");
          } else if (type === "pic") {
            const existingIcon = board.querySelector(".board-icon");
            if (existingIcon) existingIcon.remove();
            
            const placeholder = board.querySelector(".board-placeholder");
            if (placeholder) placeholder.style.display = "none";

            let iconName = "octagon";
            if (val === "running") iconName = "log-out";
            else if (val === "arrow") iconName = "arrow-right-left";

            const icon = document.createElement("i");
            icon.setAttribute("data-lucide", iconName);
            icon.className = "board-icon";
            board.appendChild(icon);
            board.setAttribute("data-pic", val);
            lucide.createIcons();
          }

          this.checkStage2Status();
          // 해제
          selectedTool = null;
          toolboxItems.forEach(t => t.style.boxShadow = "none");
        }
      };
    });

    document.getElementById("btn-reset-signs").onclick = () => {
      this.resetSignsState(boards);
      const statusMsg = document.getElementById("stage-status-msg");
      statusMsg.textContent = "표지판 보드가 초기화되었습니다. 알맞은 심볼과 색을 조합하세요.";
      statusMsg.className = "stage-status-msg";
    };
  },

  resetSignsState(boards) {
    Object.keys(boards).forEach(key => {
      const board = boards[key];
      board.className = "empty-sign-board";
      if (key === "stop") board.classList.add("octagon");
      board.innerHTML = `<span class="board-placeholder">색상 및 심볼 드롭</span>`;
      board.removeAttribute("data-color");
      board.removeAttribute("data-pic");
      
      const card = document.getElementById(`card-${key}-sign`);
      card.setAttribute("data-solved", "false");
      card.querySelector(".tag-status").textContent = "미완료";
      card.querySelector(".tag-status").className = "tag-status";
    });
    document.getElementById("btn-complete-stage").classList.add("hidden");
  },

  checkStage2Status() {
    const stopBoard = document.getElementById("board-stop");
    const exitBoard = document.getElementById("board-exit");
    const goal = STAGE_DATA[2].goal;

    const stopColor = stopBoard.getAttribute("data-color");
    const stopPic = stopBoard.getAttribute("data-pic");
    const exitColor = exitBoard.getAttribute("data-color");
    const exitPic = exitBoard.getAttribute("data-pic");

    let stopSolved = false;
    let exitSolved = false;

    if (stopColor === goal.stop.color && stopPic === goal.stop.pic) {
      stopSolved = true;
      const stopCard = document.getElementById("card-stop-sign");
      stopCard.setAttribute("data-solved", "true");
      stopCard.querySelector(".tag-status").textContent = "표준 복구 완료";
      stopCard.querySelector(".tag-status").className = "tag-status solved";
    }

    if (exitColor === goal.exit.color && exitPic === goal.exit.pic) {
      exitSolved = true;
      const exitCard = document.getElementById("card-exit-sign");
      exitCard.setAttribute("data-solved", "true");
      exitCard.querySelector(".tag-status").textContent = "표준 복구 완료";
      exitCard.querySelector(".tag-status").className = "tag-status solved";
    }

    const statusMsg = document.getElementById("stage-status-msg");

    if (stopSolved && exitSolved) {
      statusMsg.textContent = "표준 안전 표지판이 유니버설 표준 가이드(적색=정지, 녹색=비상 피난)에 맞게 올바르게 재설정되었습니다! 교통 사고 마비 복구 완료.";
      statusMsg.className = "stage-status-msg text-success";
      
      document.getElementById("btn-complete-stage").classList.remove("hidden");
      document.getElementById("sim-status-badge").textContent = "복구 성공";
      document.getElementById("sim-status-badge").className = "sim-badge completed-sim";
    } else {
      statusMsg.textContent = `정지판 수리: ${stopSolved ? "완료" : "진행중"}, 비상구 수리: ${exitSolved ? "완료" : "진행중"}`;
      statusMsg.className = "stage-status-msg";
    }
  },

  // ==========================================
  // STAGE 3: 측정 및 단위 표준 (눈금자 교정)
  // ==========================================
  initStage3() {
    const ruler = document.getElementById("interactive-ruler");
    const btnCalibrate = document.getElementById("btn-calibrate");
    const measureSection = document.getElementById("measure-section");
    const calDiffText = document.getElementById("cal-diff-text");
    const inputLength = document.getElementById("input-box-length");
    const btnSubmit = document.getElementById("btn-submit-measure");
    const feedback = document.getElementById("text-measure-feedback");

    // 기본 비동화 상태 설정
    measureSection.classList.add("hidden");
    inputLength.value = "";
    feedback.textContent = "";
    btnCalibrate.disabled = false;
    calDiffText.textContent = "크게 뒤틀림 (오차율 +42%)";
    calDiffText.className = "neon-text-red";

    // 찌그러진 왜곡 눈금선 렌더링
    ruler.innerHTML = "";
    ruler.className = "ruler-line warped";
    for (let i = 0; i <= 10; i++) {
      const tick = document.createElement("div");
      tick.className = "ruler-tick tick-major";
      // 비동화 상태의 무질서한 임의 간격 배치
      const warpedPosition = (i * 25) + (Math.sin(i) * 15);
      tick.style.left = `${warpedPosition}px`;
      tick.innerHTML = `<span class="tick-number">${i * 10}</span>`;
      ruler.appendChild(tick);
    }

    // 캘리브레이션 버튼
    btnCalibrate.onclick = () => {
      btnCalibrate.disabled = true;
      calDiffText.textContent = "국가 표준 원기 서버 동화 중...";
      calDiffText.className = "neon-text-purple";

      setTimeout(() => {
        // 교정 완료된 등간격(정확히 40px당 10cm) 렌더링
        ruler.innerHTML = "";
        ruler.className = "ruler-line";
        for (let i = 0; i <= 10; i++) {
          const tick = document.createElement("div");
          tick.className = "ruler-tick tick-major calibrated";
          // 10cm당 40px 배치 -> 전체 100cm는 400px 폭이 됨.
          const calibratedPosition = i * 40;
          tick.style.left = `${calibratedPosition}px`;
          tick.innerHTML = `<span class="tick-number">${i * 10}</span>`;
          ruler.appendChild(tick);
        }
        
        calDiffText.textContent = "동기화 완료 (오차율 0.00% 표준 일치)";
        calDiffText.className = "neon-text-cyan";

        // 측정 섹션 개방
        measureSection.classList.remove("hidden");
        // 박스 폭 설정: 60cm에 해당하는 폭 = 6 * 40 = 240px
        document.getElementById("target-box").style.width = "240px";
      }, 1500);
    };

    // 납품 검증 버튼
    btnSubmit.onclick = () => {
      const value = parseInt(inputLength.value);
      const statusMsg = document.getElementById("stage-status-msg");

      if (value === STAGE_DATA[3].goal.measureLength) {
        feedback.textContent = "측정 검증 통과! 수하물이 규격 상자에 완벽히 채워져 선적이 승인되었습니다.";
        feedback.className = "measure-feedback text-success";
        
        statusMsg.textContent = "중앙 시장의 도량형이 정밀 캘리브레이션되었습니다. 무역 및 공정 거래가 활성화됩니다!";
        statusMsg.className = "stage-status-msg text-success";

        document.getElementById("btn-complete-stage").classList.remove("hidden");
        document.getElementById("sim-status-badge").textContent = "복구 성공";
        document.getElementById("sim-status-badge").className = "sim-badge completed-sim";
      } else {
        feedback.textContent = "측정 치수 불일치: 박스 바닥의 표준 눈금을 다시 확인해 보세요.";
        feedback.className = "measure-feedback text-error";
        statusMsg.textContent = "포장 규격 서류 승인 대기 중 (규격 오류)";
        statusMsg.className = "stage-status-msg text-error";
      }
    };
  }
};
