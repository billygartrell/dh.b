// Set name, logo (a relative path or image URL), and url for each shortcut.
// Slots start at the top and run clockwise.
const apps = [
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
  { name: '', logo: '', url: '' },
];

const list = document.querySelector('.apps');

for (const app of apps) {
  const slot = document.createElement('li');
  const shortcut = document.createElement(app.url ? 'a' : 'div');
  const icon = document.createElement('span');

  shortcut.className = 'shortcut';
  icon.className = 'icon';

  if (app.url) shortcut.href = app.url;
  if (!app.name && !app.url) slot.setAttribute('aria-hidden', 'true');

  if (app.logo) {
    const logo = document.createElement('img');
    logo.src = app.logo;
    logo.alt = '';
    icon.append(logo);
  }

  shortcut.append(icon);

  if (app.name || app.url) {
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = app.name || app.url;
    shortcut.append(label);
  }

  slot.append(shortcut);
  list.append(slot);
}
