// Slots start at the top and run clockwise. Add a URL to turn a placeholder
// into a link, and set logo to an image path to replace the pixel artwork.
const apps = [
  { name: 'lyic.exe', artwork: 'calendar', preview: true },
  { name: 'Files', artwork: 'files' },
  { name: 'Mail', artwork: 'mail' },
  { name: 'Notes', artwork: 'notes' },
  { name: 'Music', artwork: 'music' },
  { name: 'Settings', artwork: 'settings' },
  { name: 'Terminal', artwork: 'terminal' },
  { name: 'arthistory.exe', artwork: 'bar-chart', url: 'https://arthistory.brandonscott.me/' },
];

const list = document.querySelector('.apps');
const siteName = document.querySelector('.site-name');
const siteNameText = siteName.querySelector('.site-name-text');
const shortSiteName = siteNameText.textContent;
const fullSiteName = siteName.getAttribute('aria-label');
const wordmarkMotion = matchMedia('(prefers-reduced-motion: reduce)');
let wordmarkHovered = false;
let wordmarkExpanded = false;
let typingTimer;
const aboutToggle = document.querySelector('.about-toggle');
const studioAbout = document.querySelector('.studio-about');
const launcher = document.querySelector('.launcher');
const dialog = document.querySelector('.app-dialog');
const dialogTitle = dialog.querySelector('h2');

function updateWordmark() {
  const expanded = wordmarkHovered || siteName.matches(':focus-visible')
    || siteName.getAttribute('aria-pressed') === 'true';
  if (expanded === wordmarkExpanded) return;

  wordmarkExpanded = expanded;
  clearTimeout(typingTimer);

  if (!expanded || wordmarkMotion.matches) {
    siteNameText.textContent = expanded ? fullSiteName : shortSiteName;
    return;
  }

  let letterCount = 1;
  function typeLetter() {
    siteNameText.textContent = fullSiteName.slice(0, letterCount);
    if (letterCount < fullSiteName.length) {
      letterCount += 1;
      typingTimer = setTimeout(typeLetter, 75);
    }
  }
  typeLetter();
}

siteName.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  wordmarkHovered = true;
  updateWordmark();
});
siteName.addEventListener('pointerleave', () => {
  wordmarkHovered = false;
  updateWordmark();
});
siteName.addEventListener('focus', updateWordmark);
siteName.addEventListener('blur', updateWordmark);
siteName.addEventListener('click', () => {
  const expanded = siteName.getAttribute('aria-pressed') === 'true';
  siteName.setAttribute('aria-pressed', String(!expanded));
  updateWordmark();
});

