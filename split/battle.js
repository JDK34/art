
let bgImg;

// 주인공(Player) 비디오 에셋들
let playerIdleVideo, playerAttackVideo, playerHealVideo, playerDefendVideo, playerHitVideo;

// 몬스터(Enemy) 비디오 에셋들
let enemyIdleVideo, enemyNormalVideo, enemyUltimateVideo, enemyHitVideo, enemyDieVideo;

// 게임 상태 데이터
let player = { hp: 100, maxHp: 100, ap: 5, maxAp: 10, isDefending: false };
let enemy = { hp: 200, maxHp: 200, nextAttack: "일반 공격", timer: 900 };

let playerState = 'idle';
let enemyState = 'idle';
let videosStarted = false;
let textInput;
let isApLoopStarted = false; 

//  엔딩 크레딧 전환용 플래그 변수
let isEndingTriggered = false;

// 배경 이미지
function preloadBattleAssets() {
  if (!bgImg) bgImg = loadImage('assets/black_background.png'); 
}

// 배틀 화면에 최초 진입했을 때 비디오와 텍스트창을 세팅하는 함수
function initBattleSystem() {
  console.log("assets/ 폴더에서 배틀 비디오 시스템 초기화를 시작합니다.");
  
  playerIdleVideo   = createVideo(['assets/전투 대기 상태.mp4']);
  playerAttackVideo = createVideo(['assets/빛의 마법 공격.mp4']);
  playerHealVideo   = createVideo(['assets/치유의 마법 모션.mp4']);
  playerDefendVideo = createVideo(['assets/주인공 방어 스킬 모션.mp4']);
  playerHitVideo    = createVideo(['assets/주인공 피격 모션.mp4']);
  
  configureVideo(playerIdleVideo);
  configureVideo(playerAttackVideo, () => onPlayerVideoEnded('attack'));
  configureVideo(playerHealVideo,   () => onPlayerVideoEnded('heal'));
  configureVideo(playerDefendVideo, () => onPlayerVideoEnded('defend'));
  configureVideo(playerHitVideo,    () => onPlayerVideoEnded('hit'));

  enemyIdleVideo     = createVideo(['assets/몬스터 전투 대기.mp4']);
  enemyNormalVideo   = createVideo(['assets/몬스터 일반 공격.mp4']);
  enemyUltimateVideo = createVideo(['assets/몬스터 궁극기 모션.mp4']);
  enemyHitVideo      = createVideo(['assets/몬스터 공격 받은 모션.mp4']);
  enemyDieVideo      = createVideo(['assets/몬스터 최종 처지 모션.mp4']);
  
  configureVideo(enemyIdleVideo);
  configureVideo(enemyNormalVideo,   () => onEnemyVideoEnded('attack'));
  configureVideo(enemyUltimateVideo, () => onEnemyVideoEnded('ultimate'));
  configureVideo(enemyHitVideo,      () => onEnemyVideoEnded('hit'));
  
  enemyDieVideo.volume(0);
  enemyDieVideo.hide();

  // HTML 주문 입력창(#magic-input) 
  textInput = select('#magic-input');
  if (textInput) {
    textInput.show(); 
    textInput.changed(handleMagicInput);
    textInput.value('');
  }
  
  // 1초마다 자원(AP) 회복 루프
  if (!isApLoopStarted) {
    setInterval(() => {
      if (gameState === "BATTLE" && player.hp > 0 && enemy.hp > 0) {
        if (player.ap < player.maxAp) player.ap++;
      }
    }, 1000);
    isApLoopStarted = true;
  }
}

function configureVideo(vid, endCallback) {
  if (!vid) return;
  vid.volume(0);
  vid.hide();
  if (endCallback) vid.onended(endCallback);
}

function startBattleVideos() {
  if (!videosStarted) {
    if (playerIdleVideo) playerIdleVideo.loop();
    if (enemyIdleVideo) enemyIdleVideo.loop();
    videosStarted = true;
  }
}

// 메인 draw()와 연결되는 지휘관 함수
function loadBattle() {
  if (!videosStarted && !playerIdleVideo) {
    initBattleSystem();
  }

  startBattleVideos();

  if (!textInput) {
    textInput = select('#magic-input');
  }
  
  if (textInput) {
    textInput.show(); 
    textInput.elt.focus(); 
  }

  // 1. 전장 배경 드로잉
  if (bgImg) {
    image(bgImg, 0, 0, width, height);
  } else {
    background(40, 40, 50); 
  }

  // 2. 몬스터 & 주인공 비디오 렌더링
  renderEnemy();
  renderPlayer();

  // 3. 전투 UI HUD 출력
  drawUI();

  // 4. 실시간 타이머 및 AI 전투 상태 판정
  handleBattleLogic();
}

