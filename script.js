const toggle = document.querySelector('.sidebar-toggle');
const sidebar = document.querySelector('.sidebar');
const mobile = window.matchMedia('(max-width: 680px)');
document.querySelector('.profile img').addEventListener('error', event => { event.currentTarget.hidden = true; });
const pageSize = 8;
const searchForm = document.querySelector('.search-form');
const searchInput = document.querySelector('#search-input');
const searchResults = document.querySelector('#search-results');
let searchTerm = '';
// The home list and projects list contain the complete set of example posts.
const posts = [...document.querySelectorAll('#home .post, #projects .post')]
  .filter((post, index, all) => all.findIndex(other => other.getAttribute('href') === post.getAttribute('href')) === index);
document.querySelectorAll('[data-count]').forEach(link => {
  if (link.querySelector('.category-count')) return;
  if (link.querySelector('.post-count')) return;
  const category = link.dataset.count;
  const count = category === 'all' ? posts.length : document.querySelectorAll(`#${category} .post`).length;
  const countLabel = document.createElement('span');
  countLabel.className = 'post-count';
  countLabel.textContent = ` (${count})`;
  link.append(countLabel);
});
document.querySelectorAll('.category-tree').forEach(group => {
  const summary = group.querySelector(':scope > summary');
  if (!summary || summary.querySelector('.category-count')) return;
  const total = [...group.querySelectorAll('.category-items [data-count]')].reduce((sum, link) => sum + Number(document.querySelectorAll(`#${link.dataset.count} .post`).length), 0);
  const count = document.createElement('span');
  count.className = 'category-count';
  count.textContent = ` (${total})`;
  summary.insertBefore(count, summary.querySelector('.chevron'));
});
function paginate(list) {
  const entries = [...list.querySelectorAll(':scope > .post')];
  let controls = list.nextElementSibling;
  if (!controls || !controls.classList.contains('pagination')) {
    controls = document.createElement('nav');
    controls.className = 'pagination';
    controls.setAttribute('aria-label', '글 목록 페이지');
    list.after(controls);
  }
  let current = 1;
  function render() {
    const total = Math.ceil(entries.length / pageSize);
    entries.forEach((entry, index) => { entry.hidden = index < (current - 1) * pageSize || index >= current * pageSize; });
    controls.replaceChildren();
    controls.hidden = total <= 1;
    for (let number = 1; number <= total; number++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = number;
      button.setAttribute('aria-label', `${number}페이지`);
      if (number === current) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', () => { current = number; render(); list.scrollIntoView({ block: 'start' }); });
      controls.append(button);
    }
  }
  render();
}
document.querySelectorAll('.post-list:not(#search-results)').forEach(paginate);
function renderSearch() {
  const matches = posts.filter(post => post.textContent.toLocaleLowerCase().includes(searchTerm.toLocaleLowerCase()));
  searchResults.replaceChildren(...matches.map(post => post.cloneNode(true)));
  document.querySelector('.search-description').textContent = `“${searchTerm}” 검색 결과 ${matches.length}개`;
  document.querySelector('.search-empty').hidden = matches.length > 0;
  paginate(searchResults);
}
searchForm.addEventListener('submit', event => {
  event.preventDefault();
  searchTerm = searchInput.value.trim();
  if (!searchTerm) { searchInput.focus(); return; }
  renderSearch();
  if (location.hash === '#search') showPage(); else location.hash = 'search';
});
function setSidebar(open) {
  document.body.classList.toggle('sidebar-closed', !open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '사이드바 접기' : '사이드바 펼치기');
  sidebar.inert = !open;
}
toggle.addEventListener('click', () => setSidebar(toggle.getAttribute('aria-expanded') !== 'true'));
function applySidebarDefault() {
  setSidebar(!mobile.matches && location.hash !== '#about');
}
mobile.addEventListener('change', applySidebarDefault);
sidebar.querySelector('[href="#about"]').addEventListener('click', () => setSidebar(false));
function showPage() {
  const id = location.hash.slice(1) || 'home';
  const page = document.getElementById(id);
  const selected = page && page.classList.contains('page') ? page : document.getElementById('home');
  document.querySelectorAll('.page').forEach(item => { item.hidden = item !== selected; });
  const active = selected.dataset.parent || selected.id;
  document.querySelectorAll('nav a').forEach(link => { const isActive = link.dataset.page === active; link.classList.toggle('active', isActive); if (isActive) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
  document.title = selected.id === 'home' ? 'LEE JH | Mylog' : `${selected.id === 'about' ? 'Resume' : selected.querySelector('h1').textContent} | Mylog`;
  window.scrollTo(0, 0);
  applySidebarDefault();
}
window.addEventListener('hashchange', showPage);
showPage();


