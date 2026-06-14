// ─── State ───────────────────────────────────────────────
let allContacts = [];   // { id, name, org, phones, emails, raw }
let removedIds  = new Set();
let selectedIds = new Set();
let currentFile = '';

// ─── DOM refs ────────────────────────────────────────────
const uploadScreen    = document.getElementById('uploadScreen');
const editorScreen    = document.getElementById('editorScreen');
const dropZone        = document.getElementById('dropZone');
const fileInput       = document.getElementById('fileInput');
const browseBtn       = document.getElementById('browseBtn');
const backBtn         = document.getElementById('backBtn');
const searchInput     = document.getElementById('searchInput');
const contactGrid     = document.getElementById('contactGrid');
const emptyState      = document.getElementById('emptyState');
const selectAll       = document.getElementById('selectAll');
const bulkBar         = document.getElementById('bulkBar');
const contactCount    = document.getElementById('contactCount');
const removeSelectedBtn = document.getElementById('removeSelectedBtn');
const exportBtn       = document.getElementById('exportBtn');
const headerStats     = document.getElementById('headerStats');
const statTotal       = document.getElementById('statTotal');
const statRemoved     = document.getElementById('statRemoved');
const fileName        = document.getElementById('fileName');
const toast           = document.getElementById('toast');
const modalBackdrop   = document.getElementById('modalBackdrop');
const modalMsg        = document.getElementById('modalMsg');
const modalCancel     = document.getElementById('modalCancel');
const modalConfirm    = document.getElementById('modalConfirm');

// ─── Upload / Drag-Drop ───────────────────────────────────
browseBtn.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('click', (e) => { if (e.target !== browseBtn) fileInput.click(); });

dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault(); dropZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

// ─── Parse VCF ────────────────────────────────────────────
function handleFile(file) {
  if (!file.name.toLowerCase().endsWith('.vcf') && file.type !== 'text/vcard') {
    showToast('⚠️  Please upload a .vcf file');
    return;
  }
  currentFile = file.name;
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target.result;
    allContacts = parseVCF(text);
    if (!allContacts.length) { showToast('No contacts found in file'); return; }
    removedIds.clear(); selectedIds.clear();
    openEditor();
  };
  reader.readAsText(file);
}

function parseVCF(text) {
  // Split on VCARD blocks
  const blocks = text.split(/BEGIN:VCARD/i).filter(b => b.trim());
  return blocks.map((block, i) => {
    const raw = 'BEGIN:VCARD' + block;
    const lines = raw.replace(/\r\n|\r/g, '\n').split('\n');

    const get = (key) => {
      const re = new RegExp(`^${key}[;:](.+)`, 'im');
      const m = raw.match(re);
      return m ? m[1].trim() : '';
    };

    // Name
    let name = '';
    const fn = get('FN');
    if (fn) {
      name = fn;
    } else {
      const n = get('N');
      if (n) {
        const parts = n.split(';').map(s => s.trim()).filter(Boolean);
        name = parts.reverse().join(' ').trim();
      }
    }
    if (!name) name = `Contact ${i + 1}`;

    // Phones
    const phones = [];
    lines.forEach(l => {
      if (/^TEL[;:]/i.test(l)) {
        const val = l.replace(/^TEL[^:]*:/i, '').trim();
        if (val) phones.push(val);
      }
    });

    // Emails
    const emails = [];
    lines.forEach(l => {
      if (/^EMAIL[;:]/i.test(l)) {
        const val = l.replace(/^EMAIL[^:]*:/i, '').trim();
        if (val) emails.push(val);
      }
    });

    const org = get('ORG').replace(/;/g, ' ').trim();

    return { id: i, name, org, phones, emails, raw };
  });
}

// ─── Editor ───────────────────────────────────────────────
function openEditor() {
  uploadScreen.classList.add('hidden');
  editorScreen.classList.remove('hidden');
  fileName.textContent = currentFile;
  headerStats.style.display = 'flex';
  renderGrid();
  updateStats();
}

