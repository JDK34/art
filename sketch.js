// sketch.js

let gameState = "TITLE"; 
let saveMessageTimer = 0;

function preload() {
  loadGameResources(); 
}

function setup() {
  createCanvas(960, 540);
  noSmooth(); 
  
  //localStorage.clear(); // 테스트용 세이브 초기화
  
  let savedData = localStorage.getItem("myPixelGame_Save");
  if (savedData !== null) {
    let data = JSON.parse(savedData);
    gameState = data.gameState;
    chrX = data.chrX;
    chrY = data.chrY;
    direction = "south"; 
    console.log("세이브 데이터를 성공적으로 불러왔습니다!");
  }
  
  // 로그인 UI
  if (typeof initAuthUI === "function") {
    initAuthUI();
  }
}


function draw() {
  background(0); 

  if (gameState === "TITLE" || gameState === "AUTH" || gameState === "HOW_TO_PLAY" || gameState === "PLAY_READY") {
    loadTitle(); 
  } 
  else if (gameState === "ROOM") {
    loadRoom();   
  }
  else if (gameState === "FIELD") {
    loadField(); 
  }
  else if (gameState === "INVENTORY") {
    loadInventory(); 
  }
  else if (gameState === "BATTLE") {
    loadBattle();
  }
  // 배틀이 끝난 후 엔딩 크레딧 이미지
  else if (gameState === "ENDING") {
    if (endingImg) {
      image(endingImg, 0, 0, width, height);
    } else {
      background(10, 10, 15);
      fill(255, 215, 0);
      textSize(32);
      textAlign(CENTER, CENTER);
      text("Lost nap - Fin", width / 2, height / 2);
    }
  }


}

function mousePressed() {
  if (bgm && !bgm.isPlaying()) {
    bgm.loop(); 
  }

  // 각 상태에 따른 마우스 클릭 처리
  if (gameState === "TITLE" || gameState === "AUTH" || gameState === "HOW_TO_PLAY") {
    titleMousePressed(); 
    return; 
  }
  else if (gameState === "ROOM") {
    mousePressedInRoom(); 
    return;
  }
  else if (gameState === "INVENTORY") {
    inventoryMousePressed(); 
    return;
  }
  else if (gameState === "FIELD") {
    // 인벤토리에 'potion'이 들어있는지 체크
    let hasPotion = inventory.some(slot => slot !== null && slot.id === 'potion');

    if (hasPotion) { 
      gameState = "BATTLE"; 
      console.log("물약 소지 확인! 배틀 화면으로 이동합니다.");
      return; 
    }
    else {
      gameState = "ROOM";
      chrX = -130;        
      chrY = -50;
      direction = "south"; 
      isMoving = false;
      console.log("물약 없음! 방으로 튕깁니다.");
      alert("몬스터와 싸우려면 먼저 방에서 물약(potion)을 조합해 오셔야 합니다!");
      return;
    }
  }
}

// 
function keyPressed() {
  // 로그인 화면일 때 ESC 누르면 타이틀로 가기
  if (gameState === "AUTH") {
    titleKeyPressed();
  } 
  
  // 방 안(ROOM)일 때 P를 누르면 인벤토리 열기
  else if (gameState === "ROOM") {
    if (key === 'p' || key === 'P') {
      gameState = "INVENTORY";
      console.log("인벤토리를 엽니다.");
    }
  }
  
  // 인벤토리(INVENTORY) 창일 때 P를 누르면 다시 방으로 복귀
  else if (gameState === "INVENTORY") {
    if (key === 'p' || key === 'P') {
      if (typeof selected !== "undefined") selected = null; 
      gameState = "ROOM";
      console.log("인벤토리를 닫고 방으로 복귀합니다.");
    }
  }
}