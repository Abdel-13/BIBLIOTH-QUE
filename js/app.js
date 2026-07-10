/**
 * MA BIBLIOTHÈQUE — app.js
 * Vanilla JS ES6+ | CRUD · Recherche · Filtre · Pagination
 * Persistance : localStorage (données JSON)
 * Initialisation : books.xml (si localStorage vide)
 */

'use strict';

// ═══════════════════════════════════════════════════════════
// CONSTANTES
// ═══════════════════════════════════════════════════════════
const BOOKS_PER_PAGE  = 8;
const STORAGE_KEY     = 'mabibliotheque_books';
const IMG_PATH        = 'assets/images/';

// ═══════════════════════════════════════════════════════════
// ÉTAT GLOBAL
// ═══════════════════════════════════════════════════════════
let allBooks        = [];   // tous les livres
let filteredBooks   = [];   // résultat après recherche + filtre
let currentPage     = 1;    // page courante
let bookToDelete    = null; // id du livre en attente de suppression

// ═══════════════════════════════════════════════════════════
// SÉLECTEURS DOM
// ═══════════════════════════════════════════════════════════
const booksGrid      = document.getElementById('booksGrid');
const emptyState     = document.getElementById('emptyState');
const totalCount     = document.getElementById('totalCount');
const pagination     = document.getElementById('pagination');
const searchInput    = document.getElementById('searchInput');
const clearSearch    = document.getElementById('clearSearch');
const categoryFilter = document.getElementById('categoryFilter');
const btnAjouter     = document.getElementById('btnAjouter');
const toast          = document.getElementById('toast');

// Modals
const modalForm      = document.getElementById('modalForm');
const modalDetail    = document.getElementById('modalDetail');
const modalConfirm   = document.getElementById('modalConfirm');

// Formulaire
const bookForm       = document.getElementById('bookForm');
const bookId         = document.getElementById('bookId');
const inputTitle     = document.getElementById('inputTitle');
const inputAuthor    = document.getElementById('inputAuthor');
const inputCategory  = document.getElementById('inputCategory');
const inputYear      = document.getElementById('inputYear');
const inputPrice     = document.getElementById('inputPrice');
const inputPhoto     = document.getElementById('inputPhoto');
const inputLang      = document.getElementById('inputLang');
const modalFormTitle = document.getElementById('modalFormTitle');

// ═══════════════════════════════════════════════════════════
// INITIALISATION
// ═══════════════════════════════════════════════════════════
async function init() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    allBooks = JSON.parse(stored);
    boot();
  } else {
    // Charger depuis le XML fourni
    try {
      await loadFromXML();
    } catch (e) {
      console.warn('XML non disponible, démarrage avec une bibliothèque vide.', e);
      allBooks = [];
    }
    saveToStorage();
    boot();
  }
}

function boot() {
  populateCategoryFilter();
  applyFilters();
  bindEvents();
}

// ═══════════════════════════════════════════════════════════
// CHARGEMENT XML
// ═══════════════════════════════════════════════════════════
async function loadFromXML() {
  const response = await fetch('books.xml');
  if (!response.ok) throw new Error('Fichier XML introuvable');
  const text = await response.text();
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, 'application/xml');
  const bookNodes = xml.querySelectorAll('book');

  allBooks = Array.from(bookNodes).map(node => {
    // Gestion des auteurs multiples
    const authorNodes = node.querySelectorAll('author');
    const authors = Array.from(authorNodes).map(a => a.textContent.trim());

    const titleNode = node.querySelector('title');

    return {
      id:       parseInt(node.getAttribute('id')),
      category: node.getAttribute('category') || '',
      title:    titleNode ? titleNode.textContent.trim() : '',
      lang:     titleNode ? (titleNode.getAttribute('lang') || 'FR').toUpperCase() : 'FR',
      authors:  authors,
      year:     node.querySelector('year')  ? node.querySelector('year').textContent.trim()  : '',
      price:    node.querySelector('price') ? node.querySelector('price').textContent.trim() : '',
      photo:    node.querySelector('photo') ? node.querySelector('photo').textContent.trim() : '',
    };
  });
}

// ═══════════════════════════════════════════════════════════
// PERSISTANCE localStorage
// ═══════════════════════════════════════════════════════════
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allBooks));
}

