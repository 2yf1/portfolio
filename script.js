document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    let data = window.PortfolioContent.read();
    const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    const bi = value => `<span class="en">${esc(value?.en || '')}</span><span class="ar">${esc(value?.ar || '')}</span>`;
    const lang = () => html.lang === 'ar' ? 'ar' : 'en';
    const safeImage = value => /^(https:\/\/|assets\/|\.\/|data:image\/(png|jpeg|jpg|webp);base64,)/i.test(String(value || '')) ? String(value) : '';
    const safeLink = value => /^https:\/\//i.test(String(value || '')) ? String(value) : '#';
    function prepareImageSkeletons() {
        document.querySelectorAll('.hero-image-wrapper img,.project-image img,.card-img img').forEach(image => {
            const holder = image.parentElement;
            const finish = () => holder.classList.remove('image-loading');
            if (image.complete) finish();
            else {
                holder.classList.add('image-loading');
                image.addEventListener('load', finish, { once: true });
                image.addEventListener('error', finish, { once: true });
            }
        });
    }

    // Render published content only after its database snapshot is ready.
    function renderContent() {
        document.querySelectorAll('#year, #year-ar').forEach(el => el.textContent = new Date().getFullYear());
        const visibility = data.visibility || {};
        const isVisible = value => value !== false;
        const showSection = key => isVisible(visibility[key]);
        const labels = data.labels;
        const currentLanguage = lang();
        const title = data.profile.siteTitle?.[currentLanguage] || data.profile.name[currentLanguage];
        document.title = title;
        const description = document.querySelector('meta[name="description"]');
        if (description) description.content = data.profile.siteDescription?.[lang()] || '';
        const logo = document.querySelector('.logo');
        const brand = labels.brand || { en: 'Portfolio', ar: 'معرض الأعمال' };
        if (logo) logo.innerHTML = `<span class="en">${esc(brand.en)}<span>.</span></span><span class="ar">${esc(brand.ar)}<span>.</span></span>`;
        const placeholders = labels.formPlaceholders || {};
        [['.lang-placeholder-name', placeholders.name], ['.lang-placeholder-email', placeholders.email], ['.lang-placeholder-message', placeholders.message]].forEach(([selector, value]) => {
            const input = document.querySelector(selector);
            if (input) input.placeholder = value?.[currentLanguage] || '';
        });
        const sectionIds = { home: 'home', about: 'about', skills: 'skills', projects: 'projects', objective: 'objective', contact: 'contact', footer: 'footer' };
        Object.entries(sectionIds).forEach(([key, id]) => { const section = document.getElementById(id); if (section) section.hidden = !showSection(key); });
        const experienceCol = document.querySelector('.experience-col');
        const servicesCol = document.querySelector('.services-col');
        const experienceItems = (data.experience || []).filter(item => isVisible(item.visible));
        const serviceItems = (data.services || []).filter(item => isVisible(item.visible));
        experienceCol.hidden = !showSection('experience') || !experienceItems.length;
        servicesCol.hidden = !showSection('services') || !serviceItems.length;
        document.querySelector('.exp-services').hidden = experienceCol.hidden && servicesCol.hidden;
        document.querySelector('.greeting').innerHTML = bi(labels.greeting);
        document.querySelector('.greeting').hidden = data.profile.greetingVisible === false;
        const navLabels = labels.nav;
        const navKeys = { '#about': 'about', '#skills': 'skills', '#projects': 'projects', '#experience': 'experience', '#services': 'services', '#contact': 'contact' };
        document.querySelectorAll('.nav-link, .mobile-link').forEach(link => { const key = navKeys[link.getAttribute('href')]; if (key) { link.innerHTML = bi(navLabels[key]); link.closest('li').hidden = !showSection(key); } });
        const headingNodes = { '.about .section-header h2': labels.headings.about, '.skills .section-header h2': labels.headings.skills, '.projects .section-header h2': labels.headings.projects, '.experience-col .section-header h2': labels.headings.experience, '.services-col .section-header h2': labels.headings.services, '.objective-box h2': labels.headings.objective, '.contact .section-header h2': labels.headings.contact };
        Object.entries(headingNodes).forEach(([selector, value]) => { const node = document.querySelector(selector); if (node) node.innerHTML = bi(value); });
        document.querySelector('.hero-title').innerHTML = bi(data.profile.name);
        document.querySelector('.hero-title').hidden = data.profile.nameVisible === false;
        const role = data.profile.role;
        document.querySelector('.hero-subtitle').innerHTML = `<span class="gradient-text">${esc(role[lang()].split('|')[0].trim())}</span><span class="en">${esc(role.en.includes('|') ? ` | ${role.en.split('|').slice(1).join('|').trim()}` : '')}</span><span class="ar">${esc(role.ar.includes('|') ? ` | ${role.ar.split('|').slice(1).join('|').trim()}` : '')}</span>`;
        document.querySelector('.hero-subtitle').hidden = data.profile.roleVisible === false;
        document.querySelector('.hero-desc').innerHTML = bi(data.profile.intro);
        document.querySelector('.hero-desc').hidden = data.profile.introVisible === false;
        const heroButtons = document.querySelectorAll('.hero-btns .btn');
        if (heroButtons[0]) heroButtons[0].innerHTML = bi(labels.viewProjects);
        if (heroButtons[1]) heroButtons[1].innerHTML = bi(labels.contactMe);
        document.querySelector('.hero-btns').hidden = data.profile.actionsVisible === false;
        document.querySelector('.hero-image-section').hidden = data.profile.imageVisible === false;
        const profile = document.querySelector('.hero-profile-img');
        profile.src = safeImage(data.profile.image) || 'assets/profile.jpg';
        profile.alt = data.profile.name[lang()];
        profile.loading = 'eager'; profile.fetchPriority = 'high'; profile.decoding = 'async';

        const about = document.querySelector('.about-text');
        const paragraphs = (data.about.paragraphs || []).filter(item => isVisible(item.visible));
        const stats = (data.about.stats || []).filter(item => isVisible(item.visible));
        about.innerHTML = `<div class="en">${paragraphs.map(p => `<p>${esc(p.en)}</p>`).join('')}</div><div class="ar">${paragraphs.map(p => `<p>${esc(p.ar)}</p>`).join('')}</div><div class="stats">${stats.map(s => `<div class="stat-item"><span class="stat-num">${esc(s.value)}</span><span class="stat-label">${bi({ en: s.en, ar: s.ar })}</span></div>`).join('')}</div>`;
        about.querySelectorAll(':scope > .en, :scope > .ar').forEach(node => node.hidden = !paragraphs.length);
        about.querySelector('.stats').hidden = !stats.length;
        document.querySelector('.about').hidden = !showSection('about') || (!paragraphs.length && !stats.length);

        const skills = (data.skills || []).filter(skill => isVisible(skill.visible));
        document.querySelector('.skills-grid').innerHTML = skills.map(skill => `<div class="skill-card reveal"><i class="${esc(skill.icon)}" style="color:var(--accent-blue)"></i><h3 class="theme-adaptive-text">${bi({ en: skill.name, ar: skill.nameAr || skill.name })}${skill.learning ? ` <span class="badge"><span class="en">Learning</span><span class="ar">قيد التعلم</span></span>` : ''}</h3></div>`).join('');
        document.querySelector('.skills').hidden = !showSection('skills') || !skills.length;
        const projects = (data.projects || []).filter(project => isVisible(project.visible));
        const featured = projects.find(project => project.featured) || projects[0];
        const regular = projects.filter(project => project !== featured);
        const featuredWrap = document.querySelector('.project-showcase');
        featuredWrap.hidden = !featured;
        featuredWrap.classList.toggle('no-image', Boolean(featured && featured.imageVisible === false));
        const tagsMarkup = project => (project.tags || '').split(',').filter(Boolean).map(tag => `<span>${esc(tag.trim())}</span>`).join('');
        const featureMarkup = (project, language) => (project.features?.[language] || '').split('|').filter(Boolean).map(item => `<li><i class="fas fa-check-circle"></i>${esc(item)}</li>`).join('');
        if (featured) {
            const hasFeatures = Boolean((featured.features?.en || featured.features?.ar || '').trim());
            featuredWrap.innerHTML = `<div class="project-image" ${featured.imageVisible === false ? 'hidden' : ''}><img src="${esc(safeImage(featured.image))}" alt="${esc(featured.title[lang()])}" loading="lazy" decoding="async"></div><div class="project-info"><div class="project-header"><span class="project-type">${bi(labels.headings.featured)}</span><h3 ${featured.titleVisible === false ? 'hidden' : ''}>${bi(featured.title)}</h3></div><div class="project-desc" ${featured.descriptionVisible === false ? 'hidden' : ''}><p class="en">${esc(featured.description.en)}</p><p class="ar">${esc(featured.description.ar)}</p></div><ul class="feature-list en" ${featured.featuresVisible === false || !hasFeatures ? 'hidden' : ''}>${featureMarkup(featured, 'en')}</ul><ul class="feature-list ar" ${featured.featuresVisible === false || !hasFeatures ? 'hidden' : ''}>${featureMarkup(featured, 'ar')}</ul><div class="project-tags" ${featured.tagsVisible === false || !featured.tags ? 'hidden' : ''}>${tagsMarkup(featured)}</div></div>`;
        }
        document.querySelector('.projects-grid').innerHTML = regular.map(project => `<article class="project-card reveal"><div class="card-img" ${project.imageVisible === false ? 'hidden' : ''}><img src="${esc(safeImage(project.image))}" alt="${esc(project.title[lang()])}" loading="lazy" decoding="async"></div><div class="card-content"><h3 ${project.titleVisible === false ? 'hidden' : ''}>${bi(project.title)}</h3><p ${project.descriptionVisible === false ? 'hidden' : ''}>${bi(project.description)}</p><ul class="feature-list en" ${project.featuresVisible === false || !(project.features?.en || project.features?.ar) ? 'hidden' : ''}>${featureMarkup(project, 'en')}</ul><ul class="feature-list ar" ${project.featuresVisible === false || !(project.features?.en || project.features?.ar) ? 'hidden' : ''}>${featureMarkup(project, 'ar')}</ul><div class="project-tags" ${project.tagsVisible === false || !project.tags ? 'hidden' : ''}>${tagsMarkup(project)}</div></div></article>`).join('');
        document.querySelector('.projects').hidden = !showSection('projects') || !projects.length;
        document.querySelector('.timeline').innerHTML = experienceItems.map(item => `<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><h4 ${item.roleVisible === false ? 'hidden' : ''}>${bi(item.role)}</h4><p ${item.organizationVisible === false ? 'hidden' : ''}>${bi(item.organization)}</p><ul class="en" ${item.bulletsVisible === false ? 'hidden' : ''}>${(item.bullets.en || '').split('|').filter(Boolean).map(text => `<li>${esc(text)}</li>`).join('')}</ul><ul class="ar" ${item.bulletsVisible === false ? 'hidden' : ''}>${(item.bullets.ar || '').split('|').filter(Boolean).map(text => `<li>${esc(text)}</li>`).join('')}</ul></div></div>`).join('');
        document.querySelector('.services-grid').innerHTML = serviceItems.map(service => `<article class="service-card"><i class="${esc(service.icon)}" ${service.iconVisible === false ? 'hidden' : ''}></i><h4 ${service.titleVisible === false ? 'hidden' : ''}>${bi(service.title)}</h4><p ${service.descriptionVisible === false ? 'hidden' : ''}>${bi(service.description)}</p></article>`).join('');
        document.querySelector('.objective-box').querySelectorAll('p').forEach(p => p.remove());
        document.querySelector('.objective-box').insertAdjacentHTML('beforeend', `<p>${bi(data.objective)}</p>`);
        document.querySelector('.contact-info h3').innerHTML = bi(labels.contactTitle);
        document.querySelector('.contact-info h3').hidden = data.contact.titleVisible === false;
        const contactParagraphs = document.querySelectorAll('.contact-info > p');
        if (contactParagraphs[0]) { contactParagraphs[0].innerHTML = bi(labels.contactIntro); contactParagraphs[0].hidden = data.contact.introVisible === false; }
        document.querySelector('.contact-email').hidden = data.contact.emailVisible === false;
        document.querySelector('.social-links').hidden = data.contact.socialsVisible === false;
        document.querySelector('.contact-form').hidden = data.contact.formVisible === false;
        document.querySelector('.contact').hidden = !showSection('contact') || (data.contact.titleVisible === false && data.contact.introVisible === false && data.contact.emailVisible === false && data.contact.socialsVisible === false && data.contact.formVisible === false);
        document.querySelector('#submitBtn').innerHTML = `<span class="en">${esc(labels.sendMessage.en)} <i class="fas fa-paper-plane"></i></span><span class="ar">${esc(labels.sendMessage.ar)} <i class="fas fa-paper-plane" style="transform:scaleX(-1)"></i></span>`;
        const footerText = locale => String(labels.footer?.[locale] || '© {year} {name}')
            .replaceAll('{year}', String(new Date().getFullYear()))
            .replaceAll('{name}', data.profile.name?.[locale] || '');
        document.querySelector('.footer-content p').innerHTML = bi({ en: footerText('en'), ar: footerText('ar') });
        const subject = document.querySelector('.contact-form input[name="_subject"]');
        if (subject) subject.value = labels.contactSubject?.[currentLanguage] || 'New message from Portfolio';
        const emailLink = document.querySelector('.contact-email a');
        emailLink.textContent = data.contact.email; emailLink.href = `mailto:${data.contact.email}`;
        const socials = document.querySelectorAll('.social-links a');
        socials[0].href = safeLink(data.contact.github); socials[1].href = safeLink(data.contact.instagram); socials[2].href = safeLink(data.contact.whatsapp);
        prepareImageSkeletons();
        observeReveals();
        document.dispatchEvent(new CustomEvent('portfolio:content-rendered'));
    }
    let contentReady = false;
    let publishedUpdatedAt = null;
    let refreshRequest = null;
    let realtimeSocket = null;
    let realtimeConfig = null;
    let realtimeRetry = 0;
    let realtimeHeartbeat = null;
    let realtimeReconnect = null;
    let fallbackRefresh = null;
    let realtimeJoined = false;
    let realtimeRef = 1;

    function applyPublishedContent(result) {
        if (!result?.content) return false;
        if (result.updatedAt && result.updatedAt === publishedUpdatedAt) return false;
        const next = window.PortfolioContent.merge(window.PortfolioContent.defaults, result.content);
        const nextSerialized = JSON.stringify(next);
        const currentSerialized = JSON.stringify(data);
        publishedUpdatedAt = result.updatedAt || publishedUpdatedAt;
        if (nextSerialized === currentSerialized) return false;
        data = next;
        if (contentReady) renderContent();
        return true;
    }

    async function refreshPublishedContent(signal) {
        if (refreshRequest) return refreshRequest;
        refreshRequest = fetch('/api/admin?action=content', { cache: 'no-store', signal })
            .then(response => response.ok ? response.json() : null)
            .then(result => { if (result) applyPublishedContent(result); return result; })
            .catch(() => null)
            .finally(() => { refreshRequest = null; });
        return refreshRequest;
    }

    function startFallbackRefresh() {
        if (fallbackRefresh) return;
        fallbackRefresh = setInterval(() => {
            if (document.visibilityState === 'visible') refreshPublishedContent();
        }, 20000);
    }

    function stopRealtimeTimers() {
        clearInterval(realtimeHeartbeat); realtimeHeartbeat = null;
        clearTimeout(realtimeReconnect); realtimeReconnect = null;
    }

    function connectRealtime(config) {
        if (!('WebSocket' in window) || !config?.configured || !config.supabaseUrl || !config.anonKey) {
            startFallbackRefresh();
            return;
        }
        if (realtimeSocket && [WebSocket.CONNECTING, WebSocket.OPEN].includes(realtimeSocket.readyState)) return;
        const url = new URL('/realtime/v1/websocket', config.supabaseUrl);
        url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
        url.searchParams.set('apikey', config.anonKey);
        url.searchParams.set('vsn', '1.0.0');
        const socket = new WebSocket(url);
        const topic = 'realtime:portfolio-content';
        realtimeSocket = socket;
        realtimeJoined = false;
        socket.addEventListener('open', () => {
            const ref = String(realtimeRef++);
            socket.send(JSON.stringify({
                topic,
                event: 'phx_join',
                ref,
                payload: {
                    config: {
                        broadcast: { ack: false, self: false },
                        presence: { key: '' },
                        postgres_changes: [{ event: '*', schema: 'public', table: 'portfolio_content', filter: 'id=eq.main' }]
                    },
                    access_token: config.anonKey,
                    version: '1.0.0'
                }
            }));
        });
        socket.addEventListener('message', event => {
            let message;
            try { message = JSON.parse(event.data); } catch { return; }
            if (message.event === 'phx_reply' && message.payload?.status === 'ok' && !realtimeJoined) {
                realtimeJoined = true;
                realtimeRetry = 0;
                clearInterval(fallbackRefresh); fallbackRefresh = null;
                refreshPublishedContent();
                realtimeHeartbeat = setInterval(() => {
                    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(realtimeRef++) }));
                }, 25000);
            }
            if (message.event === 'postgres_changes' && message.topic === topic) refreshPublishedContent();
            if (message.event === 'phx_error' || (message.event === 'phx_reply' && message.payload?.status === 'error')) socket.close();
        });
        socket.addEventListener('error', () => socket.close());
        socket.addEventListener('close', () => {
            stopRealtimeTimers();
            realtimeJoined = false;
            if (realtimeSocket === socket) realtimeSocket = null;
            startFallbackRefresh();
            if (document.visibilityState === 'visible') {
                const delay = Math.min(30000, 1000 * (2 ** Math.min(realtimeRetry++, 5)));
                realtimeReconnect = setTimeout(() => connectRealtime(config), delay);
            }
        });
    }

    async function hydratePublishedContent() {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        try { await refreshPublishedContent(controller.signal); }
        finally {
            clearTimeout(timeout);
            contentReady = true;
            renderContent();
            const skeleton = document.getElementById('site-loading');
            html.classList.remove('portfolio-loading');
            if (skeleton) {
                skeleton.classList.add('site-loading-leaving');
                setTimeout(() => skeleton.remove(), 240);
            }
            fetch('/api/admin?action=live-config', { cache: 'no-store' })
                .then(response => response.ok ? response.json() : null)
                .then(config => { realtimeConfig = config; if (config?.configured) connectRealtime(config); })
                .catch(startFallbackRefresh);
        }
    }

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
        sections.forEach(section => { if (!section.hidden && window.scrollY >= section.offsetTop - 200) current = section.id; });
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

    function setLanguage(language) {
        html.lang = language; html.dir = language === 'ar' ? 'rtl' : 'ltr';
        localStorage.setItem('portfolio-lang', language);
        if (contentReady) renderContent();
    }
    setLanguage(localStorage.getItem('portfolio-lang') || 'en');
    document.getElementById('lang-toggle').addEventListener('click', () => setLanguage(html.lang === 'en' ? 'ar' : 'en'));
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        refreshPublishedContent();
        if (realtimeConfig?.configured && !realtimeSocket) connectRealtime(realtimeConfig);
    });
    hydratePublishedContent();
});
