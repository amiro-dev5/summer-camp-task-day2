// Background Icon Rain Effect Animation
const canvas = document.getElementById('rainCanvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

// Academic and Quiz Related Icons
const icons = ['💡', '❓', '📚', '✏️', '🧠', '🎓', '📐', '⭐'];
const drops = [];
const dropCount = 30; // Kept low to preserve UI clean look and performance

class IconDrop {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * width;
    this.y = Math.random() * -height; // Start above screen
    this.speed = 1 + Math.random() * 1.5; // Slow, elegant falling speed
    this.icon = icons[Math.floor(Math.random() * icons.length)];
    this.fontSize = 16 + Math.floor(Math.random() * 14); // Font sizes between 16px - 30px
    this.opacity = 0.15 + Math.random() * 0.25; // Subtle opacity so it doesn't distract
  }

  update() {
    this.y += this.speed;
    if (this.y > height + 40) {
      this.reset();
    }
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.font = `${this.fontSize}px sans-serif`;
    ctx.fillText(this.icon, this.x, this.y);
    ctx.restore();
  }
}

// Initialize Drop Items
function initRain() {
  drops.length = 0;
  for (let i = 0; i < dropCount; i++) {
    drops.push(new IconDrop());
  }
}

// Animation Loop
function animateRain() {
  ctx.clearRect(0, 0, width, height);

  drops.forEach((drop) => {
    drop.update();
    drop.draw();
  });

  requestAnimationFrame(animateRain);
}

// Handle Window Resize Dynamically
window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initRain();
});

// Start Animation
initRain();
animateRain();