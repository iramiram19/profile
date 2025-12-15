const cols = 3;
const main = document.getElementById('main');
let parts = [];

let images = [
    "1.png",
    "2.png",
    "3.png"
];
let current = 0;
let playing = false;

for (let i in images) {
    new Image().src = images[i];
}

if (main) {
    for (let col = 0; col < cols; col++) {
        let part = document.createElement('div');
        part.className = 'part';
        let el = document.createElement('div');
        el.className = "section";
        let img = document.createElement('img');
        img.src = images[current];
        el.appendChild(img);
        part.style.setProperty('--x', -100/cols*col+'vw');
        part.appendChild(el);
        main.appendChild(part);
        parts.push(part);
    }
}

let animOptions = {
    duration: 2.3,
    ease: Power4.easeInOut
};

function go(dir) {
    if (!playing) {
        playing = true;
        if (current + dir < 0) current = images.length - 1;
        else if (current + dir >= images.length) current = 0;
        else current += dir;

        function up(part, next) {
            part.appendChild(next);
            gsap.to(part, {...animOptions, y: -window.innerHeight}).then(function () {
                part.children[0].remove();
                gsap.to(part, {duration: 0, y: 0});
            })
        }

        function down(part, next) {
            part.prepend(next);
            gsap.to(part, {duration: 0, y: -window.innerHeight});
            gsap.to(part, {...animOptions, y: 0}).then(function () {
                part.children[1].remove();
                playing = false;
            })
        }

        for (let p in parts) {
            let part = parts[p];
            let next = document.createElement('div');
            next.className = 'section';
            let img = document.createElement('img');
            img.src = images[current];
            next.appendChild(img);

            if ((p - Math.max(0, dir)) % 2) {
                down(part, next);
            } else {
                up(part, next);
            }
        }
    }
}

window.addEventListener('keydown', function(e) {
    if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
        if (main) go(1);
    }

    else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
        if (main) go(-1);
    }
});

// --- THEME TOGGLE LOGIC ---
const themeToggle = document.getElementById('theme-toggle');

function setInitialTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

    if (savedTheme === 'light') {
        document.documentElement.classList.add('light-mode');
        if (themeToggle) themeToggle.textContent = '☀️';
    } else if (savedTheme === 'dark') {
        document.documentElement.classList.remove('light-mode');
        if (themeToggle) themeToggle.textContent = '🌙';
    } else if (prefersLight) {
        document.documentElement.classList.add('light-mode');
        if (themeToggle) themeToggle.textContent = '☀️';
    } else {
        document.documentElement.classList.remove('light-mode');
        if (themeToggle) themeToggle.textContent = '🌙';
    }
}

function toggleTheme() {
    const isLight = document.documentElement.classList.toggle('light-mode');
    if (isLight) {
        localStorage.setItem('theme', 'light');
        if (themeToggle) themeToggle.textContent = '☀️';
    } else {
        localStorage.setItem('theme', 'dark');
        if (themeToggle) themeToggle.textContent = '🌙';
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
}
// Run theme check immediately on load for both pages
setInitialTheme();


let startY;
let endY;
let clicked = false;

function mousedown(e) {
    clicked = true;
    startY = e.clientY || e.touches[0].clientY || e.targetTouches[0].clientY;
}
function mouseup(e) {
    endY = e.clientY || endY;
    if (clicked && startY && Math.abs(startY - endY) >= 40) {
        // Only run go() if we are on the index.html page (where #main exists)
        if (main) {
            go(startY > endY ? 1 : -1);
        }
        clicked = false;
        startY = null;
        endY = null;
    }
}

window.addEventListener('mousedown', mousedown, false);
window.addEventListener('touchstart', mousedown, false);
window.addEventListener('touchmove', function(e) {
    if (clicked) {
        endY = e.touches[0].clientY || e.targetTouches[0].clientY;
    }
}, false);
window.addEventListener('touchend', mouseup, false);
window.addEventListener('mouseup', mouseup, false);

let scrollTimeout;
function wheel(e) {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(function() {
        // Only run go() if we are on the index.html page (where #main exists)
        if (main) {
            if (e.deltaY < -40) {
                go(-1);
            }
            else if (e.deltaY >= 40) {
                go(1);
            }
        }
    }, 100);
}
window.addEventListener('mousewheel', wheel, false);
window.addEventListener('wheel', wheel, false);