// Application State
let allQuestionsData = {};
let currentCategory = '';
let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 15;

// Category Metadata
const categories = [
  { id: 'tech', title: 'Technology', icon: '💻' },
  { id: 'maths', title: 'Mathematics', icon: '📐' },
  { id: 'english', title: 'English Language', icon: '📖' },
  { id: 'psychometric', title: 'Psychometric', icon: '🧩' },
  { id: 'general', title: 'General Knowledge', icon: '🌍' }
];

// DOM Elements
const views = {
  category: document.getElementById('categoryView'),
  quiz: document.getElementById('quizView'),
  result: document.getElementById('resultView'),
  history: document.getElementById('historyView')
};

const categoryContainer = document.getElementById('categoryContainer');
const themeToggle = document.getElementById('themeToggle');
const historyBtn = document.getElementById('historyBtn');
const closeHistoryBtn = document.getElementById('closeHistoryBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const historyList = document.getElementById('historyList');

const backToCatBtn = document.getElementById('backToCatBtn');
const categoryBadge = document.getElementById('categoryBadge');
const timeLeftDisplay = document.getElementById('timeLeft');
const progressBar = document.getElementById('progressBar');
const questionCounter = document.getElementById('questionCounter');
const questionText = document.getElementById('questionText');
const optionsContainer = document.getElementById('optionsContainer');

const finalScore = document.getElementById('finalScore');
const resultCategoryText = document.getElementById('resultCategoryText');
const resultFeedback = document.getElementById('resultFeedback');
const saveFavoriteBtn = document.getElementById('saveFavoriteBtn');
const retryBtn = document.getElementById('retryBtn');
const homeBtn = document.getElementById('homeBtn');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderCategories();
  fetchQuestionsData();
  setupEventListeners();
});

// Theme Switcher Logic
function initTheme() {
  const savedTheme = localStorage.getItem('quiz_theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeToggle.checked = true;
  }
}

themeToggle.addEventListener('change', () => {
  if (themeToggle.checked) {
    document.body.classList.add('light-theme');
    localStorage.setItem('quiz_theme', 'light');
  } else {
    document.body.classList.remove('light-theme');
    localStorage.setItem('quiz_theme', 'dark');
  }
});

// Fetch Questions from JSON File
async function fetchQuestionsData() {
  try {
    const response = await fetch('questions.json');
    if (!response.ok) throw new Error('Failed to load JSON data');
    allQuestionsData = await response.json();
  } catch (error) {
    console.error('Error fetching questions:', error);
    questionText.innerText = 'Failed to load questions. Please check questions.json file.';
  }
}

// Render Category Cards
function renderCategories() {
  categoryContainer.innerHTML = '';
  categories.forEach((cat) => {
    const card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = `
      <div class="cat-info">
        <span class="cat-icon">${cat.icon}</span>
        <span class="cat-title">${cat.title}</span>
      </div>
      <span class="cat-arrow">→</span>
    `;
    card.addEventListener('click', () => startQuiz(cat.id));
    categoryContainer.appendChild(card);
  });
}

// Navigation Helper
function showView(viewName) {
  Object.keys(views).forEach((key) => {
    if (key === viewName) {
      views[key].classList.remove('hidden');
    } else {
      views[key].classList.add('hidden');
    }
  });
}

// Start Quiz Flow
function startQuiz(catId) {
  currentCategory = catId;
  currentQuestions = allQuestionsData[catId] || [];
  currentIndex = 0;
  score = 0;

  if (currentQuestions.length === 0) {
    alert('No questions found for this category.');
    return;
  }

  const catObj = categories.find((c) => c.id === catId);
  categoryBadge.innerText = catObj ? catObj.title : catId;

  showView('quiz');
  loadQuestion();
}

