// title.js
let gameMode = "TITLE"; // TITLE, AUTH, HOW_TO_PLAY, PLAY_READY

function loadTitle() {

  if (gameMode === "AUTH") {
    background(30); // 회색 먹통 방지 백그라운드 강제 보정
    if (typeof updateUIPositions === "function") updateUIPositions();
  }

  if (gameMode === "TITLE") {
    if (titleImg) image(titleImg, 0, 0, width, height);
    
  } else if (gameMode === "AUTH") {
    if (typeof drawAuthScreen === "function") drawAuthScreen();

  } else if (gameMode === "HOW_TO_PLAY") {
    if (ruleImg) image(ruleImg, 0, 0, width, height);
    
  } else if (gameMode === "PLAY_READY") {
    gameState = "ROOM"; // 타이틀 화면 단계를 성공 화면으로 스위칭
    
    push();
    fill(255);
    textSize(20);
    textAlign(CENTER, CENTER);
    fill(0, 150);
    text("로그인 완료! 마법 주문을 입력하여 전투를 준비하세요.", width / 2 + 2, height / 2 + 102);
    fill(255);
    text("로그인 완료! 마법 주문을 입력하여 전투를 준비하세요.", width / 2, height / 2 + 100);
    pop();
    
    // 시연을 매끄럽게 하기 위해, 로그인 완료 화면을 띄운 뒤 2.5초 후에 자동으로 게임 방 안으로 진입
    setTimeout(() => {
      gameState = "ROOM";
    }, 2500);
  }
}

// 마우스 클릭 시 화면 전환 제어
function titleMousePressed() {
  if (gameMode === "TITLE") {
    let btnX1 = (700 / 960) * width;
    let btnX2 = (920 / 960) * width;
    
    let startY1 = (330 / 540) * height;
    let startY2 = (380 / 540) * height;
    
    let ruleY1 = (400 / 540) * height;
    let ruleY2 = (450 / 540) * height;

    // game start 클릭 감지 ➔ 로그인 창 열기
    if (mouseX > btnX1 && mouseX < btnX2 && mouseY > startY1 && mouseY < startY2) {
      gameMode = "AUTH";
      if (typeof switchAuthScreen === "function") {
        switchAuthScreen("LOGIN"); 
      }
      return;
    }
    
    // how to play 클릭 감지
    if (mouseX > btnX1 && mouseX < btnX2 && mouseY > ruleY1 && mouseY < ruleY2) {
      gameMode = "HOW_TO_PLAY";
      return;
    }
    
  } else if (gameMode === "HOW_TO_PLAY") {
    gameMode = "TITLE";
    return;
  }
}

// 브라우저 창 크기 조절 시 리사이징 이벤트 핸들러 고정
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (typeof updateUIPositions === "function") updateUIPositions();
}