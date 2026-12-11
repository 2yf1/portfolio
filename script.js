document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    let data = window.PortfolioContent.read();
    const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    const bi = value => `<span class="en">${esc(value?.en || '')}</span><span class="ar">${esc(value?.ar || '')}</span>`;
    const lang = () => html.lang === 'ar' ? 'ar' : 'en';
    const safeImage = value => /^(https:\/\/|assets\/|\.\/|data:image\/(png|jpeg|jpg|webp);base64,)/i.test(String(value || '')) ? String(value) : '';
    const safeLink = value => /^https:\/\//i.test(String(value || '')) ? String(value) : '#';

    // Paint editable site content from the dashboard's browser-local content store.
    function renderContent() {
        document.querySelectorAll('#year, #year-ar').forEach(el => el.textContent = new Date().getFullYear());
        const labels = data.labels;
        document.querySelector('.greeting').innerHTML = bi(labels.greeting);
        const navLabels = labels.nav;
        const navKeys = { '#about': 'about', '#skills': 'skills', '#projects': 'projects', '#experience': 'experience', '#services': 'services', '#contact': 'contact' };
        document.querySelectorAll('.nav-link, .mobile-link').forEach(link => { const key = navKeys[link.getAttribute('href')]; if (key) link.innerHTML = bi(navLabels[key]); });
        const headingNodes = { '.about .section-header h2': labels.headings.about, '.skills .section-header h2': labels.headings.skills, '.projects .section-header h2': labels.headings.projects, '.experience-col .section-header h2': labels.headings.experience, '.services-col .section-header h2': labels.headings.services, '.objective-box h2': labels.headings.objective, '.contact .section-header h2': labels.headings.contact };
        Object.entries(headingNodes).forEach(([selector, value]) => { const node = document.querySelector(selector); if (node) node.innerHTML = bi(value); });
        document.querySelector('.hero-title').innerHTML = bi(data.profile.name);
        const role = data.profile.role;
        document.querySelector('.hero-subtitle').innerHTML = `<span class="gradient-text">${esc(role[lang()].split('|')[0].trim())}</span><span class="en">${esc(role.en.includes('|') ? ` | ${role.en.split('|').slice(1).join('|').trim()}` : '')}</span><span class="ar">${esc(role.ar.includes('|') ? ` | ${role.ar.split('|').slice(1).join('|').trim()}` : '')}</span>`;
        document.querySelector('.hero-desc').innerHTML = bi(data.profile.intro);
        const heroButtons = document.querySelectorAll('.hero-btns .btn');
        if (heroButtons[0]) heroButtons[0].innerHTML = bi(labels.viewProjects);
        if (heroButtons[1]) heroButtons[1].innerHTML = bi(labels.contactMe);
        const profile = document.querySelector('.hero-profile-img');
        profile.src = safeImage(data.profile.image) || 'assets/profile.jpg';
        profile.alt = data.profile.name[lang()];

        const about = document.querySelector('.about-text');
        about.innerHTML = `<div class="en">${data.about.paragraphs.map(p => `<p>${esc(p.en)}</p>`).join('')}</div><div class="ar">${data.about.paragraphs.map(p => `<p>${esc(p.ar)}</p>`).join('')}</div><div class="stats">${data.about.stats.map(s => `<div class="stat-item"><span class="stat-num">${esc(s.value)}</span><span class="stat-label">${bi({ en: s.en, ar: s.ar })}</span></div>`).join('')}</div>`;

        document.querySelector('.skills-grid').innerHTML = data.skills.map(skill => `<div class="skill-card reveal"><i class="${esc(skill.icon)}" style="color:${/^#[0-9a-f]{3,8}$/i.test(skill.color || '') ? skill.color : '#71d9c7'}"></i><h3 class="theme-adaptive-text">${esc(skill.name)}${skill.learning ? ` <span class="badge"><span class="en">Learning</span><span class="ar">قيد التعلم</span></span>` : ''}</h3></div>`).join('');
        const featured = data.projects.find(project => project.featured) || data.projects[0];
        const regular = data.projects.filter(project => project !== featured);
        const featuredWrap = document.querySelector('.project-showcase');
        if (featured) {
            featuredWrap.innerHTML = `<div class="project-image"><img src="${esc(safeImage(featured.image))}" alt="${esc(featured.title[lang()])}"></div><div class="project-info"><div class="project-header"><span class="project-type">${bi(labels.headings.featured)}</span><h3>${bi(featured.title)}</h3></div><div class="project-desc">${bi(featured.description).replace('<span class="en">', '<p class="en">').replace('</span><span class="ar">', '</p><p class="ar">').replace('</span>', '</p>')}</div><ul class="feature-list en">${(featured.features.en || '').split('|').filter(Boolean).map(item => `<li><i class="fas fa-check-circle"></i>${esc(item)}</li>`).join('')}</ul><ul class="feature-list ar">${(featured.features.ar || '').split('|').filter(Boolean).map(item => `<li><i class="fas fa-check-circle"></i>${esc(item)}</li>`).join('')}</ul><div class="project-tags">${(featured.tags || '').split(',').filter(Boolean).map(tag => `<span>${esc(tag.trim())}</span>`).join('')}</div></div>`;
        } else featuredWrap.hidden = true;
        document.querySelector('.projects-grid').innerHTML = regular.map(project => `<article class="project-card reveal"><div class="card-img"><img src="${esc(safeImage(project.image))}" alt="${esc(project.title[lang()])}"></div><div class="card-content"><h3>${bi(project.title)}</h3><p>${bi(project.description)}</p><div class="project-tags">${(project.tags || '').split(',').filter(Boolean).map(tag => `<span>${esc(tag.trim())}</span>`).join('')}</div></div></article>`).join('');
        document.querySelector('.timeline').innerHTML = data.experience.map(item => `<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h4>${bi(item.role)}</h4><p>${bi(item.organization)}</p><ul class="en">${(item.bullets.en || '').split('|').filter(Boolean).map(text => `<li>${esc(text)}</li>`).join('')}</ul><ul class="ar">${(item.bullets.ar || '').split('|').filter(Boolean).map(text => `<li>${esc(text)}</li>`).join('')}</ul></div></div>`).join('');
        document.querySelector('.services-grid').innerHTML = data.services.map(service => `<article class="service-card"><i class="${esc(service.icon)}"></i><h4>${bi(service.title)}</h4><p>${bi(service.description)}</p></article>`).join('');
        document.querySelector('.objective-box').querySelectorAll('p').forEach(p => p.remove());
        document.querySelector('.objective-box').insertAdjacentHTML('beforeend', `<p>${bi(data.objective)}</p>`);
        document.querySelector('.contact-info h3').innerHTML = bi(labels.contactTitle);
        const contactParagraphs = document.querySelectorAll('.contact-info > p');
        if (contactParagraphs[0]) contactParagraphs[0].innerHTML = bi(labels.contactIntro);
        document.querySelector('#submitBtn').innerHTML = `<span class="en">${esc(labels.sendMessage.en)} <i class="fas fa-paper-plane"></i></span><span class="ar">${esc(labels.sendMessage.ar)} <i class="fas fa-paper-plane" style="transform:scaleX(-1)"></i></span>`;
        document.querySelector('.footer-content p').innerHTML = bi({ en: `Copyright © ${new Date().getFullYear()} ${data.profile.name.en}. All rights reserved.`, ar: `حقوق النشر © ${new Date().getFullYear()} ${data.profile.name.ar}. جميع الحقوق محفوظة.` });
        const emailLink = document.querySelector('.contact-email a');
        emailLink.textContent = data.contact.email; emailLink.href = `mailto:${data.contact.email}`;
        const socials = document.querySelectorAll('.social-links a');
        socials[0].href = safeLink(data.contact.github); socials[1].href = safeLink(data.contact.instagram); socials[2].href = safeLink(data.contact.whatsapp);
        observeReveals();
        document.dispatchEvent(new CustomEvent('portfolio:content-rendered'));
    }
    renderContent();
    // On Netlify, the published, server-managed content is the source of truth.
    // Static previews continue to show the built-in starter content.
    fetch('/api/admin?action=content', { cache: 'no-store' }).then(response => response.ok ? response.json() : null).then(result => {
        if (result?.content) { data = window.PortfolioContent.merge(window.PortfolioContent.defaults, result.content); renderContent(); }
    }).catch(() => {});

    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    document.getElementById('close-menu').addEventListener('click', () => mobileMenu.classList.remove('active'));
    hamburger.addEventListener('click', () => mobileMenu.classList.add('active'));
    document.querySelectorAll('.mobile-link').forEach(link => link.addEventListener('click', () => mobileMenu.classList.remove('active')));

    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    function updateScroll() {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
        let current = '';
        sections.forEach(section => { if (window.scrollY >= section.offsetTop - 200) current = section.id; });
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
    }
    window.addEventListener('scroll', updateScroll, { passive: true }); updateScroll();

    function observeReveals() {
        const reveals = document.querySelectorAll('.reveal:not([data-reveal-ready])');
        if (!('IntersectionObserver' in window)) { reveals.forEach(el => el.classList.add('active')); return; }
        const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.classList.add('active'); obs.unobserve(entry.target); }
        }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(el => { el.dataset.revealReady = 'true'; observer.observe(el); });
    }

    const contactForm = document.getElementById('contactForm');
    const statusMsg = document.getElementById('statusMsg');
    if (contactForm) contactForm.addEventListener('submit', async event => {
        event.preventDefault();
        const button = document.getElementById('submitBtn');
        const original = button.innerHTML;
        button.disabled = true;
        button.textContent = lang() === 'ar' ? 'جاري الإرسال...' : 'Sending...';
        try {
            const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(data.contact.email)}`, { method: 'POST', body: new FormData(contactForm) });
            if (!response.ok) throw new Error('Message could not be sent');
            button.textContent = lang() === 'ar' ? 'تم الإرسال بنجاح!' : 'Message sent!';
            statusMsg.textContent = lang() === 'ar' ? 'تم إرسال رسالتك بنجاح. سأتواصل معك قريباً!' : 'Your message has been sent successfully.';
            contactForm.reset();
        } catch (error) {
            button.innerHTML = original;
            statusMsg.textContent = lang() === 'ar' ? 'تعذر الإرسال. يرجى المحاولة مرة أخرى.' : 'Unable to send. Please try again.';
        } finally {
            setTimeout(() => { button.innerHTML = original; button.disabled = false; statusMsg.textContent = ''; }, 5000);
        }
    });

    const themeToggleBtn = document.getElementById('theme-toggle');
    if (localStorage.getItem('portfolio-theme') === 'light') html.classList.add('light-theme');
    themeToggleBtn.addEventListener('click', () => {
        html.classList.toggle('light-theme');
        localStorage.setItem('portfolio-theme', html.classList.contains('light-theme') ? 'light' : 'dark');
    });

    const placeholders = { en: ['Your Name', 'Your Email', 'Your Message'], ar: ['الاسم', 'البريد الإلكتروني', 'رسالتك'] };
    function setLanguage(language) {
        html.lang = language; html.dir = language === 'ar' ? 'rtl' : 'ltr';
        localStorage.setItem('portfolio-lang', language);
        document.querySelector('.lang-placeholder-name').placeholder = placeholders[language][0];
        document.querySelector('.lang-placeholder-email').placeholder = placeholders[language][1];
        document.querySelector('.lang-placeholder-message').placeholder = placeholders[language][2];
        renderContent();
    }
    setLanguage(localStorage.getItem('portfolio-lang') || 'en');
    document.getElementById('lang-toggle').addEventListener('click', () => setLanguage(html.lang === 'en' ? 'ar' : 'en'));
});
