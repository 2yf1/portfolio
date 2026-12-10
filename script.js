document.addEventListener('DOMContentLoaded', () => {
    // 1. Update Copyright Year
    const yearElements = document.querySelectorAll('#year, #year-ar');
    yearElements.forEach(el => {
        if (el) el.textContent = new Date().getFullYear();
    });

    // 2. Mobile Menu Toggle
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenu = document.getElementById('close-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    hamburger.addEventListener('click', () => {
        mobileMenu.classList.add('active');
    });

    closeMenu.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
        });
    });

    // 3. Navbar Scroll Effect & Active Link Highlight
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Add background to navbar on scroll
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link highlighting
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 4. Scroll Reveal Animations (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // 5. Contact Form Submission (Using Formsubmit.co)
    const contactForm = document.getElementById('contactForm');
    const statusMsg = document.getElementById('statusMsg');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = document.getElementById('submitBtn');
            const originalHTML = btn.innerHTML;

            const isArabic = document.documentElement.lang === 'ar';

            // Show loading state
            btn.innerHTML = isArabic ? 'جاري الإرسال... <i class="fas fa-spinner fa-spin"></i>' : 'Sending... <i class="fas fa-spinner fa-spin"></i>';
            btn.disabled = true;
            
            if (statusMsg) {
                statusMsg.textContent = '';
                statusMsg.style.marginTop = '15px';
                statusMsg.style.textAlign = 'center';
                statusMsg.style.fontWeight = '500';
            }

            const formData = new FormData(contactForm);

            fetch("https://formsubmit.co/ajax/younes200082@gmail.com", {
                method: "POST",
                body: formData
            })
                .then(response => response.json())
                .then(data => {
                    if (isArabic) {
                        btn.innerHTML = 'تم الإرسال بنجاح! <i class="fas fa-check"></i>';
                        if (statusMsg) {
                            statusMsg.textContent = 'تم إرسال رسالتك بنجاح. سأتواصل معك قريباً!';
                            statusMsg.style.color = '#10B981'; // Green
                        }
                    } else {
                        btn.innerHTML = 'Message Sent! <i class="fas fa-check"></i>';
                        if (statusMsg) {
                            statusMsg.textContent = 'Your message has been sent successfully. I will contact you soon!';
                            statusMsg.style.color = '#10B981';
                        }
                    }

                    btn.style.background = 'var(--accent-cyan)';

                    setTimeout(() => {
                        contactForm.reset();
                        btn.innerHTML = originalHTML;
                        btn.style.background = '';
                        btn.disabled = false;
                        if (statusMsg) statusMsg.textContent = '';
                    }, 5000);
                })
                .catch(error => {
                    if (isArabic) {
                        btn.innerHTML = 'حدث خطأ! <i class="fas fa-times"></i>';
                        if (statusMsg) {
                            statusMsg.textContent = 'حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى.';
                            statusMsg.style.color = '#F43F5E'; // Red
                        }
                    } else {
                        btn.innerHTML = 'Error! <i class="fas fa-times"></i>';
                        if (statusMsg) {
                            statusMsg.textContent = 'An error occurred while sending. Please try again.';
                            statusMsg.style.color = '#F43F5E';
                        }
                    }
                    btn.style.background = '#F43F5E';

                    setTimeout(() => {
                        btn.innerHTML = originalHTML;
                        btn.style.background = '';
                        btn.disabled = false;
                        if (statusMsg) statusMsg.textContent = '';
                    }, 5000);
                });
        });
    }

    // 6. Theme Toggle Logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Check local storage for saved theme
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'light') {
        htmlElement.classList.add('light-theme');
    }

    themeToggleBtn.addEventListener('click', () => {
        htmlElement.classList.toggle('light-theme');
        if (htmlElement.classList.contains('light-theme')) {
            localStorage.setItem('portfolio-theme', 'light');
        } else {
            localStorage.setItem('portfolio-theme', 'dark');
        }
    });

    // 7. Language Toggle Logic
    const langToggleBtn = document.getElementById('lang-toggle');

    // Placeholders map
    const placeholders = {
        en: {
            name: "Your Name",
            email: "Your Email",
            message: "Your Message"
        },
        ar: {
            name: "الاسم",
            email: "البريد الإلكتروني",
            message: "رسالتك"
        }
    };

    function setLanguage(lang) {
        htmlElement.lang = lang;
        htmlElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        localStorage.setItem('portfolio-lang', lang);

        // Update form placeholders
        document.querySelector('.lang-placeholder-name').placeholder = placeholders[lang].name;
        document.querySelector('.lang-placeholder-email').placeholder = placeholders[lang].email;
        document.querySelector('.lang-placeholder-message').placeholder = placeholders[lang].message;
    }

    // Check local storage for saved language, default to 'en'
    const savedLang = localStorage.getItem('portfolio-lang') || 'en';
    setLanguage(savedLang);

    langToggleBtn.addEventListener('click', () => {
        const currentLang = htmlElement.lang;
        if (currentLang === 'en') {
            setLanguage('ar');
        } else {
            setLanguage('en');
        }
    });
});