function renderGrid() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = allContacts.filter(c => {
    if (!query) return true;
    return c.name.toLowerCase().includes(query) ||
           c.org.toLowerCase().includes(query) ||
           c.phones.join(' ').includes(query) ||
           c.emails.join(' ').toLowerCase().includes(query);
  });

  contactGrid.innerHTML = '';
  selectedIds.clear();
  selectAll.checked = false;
  removeSelectedBtn.style.display = 'none';

  if (!visible.length) {
    emptyState.classList.remove('hidden');
    contactCount.textContent = '0 contacts';
    return;
  }
  emptyState.classList.add('hidden');
  contactCount.textContent = `${visible.length} of ${allContacts.length} contacts`;

  visible.forEach(c => {
    const isRemoved = removedIds.has(c.id);
    const card = document.createElement('div');
    card.className = `contact-card${isRemoved ? ' removed-card' : ''}`;
    card.dataset.id = c.id;
    if (!isRemoved) card.style.cursor = 'pointer';

    const initials = c.name.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
    const avClass = `av${c.id % 6}`;

    card.innerHTML = `
      ${isRemoved ? '<span class="removed-badge">Removed</span>' : ''}
      <div class="card-top">
        <div class="avatar ${avClass}">${initials}</div>
        <div class="card-info">
          <div class="card-name" title="${esc(c.name)}">${esc(c.name)}</div>
          ${c.org ? `<div class="card-org">${esc(c.org)}</div>` : ''}
        </div>
      </div>
      <div class="card-details">
        ${c.phones[0] ? `<div class="card-detail"><span class="detail-icon">📞</span>${esc(c.phones[0])}</div>` : ''}
        ${c.emails[0] ? `<div class="card-detail"><span class="detail-icon">✉️</span>${esc(c.emails[0])}</div>` : ''}
      </div>
      <div class="card-actions">
        ${!isRemoved
          ? `<label class="card-checkbox"><input type="checkbox" data-id="${c.id}"/> Select</label>
             <button class="remove-btn" data-id="${c.id}" title="Remove contact">🗑</button>`
          : `<span style="font-size:12px;color:var(--muted)">Will not be exported</span>
             <button class="restore-btn" data-id="${c.id}">↩ Restore</button>`
        }
      </div>
    `;
    contactGrid.appendChild(card);

    if (!isRemoved) {
      const cb        = card.querySelector('.card-checkbox input');
      const removeBtn = card.querySelector('.remove-btn');

      // Click anywhere on card body → toggle select
      card.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('.card-checkbox')) return;
        cb.checked = !cb.checked;
        toggleSelect(c.id, cb.checked);
      });

      // Checkbox / label click
      cb.addEventListener('change', (e) => {
        e.stopPropagation();
        toggleSelect(c.id, cb.checked);
      });

      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeContact(c.id);
      });
    } else {
      const restoreBtn = card.querySelector('.restore-btn');
      restoreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        restoreContact(c.id);
      });
    }
  });
}

function esc(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function removeContact(id) {
  removedIds.add(id);
  selectedIds.delete(id);
  renderGrid(); updateStats();
  showToast('Contact removed — you can restore it anytime');
}

function restoreContact(id) {
  removedIds.delete(id);
  renderGrid(); updateStats();
  showToast('Contact restored ✓');
}

function toggleSelect(id, checked) {
  if (checked) selectedIds.add(id); else selectedIds.delete(id);

  // Apply / remove visual highlight on the card
  const card = contactGrid.querySelector(`.contact-card[data-id="${id}"]`);
  if (card) card.classList.toggle('selected', checked);

  removeSelectedBtn.style.display = selectedIds.size ? 'inline-flex' : 'none';

  // Sync the "Select all" checkbox without triggering another loop
  const visibleCbs = [...contactGrid.querySelectorAll('.card-checkbox input')];
  selectAll.checked = visibleCbs.length > 0 && visibleCbs.every(cb => cb.checked);
}

selectAll.addEventListener('change', () => {
  const wantChecked = selectAll.checked;
  const checkboxes  = contactGrid.querySelectorAll('.card-checkbox input');

  // First pass: update all checkbox states and selectedIds
  checkboxes.forEach(cb => {
    cb.checked = wantChecked;
    if (wantChecked) selectedIds.add(+cb.dataset.id);
    else             selectedIds.delete(+cb.dataset.id);
  });

  // Second pass: update card highlight classes
  checkboxes.forEach(cb => {
    const card = contactGrid.querySelector(`.contact-card[data-id="${cb.dataset.id}"]`);
    if (card) card.classList.toggle('selected', wantChecked);
  });

  removeSelectedBtn.style.display = selectedIds.size ? 'inline-flex' : 'none';
});

removeSelectedBtn.addEventListener('click', () => {
  if (!selectedIds.size) return;
  selectedIds.forEach(id => removedIds.add(id));
  const count = selectedIds.size;
  selectedIds.clear();
  renderGrid(); updateStats();
  showToast(`Removed ${count} contact${count > 1 ? 's' : ''}`);
});

searchInput.addEventListener('input', renderGrid);

// ─── Stats ────────────────────────────────────────────────
function updateStats() {
  const kept = allContacts.length - removedIds.size;
  statTotal.textContent   = `${kept} kept`;
  statRemoved.textContent = `${removedIds.size} removed`;
  statRemoved.style.display = removedIds.size ? 'inline-flex' : 'none';
}

// ─── Export ───────────────────────────────────────────────
exportBtn.addEventListener('click', () => {
  const kept = allContacts.filter(c => !removedIds.has(c.id));
  if (!kept.length) { showToast('⚠️  All contacts removed — nothing to export'); return; }
  modalMsg.textContent = `Export ${kept.length} contact${kept.length !== 1 ? 's' : ''} as a VCF file? (${removedIds.size} contact${removedIds.size !== 1 ? 's' : ''} will be excluded)`;
  modalBackdrop.classList.remove('hidden');
});

modalCancel.addEventListener('click', () => modalBackdrop.classList.add('hidden'));
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) modalBackdrop.classList.add('hidden'); });

modalConfirm.addEventListener('click', () => {
  modalBackdrop.classList.add('hidden');
  const kept = allContacts.filter(c => !removedIds.has(c.id));
  const vcfContent = kept.map(c => c.raw).join('\n');
  const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  const base = currentFile.replace(/\.vcf$/i, '');
  a.href     = url;
  a.download = `${base}_edited.vcf`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`✅ Exported ${kept.length} contacts`);
});

// ─── Back ─────────────────────────────────────────────────
backBtn.addEventListener('click', () => {
  editorScreen.classList.add('hidden');
  uploadScreen.classList.remove('hidden');
  headerStats.style.display = 'none';
  fileInput.value = '';
  allContacts = []; removedIds.clear(); selectedIds.clear();
});

// ─── Toast ────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
