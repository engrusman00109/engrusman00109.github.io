document.addEventListener('DOMContentLoaded', () => {

    // ─── Year ─────────────────────────────────────────
    document.getElementById('year').textContent = new Date().getFullYear();

    // ─── Scroll Progress Bar ──────────────────────────
    const progressBar = document.getElementById('scroll-progress');
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const total = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (scrolled / total * 100) + '%';
    }, { passive: true });

    // ─── Header shrink on scroll ──────────────────────
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // ─── Custom Cursor ────────────────────────────────
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX; mouseY = e.clientY;
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    });

    // Smooth outline with lerp
    function animateCursor() {
        outlineX += (mouseX - outlineX) * 0.12;
        outlineY += (mouseY - outlineY) * 0.12;
        cursorOutline.style.left = outlineX + 'px';
        cursorOutline.style.top = outlineY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll('a, button, .btn, .exp-card-cell, .exp-nav-btn, .exp-page-pill, .skill-tags span, .project-card, .field-card, .field-competencies span, .about-highlight-card, .lightbox-trigger').forEach(el => {
        el.addEventListener('mouseenter', () => cursorOutline.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hovered'));
    });

    // ─── Mobile Nav ───────────────────────────────────
    const menuBtn = document.querySelector('.menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const navOverlay = document.querySelector('.nav-overlay');

    function toggleNav(open) {
        menuBtn.classList.toggle('open', open);
        mobileNav.classList.toggle('open', open);
        navOverlay.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    }

    menuBtn.addEventListener('click', () => toggleNav(!mobileNav.classList.contains('open')));
    navOverlay.addEventListener('click', () => toggleNav(false));
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleNav(false)));

    // ─── Active Nav on Scroll ─────────────────────────
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav a[href^="#"]');
    const sectionEls = document.querySelectorAll('section[id]');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navAnchors.forEach(a => {
                    a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
                });
            }
        });
    }, { threshold: 0.35 });

    sectionEls.forEach(s => navObserver.observe(s));

    // Check for PDF or Print generation mode
    const urlParams = new URLSearchParams(window.location.search);
    const isPdfMode = urlParams.has('pdf') || urlParams.has('print');
    if (isPdfMode) {
        document.documentElement.classList.add('pdf-mode');
        document.body.classList.add('pdf-mode');
    }

    // ─── View Mode Toggle (Technical Default, Plain English on Click) ───
    let currentMode = 'tech';

    function setViewMode(mode) {
        currentMode = mode;
        const isNT = mode === 'nt';
        document.body.classList.toggle('nt-mode', isNT);

        document.querySelectorAll('.vt-btn').forEach(btn => {
            const btnMode = btn.getAttribute('data-mode');
            if (btnMode === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    document.querySelectorAll('.vt-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const mode = btn.getAttribute('data-mode');
            if (mode) {
                setViewMode(mode);
            }
        });
    });

    // Always default to Technical view on load
    setViewMode('tech');

    // Keep welcome modal closed by default so visitors immediately land on Technical view
    const modeModal = document.getElementById('modeModalOverlay');
    function closeModeModal() {
        if (!modeModal) return;
        modeModal.classList.add('hidden');
        document.body.style.overflow = '';
    }
    if (modeModal) {
        closeModeModal();
    }

    if (modeModal) {
        modeModal.querySelectorAll('[data-select-mode]').forEach(card => {
            card.addEventListener('click', () => {
                const selectedMode = card.getAttribute('data-select-mode');
                if (selectedMode) {
                    setViewMode(selectedMode);
                    closeModeModal();
                }
            });
        });
    }

    // ─── Hero Role Display ───────────────────────────
    const roleEl = document.querySelector('.hero-role');
    if (roleEl && isPdfMode) {
        roleEl.textContent = 'Software Engineer & AI Researcher';
    }

    // ─── Experience Grid Pagination (9 per page) ──────
    const expCells = document.querySelectorAll('.experience-grid .exp-card-cell');
    const expPrevBtn = document.getElementById('exp-prev-btn');
    const expNextBtn = document.getElementById('exp-next-btn');
    const expPagePills = document.querySelectorAll('.exp-page-pill');
    const expPageRange = document.getElementById('exp-page-range');
    const expTotalCount = document.getElementById('exp-total-count');

    if (expCells.length) {
        const itemsPerPage = 9;
        const totalItems = expCells.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        let currentPage = 1;

        if (expTotalCount) expTotalCount.textContent = totalItems;

        function renderExpPage(page, shouldScroll) {
            currentPage = page;
            const start = (page - 1) * itemsPerPage;
            const end = Math.min(start + itemsPerPage, totalItems);

            expCells.forEach((cell, index) => {
                if (index >= start && index < end) {
                    cell.style.display = 'block';
                    setTimeout(() => {
                        cell.classList.add('visible');
                        cell.style.opacity = '1';
                        cell.style.transform = 'translateY(0)';
                    }, (index - start) * 35);
                } else {
                    cell.style.display = 'none';
                    cell.classList.remove('visible');
                    cell.style.opacity = '0';
                    cell.style.transform = 'translateY(16px)';
                    cell.classList.remove('is-expanded');
                }
            });

            if (expPageRange) {
                expPageRange.textContent = `${start + 1}–${end}`;
            }

            if (expPrevBtn) expPrevBtn.disabled = (currentPage === 1);
            if (expNextBtn) expNextBtn.disabled = (currentPage === totalPages);

            expPagePills.forEach(pill => {
                const pageNum = parseInt(pill.getAttribute('data-page'), 10);
                if (pageNum === currentPage) {
                    pill.classList.add('active');
                } else {
                    pill.classList.remove('active');
                }
            });

            if (shouldScroll) {
                const expSec = document.getElementById('experience');
                if (expSec) {
                    expSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        }

        if (isPdfMode) {
            // PDF Generation Mode: Display ALL 23 experiences simultaneously
            expCells.forEach(cell => {
                cell.style.display = 'flex';
                cell.style.opacity = '1';
                cell.style.transform = 'none';
                cell.classList.add('visible');
            });
            const expPagination = document.querySelector('.exp-pagination-container');
            if (expPagination) expPagination.style.display = 'none';
        } else {
            // Normal Browser View: Enable 9-item pagination
            if (expPrevBtn) {
                expPrevBtn.addEventListener('click', () => {
                    if (currentPage > 1) renderExpPage(currentPage - 1, true);
                });
            }
            if (expNextBtn) {
                expNextBtn.addEventListener('click', () => {
                    if (currentPage < totalPages) renderExpPage(currentPage + 1, true);
                });
            }
            expPagePills.forEach(pill => {
                pill.addEventListener('click', () => {
                    const page = parseInt(pill.getAttribute('data-page'), 10);
                    if (page && page !== currentPage) {
                        renderExpPage(page, true);
                    }
                });
            });

            // Tap/click to toggle expanded state on touch/mobile
            expCells.forEach(cell => {
                cell.addEventListener('click', (e) => {
                    if (e.target.tagName === 'A' || e.target.closest('a')) return;
                    const wasExpanded = cell.classList.contains('is-expanded');
                    expCells.forEach(c => {
                        if (c !== cell) c.classList.remove('is-expanded');
                    });
                    if (!wasExpanded) {
                        cell.classList.add('is-expanded');
                    } else {
                        cell.classList.remove('is-expanded');
                    }
                });
            });

            // Initialize Page 1
            renderExpPage(1, false);
        }

        // Print preparation: Show all 23 experiences on print
        window.addEventListener('beforeprint', () => {
            expCells.forEach(cell => {
                cell.style.display = 'flex';
                cell.style.opacity = '1';
                cell.style.transform = 'none';
            });
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        });

        window.addEventListener('afterprint', () => {
            if (!isPdfMode) renderExpPage(currentPage, false);
        });
    }

    // ─── Scroll Reveal ────────────────────────────────
    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 60);
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObserver.observe(el));

    // ─── Achievement Counter Animation ────────────────
    document.querySelectorAll('.achievement-content .highlight').forEach(el => {
        const text = el.textContent;
        const num = parseInt(text);
        if (isNaN(num)) return;
        const suffix = text.replace(String(num), '');
        el.textContent = '0' + suffix;

        const counterObserver = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            counterObserver.disconnect();
            let start = 0;
            const step = Math.ceil(num / 40);
            const interval = setInterval(() => {
                start = Math.min(start + step, num);
                el.textContent = start + suffix;
                if (start >= num) clearInterval(interval);
            }, 40);
        }, { threshold: 0.5 });
        counterObserver.observe(el);
    });

    // ─── Image Lightbox ───────────────────────────────
    const lightboxOverlay = document.getElementById('lightbox-overlay');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = lightboxOverlay.querySelector('.lightbox-close');

    document.querySelectorAll('.lightbox-trigger').forEach(el => {
        el.style.cursor = 'zoom-in';
        el.addEventListener('click', (e) => {
            const imgEl = el.tagName === 'IMG' ? el : el.querySelector('img');
            if (!imgEl) return;
            lightboxImg.src = imgEl.src;
            lightboxImg.alt = imgEl.alt;
            const caption = imgEl.getAttribute('data-caption') || imgEl.alt || '';
            if (lightboxCaption) {
                lightboxCaption.textContent = caption;
                lightboxCaption.style.display = caption ? 'block' : 'none';
            }
            lightboxOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeLightbox() {
        lightboxOverlay.classList.remove('active');
        document.body.style.overflow = '';
        lightboxImg.src = '';
        if (lightboxCaption) lightboxCaption.textContent = '';
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightboxOverlay.addEventListener('click', (e) => {
        if (e.target === lightboxOverlay || e.target === lightboxImg) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxOverlay.classList.contains('active')) closeLightbox();
    });

    // ─── Coursework & Transcript Modal ─────────────
    const courseworkModal = document.getElementById('coursework-modal');
    const openCourseworkBtn = document.getElementById('open-coursework-modal');
    const closeCourseworkBtn = document.getElementById('close-coursework-modal');

    function closeCoursework() {
        if (!courseworkModal) return;
        courseworkModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (openCourseworkBtn && courseworkModal) {
        openCourseworkBtn.addEventListener('click', (e) => {
            e.preventDefault();
            courseworkModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    if (closeCourseworkBtn) closeCourseworkBtn.addEventListener('click', closeCoursework);
    if (courseworkModal) {
        courseworkModal.addEventListener('click', (e) => {
            if (e.target === courseworkModal) closeCoursework();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && courseworkModal && courseworkModal.classList.contains('active')) {
            closeCoursework();
        }
    });

    // ─── Projects: Show 4 Initially + Category Filtering ──────────────────
    const projectCards = document.querySelectorAll('.case-study-feature-card');
    const filterButtons = document.querySelectorAll('.project-filter-btn');
    const projectsCountIndicator = document.getElementById('projectsCountIndicator');
    const toggleAllProjectsBtn = document.getElementById('toggleAllProjectsBtn');
    const toggleAllProjectsText = document.getElementById('toggleAllProjectsText');

    if (projectCards.length) {
        let currentFilter = 'all';
        let showAllProjects = false;
        const initialVisibleLimit = 4;
        const totalAllCount = projectCards.length;

        function updateProjectsView() {
            const matchingCards = [];
            projectCards.forEach(card => {
                const cat = card.getAttribute('data-category');
                if (currentFilter === 'all' || cat === currentFilter) {
                    matchingCards.push(card);
                } else {
                    card.classList.add('project-card-hidden');
                    card.style.display = 'none';
                }
            });

            let visibleCount = 0;
            matchingCards.forEach((card, idx) => {
                const shouldShow = (currentFilter !== 'all') || showAllProjects || (idx < initialVisibleLimit);
                if (shouldShow) {
                    card.classList.remove('project-card-hidden');
                    card.style.display = '';
                    card.classList.add('visible');
                    card.style.opacity = '1';
                    visibleCount++;
                } else {
                    card.classList.add('project-card-hidden');
                    card.style.display = 'none';
                }
            });

            if (toggleAllProjectsBtn) {
                if (currentFilter === 'all' && matchingCards.length > initialVisibleLimit) {
                    toggleAllProjectsBtn.style.display = 'inline-flex';
                    if (toggleAllProjectsText) {
                        toggleAllProjectsText.textContent = showAllProjects
                            ? `Show Fewer Projects (Top ${initialVisibleLimit})`
                            : `Click Here to See All Projects (${totalAllCount})`;
                    }
                } else {
                    toggleAllProjectsBtn.style.display = 'none';
                }
            }

            if (projectsCountIndicator) {
                if (currentFilter === 'all') {
                    projectsCountIndicator.innerHTML = `Showing <strong>${visibleCount}</strong> of <strong>${totalAllCount}</strong> Featured Projects`;
                } else {
                    projectsCountIndicator.innerHTML = `Showing <strong>${visibleCount}</strong> Projects in Category (${totalAllCount} Total)`;
                }
            }
        }

        // Initialize view (4 visible initially)
        updateProjectsView();

        // Toggle all 10 projects button handler
        if (toggleAllProjectsBtn) {
            toggleAllProjectsBtn.addEventListener('click', () => {
                showAllProjects = !showAllProjects;
                updateProjectsView();
                if (!showAllProjects) {
                    const projectsSec = document.getElementById('projects');
                    if (projectsSec) {
                        projectsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            });
        }

        // Filter button click handler
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-filter');
                if (filter === currentFilter) return;

                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                currentFilter = filter;
                updateProjectsView();
            });
        });

        // Allow clicking legend / donut segments in Research Snapshot to jump and filter
        document.querySelectorAll('[data-target-filter]').forEach(trigger => {
            trigger.addEventListener('click', () => {
                const target = trigger.getAttribute('data-target-filter');
                const matchingBtn = document.querySelector(`.project-filter-btn[data-filter="${target}"]`);
                if (matchingBtn) {
                    matchingBtn.click();
                }
                const projectsSec = document.getElementById('projects');
                if (projectsSec) {
                    projectsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Allow whole card click navigation to case study (excluding lightbox images & buttons)
        projectCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('a') || e.target.closest('button') || e.target.closest('.lightbox-trigger')) return;
                const link = card.querySelector('h3.case-title a');
                if (link && link.getAttribute('href')) {
                    const href = link.getAttribute('href');
                    if (link.target === '_blank') {
                        window.open(href, '_blank', 'noopener,noreferrer');
                    } else {
                        window.location.href = href;
                    }
                }
            });
        });
    }

    // ─── Extra Certificates Toggle ─────────────────────
    const toggleExtraCertsBtn = document.getElementById('toggleExtraCertsBtn');
    const toggleExtraCertsText = document.getElementById('toggleExtraCertsText');
    const extraCertCards = document.querySelectorAll('.extra-cert-card');
    if (toggleExtraCertsBtn && extraCertCards.length) {
        let certsExpanded = false;
        toggleExtraCertsBtn.addEventListener('click', () => {
            certsExpanded = !certsExpanded;
            extraCertCards.forEach(c => {
                c.classList.toggle('cert-hidden', !certsExpanded);
                if (certsExpanded) c.classList.add('visible');
            });
            if (toggleExtraCertsText) {
                toggleExtraCertsText.textContent = certsExpanded
                    ? 'Show Fewer Online Courses'
                    : `Show More Online Courses & Certifications (${extraCertCards.length})`;
            }
        });
    }

    // ─── Back to Top ──────────────────────────────────
    const backToTop = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ─── Smooth Scroll ────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const target = document.querySelector(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // ─── Canvas Background ────────────────────────────
    const canvas = document.getElementById('bg-animation');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    const COUNT = 80;
    const MAX_DIST = 140;

    class Particle {
        constructor() { this.reset(true); }
        reset(init = false) {
            this.x = Math.random() * W;
            this.y = init ? Math.random() * H : (Math.random() > 0.5 ? -5 : H + 5);
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.r = Math.random() * 1.5 + 0.5;
            this.alpha = Math.random() * 0.4 + 0.15;
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            if (this.x < -20 || this.x > W + 20 || this.y < -20 || this.y > H + 20) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,186,73,${this.alpha})`;
            ctx.fill();
        }
    }

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < COUNT; i++) particles.push(new Particle());
    }

    function drawFrame() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < MAX_DIST) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(255,186,73,${0.08 * (1 - d / MAX_DIST)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', () => { resize(); initParticles(); });
    resize(); initParticles(); drawFrame();

    // ─── Live Portfolio Visitor Counter (Today / Week / Total) ───
    (function initVisitorCounter() {
        const todayEl = document.getElementById('visitorsToday');
        const weekEl = document.getElementById('visitorsWeek');
        const totalEl = document.getElementById('visitorsTotal');
        const todayLbl = document.getElementById('visitorsTodayLabel');
        const weekLbl = document.getElementById('visitorsWeekLabel');
        const statusEl = document.getElementById('visitorStatusBadge');
        if (!todayEl || !weekEl || !totalEl) return;

        const now = new Date();
        const yyyy = now.getUTCFullYear();
        const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
        const dd = String(now.getUTCDate()).padStart(2, '0');
        const dayStr = `${yyyy}-${mm}-${dd}`;

        // ISO Week number (UTC)
        const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        const weekStr = `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;

        if (todayLbl) todayLbl.textContent = `UTC Date: ${dayStr}`;
        if (weekLbl) weekLbl.textContent = `ISO Week: ${weekStr}`;

        const ns = 'engrusman00109-portfolio-live';
        const isLiveHost = window.location.protocol.startsWith('http') &&
            !['localhost', '127.0.0.1', ''].includes(window.location.hostname);

        let alreadyCounted = false;
        try {
            alreadyCounted = sessionStorage.getItem('mua_visit_counted') === dayStr;
        } catch (e) {}

        const action = (isLiveHost && !alreadyCounted) ? 'hit' : 'get';

        async function fetchCount(key) {
            const url = `https://abacus.jasoncameron.dev/${action}/${ns}/${key}`;
            const resp = await fetch(url);
            if (action === 'get' && resp.status === 404) return 0;
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const data = await resp.json();
            return typeof data.value === 'number' && data.value >= 0 ? data.value : 0;
        }

        Promise.all([
            fetchCount(`day-${dayStr}`),
            fetchCount(`week-${weekStr}`),
            fetchCount('total')
        ]).then(([dayVal, weekVal, totalVal]) => {
            todayEl.textContent = dayVal.toLocaleString();
            weekEl.textContent = weekVal.toLocaleString();
            totalEl.textContent = totalVal.toLocaleString();
            if (isLiveHost && !alreadyCounted) {
                try { sessionStorage.setItem('mua_visit_counted', dayStr); } catch (e) {}
            }
            if (statusEl) {
                statusEl.textContent = isLiveHost ? 'Live Global Counter' : 'Preview (Counts on Live Domain)';
            }
        }).catch(() => {
            todayEl.textContent = '0';
            weekEl.textContent = '0';
            totalEl.textContent = '0';
            if (statusEl) {
                statusEl.textContent = 'Offline / Blocked';
                statusEl.style.color = '#fbbf24';
            }
        });
    })();

});
