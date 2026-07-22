// たまごっちゲーム
//
// 【管理しているもの】
// ・体力
// ・ストレス
// ・経験値
// ・成長段階
// ・セーブデータ
// ・昼夜システム
// ・ミニゲーム

//////////////////////////////////////////////////
// 初期設定

let health = 100;    // 体力（0～100）
let stress = 0;    // ストレス（0～100）
let exp = 0;    // 経験値（0～500）
let isPlaying = false;    // 現在プレイ中かどうか
let stage = "egg";    // 成長段階(egg → chick → adult)
let startTime = Date.now();    // ゲーム開始時刻
let starCount = 0;    // ご飯ミニゲーム用
let sleepTimer = null;    // 睡眠ミニゲーム用
let sleepProgress = 0;    // 睡眠ミニゲームの進行度

//////////////////////////////////////////////////
// ページ読み込み

window.onload = function () {

    // ゲームオーバー状態確認
    if (localStorage.getItem("isGameOver") === "true") {

        document.getElementById("titleScreen").style.display = "none";
        document.getElementById("gameScreen").style.display = "none";
        document.getElementById("gameOverScreen").style.display = "block";
        return;
    }

    // 前回プレイ中だったか確認
    if (sessionStorage.getItem("started") === "true") {

        isPlaying = true;
        document.getElementById("titleScreen").style.display = "none";
        document.getElementById("gameScreen").style.display = "block";
    } else {

        document.getElementById("titleScreen").style.display = "block";
        document.getElementById("gameScreen").style.display = "none";
    }

    // セーブデータ読み込み
    loadGame();

    // 画面表示更新
    updateDisplay();
    updateCharacter();
    updateDayNight();
};


//////////////////////////////////////////////////
// 表示更新

function updateDisplay() {

    // 数値表示更新
    document.getElementById("health").textContent = health;
    document.getElementById("stress").textContent = stress;
    document.getElementById("exp").textContent = exp;

    // ゲージ表示更新
    document.getElementById("healthBar").value = health;
    document.getElementById("stressBar").value = stress;
    document.getElementById("expBar").value = exp;

    // 状態確認
    checkGameOver();
    updateCharacter();
    updateGrowth();
    updateMessage();
}


//////////////////////////////////////////////////
// 昼夜システム

function updateDayNight() {

    const hour = new Date().getHours();        // 現在の時間を取得

    // 昼(06:00 ～ 17:59)
    if (hour >= 6 && hour < 18) {

        document.body.style.backgroundImage = "url('picture/hiru.png')";
        document.body.style.color = "black";
    }
    // 夜(18:00 ～ 05:59)
    else {

        document.body.style.backgroundImage = "url('picture/yoru.png')";
        document.body.style.color = "white";
    }
}


//////////////////////////////////////////////////
// キャラクター画像更新

function updateCharacter() {

    // ゲーム画面のキャラ画像取得
    const chara = document.getElementById("moveegg");
    let newSrc = "";

    // 卵
    if (stage === "egg") {

        if (health <= 30 || stress >= 80) {

            newSrc = "picture/red_egg.gif";
        } else {

            newSrc = "picture/move_egg.gif";
        }
    }
    // ヒナドラゴン
    else if (stage === "chick") {

        if (health <= 20) {

            newSrc = "picture/baby_bad_dragon.gif";
        } else if (stress >= 80) {

            newSrc = "picture/baby_red_dragon.gif";
        } else {

            newSrc = "picture/baby_dragon.gif";
        }
    }
    // 成体ドラゴン
    else if (stage === "adult") {

        if (health <= 20) {

            newSrc = "picture/kid_bad_dragon.gif";
        } else if (stress >= 80) {

            newSrc = "picture/kid_red_dragon.gif";
        } else {

            newSrc = "picture/kid_dragon.gif";
        }
    }

    // 同じ画像なら設定しない
    // GIFアニメ再生リセット防止
    if (!chara.src.includes(newSrc)) {
        chara.src = newSrc;
    }
}


//////////////////////////////////////////////////
// セリフ更新

