
// split/resource.js

// 사용할 변수들을 딱 한 번씩만 깔끔하게 선언
let titleImg;
let fieldBgImg;
let roomBgImg;
let chrImg;
let fieldMonster;
let fieldHouse;
let bgm;
let cN1, cN2, cN3; // North (뒤)
let cS1, cS2, cS3; // South (앞)
let cE1, cE2, cE3; // East (오른쪽)
let cW1, cW2, cW3; // West (왼쪽)
let endingImg;

let ruleImg; 
let successImg;
let uiImg, waterImg, grassImg, potionImg; 

// start_room.js에서 사용할 방향별 시트 변수들
let chrNorth, chrSouth, chrEast, chrWest;

// 이미지를 로드하는 전역 함수
function loadGameResources() {
  titleImg = loadImage('image/new_startpage.png');
  fieldBgImg = loadImage('image/field_background.png');
  roomBgImg = loadImage('image/room_background.png');
  
  fieldMonster = loadImage('image/fieldmonster.png');
    fieldHouse = loadImage('image/fieldhouse.png');
    bgm = loadSound('sound/Sunken_Playground.mp3');

    endingImg = loadImage('image/ending_credit.png');

  
 

  // 1. North (뒷모습 - 위로)
  cN1 = loadImage('image/chr/chrNorth1.png');
  cN2 = loadImage('image/chr/chrNorth2.png'); // 차렷
  cN3 = loadImage('image/chr/chrNorth3.png');

  // 2. South (앞모습 - 아래로)
  cS1 = loadImage('image/chr/chrSouth1.png');
  cS2 = loadImage('image/chr/chrSouth2.png'); // 차렷
  cS3 = loadImage('image/chr/chrSouth3.png');

  // 3. East (오른쪽)
  cE1 = loadImage('image/chr/chrEast1.png');
  cE2 = loadImage('image/chr/chrEast2.png'); // 차렷
  cE3 = loadImage('image/chr/chrEast3.png');

  // 4. West (왼쪽) - 새로 주신 파일 정밀 매칭
  cW1 = loadImage('image/chr/chrWest1.png');
  cW2 = loadImage('image/chr/chrWest2.png'); // 차렷
  cW3 = loadImage('image/chr/chrWest3.png');

  uiImg = loadImage('image/inventory_ui.png'); 
  waterImg = loadImage('image/item_water.png');
  grassImg = loadImage('image/item_grass.png');
  potionImg = loadImage('image/item_grass+water.png'); 

titleImg = loadImage('image/title_page.png'); 
  ruleImg = loadImage('image/game_rule.png'); 
  successImg = loadImage('image/success_screen.png');
}