// Slots start at the top and run clockwise. Add a URL to turn a placeholder
// into a link, and set logo to an image path to replace the pixel artwork.
const apps = [
  { name: 'Notes', url: '', logo: '', color: '#ffe08a', pixels: [
    '..######..', '..#++++#..', '..#+##+#..', '..#++++#..', '..#+##+#..',
    '..#++++#..', '..#+##+#..', '..#++++#..', '..######..',
  ] },
  { name: 'Files', url: '', logo: '', color: '#ffbc62', pixels: [
    '.####.....', '.#++#####.', '.#++++++#.', '##########', '#++++++++#',
    '#++++++++#', '#++++++++#', '.########.',
  ] },
  { name: 'Mail', url: '', logo: '', color: '#9ad9ff', pixels: [
    '..........', '##########', '##++++++##', '#+#++++#+#', '#++#++#++#',
    '#+++##+++#', '#++++++++#', '##########',
  ] },
  { name: 'Calendar', url: '', logo: '', color: '#ff9f9d', pixels: [
    '..#....#..', '.########.', '.#+#++#+#.', '.########.', '.#++++++#.',
    '.#+#++#+#.', '.#++++++#.', '.#+#++#+#.', '.########.',
  ] },
  { name: 'Music', url: '', logo: '', color: '#d2acff', pixels: [
    '....#####.', '....#####.', '....#...#.', '....#...#.', '....#...#.',
    '..###.###.', '.#######..', '..##..##..',
  ] },
  { name: 'Photos', url: '', logo: '', color: '#b1eca4', pixels: [
    '..........', '##########', '#++++#+++#', '#++++++++#', '#+##+++++#',
    '###++###+#', '##++######', '##########',
  ] },
  { name: 'Terminal', url: '', logo: '', color: '#97ead6', pixels: [
    '..........', '##########', '#........#', '#.#......#', '#..#.....#',
    '#.#......#', '#....###.#', '#........#', '##########',
  ] },
  { name: 'Settings', url: '', logo: '', color: '#d2def1', pixels: [
    '....##....', '.#..##..#.', '.########.', '..##++##..', '###++++###',
    '###++++###', '..##++##..', '.########.', '.#..##..#.', '....##....',
  ] },
];

const list = document.querySelector('.apps');
const dialog = document.querySelector('.app-dialog');
const dialogTitle = dialog.querySelector('h2');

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
    shortcut.setAttribute('aria-haspopup', 'dialog');
    shortcut.addEventListener('click', () => {
      dialogTitle.textContent = app.name;
      dialog.showModal();
    });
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
  art.width = art.height = 12;
  art.setAttribute('aria-hidden', 'true');

  const context = art.getContext('2d');
  if (!context) return art;

  const top = Math.floor((art.height - app.pixels.length) / 2);
  app.pixels.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === '.') return;
      context.fillStyle = pixel === '#' ? app.color : '#2c373a';
      context.fillRect(x + 1, y + top, 1, 1);
    });
  });

  return art;
}
