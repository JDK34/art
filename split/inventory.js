// split/inventory.js

// 게임 시작 시 빈 슬롯 16개를 먼저 꽉 채워 배치
let inventory = Array(16).fill(null);
let craftSlots = [null, null, null, null]; 
let resultItem = null;                 
let selected = null;        
let isItemsInitialized = false; // 아이템 주입 여부를 체크할 스위치

const INV_START_X = 73,   INV_START_Y = 167, CELL_SIZE = 75, GAP = 4; 
const CRAFT_START_X = 710, CRAFT_START_Y = 70,  CRAFT_CELL_SIZE = 60, CRAFT_GAP = 5; 
const RESULT_X = 730,     RESULT_Y = 340,     RESULT_SIZE = 78;                  
const BTN_X = 720,        BTN_Y = 460,      BTN_W = 250, BTN_H = 50; 

function loadInventory() {
 
  image(uiImg, 0, 0, width, height);
  
  
  if (!isItemsInitialized) {
    inventory[0] = { id: 'water', img: waterImg }; 
    inventory[1] = { id: 'grass', img: grassImg };
    isItemsInitialized = true; // 다시는 실행 안 되게 잠금
  }
  
  //격자 및 요소들 그리기
  drawInventory();
  drawCraftSlots();
  drawResult();
  drawSelectionHighlight();

  // "P를 눌러서 나가기" 텍스트 그리기
  drawExitGuide();
}


function drawExitGuide() {
  push();
  
  
  let targetX = width / 2;  
  let targetY = 40; 
  
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  
  
  let dynamicSize = 16; 
  textSize(dynamicSize);
  styleTextBold(); // 글씨 두껍게 안전망

  //  글씨 뒤에 깔릴 검은색 가이드 바
  fill(0, 0, 0, 160);
  noStroke();
  
  rect(targetX, targetY, 220, 32, 20);

  //검은색 그림자
  fill(0);
  text("P 를 눌러서 나가기", targetX + 1, targetY + 1); 
  
  
  fill(255, 215, 0); 
  text("P 를 눌러서 나가기", targetX, targetY);
  pop();
}

// 글씨를 굵게 만들기 위한 안전망 헬퍼 함수
function styleTextBold() {
  if (typeof textStyle === "function") {
    textStyle(BOLD);
  }
}

// 글씨를 굵게 만들기 위한 안전망 헬퍼 함수
function styleTextBold() {
  if (typeof textStyle === "function") {
    textStyle(BOLD);
  }
}
function drawItem(item, targetX, targetY, targetSize) {
  if (!item || !item.img) return;
  
  let pad = 3; 
  let displayX = targetX + pad;
  let displayY = targetY + pad;
  let displaySize = targetSize - (pad * 2);
  
  image(item.img, displayX, displayY, displaySize, displaySize);
}

function drawInventory() {
  for (let i = 0; i < 16; i++) {
    let col = i % 4;
    let row = Math.floor(i / 4);
    let x = INV_START_X + col * (CELL_SIZE + GAP);
    let y = INV_START_Y + row * (CELL_SIZE + GAP);

    if (inventory[i]) {
      drawItem(inventory[i], x, y, CELL_SIZE);
    }
  }
}

function drawCraftSlots() {
  for (let i = 0; i < 4; i++) {
    let col = i % 2; 
    let row = Math.floor(i / 2);
    let x = CRAFT_START_X + col * (CRAFT_CELL_SIZE + CRAFT_GAP);
    let y = CRAFT_START_Y + row * (CRAFT_CELL_SIZE + CRAFT_GAP);

    if (craftSlots[i]) {
      drawItem(craftSlots[i], x, y, CRAFT_CELL_SIZE);
    }
  }
}

function drawResult() {
  if (resultItem) {
    drawItem(resultItem, RESULT_X, RESULT_Y, RESULT_SIZE);
  }
}

function drawSelectionHighlight() {
  if (!selected) return;
  
  noFill();
  stroke(243, 156, 18); 
  strokeWeight(3);
  
  if (selected.type === 'inv') {
    let col = selected.idx % 4;
    let row = Math.floor(selected.idx / 4);
    rect(INV_START_X + col * (CELL_SIZE + GAP), INV_START_Y + row * (CELL_SIZE + GAP), CELL_SIZE, CELL_SIZE);
  } else if (selected.type === 'craft') {
    let col = selected.idx % 2;
    let row = Math.floor(selected.idx / 2);
    rect(CRAFT_START_X + col * (CRAFT_CELL_SIZE + CRAFT_GAP), CRAFT_START_Y + row * (CRAFT_CELL_SIZE + CRAFT_GAP), CRAFT_CELL_SIZE, CRAFT_CELL_SIZE);
  }
}