function updateMessage() {

    let message = "";

    // ヒナドラゴン
    if (stage === "chick") {

        if (health <= 20) {

            message = "ぐぅー...";
        } else if (stress >= 80) {

            message = "ウー...";
        } else {

            message = "がぉ";
        }
    }

    document.getElementById("message").textContent = message;

    // 成体ドラゴン
    if (stage === "adult") {

        if (health <= 20) {

            message = "おなかすいた...";
        } else if (stress >= 80) {

            message = "グルルルル...";
        } else {

            message = "がおー！";
        }
    }

    document.getElementById("message").textContent = message;
}


//////////////////////////////////////////////////
// ゲーム開始

function startGame() {

    document.getElementById("titleScreen").style.display = "none";

    document.getElementById("gameScreen").style.display = "block";

    updateDayNight();    // 昼夜背景を反映

    sessionStorage.setItem("started", "true");    // プレイ状態保存

    isPlaying = true;
}


//////////////////////////////////////////////////
// 進化演出

function showEvolutionEffect(message) {

    alert(message);
}


//////////////////////////////////////////////////
// 成長処理

function updateGrowth() {

    const oldStage = stage;    // 現在の成長段階保存

    // 成長判定

    if (exp >= 1000) {

        stage = "god";
    }else if (exp >= 500) {

        stage = "adult";
    }else if (exp >= 200) {

        stage = "chick";
    } else {

        stage = "egg";
    }

    // 成長した時だけ演出
    if (oldStage !== stage) {

        if (stage === "chick") {
            showEvolutionEffect("孵化した！");
        }

        if (stage === "adult") {
            showEvolutionEffect("成長した！");
        }

        if (stage === "god") {
            showEvolutionEffect("神格化した！");
            gameClear();
        }
    }
}

//////////////////////////////////////////////////
// 時間経過処理
//
// 0.6秒ごとに実行
//
// ・体力が減る
// ・ストレスが増える
// ・表示を更新する
//
// ※ゲーム中だけ実行
//////////////////////////////////////////////////

setInterval(() => {

    if (!isPlaying) return;    // タイトル画面中やゲームオーバー中は何もしない

    // 時間経過による変化
    health -= 1;
    stress += 1;

    // 下限・上限補正
    if (health < 0) health = 0;
    if (stress > 100) stress = 100;

    // 表示更新
    updateDisplay();

}, 3000);    //3秒ごと

//////////////////////////////////////////////////
// ごはん処理
//
// 呼び出し元
// ・花ミニゲーム成功時
//
// 効果
// ・体力 +10
// ・経験値 +5
//////////////////////////////////////////////////

function feed() {

    health += 10;
    exp += 5;

    // 上限補正
    if (health > 100) health = 100;
    if (health < 0) health = 0;
    if (exp > 500) exp = 500;

    updateDisplay();
}


//////////////////////////////////////////////////
// ねる処理
//
// 呼び出し元
// ・睡眠ミニゲーム成功時
//
// 効果
// ・ストレス -5
// ・経験値 +8
//////////////////////////////////////////////////

function sleep() {

    stress -= 10;
    exp += 8;

    // 上限・下限補正
    if (stress < 0) stress = 0;
    if (stress > 100) stress = 100;
    if (exp > 500) exp = 500;

    updateDisplay();
}

//////////////////////////////////////////////////
// ゲームオーバー判定
//
// 条件
// ・体力 0以下
// ・ストレス 100以上
//////////////////////////////////////////////////

function checkGameOver() {

    if (health <= 0 && stress >= 100) {
        gameOver();
    }
}


//////////////////////////////////////////////////
// ゲームオーバー処理
//
// ・ゲーム画面を非表示
// ・ゲームオーバー画面を表示
// ・状態保存
//////////////////////////////////////////////////

function gameOver() {

    document.getElementById("gameScreen").style.display = "none";
    document.getElementById("gameOverScreen").style.display = "block";

    sessionStorage.removeItem("started");
    localStorage.setItem("isGameOver", "true");

    isPlaying = false;
}

//////////////////////////////////////////////////
// リスタート処理
// ゲームを完全初期化

function restartGame() {

    // 初期値へ戻す
    health = 100;
    stress = 0;
    exp = 0;

    stage = "egg";

    startTime = Date.now();

    // セーブ削除
    localStorage.removeItem("health");
    localStorage.removeItem("stress");
    localStorage.removeItem("exp");
    localStorage.removeItem("stage");
    localStorage.removeItem("startTime");
    localStorage.removeItem("isGameOver");

    sessionStorage.removeItem("started");

    isPlaying = false;

    // タイトルへ戻る
    document.getElementById("gameOverScreen").style.display = "none";

    document.getElementById("titleScreen").style.display = "block";
}

