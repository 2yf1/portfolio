document.addEventListener('DOMContentLoaded', () => {
  const store = window.PortfolioContent;
  let draft = store.read();
  let currentTab = 'overview';
  let selectedIndex = 0;
  const titles = { overview: 'نظرة عامة', profile: 'الملف الشخصي', labels: 'العناوين والأزرار', about: 'نبذة عني', projects: 'إدارة المشاريع', skills: 'إدارة المهارات', experience: 'إدارة الخبرات', services: 'إدارة الخدمات', contact: 'بيانات التواصل' };
  const collections = {
    projects: { heading: 'المشاريع', path: 'projects', fields: [
      { label: 'اسم المشروع — English', path: 'title.en', type: 'text' }, { label: 'اسم المشروع — العربية', path: 'title.ar', type: 'text' },
      { label: 'وصف المشروع — English', path: 'description.en', type: 'textarea', full: true }, { label: 'وصف المشروع — العربية', path: 'description.ar', type: 'textarea', full: true },
      { label: 'رابط أو مسار الصورة', path: 'image', type: 'image', full: true }, { label: 'التقنيات (افصل بينها بفاصلة)', path: 'tags', type: 'text', full: true },
      { label: 'مميزات المشروع — English (ميزة بكل سطر)', path: 'features.en', type: 'lines', full: true }, { label: 'مميزات المشروع — العربية (ميزة بكل سطر)', path: 'features.ar', type: 'lines', full: true },
      { label: 'إبراز المشروع في الواجهة', path: 'featured', type: 'checkbox', full: true }
    ] },
    skills: { heading: 'المهارات', path: 'skills', fields: [
      { label: 'اسم المهارة / التقنية', path: 'name', type: 'text' }, { label: 'أيقونة Font Awesome', path: 'icon', type: 'text' }, { label: 'لون الأيقونة (HEX)', path: 'color', type: 'color' }, { label: 'إظهار شارة «قيد التعلم»', path: 'learning', type: 'checkbox' }
    ] },
    experience: { heading: 'الخبرات', path: 'experience', fields: [
      { label: 'المسمى الوظيفي — English', path: 'role.en', type: 'text' }, { label: 'المسمى الوظيفي — العربية', path: 'role.ar', type: 'text' },
      { label: 'الجهة — English', path: 'organization.en', type: 'text' }, { label: 'الجهة — العربية', path: 'organization.ar', type: 'text' },
      { label: 'المهام — English (مهمة بكل سطر)', path: 'bullets.en', type: 'lines', full: true }, { label: 'المهام — العربية (مهمة بكل سطر)', path: 'bullets.ar', type: 'lines', full: true }
    ] },
    services: { heading: 'الخدمات', path: 'services', fields: [
      { label: 'أيقونة Font Awesome', path: 'icon', type: 'text' }, { label: 'اسم الخدمة — English', path: 'title.en', type: 'text' }, { label: 'اسم الخدمة — العربية', path: 'title.ar', type: 'text' },
      { label: 'وصف الخدمة — English', path: 'description.en', type: 'textarea', full: true }, { label: 'وصف الخدمة — العربية', path: 'description.ar', type: 'textarea', full: true }
    ] }
  };
  const labelFields = [
    { label: 'عبارة الترحيب — English', path: 'labels.greeting.en', type: 'text' }, { label: 'عبارة الترحيب — العربية', path: 'labels.greeting.ar', type: 'text' },
    { label: 'زر المشاريع — English', path: 'labels.viewProjects.en', type: 'text' }, { label: 'زر المشاريع — العربية', path: 'labels.viewProjects.ar', type: 'text' },
    { label: 'زر التواصل — English', path: 'labels.contactMe.en', type: 'text' }, { label: 'زر التواصل — العربية', path: 'labels.contactMe.ar', type: 'text' },
    ...['about', 'skills', 'projects', 'experience', 'services', 'objective', 'contact', 'featured'].flatMap(key => [
      { label: `عنوان ${key} — English`, path: `labels.headings.${key}.en`, type: 'text' }, { label: `عنوان ${key} — العربية`, path: `labels.headings.${key}.ar`, type: 'text' }
    ]),
    ...Object.entries({ about: 'نبذة عني', skills: 'المهارات', projects: 'المشاريع', experience: 'الخبرات', services: 'الخدمات', contact: 'التواصل' }).flatMap(([key, name]) => [
      { label: `رابط القائمة: ${name} — English`, path: `labels.nav.${key}.en`, type: 'text' }, { label: `رابط القائمة: ${name} — العربية`, path: `labels.nav.${key}.ar`, type: 'text' }
    ]),
    { label: 'عنوان دعوة التواصل — English', path: 'labels.contactTitle.en', type: 'text', full: true }, { label: 'عنوان دعوة التواصل — العربية', path: 'labels.contactTitle.ar', type: 'text', full: true },
    { label: 'نص دعوة التواصل — English', path: 'labels.contactIntro.en', type: 'textarea', full: true }, { label: 'نص دعوة التواصل — العربية', path: 'labels.contactIntro.ar', type: 'textarea', full: true },
    { label: 'زر إرسال الرسالة — English', path: 'labels.sendMessage.en', type: 'text' }, { label: 'زر إرسال الرسالة — العربية', path: 'labels.sendMessage.ar', type: 'text' }
  ];
  const profileFields = [
    { label: 'الاسم — English', path: 'profile.name.en', type: 'text' }, { label: 'الاسم — العربية', path: 'profile.name.ar', type: 'text' },
    { label: 'التخصص — English', path: 'profile.role.en', type: 'text', full: true }, { label: 'التخصص — العربية', path: 'profile.role.ar', type: 'text', full: true },
    { label: 'نبذة قصيرة — English', path: 'profile.intro.en', type: 'textarea', full: true }, { label: 'نبذة قصيرة — العربية', path: 'profile.intro.ar', type: 'textarea', full: true },
    { label: 'الصورة الشخصية', path: 'profile.image', type: 'image', full: true }
  ];
  const aboutFields = [
    { label: 'الفقرة الأولى — English', path: 'about.paragraphs.0.en', type: 'textarea', full: true }, { label: 'الفقرة الأولى — العربية', path: 'about.paragraphs.0.ar', type: 'textarea', full: true },
    { label: 'الفقرة الثانية — English', path: 'about.paragraphs.1.en', type: 'textarea', full: true }, { label: 'الفقرة الثانية — العربية', path: 'about.paragraphs.1.ar', type: 'textarea', full: true },
    { label: 'قيمة المعلومة الأولى', path: 'about.stats.0.value', type: 'text' }, { label: 'وصفها English', path: 'about.stats.0.en', type: 'text' }, { label: 'وصفها العربية', path: 'about.stats.0.ar', type: 'text' },
    { label: 'قيمة المعلومة الثانية', path: 'about.stats.1.value', type: 'text' }, { label: 'وصفها English', path: 'about.stats.1.en', type: 'text' }, { label: 'وصفها العربية', path: 'about.stats.1.ar', type: 'text' },
    { label: 'قيمة المعلومة الثالثة', path: 'about.stats.2.value', type: 'text' }, { label: 'وصفها English', path: 'about.stats.2.en', type: 'text' }, { label: 'وصفها العربية', path: 'about.stats.2.ar', type: 'text' }
  ];
  const contactFields = [
    { label: 'البريد الإلكتروني', path: 'contact.email', type: 'email' }, { label: 'رابط GitHub', path: 'contact.github', type: 'url' },
    { label: 'رابط Instagram', path: 'contact.instagram', type: 'url' }, { label: 'رابط WhatsApp', path: 'contact.whatsapp', type: 'url' },
    { type: 'tip', text: 'تُستخدم هذه البيانات في روابط التواصل بقسم تواصل معي. اكتب روابطك بصيغتها الكاملة التي تبدأ بـ https://.' }
  ];
  const byId = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const getPath = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);
  function setPath(object, path, value) {
    const keys = path.split('.'); let target = object;
    keys.slice(0, -1).forEach(key => { if (target[key] === undefined) target[key] = /^\d+$/.test(keys[keys.indexOf(key) + 1]) ? [] : {}; target = target[key]; });
    target[keys[keys.length - 1]] = value;
  }
  function notify(text, error = false) {
    const box = byId('notice'); box.textContent = text; box.style.background = error ? 'rgba(239,95,117,.12)' : ''; box.style.color = error ? '#ef8291' : ''; box.classList.add('show');
    clearTimeout(notify.timer); notify.timer = setTimeout(() => box.classList.remove('show'), 3500);
  }
  function setUnsaved() { byId('save-state').textContent = 'توجد تغييرات غير محفوظة'; byId('save-state').previousElementSibling.style.background = '#f0b85e'; }
  function markSaved() { byId('save-state').textContent = 'التغييرات محفوظة محلياً'; byId('save-state').previousElementSibling.style.background = ''; }
  function itemName(tab, item) {
    if (tab === 'projects') return item.title?.ar || item.title?.en || 'مشروع جديد';
    if (tab === 'experience') return item.role?.ar || item.role?.en || 'خبرة جديدة';
    if (tab === 'services') return item.title?.ar || item.title?.en || 'خدمة جديدة';
    return item.name || 'مهارة جديدة';
  }
  function currentObject() {
    if (currentTab === 'profile' || currentTab === 'labels' || currentTab === 'about' || currentTab === 'contact') return draft;
    return draft[collections[currentTab].path][selectedIndex];
  }
  function fieldMarkup(field) {
    if (field.type === 'tip') return `<div class="editor-tip"><i class="fas fa-circle-info"></i> ${escapeHtml(field.text)}</div>`;
    const val = getPath(currentObject(), field.path);
    const full = field.full ? ' full' : '';
    const path = escapeHtml(field.path);
    if (field.type === 'checkbox') return `<div class="field${full}"><div class="check-field"><input type="checkbox" data-path="${path}" ${val ? 'checked' : ''}><label>${escapeHtml(field.label)}</label></div></div>`;
    if (field.type === 'image') return `<div class="field${full}"><label>${escapeHtml(field.label)}</label><div class="image-field"><input type="text" data-path="${path}" value="${escapeHtml(val || '')}" placeholder="assets/photo.jpg أو رابط صورة"><label class="upload-button"><i class="fas fa-upload"></i> رفع صورة<input class="image-upload" type="file" accept="image/*" hidden></label><img class="image-preview" src="${escapeHtml(val || '')}" alt="معاينة الصورة" ${val ? '' : 'hidden'}></div><span class="hint">تُحفظ الصورة المرفوعة داخل هذا المتصفح. يفضّل أن يكون حجمها أقل من 1.2 ميغابايت.</span></div>`;
    if (field.type === 'color') return `<div class="field"><label>${escapeHtml(field.label)}</label><input type="color" data-path="${path}" value="${escapeHtml(val || '#71d9c7')}"></div>`;
    const inputType = ['email', 'url'].includes(field.type) ? field.type : 'text';
    const display = field.type === 'lines' ? String(val || '').replaceAll('|', '\n') : val || '';
    const control = ['textarea', 'lines'].includes(field.type) ? `<textarea data-path="${path}" placeholder="${field.type === 'lines' ? 'اكتب كل عنصر في سطر مستقل' : ''}">${escapeHtml(display)}</textarea>` : `<input type="${inputType}" data-path="${path}" value="${escapeHtml(display)}">`;
    return `<div class="field${full}"><label>${escapeHtml(field.label)}</label>${control}${field.type === 'lines' ? '<span class="hint">سيظهر كل سطر كعنصر مستقل في الموقع.</span>' : ''}</div>`;
  }
  function renderForm() {
    const fields = currentTab === 'profile' ? profileFields : currentTab === 'labels' ? labelFields : currentTab === 'about' ? aboutFields : currentTab === 'contact' ? contactFields : collections[currentTab].fields;
    byId('form-heading').textContent = currentTab === 'profile' ? 'معلومات التعريف والصورة' : currentTab === 'labels' ? 'عناوين الأقسام والواجهة' : currentTab === 'about' ? 'النصوص والتفاصيل' : currentTab === 'contact' ? 'روابط ووسائل التواصل' : itemName(currentTab, currentObject());
    byId('form-kicker').textContent = currentTab === 'profile' ? 'معلومات الواجهة الرئيسية' : currentTab === 'labels' ? 'حرّر النصوص الظاهرة في القوائم والعناوين' : 'يمكنك تعديل جميع الحقول';
    byId('editor-form').innerHTML = fields.map(fieldMarkup).join('');
    byId('delete-item').hidden = !collections[currentTab];
    byId('editor-form').querySelectorAll('input[data-path],textarea[data-path]').forEach(input => input.addEventListener('input', () => {
      if (input.type === 'checkbox') updateDraft();
      if (input.dataset.path === 'image') { const preview = input.parentElement.querySelector('.image-preview'); preview.src = input.value; preview.hidden = !input.value; }
      setUnsaved();
    }));
    byId('editor-form').querySelectorAll('.image-upload').forEach(input => input.addEventListener('change', handleImage));
    byId('editor-form').querySelectorAll('input[type=color]').forEach(input => input.addEventListener('input', setUnsaved));
  }
  function updateDraft() {
    if (currentTab === 'overview') return;
    byId('editor-form').querySelectorAll('[data-path]').forEach(input => {
      let value = input.type === 'checkbox' ? input.checked : input.value;
      if (input.tagName === 'TEXTAREA' && input.closest('.field').querySelector('.hint')?.textContent.includes('كل سطر')) value = input.value.split('\n').map(s => s.trim()).filter(Boolean).join('|');
      setPath(currentObject(), input.dataset.path, value);
    });
    renderItemList();
  }
  function renderItemList() {
    if (!collections[currentTab]) return;
    const items = draft[collections[currentTab].path];
    byId('collection-heading').textContent = collections[currentTab].heading;
    byId('item-list').innerHTML = items.map((item, index) => `<button class="item-choice ${index === selectedIndex ? 'active' : ''}" data-index="${index}"><span class="item-thumb">${currentTab === 'projects' && item.image ? `<img src="${escapeHtml(item.image)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : `<i class="fas ${currentTab === 'skills' ? 'fa-code' : currentTab === 'services' ? 'fa-shapes' : currentTab === 'experience' ? 'fa-briefcase' : 'fa-image'}"></i>`}</span><span>${escapeHtml(itemName(currentTab, item))}</span></button>`).join('');
    byId('item-list').querySelectorAll('.item-choice').forEach(button => button.addEventListener('click', () => { updateDraft(); selectedIndex = Number(button.dataset.index); renderForm(); renderItemList(); }));
  }
  function renderTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.admin-tab').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
    byId('page-heading').textContent = titles[tab];
    byId('panel-overview').classList.toggle('active', tab === 'overview');
    byId('panel-editor').classList.toggle('active', tab !== 'overview');
    byId('items-column').hidden = !collections[tab];
    byId('add-item').hidden = !collections[tab];
    if (collections[tab]) { selectedIndex = Math.min(selectedIndex, Math.max(0, draft[collections[tab].path].length - 1)); renderItemList(); }
    if (tab !== 'overview') renderForm();
  }
  async function handleImage(event) {
    const file = event.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith('image/')) return notify('الملف المحدد ليس صورة.', true);
    if (file.size > 1.2 * 1024 * 1024) return notify('حجم الصورة أكبر من 1.2 ميغابايت. قلّل حجمها ثم حاول مرة أخرى.', true);
    const reader = new FileReader();
    reader.onload = () => { const input = event.target.closest('.image-field').querySelector('input[data-path]'); input.value = reader.result; input.dispatchEvent(new Event('input', { bubbles: true })); };
    reader.onerror = () => notify('تعذر قراءة الصورة.', true); reader.readAsDataURL(file);
  }
  document.querySelectorAll('.admin-tab').forEach(button => button.addEventListener('click', () => { updateDraft(); renderTab(button.dataset.tab); }));
  document.querySelectorAll('[data-open-tab]').forEach(button => button.addEventListener('click', () => { updateDraft(); renderTab(button.dataset.openTab); }));
  byId('editor-form').addEventListener('submit', event => event.preventDefault());
  byId('editor-form').addEventListener('change', event => { if (event.target.type === 'checkbox') { updateDraft(); setUnsaved(); } });
  byId('add-item').addEventListener('click', () => {
    updateDraft(); const items = draft[collections[currentTab].path];
    const blank = { projects: { featured: false, title: { en: 'New project', ar: 'مشروع جديد' }, description: { en: '', ar: '' }, image: '', tags: '', features: { en: '', ar: '' } }, skills: { name: 'مهارة جديدة', icon: 'fa-solid fa-code', color: '#71d9c7', learning: false }, experience: { role: { en: 'New role', ar: 'خبرة جديدة' }, organization: { en: '', ar: '' }, bullets: { en: '', ar: '' } }, services: { icon: 'fas fa-star', title: { en: 'New service', ar: 'خدمة جديدة' }, description: { en: '', ar: '' } } }[currentTab];
    items.push(blank); selectedIndex = items.length - 1; renderItemList(); renderForm(); setUnsaved();
  });
  byId('delete-item').addEventListener('click', () => {
    if (!collections[currentTab]) return;
    const items = draft[collections[currentTab].path];
    if (items.length <= 1) return notify('يجب أن يبقى عنصر واحد على الأقل في هذا القسم.', true);
    if (!confirm(`هل تريد حذف «${itemName(currentTab, items[selectedIndex])}»؟`)) return;
    items.splice(selectedIndex, 1); selectedIndex = Math.max(0, selectedIndex - 1); renderItemList(); renderForm(); setUnsaved();
  });
  byId('save-button').addEventListener('click', () => {
    updateDraft();
    try { store.write(draft); markSaved(); notify('تم حفظ التغييرات بنجاح. افتح الموقع في هذا المتصفح لمعاينتها.'); refreshCounts(); }
    catch (error) { console.error(error); notify('تعذر الحفظ. قد تكون مساحة التخزين ممتلئة بسبب الصور؛ استخدم صوراً أصغر.', true); }
  });
  function refreshCounts() { byId('count-projects').textContent = draft.projects.length; byId('count-skills').textContent = draft.skills.length; byId('count-services').textContent = draft.services.length; }
  byId('export-button').addEventListener('click', () => {
    updateDraft(); const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'younes-portfolio-backup.json'; link.click(); URL.revokeObjectURL(url); notify('تم تنزيل نسخة احتياطية من محتوى الموقع.');
  });
  const importFile = byId('import-file');
  byId('import-trigger').addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0]; if (!file) return;
    try { const imported = JSON.parse(await file.text()); draft = store.merge(store.defaults, imported); selectedIndex = 0; renderTab(currentTab); setUnsaved(); notify('تم استيراد البيانات. اضغط «حفظ التغييرات» لتطبيقها.'); }
    catch (error) { notify('ملف النسخة الاحتياطية غير صالح.', true); }
    importFile.value = '';
  });
  byId('reset-button').addEventListener('click', () => {
    if (!confirm('ستُستبدل البيانات المحفوظة بمحتوى البداية. هل تريد المتابعة؟')) return;
    draft = structuredClone(store.defaults); selectedIndex = 0; renderTab('overview'); setUnsaved();
    try { store.write(draft); markSaved(); refreshCounts(); notify('تمت استعادة محتوى البداية.'); } catch (error) { notify('تعذر استعادة البيانات.', true); }
  });
  const theme = document.documentElement;
  if (localStorage.getItem('portfolio-theme') === 'light') theme.classList.add('light-theme');
  byId('theme-switch').addEventListener('click', () => { theme.classList.toggle('light-theme'); localStorage.setItem('portfolio-theme', theme.classList.contains('light-theme') ? 'light' : 'dark'); byId('theme-switch').innerHTML = theme.classList.contains('light-theme') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>'; });
  byId('theme-switch').innerHTML = theme.classList.contains('light-theme') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  refreshCounts(); renderTab('overview');
});
