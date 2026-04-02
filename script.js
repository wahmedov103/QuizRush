const gameState = {
    playersCount: 0,
    currentPlayer: 0,
    scores: [],
    currentQuestionIndex: 0,
    questions: [],
    allData: {},
    selectedCategory: "",
    timeLeft: 10,
    timer: null

};

function loadData() { //loads data from file
    fetch("data.json")
        .then(res => res.json())
        .then(data => {
            gameState.allData = data;
        })
        .catch(err => console.error(err));
}

window.onload = function () { //calls a function when window is loaded
    loadData();
};


function chooseTheme(players) {
    document.getElementById("startScreen").classList.add("hidden");
    document.getElementById("themeScreen").classList.remove("hidden");
    document.getElementById("backbutton").classList.remove("hidden");
  
    gameState.playersCount = players;
    gameState.scores = new Array(players).fill(0);
}

function startGame(category) {
    document.getElementById("startScreen").classList.add("hidden");
    document.getElementById("themeScreen").classList.add("hidden");
    document.getElementById("backbutton").classList.add("hidden");
    document.getElementById("1234").classList.remove("hidden");
    gameState.selectedCategory = category;
    gameState.currentPlayer = 0;
    gameState.currentQuestionIndex = 0;
    prepareQuestions();
    document.getElementById("gameScreen").classList.remove("hidden")
    showQuestion();

}

function goBack(screen) {
    document.getElementById("startScreen").classList.remove("hidden");
    document.getElementById("themeScreen").classList.add("hidden");
    document.getElementById("backbutton").classList.add("hidden");
}


function prepareQuestions() {
    let questions = [];

    if (gameState.selectedCategory === "Mixed") {
        questions = [
            ...gameState.allData.HTML,
            ...gameState.allData.CSS,
            ...gameState.allData.JavaScript
        ];
    } else {
        questions = gameState.allData[gameState.selectedCategory];
    }

    shuffle(questions);
    gameState.questions = questions;
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function showQuestion() {
    const q = gameState.questions[gameState.currentQuestionIndex];

    updateCurrentPlayerUI();

    document.getElementById("question").innerText = q.Question;

    const answersDiv = document.getElementById("answers");
    answersDiv.innerHTML = "";

    q.Answers.forEach(answer => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerText = answer;

        btn.classList.add("buttonStyle");
        btn.classList.add("typography");
        btn.classList.add("relative");

        btn.onclick = () => answerQuestion(answer);

        answersDiv.appendChild(btn);
    });
    startTimer();
}

function answerQuestion(selectedAnswer) {
    clearInterval(gameState.timer);

    const q = gameState.questions[gameState.currentQuestionIndex];

    if (selectedAnswer === q.CorrectAnswer) {
        gameState.scores[gameState.currentPlayer] += 10;
    }

    //player change
    gameState.currentPlayer = (gameState.currentPlayer + 1) % gameState.playersCount;
    console.log(gameState.scores)   //проверка начисления очков
    nextQuestion();
}

function nextQuestion() {

    gameState.currentQuestionIndex++;

    const maxQuestions = gameState.playersCount * 3;

    if (gameState.currentQuestionIndex >= maxQuestions || gameState.currentQuestionIndex >= gameState.questions.length) {
        showResults();
    } else {
        showQuestion();
    }
}

function startTimer() {
    gameState.timeLeft = 10;

    document.getElementById("timer").innerText =
        "Time left: " + gameState.timeLeft;

    gameState.timer = setInterval(() => {
        gameState.timeLeft--;

        document.getElementById("timer").innerText =
            "Time left: " + gameState.timeLeft;

        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            answerQuestion(null);
        }
    }, 1000);
}

function updateCurrentPlayerUI() {
    const el = document.getElementById("currentPlayer");

    el.innerText = `Player ${gameState.currentPlayer + 1} turn`;
}

function getWinners() {
    const maxScore = Math.max(...gameState.scores);

    const winners = [];

    gameState.scores.forEach((score, i) => {
        if (score === maxScore) {
            winners.push(i + 1);
        }
    });

    return winners;
}
function showResults() {
    document.getElementById("resultScreen").classList.remove("hidden");
    document.getElementById("gameScreen").classList.add("hidden");
    document.getElementById("1234").classList.add("hidden");

    const winners = getWinners();

    const winnerText = document.getElementById("winnerText");

    winnerText.classList.add("typography");
    winnerText.classList.add("color");

    if (winners.length === 1) {
        winnerText.innerText = `The winner is player ${winners[0]}!`;
    } else {
        winnerText.innerText =
            `The winners are players ${winners.join(" and ")}`;
    }

    const resultsDiv = document.getElementById("resultsList");
    resultsDiv.innerHTML = "";

    gameState.scores.forEach((score, i) => {
        const p = document.createElement("p");
        p.classList.add("winnersTypography");
        p.innerText = `Player ${i + 1}: ${score} pts`;

        resultsDiv.appendChild(p);
    });
}

function restartGame() {
    gameState.playersCount = 0;
    gameState.currentPlayer = 0;
    gameState.currentQuestionIndex = 0;
    gameState.scores = [];
    gameState.questions = [];
    gameState.selectedCategory = "";

    document.getElementById("startScreen").classList.remove("hidden");
    document.getElementById("resultScreen").classList.add("hidden");
    
}