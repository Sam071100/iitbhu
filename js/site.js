const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Keep the PDF links together for the home and blog pages.
const roles = [
  ['Platform engineering', 'Kubernetes, Go, Linux and CI/CD', 'Platform_SWE'],
  ['Backend engineering', 'APIs, databases and distributed services', 'Backend'],
  ['HFT & systems', 'Low-latency Linux, C/C++ and networking', 'HFT_Systems'],
  ['Site reliability', 'Production operations and automation', 'SRE']
];
const picker = document.createElement('dialog');
picker.className = 'modal';
picker.setAttribute('aria-labelledby', 'picker-title');
picker.innerHTML = `
  <button type="button" class="close" aria-label="Close resume picker">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>
  </button>
  <div class="eyebrow">Shubham Samrat · Tokyo</div>
  <h2 id="picker-title">Choose a resume</h2>
  <div class="downloads">
    ${roles.map(([title, skills, file]) => `
      <a href="resumes/Shubham_Samrat_Resume_${file}.pdf" download>
        <strong>${title}</strong><small>${skills}</small><span>PDF ↓</span>
      </a>`).join('')}
  </div>
  <p>Select a role to download the corresponding PDF.</p>`;
document.body.append(picker);
all('[data-resume]').forEach(button => button.addEventListener('click', () => picker.showModal()));
$('.close').addEventListener('click', () => picker.close());
picker.addEventListener('click', event => {
  const box = picker.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) picker.close();
});

const menu = $('.menu');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', event => {
  const opening = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', opening);
  if (opening && event.detail === 0) $('#navigation a').focus();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('#navigation, .menu')) closeMenu();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

// Short, opt-in game sounds, generated locally.
let sound;
const soundButton = $('.sound');
function chime(notes) {
  if (!sound || soundButton.getAttribute('aria-pressed') !== 'true') return;
  notes.forEach((frequency, i) => {
    const at = sound.currentTime + i * .08;
    const tone = sound.createOscillator();
    const gain = sound.createGain();
    tone.type = 'square';
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(.025, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + .17);
    tone.connect(gain).connect(sound.destination);
    tone.start(at);
    tone.stop(at + .18);
  });
}
soundButton.addEventListener('click', () => {
  sound ??= new AudioContext();
  sound.resume();
  soundButton.setAttribute('aria-pressed', soundButton.getAttribute('aria-pressed') !== 'true');
  chime([523, 659, 784]);
});
document.addEventListener('click', event => {
  if (event.target.closest('a, summary, button:not(.sound):not(#jump)')) chime([660, 880]);
});

function initPortfolio() {
  const jump = $('#jump');
  const coins = all('.coins i');
  let jumping = false;
  jump.addEventListener('click', () => {
    if (jumping) return;
    jumping = true;
    const speed = reducedMotion.matches ? 0 : 1;
    const player = $('.player');
    const travel = $('.coins').getBoundingClientRect().right - player.getBoundingClientRect().right;
    const arc = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const phase = t <= .5 ? 2 * t : 2 * (1 - t);
      const x = travel * phase;
      const y = -4 * phase * (1 - phase) * player.clientHeight * .68;
      arc.push({transform: `translate(${x}px,${y}px) scaleX(${t <= .5 ? 1 : -1})`});
    }
    if (speed) player.animate(arc, 1060);
    coins.forEach((coin, i) => setTimeout(() => {
      coin.style.visibility = 'hidden';
      chime([880 + i * 110, 1320 + i * 110]);
      $('.score').textContent = '+' + (i + 1) * 100;
    }, (155 + i * 155) * speed));
    setTimeout(() => {
      coins.forEach(coin => coin.style.visibility = '');
      $('.score').textContent = '';
      jumping = false;
    }, 1500);
  });

  const links = all('#navigation a[href^="#"]');
  const milestones = all('.timeline li');
  const steps = milestones.map((entry, index) => {
    const link = document.createElement('a');
    link.href = '#' + entry.id;
    link.title = entry.querySelector('h3').textContent;
    link.setAttribute('aria-label', 'Level ' + (index + 1) + ' — ' + link.title);
    $('.levels').append(link);
    return link;
  });
  const stage = $('.stage');
  const walker = $('.walker');
  const overview = $('.journey-overview');
  const header = $('.site-header');
  let lastLevel = -1;
  function updateStage(index) {
    if (lastLevel === index) return;
    const scene = milestones[index].dataset.scene;
    stage.classList.toggle('tokyo', scene === 'plane' || scene === 'cloud-server');
    $('.badge').src = 'img/world/' + scene + '.png';
    $('.level').textContent = 'Level ' + String(index + 1).padStart(2, '0');
    walker.style.left = (10 + 80 * index / (steps.length - 1)) + '%';
    if (!reducedMotion.matches && lastLevel !== -1) {
      walker.animate([{transform:'translateY(0)'}, {transform:'translateY(-40%)'}, {transform:'translateY(0)'}], 420);
    }
    milestones.forEach((item, i) => {
      item.classList.toggle('active', i === index);
      item.classList.toggle('reached', i < index);
      steps[i].classList.toggle('done', i < index);
      if (i === index) steps[i].setAttribute('aria-current', 'step');
      else steps[i].removeAttribute('aria-current');
    });
    lastLevel = index;
  }
  function updateScroll() {
    const headerHeight = header.offsetHeight;
    const narrow = matchMedia('(max-width:860px)').matches;
    const trigger = narrow && getComputedStyle(overview).position === 'sticky'
      ? headerHeight + overview.offsetHeight + 80 : innerHeight * .43;
    const index = milestones.filter(item => item.getBoundingClientRect().top <= trigger).length - 1;
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const active = bottom ? links.at(-1) : links.filter(a =>
      $(a.hash).getBoundingClientRect().top <= headerHeight + 70).at(-1);
    links.forEach(a => {
      if (a === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('scrolled', scrollY > 32);
    updateStage(Math.max(0,index));
  }
  let scheduled = false;
  function refresh() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      updateScroll();
    });
  }
  addEventListener('scroll', refresh, {passive:true});
  addEventListener('resize', refresh);
  document.fonts.ready.then(refresh);
  const filters = all('[data-filter]');
  filters.forEach(filter => filter.addEventListener('click', () => {
    filters.forEach(other => other.setAttribute('aria-pressed', other === filter));
    all('[data-category]').forEach(card => {
      card.hidden = filter.dataset.filter !== 'all' && card.dataset.category !== filter.dataset.filter;
    });
    refresh();
  }));
}

function initBlog() {
  const posts = all('.reader');
  const listing = $('.blog-index');
  const title = document.title;
  for (const post of posts) {
    const card = document.createElement('a');
    card.href = '#' + post.id;
    card.className = 'post';
    for (const selector of ['.blog-meta', 'h2', '.intro']) {
      card.append(post.querySelector(selector).cloneNode(true));
    }
    const more = document.createElement('span');
    more.className = 'text-link';
    more.textContent = 'Read article →';
    card.append(more);
    listing.append(card);
  }
  function showPost() {
    const selected = posts.find(post => '#' + post.id === location.hash);
    listing.hidden = Boolean(selected);
    posts.forEach(post => post.hidden = post !== selected);
    document.title = selected ? selected.querySelector('h2').textContent + ' · Shubham Samrat' : title;
    window.scrollTo({top:0,behavior:'instant'});
    (selected || listing).focus({preventScroll:true});
  }
  addEventListener('hashchange', showPost);
  showPost();
}

if ($('#journey')) initPortfolio();
if ($('.blog-index')) initBlog();