//////////////////////////////////////////////////
// セーブ処理
// localStorageに保存

function saveGame() {

    localStorage.setItem("health", health);
    localStorage.setItem("stress", stress);
    localStorage.setItem("exp", exp);
    localStorage.setItem("stage", stage);
    localStorage.setItem("startTime", startTime);
}


//////////////////////////////////////////////////
// ロード処理
// localStorageから読み込み

function loadGame() {

    health = Number(localStorage.getItem("health")) || 100;

    stress = Number(localStorage.getItem("stress")) || 0;

    exp = Number(localStorage.getItem("exp")) || 0;

    stage = localStorage.getItem("stage") || "egg";

    startTime = Number(localStorage.getItem("startTime")) || Date.now();
}

//////////////////////////////////////////////////
// ごはんミニゲーム開始
//
// ・カウント初期化
// ・睡眠ゲームを閉じる
// ・花を表示
//////////////////////////////////////////////////

function startFeedGame() {

    starCount = 0;

    document.getElementById("starCount").textContent = "0 / 5";
    document.getElementById("sleepGame").style.display = "none";
    document.getElementById("feedGame").style.display = "block";

    // 花を中央に配置
    const star = document.getElementById("star");

    star.style.left = "150px";
    star.style.top = "150px";
}

//////////////////////////////////////////////////
// 花をタップした時
//
// ・回数を増やす
// ・ランダム移動
// ・5回で成功
//////////////////////////////////////////////////

function tapStar() {

    starCount++;

    document.getElementById("starCount").textContent = starCount + " / 5";

    // ランダム移動

    const star = document.getElementById("star");
    const x = Math.random() * 300;
    const y = Math.random() * 300;

    star.style.left = x + "px";
    star.style.top = y + "px";

    // 成功判定

    if (starCount >= 5) {

        document.getElementById("feedGame").style.display = "none";

        feed();
        alert("ごはんを食べた！");
    }
}

//////////////////////////////////////////////////
// 睡眠ミニゲーム開始
//
// ・進行度リセット
// ・ごはんゲームを閉じる
// ・長押し判定セット
//////////////////////////////////////////////////

function startSleepGame() {

    sleepProgress = 0;

    document.getElementById("sleepCount").textContent = "0%";
    document.getElementById("feedGame").style.display = "none";
    document.getElementById("sleepGame").style.display = "block";

    const sleepButton = document.getElementById("sleepButton");

    sleepButton.onmousedown = startSleeping;
    sleepButton.onmouseup = stopSleeping;

    sleepButton.ontouchstart = startSleeping;
    sleepButton.ontouchend = stopSleeping;
}

//////////////////////////////////////////////////
// 長押し開始
//
// ・ゲージを増やし続ける
// ・100%で成功
//////////////////////////////////////////////////

function startSleeping() {

    clearInterval(sleepTimer);

    sleepTimer = setInterval(() => {

        sleepProgress += 2;

        document.getElementById("sleepCount").textContent = sleepProgress + "%";

        // 成功

        if (sleepProgress >= 100) {

            clearInterval(sleepTimer);
            document.getElementById("sleepGame").style.display = "none";

            sleep();
            alert("ぐっすり眠った！");
        }

    }, 60);
}

//////////////////////////////////////////////////
// 長押し終了
// 指やマウスを離したら停止

function stopSleeping() {

    clearInterval(sleepTimer);
}

//////////////////////////////////////////////////
// ゲームクリア

function gameClear() {

    document.getElementById("gameScreen")
        .style.display = "none";

    document.getElementById("clearScreen")
        .style.display = "block";

    document.body.style.backgroundImage =
        "url('picture/sunshine.png')";

    document.getElementById("clearMessage")
        .innerHTML =
        "卵は伝説の竜の卵だった。<br><br>" +
        "たくさんのお世話をしてくれてありがとう。<br><br>" + "またどこかで会おうね。";
}

setInterval(saveGame, 1000);    //自動保存(1秒ごと)
setInterval(updateDayNight, 60000);    //昼夜チェック(60秒ごと)

updateDisplay();    //初回表示更新