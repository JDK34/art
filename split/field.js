// split/field.js

//  필드 크기 확인
const fieldDisplayWidth = 260;   
const fieldDisplayHeight = 150;  

let fieldChrX = 430;       
let fieldChrY = 300;       
const fieldChrSpeed = 3.0; // 카메라가 확대되면 속도가 느려보이므로 4.0으로 상향

//  [카메라 설정] 원하는 줌인 배율 (2.0이면 2배로 돋보기처럼 확대)
const cameraZoom = 2.8; 

function loadField() {
  // [카메라 핵심 기술 1] push()로 카메라만의 독립된 차원을 염
  push();

  // 1. 화면 정중앙 좌표 계산
  let centerX = width / 2;
  let centerY = height / 2;

  // 2. 캐릭터가 항상 화면 중앙에 오도록 카메라 렌더링 시점을 역으로 이동
  // 단, 캐릭터의 중심점을 맞추기 위해 덩치 절반 크기를 보정
  let camX = fieldChrX + (fieldDisplayWidth / 2);
  let camY = fieldChrY + (fieldDisplayHeight / 2);

  // 3. 수학적 행렬 변환을 통해 대상 추적하고 줌인.
  translate(centerX, centerY); 
  scale(cameraZoom); 
  translate(-camX, -camY); 

 
  // 필드 배경 그리기 
  image(fieldBgImg, 0, 0, width, height);

  // 몬스터 그리기
  image(fieldMonster, 350, 300, 400, 200);
  image(fieldHouse, 250, 80, 700, 400);

  // 필드 크기의 캐릭터 렌더링
  drawCharacterAt(fieldChrX, fieldChrY);

  
  pop();

  // 이동 및 테두리 제한 계산은 화면 변환과 꼬이지 않게 맵 밖에서 따로 처리
  moveFieldCharacter();
}

// 필드 전용 이동 함수
function moveFieldCharacter() {
  isMoving = false; 

  if (keyIsDown(87) || keyIsDown(UP_ARROW)) {         // W (위)
    fieldChrY -= fieldChrSpeed;
    direction = "north";
    isMoving = true;
  } 
  else if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) {  // S (아래)
    fieldChrY += fieldChrSpeed;
    direction = "south";
    isMoving = true;
  }

  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) {       // A (왼쪽)
    fieldChrX -= fieldChrSpeed;
    direction = "west";
    isMoving = true;
  } 
  else if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) {  // D (오른쪽)
    fieldChrX += fieldChrSpeed;
    direction = "east";
    isMoving = true;
  }




  
  // 맵 외곽선 바깥으로 나가지 않도록 락 걸기
  fieldChrX = constrain(fieldChrX, -100, width - fieldDisplayWidth+120);
  fieldChrY = constrain(fieldChrY, 70, height - fieldDisplayHeight+50);
}

function drawCharacterAt(x, y) {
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

  image(finalImg, x, y, fieldDisplayWidth, fieldDisplayHeight);
}