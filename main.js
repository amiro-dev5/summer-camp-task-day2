// State Variables
let questionsData = {}, currentCat = '', questions = [], qIdx = 0, score = 0, timer, timeLeft = 15;

const categories = [
  { id: 'tech', title: 'Technology', icon: '💻' },
  { id: 'maths', title: 'Mathematics', icon: '📐' },
  { id: 'english', title: 'English Language', icon: '📖' },
  { id: 'psychometric', title: 'Psychometric', icon: '🧩' },
  { id: 'general', title: 'General Knowledge', icon: '🌍' }
];

// Helper to toggle views
const showView = (id) => {
  ['categoryView', 'quizView', 'resultView', 'historyView'].forEach(v => {
    document.getElementById(v).classList.toggle('hidden', v !== id);
  });
};

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  // Theme Setup
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.checked = localStorage.getItem('quiz_theme') === 'light';
  document.body.classList.toggle('light-theme', themeToggle.checked);
  themeToggle.onchange = () => {
    document.body.classList.toggle('light-theme', themeToggle.checked);
    localStorage.setItem('quiz_theme', themeToggle.checked ? 'light' : 'dark');
  };

  // Render Categories
  const catContainer = document.getElementById('categoryContainer');
  categories.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = `<div class="cat-info"><span>${cat.icon}</span><span>${cat.title}</span></div><span>→</span>`;
    card.onclick = () => startQuiz(cat.id);
    catContainer.appendChild(card);
  });

  // Fetch Questions
  try {
    const res = await fetch('questions.json');
    questionsData = await res.json();
  } catch (e) {
    document.getElementById('questionText').innerText = 'Error loading questions.';
  }

  setupNavigation();
});

// Start Quiz Logic
function startQuiz(catId) {
  currentCat = catId;
  questions = questionsData[catId] || [];
  if (!questions.length) return alert('No questions found!');
  qIdx = score = 0;
  
  const cat = categories.find(c => c.id === catId);
  document.getElementById('categoryBadge').innerText = cat ? cat.title : catId;
  showView('quizView');
  loadQuestion();
}

// Load Question Logic
function loadQuestion() {
  clearInterval(timer);
  const q = questions[qIdx];
  document.getElementById('questionCounter').innerText = `Question ${qIdx + 1} of ${questions.length}`;
  document.getElementById('questionText').innerText = q.question;
  document.getElementById('progressBar').style.width = `${((qIdx + 1) / questions.length) * 100}%`;

  const opts = document.getElementById('optionsContainer');
  opts.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerText = opt;
    btn.onclick = () => selectAnswer(idx, btn);
    opts.appendChild(btn);
  });

  // Timer Setup (15s)
  timeLeft = 15;
  document.getElementById('timeLeft').innerText = timeLeft;
  timer = setInterval(() => {
    document.getElementById('timeLeft').innerText = --timeLeft;
    if (timeLeft <= 0) selectAnswer(-1, null);
  }, 1000);
}

// Answer Selection Logic
function selectAnswer(selectedIdx, btn) {
  clearInterval(timer);
  const correctIdx = questions[qIdx].answer;
  const allBtns = document.querySelectorAll('.opt-btn');
  allBtns.forEach(b => b.disabled = true);

  if (selectedIdx === correctIdx) {
    btn?.classList.add('correct');
    score++;
  } else {
    btn?.classList.add('wrong');
    allBtns[correctIdx]?.classList.add('correct');
  }

  setTimeout(() => {
    if (++qIdx < questions.length) loadQuestion();
    else showResults();
  }, 1300);
}

// Show Results Page
function showResults() {
  showView('resultView');
  const cat = categories.find(c => c.id === currentCat);
  document.getElementById('resultCategoryText').innerText = `Category: ${cat ? cat.title : currentCat}`;
  document.getElementById('finalScore').innerText = score;

  const pct = (score / questions.length) * 100;
  document.getElementById('resultFeedback').innerText = 
    pct >= 80 ? 'Outstanding Performance! 🌟' : pct >= 50 ? 'Good job! 👍' : 'Try again! 💪';
}

// History & Favorites (LocalStorage)
function saveToFavorites() {
  const cat = categories.find(c => c.id === currentCat);
  const history = JSON.parse(localStorage.getItem('quiz_history') || '[]');
  history.unshift({
    category: cat ? cat.title : currentCat,
    score, total: questions.length,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem('quiz_history', JSON.stringify(history));
  alert('Result saved to Favorites!');
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem('quiz_history') || '[]');
  const list = document.getElementById('historyList');
  list.innerHTML = history.length ? '' : '<p class="empty-msg">No saved results yet.</p>';
  document.getElementById('clearHistoryBtn').classList.toggle('hidden', !history.length);

  history.forEach(item => {
    list.innerHTML += `
      <div class="history-item">
        <div><strong>${item.category}</strong><br><small style="color:var(--text-muted);">${item.date}</small></div>
        <div style="font-weight:700; color:var(--accent-color);">${item.score} / ${item.total}</div>
      </div>`;
  });
}

// Navigation Events
function setupNavigation() {
  document.getElementById('backToCatBtn').onclick = () => showView('categoryView');
  document.getElementById('homeBtn').onclick = () => showView('categoryView');
  document.getElementById('retryBtn').onclick = () => startQuiz(currentCat);
  document.getElementById('saveFavoriteBtn').onclick = saveToFavorites;
  document.getElementById('historyBtn').onclick = () => { renderHistory(); showView('historyView'); };
  document.getElementById('closeHistoryBtn').onclick = () => showView('categoryView');
  document.getElementById('clearHistoryBtn').onclick = () => {
    if (confirm('Clear all history?')) {
      localStorage.removeItem('quiz_history');
      renderHistory();
    }
  };
}
