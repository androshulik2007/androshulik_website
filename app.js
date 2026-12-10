'use strict';

/* ===== Завдання 1. Список задач (без innerHTML для користувацьких даних) ===== */
const todoForm = document.querySelector('#todo-form');
const todoInput = document.querySelector('#todo-input');
const todoList = document.querySelector('#todo-list');
const filters = document.querySelector('#filters');
let currentFilter = 'all';

function createTodo(text) {
  const li = document.createElement('li');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', 'Статус задачі');

  const span = document.createElement('span');
  span.textContent = text; // безпечно проти XSS

  const del = document.createElement('button');
  del.type = 'button';
  del.textContent = 'Видалити';
  del.classList.add('delete');

  li.append(checkbox, span, del);
  return li;
}

function applyFilter() {
  for (const li of todoList.children) {
    const done = li.classList.contains('done');
    li.hidden = (currentFilter === 'active' && done) || (currentFilter === 'done' && !done);
  }
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  todoList.append(createTodo(text));
  todoInput.value = '';
  applyFilter();
});

todoList.addEventListener('click', (e) => {
  if (e.target.matches('button.delete')) {
    e.target.closest('li').remove();
  }
});

todoList.addEventListener('change', (e) => {
  if (e.target.matches('input[type="checkbox"]')) {
    e.target.closest('li').classList.toggle('done', e.target.checked);
    applyFilter();
  }
});

filters.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  currentFilter = btn.dataset.filter;
  for (const b of filters.children) b.classList.toggle('active', b === btn);
  applyFilter();
});

/* ===== Завдання 2. Порівняння: пряма вставка та DocumentFragment ===== */
const ROWS = 2000;
const benchBody = document.querySelector('#bench-body');
const benchResult = document.querySelector('#bench-result');

function createRow(i) {
  const tr = document.createElement('tr');
  for (const value of [i + 1, 'Запис ' + (i + 1), (i * 7) % 100]) {
    const td = document.createElement('td');
    td.textContent = value;
    tr.append(td);
  }
  return tr;
}

function report(label, ms) {
  const li = document.createElement('li');
  li.textContent = label + ': ' + ms.toFixed(2) + ' мс';
  benchResult.append(li);
}

function runA() {
  benchBody.replaceChildren();
  console.time('Варіант А');
  const t0 = performance.now();
  for (let i = 0; i < ROWS; i++) {
    benchBody.append(createRow(i));
    benchBody.offsetHeight; // зчитування розміру примушує браузер робити Reflow на кожній ітерації
  }
  const ms = performance.now() - t0;
  console.timeEnd('Варіант А');
  report('Варіант А (пряма вставка, ' + ROWS + ' записів)', ms);
}

function runB() {
  benchBody.replaceChildren();
  console.time('Варіант Б');
  const t0 = performance.now();
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < ROWS; i++) {
    fragment.append(createRow(i));
  }
  benchBody.append(fragment); // одна вставка в DOM
  benchBody.offsetHeight;     // один Reflow
  const ms = performance.now() - t0;
  console.timeEnd('Варіант Б');
  report('Варіант Б (DocumentFragment, ' + ROWS + ' записів)', ms);
}

document.querySelector('#run-a').addEventListener('click', runA);
document.querySelector('#run-b').addEventListener('click', runB);
document.querySelector('#clear-bench').addEventListener('click', () => {
  benchBody.replaceChildren();
  benchResult.replaceChildren();
});

/* ===== Завдання 3. SPA-роутер на History API ===== */
const routes = {
  home:     { title: 'Головна',      text: 'Ви на головній вкладці.' },
  profile:  { title: 'Профіль',      text: 'Тут буде інформація про користувача.' },
  settings: { title: 'Налаштування', text: 'Тут розташовані налаштування.' }
};
const tabsNav = document.querySelector('#tabs');
const tabContent = document.querySelector('#tab-content');
const currentUrl = document.querySelector('#current-url');

function renderTab(name) {
  if (!routes[name]) name = 'home';
  const h3 = document.createElement('h3');
  h3.textContent = routes[name].title;
  const p = document.createElement('p');
  p.textContent = routes[name].text;
  tabContent.replaceChildren(h3, p);
  for (const a of tabsNav.children) a.classList.toggle('active', a.dataset.tab === name);
  currentUrl.textContent = location.search || '(без параметрів)';
}

function tabFromUrl() {
  return new URLSearchParams(location.search).get('tab') || 'home';
}

tabsNav.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-tab]');
  if (!link) return;
  e.preventDefault();
  const name = link.dataset.tab;
  history.pushState({ tab: name }, '', '?tab=' + name);
  renderTab(name);
});

window.addEventListener('popstate', (e) => {
  renderTab(e.state ? e.state.tab : tabFromUrl());
});

history.replaceState({ tab: tabFromUrl() }, '');
renderTab(tabFromUrl());

/* ===== Завдання 4. Делегування подій: один слухач на контейнер ===== */
const facts = [
  'HTML — мова розмітки сторінок',
  'CSS — каскадні таблиці стилів',
  'JavaScript — мова програмування браузера',
  'DOM — дерево вузлів документа',
  'BOM — об\'єкти браузера (window, history)',
  'Reflow — перерахунок геометрії елементів',
  'Repaint — перемальовування пікселів',
  'Bubbling — спливання подій вгору по дереву'
];
const container = document.querySelector('#container');
const factOutput = document.querySelector('#fact-output');

const gridFragment = document.createDocumentFragment();
facts.forEach((text, i) => {
  const div = document.createElement('div');
  div.classList.add('item');
  div.dataset.id = i + 1;
  div.textContent = text;
  gridFragment.append(div);
});
container.append(gridFragment);

container.addEventListener('click', (e) => {
  const item = e.target.closest('.item');
  if (!item || !container.contains(item)) return;
  for (const el of container.children) el.classList.toggle('active', el === item);
  factOutput.textContent = 'Обрано картку №' + item.dataset.id + ': ' + item.textContent;
});