// Load Current Question
function loadQuestion() {
  resetTimer();
  const q = currentQuestions[currentIndex];

  questionCounter.innerText = `Question ${currentIndex + 1} of ${currentQuestions.length}`;
  questionText.innerText = q.question;

  const progressPercent = ((currentIndex + 1) / currentQuestions.length) * 100;
  progressBar.style.width = `${progressPercent}%`;

  optionsContainer.innerHTML = '';
  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerText = optText;
    btn.addEventListener('click', () => handleAnswerSelect(idx, btn));
    optionsContainer.appendChild(btn);
  });

  startTimer();
}

// Handle Answer Selection & Instant Feedback
function handleAnswerSelect(selectedIdx, btnElement) {
  clearInterval(timer);
  const correctIdx = currentQuestions[currentIndex].answer;
  const allBtns = optionsContainer.querySelectorAll('.opt-btn');

  allBtns.forEach((b) => (b.disabled = true));

  if (selectedIdx === correctIdx) {
    btnElement.classList.add('correct');
    score++;
  } else {
    if (btnElement) btnElement.classList.add('wrong');
    if (allBtns[correctIdx]) allBtns[correctIdx].classList.add('correct');
  }

  setTimeout(() => {
    currentIndex++;
    if (currentIndex < currentQuestions.length) {
      loadQuestion();
    } else {
      showResults();
    }
  }, 1300);
}

// Timer Controls
function startTimer() {
  timeLeft = 15;
  timeLeftDisplay.innerText = timeLeft;
  timer = setInterval(() => {
    timeLeft--;
    timeLeftDisplay.innerText = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      handleAnswerSelect(-1, null);
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timer);
}

// Show Quiz Results
function showResults() {
  showView('result');
  const catObj = categories.find((c) => c.id === currentCategory);
  resultCategoryText.innerText = `Category: ${catObj ? catObj.title : currentCategory}`;
  finalScore.innerText = score;

  const percentage = (score / currentQuestions.length) * 100;
  if (percentage >= 80) {
    resultFeedback.innerText = 'Outstanding Performance! 🌟';
  } else if (percentage >= 50) {
    resultFeedback.innerText = 'Good job! Keep practicing! 👍';
  } else {
    resultFeedback.innerText = 'Don\'t give up! Try again! 💪';
  }
}

// Save Favorites / History to LocalStorage
function saveResultToFavorites() {
  const catObj = categories.find((c) => c.id === currentCategory);
  const history = JSON.parse(localStorage.getItem('quiz_history')) || [];

  const record = {
    id: Date.now(),
    category: catObj ? catObj.title : currentCategory,
    score: score,
    total: currentQuestions.length,
    date: new Date().toLocaleDateString()
  };

  history.unshift(record);
  localStorage.setItem('quiz_history', JSON.stringify(history));
  alert('Result saved to Favorites successfully!');
}

// Render History Modal
function renderHistory() {
  const history = JSON.parse(localStorage.getItem('quiz_history')) || [];
  historyList.innerHTML = '';

  if (history.length === 0) {
    historyList.innerHTML = '<p class="empty-msg">No saved results yet.</p>';
    clearHistoryBtn.classList.add('hidden');
    return;
  }

  clearHistoryBtn.classList.remove('hidden');
  history.forEach((item) => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div>
        <strong>${item.category}</strong><br>
        <small style="color: var(--text-muted);">${item.date}</small>
      </div>
      <div style="font-weight: 700; color: var(--accent-color);">
        ${item.score} / ${item.total}
      </div>
    `;
    historyList.appendChild(div);
  });
}

// Event Listeners Setup
function setupEventListeners() {
  backToCatBtn.addEventListener('click', () => showView('category'));
  homeBtn.addEventListener('click', () => showView('category'));
  retryBtn.addEventListener('click', () => startQuiz(currentCategory));
  saveFavoriteBtn.addEventListener('click', saveResultToFavorites);

  historyBtn.addEventListener('click', () => {
    renderHistory();
    showView('history');
  });

  closeHistoryBtn.addEventListener('click', () => showView('category'));

  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all history?')) {
      localStorage.removeItem('quiz_history');
      renderHistory();
    }
  });
}