function renderPlayer() {
  let pVid = playerIdleVideo;
  if (playerState === 'attack') pVid = playerAttackVideo;
  else if (playerState === 'heal') pVid = playerHealVideo;
  else if (playerState === 'defend') pVid = playerDefendVideo;
  else if (playerState === 'hit') pVid = playerHitVideo;

  if (pVid && pVid.elt && pVid.elt.readyState >= 2) {
    image(pVid, 0, 100, 550, 550);
  } else { 
    fill(200, 150, 100); 
    rect(100, 200, 150, 200); 
    fill(255);
    textSize(14);
    textAlign(LEFT, CENTER);
    text("주인공 비디오 로딩중...", 100, 190);
  }
}

function renderEnemy() {
  let eVid = enemyIdleVideo;
  if (enemyState === 'die') eVid = enemyDieVideo;
  else if (enemyState === 'attack') eVid = enemyNormalVideo;
  else if (enemyState === 'ultimate') eVid = enemyUltimateVideo;
  else if (enemyState === 'hit') eVid = enemyHitVideo;

  if (eVid && eVid.elt && eVid.elt.readyState >= 2) {
    image(eVid, 550, 100, 500, 500);
  } else { 
    fill(50, 50, 70); 
    rect(600, 150, 250, 300); 
    fill(255);
    textSize(14);
    textAlign(LEFT, CENTER);
    text("몬스터 비디오 로딩중...", 600, 140);
  }
}

function handleBattleLogic() {
  if (enemy.hp > 0 && player.hp > 0) {
    enemy.timer--;
    if (enemy.timer <= 0) {
      triggerEnemyAction();
    }
  } else if (enemy.hp <= 0 && enemyState !== 'die') {
    enemyState = 'die';
    if (enemyIdleVideo) enemyIdleVideo.pause();
    if (enemyHitVideo) enemyHitVideo.pause();
    if (enemyDieVideo) enemyDieVideo.play();
    
    setTimeout(() => { if(textInput) textInput.hide(); }, 3000);
  }
}

function drawUI() {
  stroke(180, 140, 180);
  strokeWeight(2);
  fill(240, 245, 245);
  rect(width / 2 - 40, 15, 80, 45, 4); 
  
  noStroke();
  fill(0);
  textSize(18);
  textAlign(CENTER, CENTER);
  text(`${max(0, ceil(enemy.timer / 60))}s`, width / 2, 38);

  fill(255);
  textSize(14);
  textAlign(CENTER);
  if (enemy.hp > 0) {
    text(`⚠️ 차기 행동: ${enemy.nextAttack}`, width / 2, 85);
  }

  if (player.isDefending) {
    fill(135, 206, 250);
    textSize(12);
    text("🛡️ 신성한 장벽 전개 중", 210, 445);
  }

  drawBar(570, 60, 320, 28, enemy.hp, enemy.maxHp, color(165, 42, 42), "MONSTER HP");
  drawBar(50, 460, 320, 24, player.hp, player.maxHp, color(46, 139, 87), "PLAYER HP");
  drawBar(50, 495, 320, 24, player.ap, player.maxAp, color(70, 130, 180), "AP");

  // 승리/패배 시 텍스트 팝업 후 4초 뒤에 엔딩 크레딧 화면(ENDING)으로 강제 전환
  if (enemy.hp <= 0) {
    fill(0, 0, 0, 180);
    rect(0, 0, width, height);
    fill(255, 215, 0);
    textSize(36);
    textAlign(CENTER, CENTER);
    text("Victory", width / 2, height / 2);
    
    // 비디오 자원 정리하고 엔딩 시퀀스 작동
    triggerEndingSequence();
  } 
  else if (player.hp <= 0) {
    fill(0, 0, 0, 200);
    rect(0, 0, width, height);
    fill(255, 0, 0);
    textSize(36);
    textAlign(CENTER, CENTER);
    text("Dead", width / 2, height / 2);
    if(textInput) textInput.hide();
    
    // 죽었을 때도 엔딩 시퀀스 작동
    triggerEndingSequence();
  }
}

// 승리/패배 문구를 띄운 뒤 엔딩 상태로 전환
function triggerEndingSequence() {
  if (!isEndingTriggered) {
    isEndingTriggered = true;
    
    // 입력창 확실히 끄기
    if (textInput) textInput.hide();

    // 4초 뒤에 크레딧 화면(ENDING)으로 상태 전환
    setTimeout(() => {
      // 모든 비디오 소멸
      stopAndRemoveAllVideos();
      
      gameState = "ENDING"; 
      
    }, 4000);
  }
}

// 엔딩으로 넘어갈 때 씬에 남아있던 mp4 무한 루프 비디오들을 정지
function stopAndRemoveAllVideos() {
  try {
    if (playerIdleVideo) { playerIdleVideo.stop(); playerIdleVideo.remove(); }
    if (playerAttackVideo) { playerAttackVideo.stop(); playerAttackVideo.remove(); }
    if (playerHealVideo) { playerHealVideo.stop(); playerHealVideo.remove(); }
    if (playerDefendVideo) { playerDefendVideo.stop(); playerDefendVideo.remove(); }
    if (playerHitVideo) { playerHitVideo.stop(); playerHitVideo.remove(); }
    if (enemyIdleVideo) { enemyIdleVideo.stop(); enemyIdleVideo.remove(); }
    if (enemyNormalVideo) { enemyNormalVideo.stop(); enemyNormalVideo.remove(); }
    if (enemyUltimateVideo) { enemyUltimateVideo.stop(); enemyUltimateVideo.remove(); }
    if (enemyHitVideo) { enemyHitVideo.stop(); enemyHitVideo.remove(); }
    if (enemyDieVideo) { enemyDieVideo.stop(); enemyDieVideo.remove(); }
  } catch(e) {
    console.log("비디오 정리 중 사소한 무시:", e.message);
  }
}

