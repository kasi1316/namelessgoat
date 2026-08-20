const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');

menuBtn.addEventListener('click', () => {
  sidebar.classList.toggle('open');
  overlay.classList.toggle('show');
});

overlay.addEventListener('click', () => {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
});

// Spotlight effect
const spotlight = document.querySelector('.spotlight');

document.addEventListener('click', event => {
  const interactiveElement = event.target.closest(
    '.menu-btn, .sidebar, .overlay, a, button, input, select, textarea, summary, [role="button"], [data-interactive]'
  );

  if (interactiveElement) return;
  spotlight.style.opacity = spotlight.style.opacity === '1' ? '0' : '1';
});

document.addEventListener('mousemove', e => {
  document.body.style.setProperty('--x', `${e.clientX}px`);
  document.body.style.setProperty('--y', `${e.clientY}px`);
});

const pageViews = document.querySelectorAll('.page-view');
const navigationLinks = document.querySelectorAll('[data-view]');
let viewTransitionInProgress = false;

function showView(viewName, updateHash = true) {
  const nextView = document.querySelector(`[data-page="${viewName}"]`);
  if (!nextView || nextView.classList.contains('active') || viewTransitionInProgress) return;

  viewTransitionInProgress = true;
  const currentView = document.querySelector('.page-view.active');
  currentView.classList.remove('active');

  window.setTimeout(() => {
    currentView.hidden = true;
    nextView.hidden = false;
    requestAnimationFrame(() => {
      nextView.classList.add('active');
      viewTransitionInProgress = false;
    });
  }, 350);

  navigationLinks.forEach(link => {
    link.toggleAttribute('aria-current', link.dataset.view === viewName);
  });

  if (updateHash) window.location.hash = viewName === 'main' ? 'main' : viewName;
}

navigationLinks.forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    showView(link.dataset.view);
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  });
});

window.addEventListener('hashchange', () => {
  const viewName = window.location.hash.slice(1) || 'main';
  showView(viewName, false);
});

const initialView = window.location.hash.slice(1);
if (initialView && document.querySelector(`[data-page="${initialView}"]`)) {
  showView(initialView, false);
}

// Tábornok XP calculator. The base thresholds are from the supplied XP sheet.
const baseLevelXp = [0, 1000, 2500, 4500, 7000, 10000, 13500, 17500, 22000, 27000, 32500, 38500, 45000, 52000, 59500, 67500, 76000, 85000, 94500, 104500, 115000, 126000, 137500, 149500, 162000, 175000, 188500, 202500, 217000, 232000, 247500, 263500, 280000, 297000, 314500, 332500, 351000, 370000, 389500, 409500, 430500, 452500, 475500, 499500, 524500, 550500, 577500, 605500, 634500, 664500, 695500, 727500, 760500, 794500, 829500, 865500, 902500, 940500, 979500, 1019500, 1105500, 1198500, 1297500, 1403500, 1516500, 1636500, 1763500, 1898500, 2040500, 2190500, 2351500, 2522500, 2704500, 2898500, 3103500, 3320500, 3548500, 3788500, 4040500, 4311500, 4600500, 4908500, 5235500, 5582500, 5948500, 6334500, 6740500, 7165500, 7610500, 8075500, 8572500, 9101500, 9662500, 10254500, 10878500, 11534500, 12222500, 12942500, 13694500, 14477500];

const generalMultipliers = {
  Alyssa: 1, Leo: 1,
  Horatio: 1.2, Tizi: 1.2, Ashira: 1.2, Barin: 1.2, Diana: 1.2,
  Toril: 1.5, Sasaki: 1.5, Kaelrith: 1.5
};

const generalGrid = document.getElementById('generalGrid');
const currentXpInput = document.getElementById('currentXp');
const itemInputs = document.querySelectorAll('#itemInputs input');
let selectedGeneral = 'Alyssa';

function positiveNumber(value) {
  return Math.max(0, Number(value) || 0);
}

function getLevel(xp, multiplier) {
  const levelThresholds = baseLevelXp.map(threshold => threshold * multiplier);
  let level = 1;
  levelThresholds.forEach((threshold, index) => {
    if (xp >= threshold) level = index + 1;
  });
  return Math.min(level, 100);
}

function formatXp(value) {
  return Math.round(value).toLocaleString('en-US');
}

function updateXpCalculator() {
  const multiplier = generalMultipliers[selectedGeneral];
  const currentXp = positiveNumber(currentXpInput.value);
  const itemsXp = [...itemInputs].reduce((total, input) =>
    total + positiveNumber(input.value) * Number(input.dataset.xpValue), 0);
  const upgradedXp = currentXp + itemsXp;
  const maxXp = baseLevelXp[99] * multiplier;
  const currentLevel = getLevel(currentXp, multiplier);
  const newLevel = getLevel(upgradedXp, multiplier);
  const hasReachedMax = upgradedXp >= maxXp;

  document.getElementById('currentLevel').textContent = currentLevel;
  document.getElementById('itemXp').textContent = formatXp(itemsXp);
  document.getElementById('totalXp').textContent = formatXp(upgradedXp);
  document.getElementById('newLevel').textContent = newLevel;
  document.getElementById('levelAfterRow').hidden = hasReachedMax;
  document.getElementById('xpToMax').textContent = formatXp(Math.max(0, maxXp - upgradedXp));
  const xpNote = document.getElementById('xpNote');
  xpNote.hidden = !hasReachedMax;
  xpNote.textContent = hasReachedMax
    ? `${selectedGeneral} elérte a 100as szintet. XP többlet: ${formatXp(upgradedXp - maxXp)}.`
    : '';
}

generalGrid.addEventListener('click', event => {
  const button = event.target.closest('.general-toggle');
  if (!button) return;

  selectedGeneral = button.dataset.general;
  generalGrid.querySelectorAll('.general-toggle').forEach(toggle => {
    const isSelected = toggle === button;
    toggle.classList.toggle('selected', isSelected);
    toggle.setAttribute('aria-checked', String(isSelected));
  });
  updateXpCalculator();
});

[currentXpInput, ...itemInputs].forEach(input => {
  input.addEventListener('input', updateXpCalculator);
  input.addEventListener('change', updateXpCalculator);
});

updateXpCalculator();