// ═══════════════════════════════════════════════════════════
// FILTRE & RECHERCHE
// ═══════════════════════════════════════════════════════════
function applyFilters() {
  const query    = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  filteredBooks = allBooks.filter(book => {
    const authorsStr = book.authors.join(', ').toLowerCase();
    const matchSearch = !query ||
      book.title.toLowerCase().includes(query) ||
      authorsStr.includes(query) ||
      book.category.toLowerCase().includes(query);
    const matchCat = !category || book.category === category;
    return matchSearch && matchCat;
  });

  currentPage = 1;
  render();
}

// ═══════════════════════════════════════════════════════════
// RENDU PRINCIPAL
// ═══════════════════════════════════════════════════════════
function render() {
  const total = filteredBooks.length;
  totalCount.textContent = total
    ? `${total} livre${total > 1 ? 's' : ''}`
    : '';

  const start = (currentPage - 1) * BOOKS_PER_PAGE;
  const pageBooks = filteredBooks.slice(start, start + BOOKS_PER_PAGE);

  if (total === 0) {
    booksGrid.innerHTML = '';
    emptyState.style.display = 'block';
    pagination.innerHTML = '';
    return;
  }

  emptyState.style.display = 'none';
  booksGrid.innerHTML = pageBooks.map(book => cardHTML(book)).join('');
  renderPagination(total);

  // Gestion propre des erreurs d'image (sans onerror inline)
  booksGrid.querySelectorAll('img.book-cover').forEach(img => {
    img.addEventListener('error', function() {
      const title = this.getAttribute('data-title') || '';
      this.outerHTML = placeholderHTML(title);
    });
  });
}

// ═══════════════════════════════════════════════════════════
// HTML D'UNE CARTE
// ═══════════════════════════════════════════════════════════
function cardHTML(book) {
  const authorsStr = book.authors.join(', ');
  const imgSrc     = book.photo ? IMG_PATH + book.photo : null;
  const coverHTML  = imgSrc
    ? `<img class="book-cover" src="${imgSrc}" alt="${escHtml(book.title)}" data-title="${escHtml(book.title)}">`
    : placeholderHTML(book.title);

  return `
    <article class="book-card" data-id="${book.id}">
      ${coverHTML}
      <div class="book-info">
        <span class="book-category">${escHtml(book.category)}</span>
        <h3 class="book-title">${escHtml(book.title)}</h3>
        <p class="book-author">${escHtml(authorsStr)}</p>
        ${book.year  ? `<p class="book-year">📅 ${book.year}</p>` : ''}
        ${book.price ? `<p class="book-price">${escHtml(book.price)} FCFA</p>` : ''}
      </div>
      <div class="book-actions">
        <button class="btn-card btn-voir"  onclick="openDetail(${book.id})">Voir</button>
        <button class="btn-card btn-edit"  onclick="openEdit(${book.id})">✏️</button>
        <button class="btn-card btn-del"   onclick="askDelete(${book.id})">🗑️</button>
      </div>
    </article>`;
}

function placeholderHTML(title) {
  return `<div class="book-cover-placeholder"><span>📖</span><p>${escHtml(title)}</p></div>`;
}

