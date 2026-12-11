/* Public starter content and merge helpers; the database is authoritative on Netlify. */
(() => {
  const starter = {
    profile: {
      name: { en: 'Younes Al-Himyari', ar: 'يونس الحميري' },
      role: { en: 'Flutter Developer | Backend & API Developer', ar: 'مطور فلاتر | مطور واجهات خلفية و API' },
      intro: { en: 'Passionate about building mobile applications and transforming ideas into real, functional digital products. Skilled in mobile development and backend integration.', ar: 'شغوف ببناء تطبيقات الهاتف المحمول وتحويل الأفكار إلى منتجات رقمية حقيقية وعملية. أمتلك مهارات في تطوير الهواتف الذكية وتكامل الواجهات الخلفية.' },
      image: 'assets/profile.jpg', nameVisible: true, roleVisible: true, introVisible: true, imageVisible: true, actionsVisible: true, greetingVisible: true
    },
    visibility: { home: true, about: true, skills: true, projects: true, experience: true, services: true, objective: true, contact: true, footer: true },
    about: {
      paragraphs: [
        { en: 'I am a Flutter developer focused on building scalable and practical mobile applications. I specialize in Flutter development along with backend systems using PHP and APIs with MySQL integration.', ar: 'أنا مطور فلاتر أركز على بناء تطبيقات هاتف محمولة قابلة للتوسع وعملية. أتخصص في تطوير فلاتر جنباً إلى جنب مع أنظمة الواجهات الخلفية باستخدام PHP وتكامل واجهات برمجة التطبيقات مع MySQL.', visible: true },
        { en: 'I enjoy solving complex problems, designing clean user interfaces, and continuously improving my technical skills through real-world projects. My main focus is delivering efficient, user-friendly applications that combine strong functionality with modern design.', ar: 'أستمتع بحل المشكلات المعقدة، وتصميم واجهات مستخدم نظيفة، وتحسين مهاراتي التقنية باستمرار من خلال مشاريع حقيقية. هدفي تقديم تطبيقات فعالة وسهلة الاستخدام تجمع بين الأداء القوي والتصميم الحديث.', visible: true }
      ],
      stats: [
        { value: 'Flutter', en: 'Mobile App', ar: 'تطبيقات المحمول', visible: true },
        { value: 'PHP & MySQL', en: 'Backend', ar: 'الواجهات الخلفية', visible: true },
        { value: 'REST API', en: 'Integration', ar: 'التكامل والربط', visible: true }
      ]
    },
    skills: [
      { name: 'Flutter', icon: 'fa-solid fa-mobile-screen', color: '#a6b9a7', visible: true },
      { name: 'Dart', icon: 'fa-solid fa-code', color: '#91aaa9', visible: true },
      { name: 'PHP', icon: 'fa-brands fa-php', color: '#aaa2b2', visible: true },
      { name: 'MySQL', icon: 'fa-solid fa-database', color: '#9eafb1', visible: true },
      { name: 'REST APIs', icon: 'fa-solid fa-network-wired', color: '#9fb69d', visible: true },
      { name: 'UI/UX Design', icon: 'fa-solid fa-pen-nib', color: '#c0a6a0', visible: true },
      { name: 'Git & GitHub', icon: 'fa-brands fa-github', color: '#aeb8aa', visible: true },
      { name: 'Firebase', icon: 'fa-solid fa-fire', color: '#c6aa72', learning: true, visible: true }
    ],
    projects: [
      { featured: true, title: { en: 'Beniath Project', ar: 'مشروع بنيان' }, description: { en: 'A full-featured e-commerce platform focused on building materials and furniture. It is a complete real-world system combining a Flutter frontend with a PHP backend and database integration.', ar: 'منصة تجارة إلكترونية متكاملة تركز على مواد البناء والأثاث. نظام حقيقي متكامل يجمع بين واجهة أمامية بفلاتر وواجهة خلفية بـ PHP وتكامل مع قاعدة البيانات.' }, image: 'assets/project_beniath.png', tags: 'Flutter, PHP, MySQL, Maps, REST API', features: { en: 'Product display system|Buying and selling functionality|Order management system|Payment integration|Delivery tracking with map system|Chat system between users|Admin panel for managing products & orders', ar: 'نظام عرض المنتجات|وظائف البيع والشراء|نظام إدارة الطلبات|تكامل بوابات الدفع|تتبع التوصيل باستخدام الخرائط|نظام محادثة بين المستخدمين|لوحة تحكم لإدارة المنتجات والطلبات' }, visible: true, titleVisible: true, imageVisible: true, descriptionVisible: true, tagsVisible: true, featuresVisible: true },
      { featured: false, title: { en: 'Additional Practice Projects', ar: 'مشاريع تدريبية إضافية' }, description: { en: 'Small experimental Flutter applications built to improve UI design, API integration, and problem-solving skills.', ar: 'تطبيقات فلاتر تجريبية صغيرة تم بناؤها لتحسين تصميم واجهة المستخدم، وتكامل واجهات برمجة التطبيقات، ومهارات حل المشكلات.' }, image: 'assets/project_practice.png', tags: 'UI/UX, Dart, Animation', features: { en: '', ar: '' }, visible: true, titleVisible: true, imageVisible: true, descriptionVisible: true, tagsVisible: true, featuresVisible: true }
    ],
    experience: [{ role: { en: 'Independent Flutter Developer', ar: 'مطور فلاتر مستقل' }, organization: { en: 'Self-Employed', ar: 'عمل حر' }, bullets: { en: 'Built multiple real-world projects using Flutter, PHP, and MySQL.|Developed full-stack applications with robust API integration.|Designed and implemented clean, modern UI/UX interfaces.|Managed backend logic and scalable database structures.', ar: 'بناء عدة مشاريع حقيقية باستخدام فلاتر، PHP، وMySQL.|تطوير تطبيقات متكاملة مع تكامل قوي لواجهات برمجة التطبيقات.|تصميم وتنفيذ واجهات مستخدم نظيفة وحديثة.|إدارة المنطق الخلفي وهياكل قواعد البيانات القابلة للتوسع.' }, visible: true, roleVisible: true, organizationVisible: true, bulletsVisible: true }],
    services: [
      { icon: 'fas fa-mobile-alt', title: { en: 'Flutter App Development', ar: 'تطوير تطبيقات فلاتر' }, description: { en: 'High-performance cross-platform mobile apps for iOS and Android.', ar: 'تطبيقات محمولة عالية الأداء لنظامي iOS وAndroid.' }, visible: true, iconVisible: true, titleVisible: true, descriptionVisible: true },
      { icon: 'fas fa-server', title: { en: 'Backend Development', ar: 'تطوير الواجهات الخلفية' }, description: { en: 'Robust and scalable backend systems using PHP and MySQL.', ar: 'أنظمة واجهات خلفية قوية وقابلة للتوسع باستخدام PHP وMySQL.' }, visible: true, iconVisible: true, titleVisible: true, descriptionVisible: true },
      { icon: 'fas fa-plug', title: { en: 'API Integration', ar: 'تكامل واجهات برمجة التطبيقات' }, description: { en: 'Development and integration of seamless RESTful APIs.', ar: 'تطوير وتكامل واجهات برمجة تطبيقات RESTful سلسة.' }, visible: true, iconVisible: true, titleVisible: true, descriptionVisible: true },
      { icon: 'fas fa-palette', title: { en: 'UI/UX Design', ar: 'تصميم واجهات المستخدم' }, description: { en: 'Modern, responsive, and user-friendly mobile interfaces.', ar: 'واجهات هاتف محمولة حديثة ومتجاوبة وسهلة الاستخدام.' }, visible: true, iconVisible: true, titleVisible: true, descriptionVisible: true }
    ],
    objective: { en: 'To grow as a professional Flutter developer by building real-world, scalable applications and contributing to impactful digital solutions that benefit users and solve practical problems.', ar: 'النمو كمطور فلاتر محترف من خلال بناء تطبيقات حقيقية وقابلة للتوسع والمساهمة في حلول رقمية مؤثرة تفيد المستخدمين وتحل المشاكل العملية.' },
    contact: { email: 'younes200082@gmail.com', github: 'https://github.com/2yf1', instagram: 'https://www.instagram.com/2yf1_', whatsapp: 'https://wa.me/967777695215', emailVisible: true, socialsVisible: true, formVisible: true, titleVisible: true, introVisible: true },
    labels: {
      greeting: { en: "Hello, I'm", ar: 'مرحباً، أنا' }, viewProjects: { en: 'View Projects', ar: 'شاهد المشاريع' }, contactMe: { en: 'Contact Me', ar: 'تواصل معي' },
      nav: { about: { en: 'About', ar: 'نبذة عني' }, skills: { en: 'Skills', ar: 'المهارات' }, projects: { en: 'Projects', ar: 'المشاريع' }, experience: { en: 'Experience', ar: 'الخبرات' }, services: { en: 'Services', ar: 'الخدمات' }, contact: { en: 'Contact', ar: 'تواصل' } },
      headings: { about: { en: 'About Me', ar: 'نبذة عني' }, skills: { en: 'My Skills', ar: 'مهاراتي' }, projects: { en: 'Featured Projects', ar: 'المشاريع المميزة' }, experience: { en: 'Experience', ar: 'الخبرات' }, services: { en: 'Services', ar: 'الخدمات' }, objective: { en: 'Career Objective', ar: 'الهدف المهني' }, contact: { en: 'Get In Touch', ar: 'تواصل معي' }, featured: { en: 'Main Highlighted Project', ar: 'المشروع الرئيسي' } },
      contactTitle: { en: "Let's build something great together.", ar: 'دعنا نبني شيئاً رائعاً معاً.' },
      contactIntro: { en: "I'm currently available for new projects and collaborations. Whether you have an idea for an app or need backend integration, I'd love to hear from you.", ar: 'أنا متاح حالياً لمشاريع وتعاونات جديدة. سواء كان لديك فكرة لتطبيق أو تحتاج إلى تكامل واجهات خلفية، يسعدني أن أسمع منك.' },
      sendMessage: { en: 'Send Message', ar: 'إرسال الرسالة' }
    }
  };
  window.PortfolioContent = {
    storageKey: 'portfolio-content-v1',
    defaults: starter,
    read() {
      try {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? this.merge(starter, JSON.parse(saved)) : structuredClone(starter);
      } catch (error) {
        console.warn('Could not read saved portfolio content; using defaults.', error);
        return structuredClone(starter);
      }
    },
    merge(base, saved) {
      if (Array.isArray(base)) return Array.isArray(saved) ? saved.map((item, index) => index < base.length ? this.merge(base[index], item) : item) : structuredClone(base);
      if (base && typeof base === 'object') {
        const result = {};
        Object.keys(base).forEach(key => result[key] = key in (saved || {}) ? this.merge(base[key], saved[key]) : structuredClone(base[key]));
        return result;
      }
      return saved === undefined ? base : saved;
    },
    write(data) { localStorage.setItem(this.storageKey, JSON.stringify(data)); }
  };
})();
