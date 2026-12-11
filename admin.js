document.addEventListener('DOMContentLoaded', () => {
  const store = window.PortfolioContent;
  let draft = structuredClone(store.defaults);
  let draftBaseline = structuredClone(store.defaults);
  let currentTab = 'overview';
  let selectedIndex = 0;
  let authSession = null;
  let accessProfile = null;
  let publicConfig = null;
  let bootstrapMode = false;
  const API_URL = '/api/admin';
  const permissionLabels = { profile: 'الملف الشخصي', labels: 'العناوين', about: 'نبذة عني', projects: 'المشاريع', skills: 'المهارات', experience: 'الخبرات', services: 'الخدمات', objective: 'الهدف المهني', contact: 'التواصل' };
  const sectionPermissions = ['profile', 'labels', 'about', 'projects', 'skills', 'experience', 'services', 'objective', 'contact'];
  const titles = { overview: 'نظرة عامة', visibility: 'إظهار وإخفاء', profile: 'الملف الشخصي', labels: 'العناوين والأزرار', about: 'نبذة عني', projects: 'إدارة المشاريع', skills: 'إدارة المهارات', experience: 'إدارة الخبرات', services: 'إدارة الخدمات', objective: 'الهدف المهني', contact: 'بيانات التواصل', users: 'المستخدمون والصلاحيات' };
  const collections = {
    projects: { heading: 'المشاريع', path: 'projects', fields: [
      { label: 'اسم المشروع — English', path: 'title.en', type: 'text' }, { label: 'اسم المشروع — العربية', path: 'title.ar', type: 'text' },
      { label: 'وصف المشروع — English', path: 'description.en', type: 'textarea', full: true }, { label: 'وصف المشروع — العربية', path: 'description.ar', type: 'textarea', full: true },
      { label: 'رابط أو مسار الصورة', path: 'image', type: 'image', full: true }, { label: 'التقنيات (افصل بينها بفاصلة)', path: 'tags', type: 'text', full: true },
      { label: 'مميزات المشروع — English (ميزة بكل سطر)', path: 'features.en', type: 'lines', full: true }, { label: 'مميزات المشروع — العربية (ميزة بكل سطر)', path: 'features.ar', type: 'lines', full: true },
      { label: 'إبراز المشروع في الواجهة', path: 'featured', type: 'checkbox', full: true },
      { label: 'إظهار المشروع على الموقع', path: 'visible', type: 'checkbox' }, { label: 'إظهار اسم المشروع', path: 'titleVisible', type: 'checkbox' }, { label: 'إظهار صورة المشروع', path: 'imageVisible', type: 'checkbox' },
      { label: 'إظهار وصف المشروع', path: 'descriptionVisible', type: 'checkbox' }, { label: 'إظهار التقنيات', path: 'tagsVisible', type: 'checkbox' }, { label: 'إظهار قائمة المميزات', path: 'featuresVisible', type: 'checkbox' }
    ] },
    skills: { heading: 'المهارات', path: 'skills', fields: [
      { label: 'اسم المهارة — English', path: 'name', type: 'text' }, { label: 'اسم المهارة — العربية', path: 'nameAr', type: 'text', translateTarget: 'name' }, { label: 'أيقونة Font Awesome', path: 'icon', type: 'text' }, { label: 'إظهار شارة «قيد التعلم»', path: 'learning', type: 'checkbox' }, { label: 'إظهار المهارة على الموقع', path: 'visible', type: 'checkbox', full: true }
    ] },
    experience: { heading: 'الخبرات', path: 'experience', fields: [
      { label: 'المسمى الوظيفي — English', path: 'role.en', type: 'text' }, { label: 'المسمى الوظيفي — العربية', path: 'role.ar', type: 'text' },
      { label: 'الجهة — English', path: 'organization.en', type: 'text' }, { label: 'الجهة — العربية', path: 'organization.ar', type: 'text' },
      { label: 'المهام — English (مهمة بكل سطر)', path: 'bullets.en', type: 'lines', full: true }, { label: 'المهام — العربية (مهمة بكل سطر)', path: 'bullets.ar', type: 'lines', full: true },
      { label: 'إظهار الخبرة على الموقع', path: 'visible', type: 'checkbox' }, { label: 'إظهار المسمى الوظيفي', path: 'roleVisible', type: 'checkbox' }, { label: 'إظهار الجهة', path: 'organizationVisible', type: 'checkbox' }, { label: 'إظهار المهام', path: 'bulletsVisible', type: 'checkbox' }
    ] },
    services: { heading: 'الخدمات', path: 'services', fields: [
      { label: 'أيقونة Font Awesome', path: 'icon', type: 'text' }, { label: 'اسم الخدمة — English', path: 'title.en', type: 'text' }, { label: 'اسم الخدمة — العربية', path: 'title.ar', type: 'text' },
      { label: 'وصف الخدمة — English', path: 'description.en', type: 'textarea', full: true }, { label: 'وصف الخدمة — العربية', path: 'description.ar', type: 'textarea', full: true },
      { label: 'إظهار الخدمة على الموقع', path: 'visible', type: 'checkbox', full: true }, { label: 'إظهار الأيقونة', path: 'iconVisible', type: 'checkbox' }, { label: 'إظهار اسم الخدمة', path: 'titleVisible', type: 'checkbox' }, { label: 'إظهار وصف الخدمة', path: 'descriptionVisible', type: 'checkbox' }
    ] }
  };
  const labelFields = [
    { label: 'اسم العلامة في القائمة — English', path: 'labels.brand.en', type: 'text' }, { label: 'اسم العلامة في القائمة — العربية', path: 'labels.brand.ar', type: 'text' },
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
    { label: 'زر إرسال الرسالة — English', path: 'labels.sendMessage.en', type: 'text' }, { label: 'زر إرسال الرسالة — العربية', path: 'labels.sendMessage.ar', type: 'text' },
    { label: 'حقل الاسم — English', path: 'labels.formPlaceholders.name.en', type: 'text' }, { label: 'حقل الاسم — العربية', path: 'labels.formPlaceholders.name.ar', type: 'text' },
    { label: 'حقل البريد — English', path: 'labels.formPlaceholders.email.en', type: 'text' }, { label: 'حقل البريد — العربية', path: 'labels.formPlaceholders.email.ar', type: 'text' },
    { label: 'حقل الرسالة — English', path: 'labels.formPlaceholders.message.en', type: 'text' }, { label: 'حقل الرسالة — العربية', path: 'labels.formPlaceholders.message.ar', type: 'text' },
    { label: 'نص التذييل — English', path: 'labels.footer.en', type: 'text', full: true }, { label: 'نص التذييل — العربية', path: 'labels.footer.ar', type: 'text', full: true },
    { label: 'عنوان الرسالة — English', path: 'labels.contactSubject.en', type: 'text' }, { label: 'عنوان الرسالة — العربية', path: 'labels.contactSubject.ar', type: 'text' }
  ];
  const profileFields = [
    { label: 'الاسم — English', path: 'profile.name.en', type: 'text' }, { label: 'الاسم — العربية', path: 'profile.name.ar', type: 'text' },
    { label: 'التخصص — English', path: 'profile.role.en', type: 'text', full: true }, { label: 'التخصص — العربية', path: 'profile.role.ar', type: 'text', full: true },
    { label: 'نبذة قصيرة — English', path: 'profile.intro.en', type: 'textarea', full: true }, { label: 'نبذة قصيرة — العربية', path: 'profile.intro.ar', type: 'textarea', full: true },
    { label: 'عنوان المتصفح — English', path: 'profile.siteTitle.en', type: 'text', full: true }, { label: 'عنوان المتصفح — العربية', path: 'profile.siteTitle.ar', type: 'text', full: true },
    { label: 'وصف محركات البحث — English', path: 'profile.siteDescription.en', type: 'textarea', full: true }, { label: 'وصف محركات البحث — العربية', path: 'profile.siteDescription.ar', type: 'textarea', full: true },
    { label: 'الصورة الشخصية', path: 'profile.image', type: 'image', full: true },
    { label: 'إظهار الاسم', path: 'profile.nameVisible', type: 'checkbox' }, { label: 'إظهار المسمى الوظيفي', path: 'profile.roleVisible', type: 'checkbox' },
    { label: 'إظهار النبذة القصيرة', path: 'profile.introVisible', type: 'checkbox' }, { label: 'إظهار الصورة الشخصية', path: 'profile.imageVisible', type: 'checkbox' },
    { label: 'إظهار أزرار الواجهة', path: 'profile.actionsVisible', type: 'checkbox' }, { label: 'إظهار عبارة الترحيب', path: 'profile.greetingVisible', type: 'checkbox' }
  ];
  function aboutFields() {
    const fields = [{ type: 'group', text: 'نصوص النبذة' }];
    (draft.about.paragraphs || []).forEach((_, index) => {
      fields.push({ type: 'group', text: `الفقرة ${index + 1}` },
        { label: 'النص — English', path: `about.paragraphs.${index}.en`, type: 'textarea', full: true },
        { label: 'النص — العربية', path: `about.paragraphs.${index}.ar`, type: 'textarea', full: true },
        { label: 'إظهار الفقرة', path: `about.paragraphs.${index}.visible`, type: 'checkbox' },
        { type: 'action', action: 'remove-paragraph', index, text: 'حذف الفقرة' });
    });
    fields.push({ type: 'action', action: 'add-paragraph', text: 'إضافة فقرة' }, { type: 'group', text: 'الإحصاءات' });
    (draft.about.stats || []).forEach((_, index) => {
      fields.push({ type: 'group', text: `الإحصائية ${index + 1}` },
        { label: 'القيمة', path: `about.stats.${index}.value`, type: 'text' },
        { label: 'الوصف — English', path: `about.stats.${index}.en`, type: 'text' },
        { label: 'الوصف — العربية', path: `about.stats.${index}.ar`, type: 'text' },
        { label: 'إظهار الإحصائية', path: `about.stats.${index}.visible`, type: 'checkbox' },
        { type: 'action', action: 'remove-stat', index, text: 'حذف الإحصائية' });
    });
    fields.push({ type: 'action', action: 'add-stat', text: 'إضافة إحصائية' });
    return fields;
  }
  const objectiveFields = [
    { label: 'الهدف المهني — English', path: 'objective.en', type: 'textarea', full: true },
    { label: 'الهدف المهني — العربية', path: 'objective.ar', type: 'textarea', full: true }
  ];
  const contactFields = [
    { label: 'البريد الإلكتروني', path: 'contact.email', type: 'email' }, { label: 'رابط GitHub', path: 'contact.github', type: 'url' },
    { label: 'رابط Instagram', path: 'contact.instagram', type: 'url' }, { label: 'رابط WhatsApp', path: 'contact.whatsapp', type: 'url' },
    { label: 'إظهار عنوان قسم التواصل', path: 'contact.titleVisible', type: 'checkbox' }, { label: 'إظهار النص التعريفي', path: 'contact.introVisible', type: 'checkbox' }, { label: 'إظهار البريد الإلكتروني', path: 'contact.emailVisible', type: 'checkbox' }, { label: 'إظهار روابط التواصل الاجتماعي', path: 'contact.socialsVisible', type: 'checkbox' }, { label: 'إظهار نموذج الرسائل', path: 'contact.formVisible', type: 'checkbox' },
    { type: 'tip', text: 'تُستخدم هذه البيانات في روابط التواصل بقسم تواصل معي. اكتب روابطك بصيغتها الكاملة التي تبدأ بـ https://.' }
  ];
  const visibilityFields = [
    { type: 'tip', text: 'هذه المفاتيح تتحكم بإظهار أقسام الموقع بالكامل. لإخفاء عنصر واحد فقط، استخدم خيار «إظهاره على الموقع» داخل تحرير العنصر نفسه.' },
    ...[['home', 'الواجهة الرئيسية'], ['about', 'نبذة عني'], ['skills', 'المهارات'], ['projects', 'المشاريع'], ['experience', 'الخبرات'], ['services', 'الخدمات'], ['objective', 'الهدف المهني'], ['contact', 'التواصل'], ['footer', 'تذييل الصفحة']].map(([key, label]) => ({ label: `إظهار قسم ${label}`, path: `visibility.${key}`, type: 'checkbox' }))
  ];
  const byId = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const stableStringify = value => Array.isArray(value) ? `[${value.map(stableStringify).join(',')}]` : value && typeof value === 'object' ? `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}` : JSON.stringify(value);
  const getPath = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);
  const canEdit = tab => accessProfile?.role === 'admin' || (tab !== 'users' && (accessProfile?.permissions || []).includes(tab));
  function setPath(object, path, value) {
    const keys = path.split('.'); let target = object;
    keys.slice(0, -1).forEach(key => { if (target[key] === undefined) target[key] = /^\d+$/.test(keys[keys.indexOf(key) + 1]) ? [] : {}; target = target[key]; });
    target[keys[keys.length - 1]] = value;
  }
  function notify(text, error = false) {
    const box = byId('notice'); box.textContent = text; box.classList.toggle('error', error); box.classList.add('show');
    clearTimeout(notify.timer); notify.timer = setTimeout(() => box.classList.remove('show'), 3500);
  }
  function setUnsaved() { byId('save-state').textContent = 'توجد تغييرات غير محفوظة'; byId('save-state').previousElementSibling.classList.add('pending'); }
  function markSaved() { byId('save-state').textContent = 'محفوظة على قاعدة البيانات'; byId('save-state').previousElementSibling.classList.remove('pending'); }
  function itemName(tab, item) {
    if (tab === 'projects') return item.title?.ar || item.title?.en || 'مشروع جديد';
    if (tab === 'experience') return item.role?.ar || item.role?.en || 'خبرة جديدة';
    if (tab === 'services') return item.title?.ar || item.title?.en || 'خدمة جديدة';
    return item.nameAr || item.name || 'مهارة جديدة';
  }
  function currentObject() {
    if (currentTab === 'profile' || currentTab === 'visibility' || currentTab === 'labels' || currentTab === 'about' || currentTab === 'objective' || currentTab === 'contact') return draft;
    return collections[currentTab] ? draft[collections[currentTab].path][selectedIndex] : draft;
  }
  function fieldMarkup(field) {
    if (field.type === 'tip') return `<div class="editor-tip"><i class="fas fa-circle-info"></i> ${escapeHtml(field.text)}</div>`;
    if (field.type === 'group') return `<h4 class="editor-group">${escapeHtml(field.text)}</h4>`;
    if (field.type === 'action') return `<button type="button" class="editor-action ${field.action.startsWith('remove') ? 'editor-remove' : ''}" data-about-action="${escapeHtml(field.action)}" data-index="${Number(field.index ?? -1)}"><i class="fas ${field.action.startsWith('add') ? 'fa-plus' : 'fa-trash-can'}"></i>${escapeHtml(field.text)}</button>`;
    const val = getPath(currentObject(), field.path);
    const full = field.full ? ' full' : '';
    const path = escapeHtml(field.path);
    if (field.type === 'checkbox') return `<div class="field${full}"><div class="check-field"><input type="checkbox" data-path="${path}" ${val ? 'checked' : ''}><label>${escapeHtml(field.label)}</label></div></div>`;
    if (field.type === 'image') return `<div class="field${full}"><label>${escapeHtml(field.label)}</label><div class="image-field"><input type="text" data-path="${path}" value="${escapeHtml(val || '')}" placeholder="assets/photo.jpg أو رابط صورة"><label class="upload-button"><i class="fas fa-upload"></i> رفع صورة<input class="image-upload" type="file" accept="image/*" hidden></label><img class="image-preview" src="${escapeHtml(val || '')}" alt="معاينة الصورة" ${val ? '' : 'hidden'}></div><span class="hint">تُحفظ الصورة في قاعدة البيانات بعد الضغط على حفظ التغييرات. يفضّل أن يكون حجمها أقل من 1.2 ميغابايت.</span></div>`;
    if (field.type === 'color') return `<div class="field"><label>${escapeHtml(field.label)}</label><input type="color" data-path="${path}" value="${escapeHtml(val || '#71d9c7')}"></div>`;
    const inputType = ['email', 'url'].includes(field.type) ? field.type : 'text';
    const display = field.type === 'lines' ? String(val || '').replaceAll('|', '\n') : val || '';
    const control = ['textarea', 'lines'].includes(field.type) ? `<textarea data-path="${path}" placeholder="${field.type === 'lines' ? 'اكتب كل عنصر في سطر مستقل' : ''}">${escapeHtml(display)}</textarea>` : `<input type="${inputType}" data-path="${path}" value="${escapeHtml(display)}">`;
    const translateButton = field.path.endsWith('.ar') || field.translateTarget ? `<button type="button" class="translate-field-button" title="يُرسل النص المحدد إلى خدمة الترجمة الخارجية" data-translate-path="${path}" data-translate-target="${escapeHtml(field.translateTarget || field.path.replace(/\.ar$/, '.en'))}" data-translate-section="${escapeHtml(currentTab)}"><i class="fas fa-language"></i> ترجمة للإنجليزية</button>` : '';
    return `<div class="field${full}"><div class="field-heading"><label>${escapeHtml(field.label)}</label>${translateButton}</div>${control}${field.type === 'lines' ? '<span class="hint">سيظهر كل سطر كعنصر مستقل في الموقع.</span>' : ''}</div>`;
  }
  function renderForm() {
    const fields = currentTab === 'profile' ? profileFields : currentTab === 'visibility' ? visibilityFields : currentTab === 'labels' ? labelFields : currentTab === 'about' ? aboutFields() : currentTab === 'objective' ? objectiveFields : currentTab === 'contact' ? contactFields : collections[currentTab].fields;
    byId('form-heading').textContent = currentTab === 'profile' ? 'معلومات التعريف والصورة' : currentTab === 'visibility' ? 'تحكم بظهور أقسام الموقع ومحتواه' : currentTab === 'labels' ? 'عناوين الأقسام والواجهة' : currentTab === 'about' ? 'النصوص والتفاصيل' : currentTab === 'objective' ? 'الهدف المهني' : currentTab === 'contact' ? 'روابط ووسائل التواصل' : itemName(currentTab, currentObject());
    byId('form-kicker').textContent = currentTab === 'profile' ? 'معلومات الواجهة الرئيسية' : currentTab === 'visibility' ? 'الإعدادات المحفوظة في قاعدة البيانات' : currentTab === 'labels' ? 'حرّر النصوص الظاهرة في القوائم والعناوين' : 'يمكنك تعديل جميع الحقول';
    byId('editor-form').innerHTML = fields.map(fieldMarkup).join('');
    byId('delete-item').hidden = !collections[currentTab];
    byId('editor-form').querySelectorAll('input[data-path],textarea[data-path]').forEach(input => input.addEventListener('input', () => {
      if (input.type === 'checkbox') updateDraft();
      if (input.dataset.path === 'image') { const preview = input.parentElement.querySelector('.image-preview'); preview.src = input.value; preview.hidden = !input.value; }
      setUnsaved();
    }));
    byId('editor-form').querySelectorAll('.image-upload').forEach(input => input.addEventListener('change', handleImage));
    byId('editor-form').querySelectorAll('input[type=color]').forEach(input => input.addEventListener('input', setUnsaved));
    byId('editor-form').querySelectorAll('.translate-field-button').forEach(button => button.addEventListener('click', async () => {
      updateDraft();
      const sourcePath = button.dataset.translatePath;
      const targetPath = button.dataset.translateTarget || sourcePath.replace(/\.ar$/, '.en');
      const tab = currentTab;
      const targetObject = currentObject();
      const source = getPath(targetObject, sourcePath);
      if (!String(source || '').trim()) return notify('اكتب النص العربي أولاً ثم اضغط الترجمة.', true);
      const control = button.closest('.field').querySelector('[data-path]');
      const isLines = control?.tagName === 'TEXTAREA' && button.closest('.field').querySelector('.hint')?.textContent.includes('كل سطر');
      const inputText = isLines ? String(source).split('|').join('\n') : String(source);
      const existingTranslation = getPath(targetObject, targetPath);
      if (existingTranslation && !confirm('سيتم استبدال الترجمة الإنجليزية الحالية. هل تريد المتابعة؟')) return;
      button.disabled = true; button.setAttribute('aria-busy', 'true');
      try {
        const result = await api('translate', 'POST', { text: inputText, section: button.dataset.translateSection });
        if (currentTab !== tab || currentObject() !== targetObject) return notify('تغيّر القسم أثناء الترجمة؛ أعد المحاولة من القسم الحالي.', true);
        const translated = isLines ? String(result.translation).split(/\r?\n/).map(line => line.trim()).filter(Boolean).join('|') : result.translation;
        setPath(targetObject, targetPath, translated);
        renderForm(); setUnsaved(); notify('تمت الترجمة. راجع النص الإنجليزي ثم احفظ لنشره.');
      } catch (error) { notify(error.message || 'تعذرت الترجمة.', true); }
      finally { button.disabled = false; button.removeAttribute('aria-busy'); }
    }));
    byId('editor-form').querySelectorAll('[data-about-action]').forEach(button => button.addEventListener('click', () => {
      updateDraft();
      const index = Number(button.dataset.index);
      switch (button.dataset.aboutAction) {
        case 'add-paragraph': draft.about.paragraphs.push({ en: '', ar: '', visible: true }); break;
        case 'remove-paragraph': if (confirm('حذف هذه الفقرة من محتوى الموقع؟')) draft.about.paragraphs.splice(index, 1); else return; break;
        case 'add-stat': draft.about.stats.push({ value: '', en: '', ar: '', visible: true }); break;
        case 'remove-stat': if (confirm('حذف هذه الإحصائية من محتوى الموقع؟')) draft.about.stats.splice(index, 1); else return; break;
      }
      renderForm(); setUnsaved();
    }));
  }
  function updateDraft() {
    if (currentTab === 'overview' || currentTab === 'users') return;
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
    if (tab !== 'overview' && tab !== 'users' && !canEdit(tab)) { notify('ليس لديك صلاحية الوصول إلى هذا القسم.', true); return; }
    updateDraft();
    currentTab = tab;
    document.querySelectorAll('.admin-tab').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
    byId('page-heading').textContent = titles[tab];
    byId('panel-overview').classList.toggle('active', tab === 'overview');
    byId('panel-editor').classList.toggle('active', tab !== 'overview' && tab !== 'users');
    byId('panel-users').classList.toggle('active', tab === 'users');
    byId('items-column').hidden = !collections[tab];
    byId('add-item').hidden = !collections[tab];
    if (collections[tab]) { selectedIndex = Math.min(selectedIndex, Math.max(0, draft[collections[tab].path].length - 1)); renderItemList(); }
    if (tab !== 'overview' && tab !== 'users') renderForm();
    if (tab === 'users') loadUsers();
  }
  async function handleImage(event) {
    const file = event.target.files?.[0]; if (!file) return;
    if (!file.type.startsWith('image/')) return notify('الملف المحدد ليس صورة.', true);
    if (file.size > 1.2 * 1024 * 1024) return notify('حجم الصورة أكبر من 1.2 ميغابايت. قلّل حجمها ثم حاول مرة أخرى.', true);
    const reader = new FileReader();
    reader.onload = () => { const input = event.target.closest('.image-field').querySelector('input[data-path]'); input.value = reader.result; input.dispatchEvent(new Event('input', { bubbles: true })); };
    reader.onerror = () => notify('تعذر قراءة الصورة.', true); reader.readAsDataURL(file);
  }
  const sidebar = byId('admin-sidebar');
  const sidebarToggle = byId('mobile-sidebar-toggle');
  const sidebarClose = byId('sidebar-close');
  const sidebarBackdrop = byId('sidebar-backdrop');
  const mobileViewport = window.matchMedia('(max-width: 760px)');
  function setSidebarOpen(open) {
    const isOpen = Boolean(open && mobileViewport.matches && document.body.classList.contains('authenticated'));
    document.body.classList.toggle('sidebar-open', isOpen);
    sidebarToggle.setAttribute('aria-expanded', String(isOpen));
    sidebarBackdrop.hidden = !isOpen;
    sidebar.inert = mobileViewport.matches && !isOpen;
  }
  sidebarToggle.addEventListener('click', () => setSidebarOpen(!document.body.classList.contains('sidebar-open')));
  sidebarClose.addEventListener('click', () => setSidebarOpen(false));
  sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setSidebarOpen(false); });
  mobileViewport.addEventListener('change', () => setSidebarOpen(false));
  document.querySelectorAll('.admin-tab').forEach(button => button.addEventListener('click', () => { updateDraft(); renderTab(button.dataset.tab); setSidebarOpen(false); }));
  document.querySelectorAll('[data-open-tab]').forEach(button => button.addEventListener('click', () => { updateDraft(); renderTab(button.dataset.openTab); setSidebarOpen(false); }));
  byId('editor-form').addEventListener('submit', event => event.preventDefault());
  byId('editor-form').addEventListener('change', event => { if (event.target.type === 'checkbox') { updateDraft(); setUnsaved(); } });
  byId('add-item').addEventListener('click', () => {
    updateDraft(); const items = draft[collections[currentTab].path];
    const blank = { projects: { featured: false, title: { en: 'New project', ar: 'مشروع جديد' }, description: { en: '', ar: '' }, image: '', tags: '', features: { en: '', ar: '' }, visible: true, titleVisible: true, imageVisible: true, descriptionVisible: true, tagsVisible: true, featuresVisible: true }, skills: { name: 'New skill', nameAr: '', icon: 'fa-solid fa-code', learning: false, visible: true }, experience: { role: { en: 'New role', ar: 'خبرة جديدة' }, organization: { en: '', ar: '' }, bullets: { en: '', ar: '' }, visible: true, roleVisible: true, organizationVisible: true, bulletsVisible: true }, services: { icon: 'fas fa-star', title: { en: 'New service', ar: 'خدمة جديدة' }, description: { en: '', ar: '' }, visible: true, iconVisible: true, titleVisible: true, descriptionVisible: true } }[currentTab];
    items.push(blank); selectedIndex = items.length - 1; renderItemList(); renderForm(); setUnsaved();
  });
  byId('delete-item').addEventListener('click', () => {
    if (!collections[currentTab]) return;
    const items = draft[collections[currentTab].path];
    if (items.length <= 1) return notify('يجب أن يبقى عنصر واحد على الأقل في هذا القسم.', true);
    if (!confirm(`هل تريد حذف «${itemName(currentTab, items[selectedIndex])}»؟`)) return;
    items.splice(selectedIndex, 1); selectedIndex = Math.max(0, selectedIndex - 1); renderItemList(); renderForm(); setUnsaved();
  });
  byId('save-button').addEventListener('click', async event => {
    const button = event.currentTarget;
    if (button.disabled) return;
    button.disabled = true; button.setAttribute('aria-busy', 'true');
    updateDraft();
    const payload = accessProfile?.role === 'admin'
      ? { content: draft }
      : { sections: Object.fromEntries(Object.keys(draft).filter(key => (accessProfile?.permissions || []).includes(key) && stableStringify(draft[key]) !== stableStringify(draftBaseline[key])).map(key => [key, draft[key]])) };
    try {
      if (accessProfile?.role !== 'admin' && !Object.keys(payload.sections).length) return notify('لا توجد تغييرات في الأقسام المصرّح لك بها.');
      await api('content', 'PUT', payload); draftBaseline = structuredClone(draft); markSaved(); notify('تم حفظ المحتوى على قاعدة البيانات ونشره للموقع.'); refreshCounts();
    } catch (error) { console.error(error); notify(error.message || 'تعذر الحفظ على قاعدة البيانات.', true); }
    finally { button.disabled = false; button.removeAttribute('aria-busy'); }
  });
  function refreshCounts() { byId('count-projects').textContent = draft.projects.filter(item => item.visible !== false).length; byId('count-skills').textContent = draft.skills.filter(item => item.visible !== false).length; byId('count-services').textContent = draft.services.filter(item => item.visible !== false).length; }
  byId('reset-button').addEventListener('click', () => {
    if (!confirm('سيُستبدل محتوى الموقع بمحتوى البداية عند الحفظ. هل تريد المتابعة؟')) return;
    draft = structuredClone(store.defaults); selectedIndex = 0; renderTab('overview'); setUnsaved(); refreshCounts();
    notify('تم تحميل محتوى البداية. اضغط «حفظ التغييرات» لنشره.');
  });
  function messageAuth(text, error = true) {
    const node = byId('auth-message'); node.textContent = text; node.classList.toggle('show', Boolean(text)); node.classList.toggle('success', !error);
  }
  function saveSession(session) {
    const expiry = Number(session.expires_at);
    const expiryMs = expiry ? (expiry < 1_000_000_000_000 ? expiry * 1000 : expiry) : Date.now() + Number(session.expires_in || 3600) * 1000;
    authSession = { ...session, expires_at: expiryMs };
    sessionStorage.setItem('portfolio-session', JSON.stringify(authSession));
  }
  async function getAccessToken() {
    if (!authSession?.access_token) throw new Error('انتهت الجلسة. سجّل الدخول مجدداً.');
    if (Date.now() < authSession.expires_at - 45000) return authSession.access_token;
    const response = await fetch(`${publicConfig.supabaseUrl}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: publicConfig.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: authSession.refresh_token }) });
    const next = await response.json();
    if (!response.ok) throw new Error('انتهت الجلسة. سجّل الدخول مجدداً.');
    saveSession(next); return authSession.access_token;
  }
  async function api(action, method = 'GET', body = undefined) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (authSession?.access_token && action !== 'bootstrap') headers.Authorization = `Bearer ${await getAccessToken()}`;
    const response = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    let result; try { result = await response.json(); } catch { throw new Error('تعذّر الاتصال بدوال Netlify. شغّل الموقع عبر Netlify وليس خادماً ثابتاً فقط.'); }
    if (!response.ok) throw new Error(result.error || 'تعذّر تنفيذ الطلب.');
    return result;
  }
  function applyAccess() {
    const isAdmin = accessProfile?.role === 'admin';
    document.querySelectorAll('.admin-tab').forEach(button => {
      const tab = button.dataset.tab;
      if (tab === 'overview') return;
      if (tab === 'users') { button.hidden = !isAdmin; return; }
      button.hidden = !isAdmin && !(accessProfile?.permissions || []).includes(tab);
    });
    document.querySelectorAll('.admin-only').forEach(node => { node.hidden = !isAdmin; });
  }
  async function enterDashboard(session) {
    saveSession(session);
    const me = await api('me');
    accessProfile = me;
    if (!me.role) throw new Error('هذا الحساب ليس لديه صلاحية للوحة التحكم.');
    const response = await api('content');
    draft = store.merge(store.defaults, response.content || store.defaults);
    const initializedContent = !response.content && accessProfile.role === 'admin';
    if (initializedContent) await api('content', 'PUT', { content: draft });
    draftBaseline = structuredClone(draft);
    document.body.classList.add('authenticated');
    setSidebarOpen(false);
    applyAccess(); refreshCounts(); markSaved(); renderTab('overview');
    messageAuth('', false);
    if (initializedContent) notify('تم إنشاء سجل المحتوى في قاعدة البيانات؛ أصبحت تعديلات الموقع تُحفظ مركزياً.');
  }
  async function login(email, password) {
    const response = await fetch(`${publicConfig.supabaseUrl}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: publicConfig.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const session = await response.json();
    if (!response.ok) throw new Error(session.msg || session.message || 'البريد أو كلمة المرور غير صحيحة.');
    await enterDashboard(session);
  }
  function setAuthMode(status) {
    bootstrapMode = !status.hasAdmin && status.bootstrapReady;
    byId('auth-email').value = '';
    byId('auth-email').readOnly = false;
    byId('bootstrap-token-field').hidden = !bootstrapMode;
    byId('auth-title').textContent = bootstrapMode ? 'تهيئة حساب المسؤول الأول' : 'تسجيل الدخول';
    byId('auth-description').textContent = bootstrapMode ? 'إنشاء حساب المسؤول الأول لمرة واحدة. أدخل كلمة المرور التي اخترتها ورمز التهيئة السري.' : 'أدخل بريدك وكلمة المرور للوصول الآمن إلى لوحة التحكم.';
    byId('auth-submit').innerHTML = bootstrapMode ? '<i class="fas fa-user-shield"></i> إنشاء حساب المسؤول' : '<i class="fas fa-lock"></i> دخول آمن';
    if (!status.hasAdmin && !status.bootstrapReady) messageAuth('لم تُجهز تهيئة المسؤول بعد. أضف متغيرات Supabase وADMIN_BOOTSTRAP_TOKEN في إعدادات Netlify، ثم أعد النشر.');
  }
  async function initializeAuth() {
    try {
      const response = await fetch(`${API_URL}?action=status`, { cache: 'no-store' });
      const status = await response.json();
      if (!response.ok) {
        byId('auth-submit').disabled = true;
        const code = status.code ? ` (${status.code})` : '';
        messageAuth(`${status.error || 'تعذر فحص إعداد المصادقة في الخادم.'}${code}`);
        return;
      }
      if (!status.configured) {
        byId('auth-submit').disabled = true;
        messageAuth('متغيرات Supabase المطلوبة غير مكتملة في Netlify Functions. راجع NETLIFY-SETUP.md ثم أعد النشر.');
        return;
      }
      publicConfig = { supabaseUrl: status.supabaseUrl, anonKey: status.anonKey };
      setAuthMode(status);
      let existing = null; try { existing = JSON.parse(sessionStorage.getItem('portfolio-session') || 'null'); } catch { /* corrupt local session */ }
      if (existing?.refresh_token) {
        byId('auth-loading').hidden = false;
        try { await enterDashboard(existing); } catch (error) { sessionStorage.removeItem('portfolio-session'); authSession = null; document.body.classList.remove('authenticated'); messageAuth('انتهت الجلسة أو رُفض الحساب. سجّل الدخول مجدداً.'); }
        finally { byId('auth-loading').hidden = true; }
      }
    } catch (error) {
      byId('auth-submit').disabled = true;
      messageAuth('تعذّر الوصول إلى واجهة Netlify Functions. انشر الموقع على Netlify أو شغّله عبر Netlify CLI.');
    }
  }
  byId('auth-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = byId('auth-submit'); button.disabled = true; button.setAttribute('aria-busy', 'true'); byId('auth-loading').hidden = false; messageAuth('');
    try {
      const email = byId('auth-email').value.trim(); const password = byId('auth-password').value;
      if (bootstrapMode) {
        await api('bootstrap', 'POST', { email, password, bootstrapToken: byId('bootstrap-token').value });
        byId('auth-password').value = ''; byId('bootstrap-token').value = '';
        const status = await (await fetch(`${API_URL}?action=status`, { cache: 'no-store' })).json(); setAuthMode(status);
        messageAuth('تم إنشاء المسؤول الأول. سجّل الدخول الآن، ثم غيّر كلمة المرور المؤقتة فوراً.', false);
      } else await login(email, password);
    } catch (error) { messageAuth(error.message || 'تعذّر تسجيل الدخول.'); }
    finally { button.disabled = false; button.removeAttribute('aria-busy'); byId('auth-loading').hidden = true; }
  });
  byId('logout-button').addEventListener('click', async () => {
    try { if (authSession?.access_token && publicConfig) await fetch(`${publicConfig.supabaseUrl}/auth/v1/logout`, { method: 'POST', headers: { apikey: publicConfig.anonKey, Authorization: `Bearer ${authSession.access_token}` } }); } catch { /* local session is cleared regardless */ }
    sessionStorage.removeItem('portfolio-session'); authSession = null; accessProfile = null; document.body.classList.remove('authenticated'); setSidebarOpen(false); byId('auth-password').value = ''; messageAuth('تم تسجيل الخروج.', false);
  });
  function permissionInputs(selected = []) {
    return sectionPermissions.map(key => `<label class="permission-chip"><input type="checkbox" value="${key}" ${selected.includes(key) ? 'checked' : ''}>${permissionLabels[key]}</label>`).join('');
  }
  async function loadUsers() {
    const list = byId('users-list');
    list.setAttribute('aria-busy', 'true');
    list.innerHTML = '<div class="users-loader" aria-hidden="true"><span class="skeleton-row"></span><span class="skeleton-row"></span><span class="skeleton-row"></span></div>';
    try {
      const result = await api('users');
      list.removeAttribute('aria-busy');
      list.innerHTML = result.users.length ? result.users.map(user => `<article class="user-row" data-user-id="${escapeHtml(user.user_id)}"><div><div class="user-email">${escapeHtml(user.email)}</div><div class="user-role">${user.role === 'admin' ? 'مسؤول كامل' : 'محرر'}</div></div><div class="user-access">${user.role === 'admin' ? 'جميع الأقسام' : `<div class="permission-chips">${permissionInputs(user.permissions || [])}</div>`}</div><div class="user-actions">${user.role === 'admin' ? '' : '<button class="save-permissions">حفظ الصلاحيات</button>'}${user.user_id === accessProfile.user.id ? '' : '<button class="user-delete"><i class="fas fa-trash-can"></i> حذف</button>'}</div></article>`).join('') : '<div class="users-empty">لا توجد حسابات مساعدة بعد.</div>';
      byId('users-list').querySelectorAll('.save-permissions').forEach(button => button.addEventListener('click', async () => {
        const row = button.closest('[data-user-id]'); const permissions = [...row.querySelectorAll('input:checked')].map(input => input.value);
        try { await api('users', 'PATCH', { userId: row.dataset.userId, permissions }); notify('تم تحديث صلاحيات الحساب.'); await loadUsers(); } catch (error) { notify(error.message, true); }
      }));
      byId('users-list').querySelectorAll('.user-delete').forEach(button => button.addEventListener('click', async () => {
        const row = button.closest('[data-user-id]'); if (!confirm(`حذف حساب ${row.querySelector('.user-email').textContent} نهائياً؟`)) return;
        try { await api('users', 'DELETE', { userId: row.dataset.userId }); notify('تم حذف الحساب.'); await loadUsers(); } catch (error) { notify(error.message, true); }
      }));
    } catch (error) { list.removeAttribute('aria-busy'); list.innerHTML = `<div class="users-empty">${escapeHtml(error.message)}</div>`; }
  }
  byId('permission-checkboxes').innerHTML = permissionInputs(sectionPermissions);
  byId('user-create-form').addEventListener('submit', async event => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim(); const password = String(form.get('password') || '');
    const permissions = [...byId('permission-checkboxes').querySelectorAll('input:checked')].map(input => input.value);
    try { await api('users', 'POST', { email, password, permissions }); event.currentTarget.reset(); notify('تم إنشاء حساب المحرر. شارك بيانات الدخول عبر قناة آمنة.'); await loadUsers(); }
    catch (error) { notify(error.message, true); }
  });
  byId('reload-users').addEventListener('click', loadUsers);
  byId('password-form').addEventListener('submit', async event => {
    event.preventDefault(); const form = new FormData(event.currentTarget); const password = String(form.get('password') || '');
    if (password !== String(form.get('confirm') || '')) return notify('كلمتا المرور غير متطابقتين.', true);
    try { await api('password', 'PUT', { password }); event.currentTarget.reset(); notify('تم تغيير كلمة المرور بنجاح.'); }
    catch (error) { notify(error.message, true); }
  });

  const theme = document.documentElement;
  if (localStorage.getItem('portfolio-theme') === 'light') theme.classList.add('light-theme');
  byId('theme-switch').addEventListener('click', () => { theme.classList.toggle('light-theme'); localStorage.setItem('portfolio-theme', theme.classList.contains('light-theme') ? 'light' : 'dark'); byId('theme-switch').innerHTML = theme.classList.contains('light-theme') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>'; });
  byId('theme-switch').innerHTML = theme.classList.contains('light-theme') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  initializeAuth();
});