// ═══════════════════════════════════════════════════════════
// PAGINATION
// ═══════════════════════════════════════════════════════════
function renderPagination(total) {
  const totalPages = Math.ceil(total / BOOKS_PER_PAGE);
  if (totalPages <= 1) { pagination.innerHTML = ''; return; }

  let html = `
    <button class="page-btn nav" onclick="goToPage(${currentPage - 1})"
      ${currentPage === 1 ? 'disabled' : ''}>← Préc.</button>`;

  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}"
      onclick="goToPage(${i})">${i}</button>`;
  }

  html += `
    <button class="page-btn nav" onclick="goToPage(${currentPage + 1})"
      ${currentPage === totalPages ? 'disabled' : ''}>Suiv. →</button>`;

  pagination.innerHTML = html;
}

function goToPage(page) {
  const totalPages = Math.ceil(filteredBooks.length / BOOKS_PER_PAGE);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════════════════════════════════════════════
// FILTRE CATÉGORIES (dynamique)
// ═══════════════════════════════════════════════════════════
function populateCategoryFilter() {
  const categories = [...new Set(allBooks.map(b => b.category))].sort();
  const currentVal = categoryFilter.value;
  categoryFilter.innerHTML = '<option value="">Toutes les catégories</option>';
  categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    if (cat === currentVal) opt.selected = true;
    categoryFilter.appendChild(opt);
  });
}

// ═══════════════════════════════════════════════════════════
// MODAL DÉTAIL
// ═══════════════════════════════════════════════════════════
function openDetail(id) {
  const book = findBook(id);
  if (!book) return;

  const authorsStr = book.authors.join(', ');
  const imgSrc     = book.photo ? IMG_PATH + book.photo : null;
  const coverHTML  = imgSrc
    ? `<img src="${imgSrc}" alt="${escHtml(book.title)}"
          style="width:100%;display:block;border-radius:8px;"
          onerror="this.outerHTML='<div class=\'book-cover-placeholder\' style=\'height:180px\'><span>📖</span></div>'">`
    : `<div class="book-cover-placeholder" style="height:180px;border-radius:10px;"><span>📖</span></div>`;

  document.getElementById('detailContent').innerHTML = `
    <div class="detail-layout">
      <div class="detail-cover">${coverHTML}</div>
      <div class="detail-info">
        <p class="detail-category">${escHtml(book.category)}</p>
        <h2 class="detail-title">${escHtml(book.title)}</h2>
        <div class="detail-rows">
          <div class="detail-row">
            <span class="detail-label">Auteur(s)</span>
            <span class="detail-value">${escHtml(authorsStr)}</span>
          </div>
          ${book.year ? `<div class="detail-row">
            <span class="detail-label">Année</span>
            <span class="detail-value">${book.year}</span>
          </div>` : ''}
          ${book.price ? `<div class="detail-row">
            <span class="detail-label">Prix</span>
            <span class="detail-value detail-price">${escHtml(book.price)} FCFA</span>
          </div>` : ''}
          <div class="detail-row">
            <span class="detail-label">Langue</span>
            <span class="detail-value">${book.lang === 'EN' ? '🇬🇧 Anglais' : '🇫🇷 Français'}</span>
          </div>
          ${book.photo ? `<div class="detail-row">
            <span class="detail-label">Fichier</span>
            <span class="detail-value" style="font-size:.8rem;color:var(--slate-lt)">${escHtml(book.photo)}</span>
          </div>` : ''}
        </div>
        <div class="detail-actions">
          <button class="btn-secondary" onclick="closeModal('modalDetail');openEdit(${book.id})">✏️ Modifier</button>
          <button class="btn-danger"    onclick="closeModal('modalDetail');askDelete(${book.id})">🗑️ Supprimer</button>
        </div>
      </div>
    </div>`;

  openModal('modalDetail');
}

// ═══════════════════════════════════════════════════════════
// MODAL FORMULAIRE — AJOUTER
// ═══════════════════════════════════════════════════════════
function openAdd() {
  modalFormTitle.textContent = 'Ajouter un livre';
  bookForm.reset();
  bookId.value = '';
  clearFormErrors();
  openModal('modalForm');
  inputTitle.focus();
}

// ═══════════════════════════════════════════════════════════
// MODAL FORMULAIRE — MODIFIER
// ═══════════════════════════════════════════════════════════
function openEdit(id) {
  const book = findBook(id);
  if (!book) return;

  modalFormTitle.textContent = 'Modifier le livre';
  bookId.value        = book.id;
  inputTitle.value    = book.title;
  inputAuthor.value   = book.authors.join(', ');
  inputCategory.value = book.category;
  inputYear.value     = book.year;
  inputPrice.value    = book.price;
  inputPhoto.value    = book.photo;
  inputLang.value     = book.lang;
  clearFormErrors();
  openModal('modalForm');
  inputTitle.focus();
}

// ═══════════════════════════════════════════════════════════
// SOUMISSION DU FORMULAIRE
// ═══════════════════════════════════════════════════════════
function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const id       = bookId.value;
  const authors  = inputAuthor.value
    .split(',')
    .map(a => a.trim())
    .filter(Boolean);

  const bookData = {
    id:       id ? parseInt(id) : generateId(),
    title:    inputTitle.value.trim(),
    authors:  authors,
    category: inputCategory.value.trim().toUpperCase(),
    year:     inputYear.value.trim(),
    price:    inputPrice.value.trim(),
    photo:    inputPhoto.value.trim(),
    lang:     inputLang.value,
  };

  if (id) {
    // Modification
    const idx = allBooks.findIndex(b => b.id === bookData.id);
    if (idx !== -1) allBooks[idx] = bookData;
    showToast('Livre modifié avec succès ✓', 'success');
  } else {
    // Ajout
    allBooks.unshift(bookData);
    showToast('Livre ajouté avec succès ✓', 'success');
  }

  saveToStorage();
  populateCategoryFilter();
  applyFilters();
  closeModal('modalForm');
}

// ═══════════════════════════════════════════════════════════
// SUPPRESSION
// ═══════════════════════════════════════════════════════════
function askDelete(id) {
  bookToDelete = id;
  openModal('modalConfirm');
}

function confirmDelete() {
  if (bookToDelete === null) return;
  allBooks = allBooks.filter(b => b.id !== bookToDelete);
  bookToDelete = null;
  saveToStorage();
  populateCategoryFilter();
  applyFilters();
  closeModal('modalConfirm');
  showToast('Livre supprimé', 'error');
}

// ═══════════════════════════════════════════════════════════
// VALIDATION DU FORMULAIRE
// ═══════════════════════════════════════════════════════════
function validateForm() {
  let valid = true;
  clearFormErrors();

  if (!inputTitle.value.trim()) {
    showFieldError('errTitle', inputTitle, 'Le titre est obligatoire.');
    valid = false;
  }
  if (!inputAuthor.value.trim()) {
    showFieldError('errAuthor', inputAuthor, 'L\'auteur est obligatoire.');
    valid = false;
  }
  if (!inputCategory.value.trim()) {
    showFieldError('errCategory', inputCategory, 'La catégorie est obligatoire.');
    valid = false;
  }
  return valid;
}

function showFieldError(errId, input, msg) {
  document.getElementById(errId).textContent = msg;
  input.classList.add('error');
}

function clearFormErrors() {
  ['errTitle', 'errAuthor', 'errCategory'].forEach(id => {
    document.getElementById(id).textContent = '';
  });
  [inputTitle, inputAuthor, inputCategory].forEach(el => el.classList.remove('error'));
}

// ═══════════════════════════════════════════════════════════
// UTILITAIRES
// ═══════════════════════════════════════════════════════════
function findBook(id) {
  return allBooks.find(b => b.id === id);
}

function generateId() {
  return allBooks.length > 0
    ? Math.max(...allBooks.map(b => b.id)) + 1
    : 1;
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ═══════════════════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════════════════
let toastTimer = null;
function showToast(msg, type = '') {
  toast.textContent = msg;
  toast.className   = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

// ═══════════════════════════════════════════════════════════
// GESTION DES MODALS
// ═══════════════════════════════════════════════════════════
function openModal(id)  { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

// ═══════════════════════════════════════════════════════════
// BINDING DES ÉVÉNEMENTS
// ═══════════════════════════════════════════════════════════
function bindEvents() {
  // Recherche
  searchInput.addEventListener('input', applyFilters);
  clearSearch.addEventListener('click', () => {
    searchInput.value = '';
    applyFilters();
    searchInput.focus();
  });

  // Filtre catégorie
  categoryFilter.addEventListener('change', applyFilters);

  // Bouton Ajouter
  btnAjouter.addEventListener('click', openAdd);

  // Soumission formulaire
  bookForm.addEventListener('submit', handleFormSubmit);

  // Fermeture modals — boutons
  document.getElementById('closeForm').addEventListener('click',    () => closeModal('modalForm'));
  document.getElementById('cancelForm').addEventListener('click',   () => closeModal('modalForm'));
  document.getElementById('closeDetail').addEventListener('click',  () => closeModal('modalDetail'));
  document.getElementById('closeConfirm').addEventListener('click', () => closeModal('modalConfirm'));
  document.getElementById('cancelConfirm').addEventListener('click',() => closeModal('modalConfirm'));
  document.getElementById('confirmDelete').addEventListener('click', confirmDelete);

  // Fermeture modals — clic overlay
  [modalForm, modalDetail, modalConfirm].forEach(modal => {
    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal(modal.id);
    });
  });

  // Fermeture modals — touche Échap
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      [modalForm, modalDetail, modalConfirm].forEach(m => {
        if (m.style.display !== 'none') closeModal(m.id);
      });
    }
  });
}

// ═══════════════════════════════════════════════════════════
// EXPOSITION GLOBALE (appelée depuis le HTML inline)
// ═══════════════════════════════════════════════════════════
window.openDetail = openDetail;
window.openEdit   = openEdit;
window.askDelete  = askDelete;
window.goToPage   = goToPage;

// ═══════════════════════════════════════════════════════════
// DÉMARRAGE
// ═══════════════════════════════════════════════════════════
init();
