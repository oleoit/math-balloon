// --- การเชื่อมต่อกับ HTML Elements ---
const playArea = document.getElementById('play-area');
const questionText = document.getElementById('question-text');
const hpDisplay = document.getElementById('hp');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const timerBar = document.getElementById('timer-bar');

// Overlays & Buttons
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const finalScoreDisplay = document.getElementById('final-score');
const newHighScoreMsg = document.getElementById('new-high-score-msg');

// --- ตัวแปรควบคุมเกม ---
let score = 0;
let hp = 3;
let currentAnswer = 0;
let gameActive = false;
let timeLeft = 7; // [จุดที่ 1] ปรับเวลาเริ่มต้นเป็น 7
let timerInterval;
const colors = ['#FF5252', '#FF4081', '#7C4DFF', '#03A9F4', '#4CAF50', '#FF9800'];

// โหลดคะแนนสูงสุดจากเครื่องผู้เล่น
let highScore = localStorage.getItem('mathBalloonHighScore') || 0;
highScoreDisplay.innerText = highScore;

// --- 1. ฟังก์ชันเสียง Pop ---
function playPopSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.log("Audio feedback error");
    }
}

// --- 2. การควบคุมหน้าจอ Start และ Restart ---
startBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    initGame();
});

restartBtn.addEventListener('click', () => {
    gameOverScreen.style.display = 'none';
    initGame();
});

function initGame() {
    gameActive = true;
    score = 0;
    hp = 3;
    scoreDisplay.innerText = score;
    updateHP();
    nextQuestion();
}

// --- 3. ระบบจัดการเวลา (7 วินาที) ---
function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 7; // [จุดที่ 2] รีเซ็ตเวลาเป็น 7 ทุกครั้งที่เริ่มข้อใหม่
    timerBar.style.width = "100%";
    
    timerInterval = setInterval(() => {
        if(!gameActive) return;
        
        timeLeft -= 0.1;
        let percentage = (timeLeft / 7) * 100; // [จุดที่ 3] คำนวณแถบเวลาจากฐาน 7 วินาที
        timerBar.style.width = percentage + "%";

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeUp();
        }
    }, 100);
}

function handleTimeUp() {
    if (!gameActive) return;
    hp--;
    updateHP();
    document.body.style.backgroundColor = "#ffcdd2";
    setTimeout(() => document.body.style.backgroundColor = "var(--bg-color)", 200);
    
    if (hp <= 0) {
        endGame();
    } else {
        nextQuestion();
    }
}

// --- 4. ระบบคำถามและลูกโป่ง (แบบแบ่งเลน) ---
function nextQuestion() {
    if (!gameActive) return;
    let n1 = Math.floor(Math.random() * 9) + 1;
    let n2 = Math.floor(Math.random() * 9);
    currentAnswer = n1 + n2;
    questionText.innerText = `${n1} + ${n2} = ?`;
    playArea.innerHTML = ''; 
    spawnBalloons(currentAnswer);
    startTimer();
}

function spawnBalloons(correctValue) {
    let answers = [correctValue];
    while(answers.length < 5) {
        let wrong = Math.floor(Math.random() * 19);
        if(!answers.includes(wrong)) answers.push(wrong);
    }
    answers.sort(() => Math.random() - 0.5);
    answers.forEach((val, index) => {
        createBalloon(val, index);
    });
}

function createBalloon(val, laneIndex) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    balloon.innerText = val;
    balloon.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    const totalLanes = 5;
    const laneWidth = playArea.clientWidth / totalLanes;
    const padding = 10;
    const randomInLane = Math.random() * (laneWidth - 90 - (padding * 2));
    const posX = (laneIndex * laneWidth) + padding + randomInLane;
    
    balloon.style.left = posX + 'px';
    let posY = -20; 
    balloon.style.bottom = posY + "px";
    playArea.appendChild(balloon);

    let speed = 0.8 + Math.random() * 1.2;
    let floatInterval = setInterval(() => {
        if (!gameActive) { clearInterval(floatInterval); return; }
        posY += speed;
        balloon.style.bottom = posY + "px";
        if (posY > playArea.clientHeight) {
            posY = -100;
            const newRandom = Math.random() * (laneWidth - 90 - (padding * 2));
            balloon.style.left = (laneIndex * laneWidth) + padding + newRandom + 'px';
        }
    }, 16);

    balloon.onclick = () => {
        if (!gameActive) return;
        playPopSound();
        if(val === currentAnswer) {
            score += 10;
            scoreDisplay.innerText = score;
            clearInterval(timerInterval);
            nextQuestion();
        } else {
            hp--;
            updateHP();
            posY = -100;
            document.body.style.backgroundColor = "#ffcdd2";
            setTimeout(() => document.body.style.backgroundColor = "var(--bg-color)", 200);
            if(hp <= 0) endGame();
        }
    };
}

// --- 5. ฟังก์ชันอัปเดต UI และ จบเกม ---
function updateHP() {
    let hearts = "";
    for(let i=0; i<hp; i++) hearts += "❤️";
    hpDisplay.innerText = hearts || "💔";
}

function endGame() {
    gameActive = false;
    clearInterval(timerInterval);
    playArea.innerHTML = '';
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('mathBalloonHighScore', highScore);
        highScoreDisplay.innerText = highScore;
        newHighScoreMsg.style.display = 'block';
    } else {
        newHighScoreMsg.style.display = 'none';
    }
    finalScoreDisplay.innerText = score;
    gameOverScreen.style.display = 'flex';
}