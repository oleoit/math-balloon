const playArea = document.getElementById('play-area');
const questionText = document.getElementById('question-text');
const hpDisplay = document.getElementById('hp');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('high-score');
const timerBar = document.getElementById('timer-bar');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const finalScoreDisplay = document.getElementById('final-score');
const newHighScoreMsg = document.getElementById('new-high-score-msg');

let score = 0;
let hp = 3;
let currentAnswer = 0;
let gameActive = false;
let timeLeft = 5;
let timerInterval;
const colors = ['#FF5252', '#FF4081', '#7C4DFF', '#03A9F4', '#4CAF50', '#FF9800'];

let highScore = localStorage.getItem('mathBalloonHighScore') || 0;
highScoreDisplay.innerText = highScore;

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
    } catch (e) {}
}

startBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    gameActive = true;
    score = 0;
    hp = 3;
    scoreDisplay.innerText = score;
    updateHP();
    nextQuestion();
});

restartBtn.addEventListener('click', () => {
    gameOverScreen.style.display = 'none';
    gameActive = true;
    score = 0;
    hp = 3;
    scoreDisplay.innerText = score;
    updateHP();
    nextQuestion();
});

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 5;
    timerBar.style.width = "100%";
    timerInterval = setInterval(() => {
        if(!gameActive) return;
        timeLeft -= 0.1;
        let percentage = (timeLeft / 5) * 100;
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
    if (hp <= 0) endGame();
    else nextQuestion();
}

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
    answers.forEach((val) => createBalloon(val));
}

function createBalloon(val) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    balloon.innerText = val;
    balloon.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

    const maxX = playArea.clientWidth - 100;
    balloon.style.left = Math.random() * maxX + 'px';
    
    // --- จุดที่แก้ไข: เริ่มต้นจากขอบล่างพอดี (0 หรือติดลบนิดเดียวให้ดูเหมือนลอยขึ้นมา) ---
    let posY = -20; 
    balloon.style.bottom = posY + "px";
    playArea.appendChild(balloon);

    let speed = 0.8 + Math.random() * 1.2;

    let floatInterval = setInterval(() => {
        if (!gameActive) { clearInterval(floatInterval); return; }
        posY += speed;
        balloon.style.bottom = posY + "px";

        if (posY > playArea.clientHeight) {
            posY = -50; // วนกลับมาเริ่มที่ขอบล่างใหม่
            balloon.style.left = Math.random() * maxX + 'px';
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
            posY = -50; // จิ้มผิดให้เด้งไปเริ่มขอบล่างใหม่
            document.body.style.backgroundColor = "#ffcdd2";
            setTimeout(() => document.body.style.backgroundColor = "var(--bg-color)", 200);
            if(hp <= 0) endGame();
        }
    };
}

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