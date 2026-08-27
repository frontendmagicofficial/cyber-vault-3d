// --- 1. Custom Pointer & Tracker ---
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
const shieldLock = document.getElementById('shieldLock');
const lockPupil = document.getElementById('lockPupil');

document.addEventListener('mousemove', (e) => {
    cursorDot.style.left = `${e.clientX}px`;
    cursorDot.style.top = `${e.clientY}px`;
    
    cursorRing.style.left = `${e.clientX}px`;
    cursorRing.style.top = `${e.clientY}px`;

    const shieldRect = shieldLock.getBoundingClientRect();
    const shieldCenterX = shieldRect.left + shieldRect.width / 2;
    const shieldCenterY = shieldRect.top + shieldRect.height / 2;

    const angle = Math.atan2(e.clientY - shieldCenterY, e.clientX - shieldCenterX);
    const distance = Math.min(3.5, Math.hypot(e.clientX - shieldCenterX, e.clientY - shieldCenterY) / 40);

    const moveX = Math.cos(angle) * distance;
    const moveY = Math.sin(angle) * distance;

    lockPupil.style.transform = `translate(${moveX}px, ${moveY}px)`;
});

document.querySelectorAll('button, input').forEach(elem => {
    elem.addEventListener('mouseenter', () => {
        cursorRing.style.transform = 'translate(-50%, -50%) scale(1.4)';
        cursorRing.style.borderColor = 'var(--theme-color)';
    });
    elem.addEventListener('mouseleave', () => {
        cursorRing.style.transform = 'translate(-50%, -50%) scale(1)';
    });
});

// --- 2. Canvas Background Engine ---
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth; canvas.height = window.innerHeight;

let particles = Array.from({ length: 45 }, () => ({
    x: Math.random() * canvas.width, y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 2 + 1
}));

function renderBg() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(renderBg);
}
renderBg();

// --- 3. 3D Parallax Tilt ---
const wrapper = document.getElementById('cardWrapper');
const layers = document.querySelectorAll('.layer-3d');

document.addEventListener('mousemove', (e) => {
    const tiltX = (window.innerHeight / 2 - e.clientY) / 28;
    const tiltY = (e.clientX - window.innerWidth / 2) / 28;

    wrapper.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

    layers.forEach(layer => {
        const depth = layer.getAttribute('data-depth') || 20;
        const moveX = (e.clientX - window.innerWidth / 2) / (1200 / depth);
        const moveY = (e.clientY - window.innerHeight / 2) / (1200 / depth);
        layer.style.transform = `translate3d(${moveX}px, ${moveY}px, ${depth}px)`;
    });
});

// --- 4. Core Logic & Validation ---
const password = document.getElementById('password');
const toggleEye = document.getElementById('toggleEye');
const genBtn = document.getElementById('genBtn');
const confirmBtn = document.getElementById('confirmBtn');
const confirmWrapper = document.getElementById('confirmWrapper');
const statusText = document.getElementById('statusText');
const crackTime = document.getElementById('crackTime');
const segFills = document.querySelectorAll('.seg-fill');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toastText');
const root = document.documentElement;

let toastTimer = null;

const rules = {
    length: val => val.length >= 8,
    number: val => /\d/.test(val),
    symbol: val => /[^A-Za-z0-9]/.test(val),
    upper: val => /[A-Z]/.test(val)
};

const levels = [
    { name: 'WEAK', color: '#ff2a5f', glow: 'rgba(255, 42, 95, 0.45)' },
    { name: 'MODERATE', color: '#ff7b00', glow: 'rgba(255, 123, 0, 0.45)' },
    { name: 'SECURE', color: '#eab308', glow: 'rgba(234, 179, 8, 0.45)' },
    { name: 'QUANTUM SAFE', color: '#00ff9d', glow: 'rgba(0, 255, 157, 0.45)' }
];

toggleEye.addEventListener('click', () => {
    const isPass = password.type === 'password';
    password.type = isPass ? 'text' : 'password';
    toggleEye.classList.toggle('active', isPass);
});

genBtn.addEventListener('click', () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
    let newPass = '';
    for (let i = 0; i < 16; i++) {
        newPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    password.value = newPass;
    password.dispatchEvent(new Event('input'));

    navigator.clipboard.writeText(newPass);
    showToast("PASSWORD COPIED TO CLIPBOARD");
});

confirmBtn.addEventListener('click', () => {
    showToast("VAULT ACCESS GRANTED & ENCRYPTED!");
});

function showToast(msg) {
    clearTimeout(toastTimer);
    toastText.textContent = msg;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

password.addEventListener('input', (e) => {
    const val = e.target.value;
    let score = 0;

    Object.keys(rules).forEach(key => {
        const item = document.querySelector(`[data-rule="${key}"]`);
        if (rules[key](val) && val.length > 0) {
            item.classList.add('valid');
            score++;
        } else {
            item.classList.remove('valid');
        }
    });

    if (score === 4) {
        confirmWrapper.classList.add('reveal');
    } else {
        confirmWrapper.classList.remove('reveal');
    }

    if (val.length === 0) {
        updateTheme(0, 'EMPTY', '#00f3ff', 'rgba(0, 243, 255, 0.45)');
        crackTime.textContent = 'Crack Time: 0s';
        return;
    }

    calculateCrackTime(val);

    const cur = levels[score > 0 ? score - 1 : 0];
    updateTheme(score, cur.name, cur.color, cur.glow);
});

function calculateCrackTime(val) {
    let pool = 0;
    if (/[a-z]/.test(val)) pool += 26;
    if (/[A-Z]/.test(val)) pool += 26;
    if (/\d/.test(val)) pool += 10;
    if (/[^A-Za-z0-9]/.test(val)) pool += 32;

    const combinations = Math.pow(pool || 1, val.length);
    const seconds = combinations / 1e10;
    const years = seconds / 31536000;

    if (seconds < 1) crackTime.textContent = 'Crack Time: Instant';
    else if (seconds < 60) crackTime.textContent = `Crack Time: ${Math.round(seconds)}s`;
    else if (seconds < 3600) crackTime.textContent = `Crack Time: ${Math.round(seconds/60)}m`;
    else if (seconds < 86400) crackTime.textContent = `Crack Time: ${Math.round(seconds/3600)}h`;
    else if (seconds < 31536000) crackTime.textContent = `Crack Time: ${Math.round(seconds/86400)} Days`;
    else if (years < 1000) crackTime.textContent = `Crack Time: ${Math.round(years)} Years`;
    else if (years < 1e6) crackTime.textContent = `Crack Time: ${(years/1000).toFixed(1)}K Years`;
    else if (years < 1e9) crackTime.textContent = `Crack Time: ${(years/1e6).toFixed(1)}M Years`;
    else crackTime.textContent = `Crack Time: > 1T Years`;
}

function updateTheme(score, text, color, glow) {
    statusText.textContent = text;
    root.style.setProperty('--theme-color', color);
    root.style.setProperty('--theme-glow', glow);

    segFills.forEach((fill, idx) => {
        fill.style.width = idx < score ? '100%' : '0%';
    });
}