function inventoryMousePressed() {
  console.log("인벤토리 화면 클릭됨! 마우스 위치 - X:", floor(mouseX), "Y:", floor(mouseY));

  //  인벤토리 슬롯 범위 확인
  for (let i = 0; i < 16; i++) {
    let col = i % 4;
    let row = Math.floor(i / 4);
    let x = INV_START_X + col * (CELL_SIZE + GAP);
    let y = INV_START_Y + row * (CELL_SIZE + GAP);
    
    if (mouseX >= x && mouseX <= x + CELL_SIZE && mouseY >= y && mouseY <= y + CELL_SIZE) {
      console.log("인벤토리 " + i + "번 슬롯 클릭됨");
      handleSlotClick('inv', i);
      return;
    }
  }

  //  조합창 슬롯 범위 확인 (2x2)
  for (let i = 0; i < 4; i++) {
    let col = i % 2;
    let row = Math.floor(i / 2);
    let x = CRAFT_START_X + col * (CRAFT_CELL_SIZE + CRAFT_GAP);
    let y = CRAFT_START_Y + row * (CRAFT_CELL_SIZE + CRAFT_GAP);
    
    if (mouseX >= x && mouseX <= x + CRAFT_CELL_SIZE && mouseY >= y && mouseY <= y + CRAFT_CELL_SIZE) {
      console.log("조합창 " + i + "번 슬롯 클릭됨");
      handleSlotClick('craft', i);
      return;
    }
  }

  //  '조합 시작' 버튼 클릭 범위 확인 
  if (mouseX >= 680 && mouseX <= 900 && mouseY >= 450 && mouseY <= 520) {
    console.log("조합 시작 버튼 클릭됨!");
    tryCraft();
    return;
  }
  
  //  결과창 슬롯 클릭 범위 확인 (완성 아이템 수령)
  if (mouseX >= RESULT_X && mouseX <= RESULT_X + RESULT_SIZE && mouseY >= RESULT_Y && mouseY <= RESULT_Y + RESULT_SIZE) {
    console.log("결과창 슬롯 클릭됨!");
    if (resultItem) {
      claimResult();
    }
  }
}

// 인벤토리 화면에서 키보드 조작을 처리하는 함수
function inventoryKeyPressed() {
  // P 키 또는 p 키를 눌렀을 때 작동 (key는 대소문자를 구분하므로 둘 다 체크)
  if (key === 'p' || key === 'P') {
    console.log("P 키 입력됨: 인벤토리를 종료하고 방으로 돌아갑니다.");
    
    // 만약 들고 있던 아이템이 있다면 원래 자리로 안전하게 내려놓기
    if (selected) {
      selected = null;
    }
    
    // 메인 흐름의 상태를 ROOM 상태로 변경
    gameState = "ROOM"; 
    
    // 메인 방 로드 함수 호출
    loadRoom(); 
  }
}

function handleSlotClick(type, idx) {
  if (!selected) {
    if (type === 'inv' && inventory[idx]) {
      selected = { type, idx };
      console.log("아이템 잡음:", inventory[idx].id);
    }
    if (type === 'craft' && craftSlots[idx]) {
      selected = { type, idx };
      console.log("조합창에서 아이템 잡음:", craftSlots[idx].id);
    }
  } else {
    let itemToMove = selected.type === 'inv' ? inventory[selected.idx] : craftSlots[selected.idx];
    
    if (type === 'inv') {
      if (selected.type === 'inv') {
        inventory[selected.idx] = inventory[idx];
        inventory[idx] = itemToMove;
      } else {
        craftSlots[selected.idx] = inventory[idx];
        inventory[idx] = itemToMove;
      }
    } else if (type === 'craft') {
      if (selected.type === 'inv') {
        inventory[selected.idx] = craftSlots[idx];
        craftSlots[idx] = itemToMove;
      } else {
        craftSlots[selected.idx] = craftSlots[idx];
        craftSlots[idx] = itemToMove;
      }
    }
    selected = null; 
    console.log("아이템 이동 완료 및 선택 해제");
  }
}

function tryCraft() {
  if (resultItem) {
    console.log("이미 결과창에 아이템이 있습니다!");
    return; 
  }
  
  let itemsInCraft = craftSlots.filter(slot => slot !== null).map(slot => slot.id);
  console.log("현재 조합창에 있는 재료들:", itemsInCraft);

  let hasWater = itemsInCraft.includes('water');
  let hasGrass = itemsInCraft.includes('grass');
  
  if (hasWater && hasGrass) {
    for (let i = 0; i < 4; i++) craftSlots[i] = null; 
    resultItem = { id: 'potion', img: potionImg, name: '회복 물약' }; 
    console.log("조합 대성공! 회복 물약이 완성되었습니다.");
  } else {
    console.log("조합 실패: 재료가 부족하거나 잘못된 조합법입니다. (물과 풀이 필요합니다)");
    alert("물(water)과 풀(grass) 조각을 조합창에 배치해야 합니다!");
  }
}

function claimResult() {
  let emptyIdx = inventory.findIndex(slot => slot === null);
  if (emptyIdx !== -1) {
    inventory[emptyIdx] = resultItem;
    console.log("완성된 " + resultItem.name + "을 인벤토리 " + emptyIdx + "번 슬롯에 챙겼습니다!");
    resultItem = null; 
  } else {
    alert("인벤토리가 가득 차서 아이템을 수령할 수 없습니다!");
  }
}