function drawBar(x, y, w, h, current, maxVal, barColor, label) {
  fill(30, 30, 35, 200);
  rect(x, y, w, h, 6);
  let fillWidth = map(current, 0, maxVal, 0, w);
  fill(barColor);
  rect(x, y, fillWidth, h, 6);
  fill(255);
  textSize(12);
  textAlign(LEFT, CENTER);
  text(label, x + 10, y + h / 2);
  textAlign(RIGHT, CENTER);
  text(`${current}/${maxVal}`, x + w - 10, y + h / 2);
}

function handleMagicInput() {
  let spell = this.value().trim();
  if (player.hp <= 0 || enemy.hp <= 0) { this.value(''); return; }

  let skillDelay = 6000; 

  if (spell === "빛의 공격") {
    if (player.ap >= 3) {
      player.ap -= 3;
      player.isDefending = false; 
      triggerPlayerState('attack', playerAttackVideo);

      setTimeout(() => {
        if (enemy.hp > 0 && player.hp > 0) {
          enemy.hp -= 40;
          if (enemy.hp < 0) enemy.hp = 0;
          if (enemy.hp > 0) triggerEnemyState('hit', enemyHitVideo);
          console.log("[빛의 공격] 적중! 데미지 40!");
        }
      }, skillDelay);
    } else { console.log("AP가 부족합니다!"); }
  } 
  else if (spell === "빛의 치유") {
    if (player.ap >= 2) {
      player.ap -= 2;
      player.isDefending = false;
      triggerPlayerState('heal', playerHealVideo);

      setTimeout(() => {
        if (player.hp > 0 && enemy.hp > 0) {
          player.hp += 30;
          if (player.hp > player.maxHp) player.hp = player.maxHp;
          console.log("[빛의 치유] 체력 30 회복!");
        }
      }, skillDelay);
    } else { console.log("AP가 부족합니다!"); }
  }
  else if (spell === "빛의 방어") {
    if (player.ap >= 2) {
      player.ap -= 2;
      triggerPlayerState('defend', playerDefendVideo);

      setTimeout(() => {
        if (player.hp > 0 && enemy.hp > 0) {
          player.isDefending = true; 
          console.log("[빛의 방어] 보호막 활성화!");
        }
      }, skillDelay);
    } else { console.log("AP가 부족합니다!"); }
  }
  
  this.value(''); 
}

function triggerPlayerState(nextState, targetVideo) {
  playerState = nextState;
  if (playerIdleVideo) playerIdleVideo.pause();
  if (playerHitVideo) playerHitVideo.pause();
  if (targetVideo) targetVideo.play(0);
}

function triggerEnemyState(nextState, targetVideo) {
  enemyState = nextState;
  if (enemyIdleVideo) enemyIdleVideo.pause();
  if (enemyHitVideo) enemyHitVideo.pause();
  if (targetVideo) targetVideo.play(0);
}

function onPlayerVideoEnded(stateType) {
  if (playerState === stateType) {
    playerState = 'idle';
    if (playerIdleVideo) playerIdleVideo.loop();
  }
}

function onEnemyVideoEnded(stateType) {
  if (enemyState === stateType && enemyState !== 'die') {
    enemyState = 'idle';
    if (enemyIdleVideo) enemyIdleVideo.loop();
  }
}

function triggerEnemyAction() {
  let damageDelay = 6000; 

  if (enemy.nextAttack === "궁극기") {
    triggerEnemyState('ultimate', enemyUltimateVideo);
    
    setTimeout(() => {
      if (player.hp > 0 && enemy.hp > 0) {
        if (player.isDefending) {
          player.isDefending = false; 
        } else {
          player.hp -= 45; 
          triggerPlayerState('hit', playerHitVideo); 
          if (player.hp < 0) player.hp = 0;
        }
      }
    }, damageDelay);
  } else {
    triggerEnemyState('attack', enemyNormalVideo);
    
    setTimeout(() => {
      if (player.hp > 0 && enemy.hp > 0) {
        if (player.isDefending) {
          player.isDefending = false;
        } else {
          player.hp -= 15;
          triggerPlayerState('hit', playerHitVideo); 
          if (player.hp < 0) player.hp = 0;
        }
      }
    }, damageDelay);
  }

  let nextRoll = random(100);
  if (nextRoll < 35) { enemy.nextAttack = "궁극기"; } 
  else { enemy.nextAttack = "일반 공격"; }
  enemy.timer = 900; 
}