// Los sujetos vienen desde `subjects.js`:
// window.subjects = [{ name, description, image, instagram_followers, habitantes, ... }, ...]
const data = window.subjects;
if (!Array.isArray(data) || data.length < 2) {
  throw new Error(
    "Falta configurar `window.subjects` (en `subjects.js`) con al menos 2 sujetos."
  );
}

// Define qué métrica se compara en cada ronda.
// Solo usamos habitantes para países
const metricDefs = [
  { key: "habitantes", valueLabel: "habitantes" },
];

let currentMetricDef = null;

// Estado del juego
let score1 = 0;
let a, b;
let locked = false;

// Elementos de audio
const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");

// Obtener random
function getRandom() {
  return data[Math.floor(Math.random() * data.length)];
}

// Cargar nueva ronda
function loadGame() {
  locked = false;

  // Elegir pareja distinta y una métrica común para comparar.
  let attempts = 0;
  while (attempts < 50) {
    attempts++;

    a = getRandom();
    b = getRandom();
    if (a === b) continue;

    const availableMetrics = metricDefs.filter(
      (def) =>
        typeof a[def.key] === "number" && typeof b[def.key] === "number"
    );

    if (availableMetrics.length === 0) continue;

    currentMetricDef =
      availableMetrics[Math.floor(Math.random() * availableMetrics.length)];
    break;
  }

  if (!currentMetricDef) {
    throw new Error(
      "No se encontró una métrica común entre sujetos. Revisa `metricDefs` y los campos en `subjects.js`."
    );
  }

  const fmtNumber = new Intl.NumberFormat("es-ES");

  // Render A (sin mostrar el valor)
  document.getElementById("cardA").style.backgroundImage = `url(${a.image})`;
  document.getElementById("metricQuoteA").innerText = `"${a.name}"`;
  document.getElementById("metricValueA").innerText = "?";

  // Render B (sin mostrar el valor)
  document.getElementById("cardB").style.backgroundImage = `url(${b.image})`;
  document.getElementById("metricQuoteB").innerText = `"${b.name}"`;
  document.getElementById("metricValueB").innerText = "?";
}

// Verificar respuesta
function checkAnswer(option) {
  if (locked) return;

  locked = true;

  const aValue = a[currentMetricDef.key];
  const bValue = b[currentMetricDef.key];
  const fmtNumber = new Intl.NumberFormat("es-ES");

  // Mostrar los valores reales después de la elección
  document.getElementById("metricValueA").innerText = fmtNumber.format(aValue);
  document.getElementById("metricValueB").innerText = fmtNumber.format(bValue);

  const correct =
    (option === "a" && aValue > bValue) ||
    (option === "b" && bValue > aValue);

  if (correct) {
    score1++;
    flash("correct");
    correctSound.play();
    updateScore();
    setTimeout(nextRound, 2000);
  } else {
    flash("wrong");
    wrongSound.play();
    updateScore();
    setTimeout(showGameOver, 2000);
  }
}

// Actualizar score
function updateScore() {
  document.getElementById("score1").innerText = score1;
}

// Flash visual
function flash(type) {
  document.body.classList.add(type);

  setTimeout(() => {
    document.body.classList.remove(type);
  }, 500);
}

// Siguiente ronda
function nextRound() {
  loadGame();
}

// Mostrar pantalla de game over
function showGameOver() {
  document.querySelector(".hud").style.display = "none";
  const gameDiv = document.querySelector(".game");
  gameDiv.innerHTML = `
    <div class="game-over">
      <h1>¡Juego Terminado!</h1>
      <div class="final-scores">
        <div class="player-score">
          <h2>Puntuación Final: ${score1}</h2>
        </div>
      </div>
      <button onclick="resetGame()">Jugar de Nuevo</button>
    </div>
  `;
}

// Resetear juego
function resetGame() {
  score1 = 0;
  updateScore();
  
  // Restaurar la estructura original de las cartas
  const gameDiv = document.querySelector(".game");
  gameDiv.innerHTML = `
    <!-- CARD A -->
    <div class="card-container">
      <div class="card" id="cardA">
      </div>
      <div class="card-info">
        <div class="metric-quote" id="metricQuoteA"></div>
        <div class="metric-value" id="metricValueA">?</div>
      </div>
    </div>

    <!-- CARD B -->
    <div class="card-container">
      <div class="card" id="cardB">
      </div>
      <div class="card-info">
        <div class="metric-quote" id="metricQuoteB"></div>
        <div class="metric-value" id="metricValueB">?</div>
      </div>
    </div>

    <!-- VS Button Overlay -->
    <div class="vs-overlay">VS</div>
  `;
  
  // Reasignar los event listeners
  document.getElementById("cardA").addEventListener("click", () => {
    checkAnswer("a");
  });

  document.getElementById("cardB").addEventListener("click", () => {
    checkAnswer("b");
  });
  
  loadGame();
}

// Controles de clic en las cartas
document.getElementById("cardA").addEventListener("click", () => {
  checkAnswer("a");
});

document.getElementById("cardB").addEventListener("click", () => {
  checkAnswer("b");
});

// Control de clic en VS overlay
document.querySelector(".vs-overlay").addEventListener("click", () => {
  // El VS es solo decorativo, el juego funciona clickeando las cartas
});

// Iniciar juego
function startGame() {
  document.getElementById("startScreen").style.display = "none";
  document.querySelector(".hud").style.display = "flex";
  loadGame();
}

// No iniciar el juego automáticamente
// loadGame();