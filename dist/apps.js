// Slots start at the top and run clockwise. Add a URL to turn a placeholder
// into a link, and set logo to an image path to replace the pixel artwork.
const placeholder = { name: 'Coming soon', artwork: 'placeholder' };
const apps = [
  { name: 'lyic.exe', artwork: 'calendar', preview: true },
  ...Array(6).fill(placeholder),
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
const dialog = document.querySelector('.app-dialog');
const dialogTitle = dialog.querySelector('h2');

function updateWordmark() {
  const expanded = wordmarkHovered || siteName.matches(':focus-visible')
    || siteName.getAttribute('aria-pressed') === 'true';
  if (expanded === wordmarkExpanded) return;

  wordmarkExpanded = expanded;
  clearTimeout(typingTimer);

  if (wordmarkMotion.matches) {
    siteNameText.textContent = expanded ? fullSiteName : shortSiteName;
    return;
  }

  let letterCount = siteNameText.textContent === shortSiteName
    ? 0
    : siteNameText.textContent.length;
  function animateLetter() {
    letterCount += expanded ? 1 : -1;
    if (letterCount <= 0) {
      siteNameText.textContent = shortSiteName;
      return;
    }
    siteNameText.textContent = fullSiteName.slice(0, letterCount);
    if (!expanded || letterCount < fullSiteName.length) {
      typingTimer = setTimeout(animateLetter, 75);
    }
  }
  animateLetter();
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
  if (wordmarkHovered) return;
  const expanded = siteName.getAttribute('aria-pressed') === 'true';
  siteName.setAttribute('aria-pressed', String(!expanded));
  updateWordmark();
});

const spiral = [];
for (let step = 0; step <= 240; step++) {
  const progress = step / 240;
  // The spiral straddles the shortcut wheel's 221-unit radius.
  const radius = 198 + 62 * progress;
  const angle = -Math.PI / 2 + progress * Math.PI * 5.7;
  const x = 270 + radius * Math.cos(angle);
  const y = 270 + radius * Math.sin(angle);
  spiral.push(`${step === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
}

studioAbout.querySelector('path').setAttribute('d', spiral.join(' '));
studioAbout.querySelector('textPath').textContent = studioAbout.querySelector('p').textContent;

aboutToggle.addEventListener('click', () => {
  const opening = aboutToggle.getAttribute('aria-expanded') === 'false';
  aboutToggle.setAttribute('aria-expanded', String(opening));
  document.documentElement.classList.toggle('show-about', opening);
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
    case 'placeholder':
      shape(light, [[11, 5], [21, 5], [21, 7], [25, 7], [25, 11], [27, 11],
        [27, 21], [25, 21], [25, 25], [21, 25], [21, 27], [11, 27],
        [11, 25], [7, 25], [7, 21], [5, 21], [5, 11], [7, 11], [7, 7], [11, 7]]);
      shape('#080808', [[12, 8], [20, 8], [20, 10], [22, 10], [22, 12], [24, 12],
        [24, 20], [22, 20], [22, 22], [20, 22], [20, 24], [12, 24],
        [12, 22], [10, 22], [10, 20], [8, 20], [8, 12], [10, 12], [10, 10], [12, 10]]);
      rect(light, 11, 15, 10, 2);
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
  }

  return art;
}
