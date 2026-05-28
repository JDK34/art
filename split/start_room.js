let chrX = -70; 
let chrY = -100; 
const chrSpeed = 5.5; 


const displayWidth = 1300; 
const displayHeight = 600; 

let isMoving = false;
let chrFrame = 0;
let direction = "south"; 

function loadRoom() {
image(roomBgImg, 0, 0, width, height);
 moveRoomCharacter(); //키 입력 및 가구 충돌
drawCharacterSeparated(); // 걷는 모션 분리

}

function moveRoomCharacter() {
isMoving = false;

let nextX = chrX;
let nextY = chrY;

if (keyIsDown(87) || keyIsDown(UP_ARROW)) { // W (위)
    nextY -= chrSpeed;
    direction = "north";
    isMoving = true;
 } 
 else if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) { // S (아래)
    nextY += chrSpeed;
    direction = "south";
    isMoving = true;
 }

 if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) { // A (왼쪽)
    nextX -= chrSpeed;
    direction = "west";
    isMoving = true;
 } 
 else if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) { // D (오른쪽)
    nextX += chrSpeed;
    direction = "east";
    isMoving = true;
}

if (nextY < -230) {
    nextY = -230; // 벽 윗면 막기
}

if (nextY < -130) {
    //침대 좌측면 막기
    if (chrX <= -220 && nextX > -220) {
      nextX = -220;
    }
    // 침대 밑면 막기
    if (nextX > -220 && nextX < 50) {
      if (nextY < -140) nextY = -140;
    }
    // 책상 우측면 막기
if (chrX >= 50 && nextX < 50) {
      nextX = 50;
    }

    if (nextY < -100) {
    if (chrX >= -320 && nextX < -320) nextX = -320; // 책상 우측면 막기
    if (nextX < -320) {
      if (nextY < -160) nextY = -160; // 책상 밑면 막기
    }
  }
  

  // 주방 가구들의 아래쪽 수평면도 뚫지 못하게 하기
  if (nextX > 90 && nextY < 100) {

    if (nextY > 100) {
      nextY = 100; 
    }
  }

  }
 // 벽 아랫면 막기
 if (nextY > 140) {
 nextY = 140; 
 }

 // 좌우 화면 밖으로 나가지 않도록 고정
 nextX = constrain(nextX, -500, 220);

chrX = nextX;
chrY = nextY;
}


function drawCharacterSeparated() {
  let currentSheetList;
  
  if (direction === "north") currentSheetList = [cN1, cN2, cN3];      
  else if (direction === "south") currentSheetList = [cS1, cS2, cS3]; 
  else if (direction === "east") currentSheetList = [cE1, cE2, cE3];  
  else if (direction === "west") currentSheetList = [cW1, cW2, cW3];  

  let finalImg;

  if (isMoving) {
    let animStep = floor(frameCount / 6) % 4;
    if (animStep === 0) finalImg = currentSheetList[0];      
    else if (animStep === 1) finalImg = currentSheetList[1]; 
    else if (animStep === 2) finalImg = currentSheetList[2]; 
    else if (animStep === 3) finalImg = currentSheetList[1]; 
  } 
  else {
    finalImg = currentSheetList[1]; // 멈추면 기본 포즈
  }

  image(finalImg, chrX, chrY, displayWidth, displayHeight);
}
//830 930 0 520


function mousePressedInRoom() {
  // 침대 클릭 세이브 기능
  if (mouseX > 380 && mouseX < 600 && mouseY > 40 && mouseY < 220) {
    let checkSave = confirm("취침하시겠습니까? (중간 저장)");
    if (checkSave === true) {
      
     
      let gameData = { 
        gameState: "ROOM", 
        chrX: -130, 
        chrY: -50 
      };
      localStorage.setItem("myPixelGame_Save", JSON.stringify(gameData));
      
     
      alert("게임 데이터가 안전하게 브라우저 저장소에 기록되었습니다!");
      
      saveMessageTimer = 120; 
      console.log("[세이브 강제 주입 성공] 데이터:", gameData);
    }
    return; 
  }

  // 오른쪽 주방 기기 클릭  인벤토리 이동
  if (mouseX > 720 && mouseX < 930 && mouseY > 0 && mouseY < 520) {
    gameState = "INVENTORY"; 
    console.log("인벤토리 진입 성공!");
    return; 
  }

  // 왼쪽 아래 계단 출구 클릭  필드 이동
  if (chrY > 50) {
    if (mouseY > 400) {
      fieldChrX = 430; 
      fieldChrY = 300; 
      direction = "south"; 
      gameState = "FIELD"; 
      return;
    }
  }
}