const spiral = [];
for (let step = 0; step <= 240; step++) {
  const progress = step / 240;
  const radius = 115 + 137 * progress;
  const angle = -Math.PI / 2 + progress * Math.PI * 3.88;
  const x = 270 + radius * Math.cos(angle);
  const y = 270 + radius * Math.sin(angle);
  spiral.push(`${step === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
}

studioAbout.querySelector('path').setAttribute('d', spiral.join(' '));
studioAbout.querySelector('textPath').textContent = studioAbout.querySelector('p').textContent;

aboutToggle.addEventListener('click', () => {
  const opening = aboutToggle.getAttribute('aria-expanded') === 'false';
  aboutToggle.setAttribute('aria-expanded', String(opening));
  launcher.classList.toggle('show-about', opening);
  list.inert = opening;
  studioAbout.inert = !opening;
});

for (const app of apps) {
  const slot = document.createElement('li');
  const shortcut = document.createElement(app.url ? 'a' : 'button');
  const icon = document.createElement('span');
  const label = document.createElement('span');

  shortcut.className = 'shortcut';
  icon.className = 'icon';
  label.className = 'label';
  label.textContent = app.name;

  if (app.url) {
    shortcut.href = app.url;
  } else {
    shortcut.type = 'button';
    shortcut.disabled = !app.preview;
    if (app.preview) {
      shortcut.setAttribute('aria-haspopup', 'dialog');
      shortcut.addEventListener('click', () => {
        dialogTitle.textContent = app.name;
        dialog.showModal();
      });
    }
  }

  if (app.logo) {
    const logo = document.createElement('img');
    logo.src = app.logo;
    logo.alt = '';
    icon.append(logo);
  } else {
    icon.append(drawPixelArt(app));
  }

  shortcut.append(icon, label);
  slot.append(shortcut);
  list.append(slot);
}

function drawPixelArt(app) {
  const art = document.createElement('canvas');
  art.className = 'pixel-art';
  art.width = art.height = 32;
  art.setAttribute('aria-hidden', 'true');

  const context = art.getContext('2d');
  if (!context) return art;

  const white = '#f8f8f8';
  const light = '#c8c8c8';
  const gray = '#858585';
  const black = '#242424';

  function rect(color, x, y, width, height) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }

  function shape(color, points) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fill();
  }

  switch (app.artwork) {
    case 'notes':
      rect(gray, 6, 4, 21, 26);
      shape(white, [[5, 2], [20, 2], [26, 8], [26, 28], [5, 28]]);
      shape(gray, [[20, 2], [26, 8], [20, 8]]);
      for (const y of [11, 15, 19, 23]) rect(gray, 9, y, y === 23 ? 8 : 13, 2);
      rect(black, 5, 2, 2, 26);
      break;
    case 'files':
      shape(gray, [[2, 7], [13, 7], [16, 10], [29, 10], [29, 27], [2, 27]]);
      shape(white, [[2, 6], [13, 6], [16, 9], [28, 9], [28, 13], [2, 13]]);
      shape(light, [[5, 12], [31, 12], [27, 28], [1, 28]]);
      shape(white, [[5, 12], [31, 12], [30, 15], [5, 15]]);
      rect(gray, 3, 26, 24, 2);
      break;
    case 'mail':
      rect(gray, 2, 7, 29, 20);
      rect(white, 1, 6, 29, 19);
      shape(light, [[1, 25], [15, 13], [30, 25]]);
      shape(gray, [[1, 7], [30, 7], [15, 20]]);
      shape(white, [[1, 6], [30, 6], [15, 17]]);
      break;
    case 'calendar':
      rect(gray, 3, 7, 27, 23);
      rect(white, 2, 5, 27, 23);
      rect(black, 2, 5, 27, 8);
      for (const x of [7, 22]) rect(light, x, 2, 3, 7);
      for (const y of [16, 21]) {
        for (const x of [6, 13, 20]) rect(gray, x, y, 4, 3);
      }
      rect(black, 20, 21, 4, 3);
      break;
    case 'music':
      shape(gray, [[11, 7], [28, 3], [28, 23], [26, 26], [20, 27], [17, 25],
        [17, 22], [20, 19], [25, 19], [25, 10], [14, 13], [14, 26],
        [11, 29], [5, 30], [2, 28], [2, 25], [5, 22], [11, 22]]);
      shape(white, [[10, 6], [27, 2], [27, 22], [25, 24], [20, 25], [17, 23],
        [18, 20], [21, 18], [24, 18], [24, 9], [13, 12], [13, 25],
        [10, 27], [5, 28], [2, 26], [3, 23], [6, 21], [10, 21]]);
      break;
    case 'bar-chart':
      rect(light, 2, 3, 2, 26);
      rect(white, 2, 27, 28, 2);
      rect(gray, 7, 18, 5, 7);
      rect(light, 14, 12, 5, 13);
      rect(white, 21, 5, 6, 20);
      rect(white, 7, 18, 5, 1);
      rect(white, 14, 12, 5, 1);
      rect(light, 25, 6, 2, 19);
      break;
    case 'terminal':
      rect(gray, 2, 6, 29, 22);
      rect(white, 1, 5, 29, 22);
      rect(black, 3, 11, 25, 14);
      for (const x of [4, 8, 12]) rect(gray, x, 7, 2, 2);
      shape(white, [[7, 13], [13, 17], [7, 21], [7, 18], [10, 17], [7, 16]]);
      rect(light, 15, 20, 7, 2);
      break;
    case 'settings':
      shape(gray, [[13, 2], [20, 2], [21, 6], [26, 5], [29, 10], [26, 13],
        [30, 15], [30, 21], [26, 22], [27, 27], [22, 30], [19, 27], [17, 31],
        [11, 31], [10, 27], [5, 28], [2, 23], [5, 20], [1, 18], [1, 12],
        [5, 11], [4, 6], [9, 3], [12, 6]]);
      shape(white, [[13, 1], [19, 1], [20, 6], [24, 4], [28, 9], [25, 13],
        [30, 14], [30, 20], [25, 21], [27, 25], [22, 29], [18, 26], [17, 30],
        [11, 30], [10, 25], [6, 27], [2, 22], [5, 18], [1, 17], [1, 11],
        [6, 10], [4, 6], [9, 2], [13, 5]]);
      shape(gray, [[11, 8], [20, 8], [24, 12], [24, 20], [20, 24], [11, 24], [7, 20], [7, 12]]);
      shape(black, [[12, 10], [19, 10], [22, 13], [22, 19], [19, 22], [12, 22], [9, 19], [9, 13]]);
      break;
  }

  return art;
}
