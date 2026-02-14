/* ============================================
   GLOBAL JS — DynamicATR Grid
   Shared behavior across all 4 pages
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initActivePageNav();
    initReveal();
    initScrollProgress();
    initPageTransition();
    if (document.getElementById('particles')) initParticles();
});

/* ============================================
   NAVBAR — Scroll hide/show
   ============================================ */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    let lastScroll = 0;

    function update() {
        const sy = window.scrollY;

        // Add scrolled class after 50px
        navbar.classList.toggle('scrolled', sy > 50);

        // Hide on scroll down, show on scroll up
        if (sy > 200 && sy > lastScroll) {
            navbar.classList.add('hidden');
        } else {
            navbar.classList.remove('hidden');
        }
        lastScroll = sy;
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
}

/* ============================================
   MOBILE MENU — Hamburger toggle
   ============================================ */
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    window.addEventListener('scroll', () => {
        if (mobileMenu.classList.contains('active')) {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }, { passive: true });
}

/* ============================================
   ACTIVE PAGE NAV — Highlight current page link
   ============================================ */
function initActivePageNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-links a, .mobile-menu a');

    links.forEach(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#')) return;
        const linkPage = href.split('#')[0];
        if (linkPage === path || (path === '' && linkPage === 'index.html')) {
            link.classList.add('nav-page-active');
        }
    });
}

/* ============================================
   REVEAL — IntersectionObserver for .reveal
   ============================================ */
function initReveal() {
    const selectors = '.reveal, .reveal-left, .reveal-right, .reveal-scale';
    const elements = document.querySelectorAll(selectors);
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.delay) || 0;
                if (delay > 0) {
                    entry.target.style.setProperty('--reveal-delay', delay);
                }
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => observer.observe(el));
}

/* ============================================
   SCROLL PROGRESS — Top bar
   ============================================ */
function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    document.body.appendChild(bar);

    window.addEventListener('scroll', () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docH > 0 ? (window.scrollY / docH) * 100 : 0;
        bar.style.width = progress + '%';
    }, { passive: true });
}

/* ============================================
   PAGE TRANSITION — Fade-in on load
   ============================================ */
function initPageTransition() {
    document.body.classList.add('page-enter');
    requestAnimationFrame(() => {
        document.body.classList.add('page-enter-active');
        document.body.addEventListener('transitionend', () => {
            document.body.classList.remove('page-enter', 'page-enter-active');
        }, { once: true });
    });
}

/* ============================================
   PARTICLES — Optional floating particles
   Only runs if #particles container exists
   ============================================ */
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;

    const count = window.innerWidth < 900 ? 15 : 30;
    const colors = ['#6366f1', '#818cf8', '#a855f7', '#10b981', '#06b6d4'];

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 10 + 8) + 's';
        particle.style.animationDelay = (Math.random() * 10) + 's';

        const size = (Math.random() * 4 + 2) + 'px';
        particle.style.width = size;
        particle.style.height = size;
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];

        container.appendChild(particle);
    }
}
