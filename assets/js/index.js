/* ============================================
   INDEX PAGE — Specific scripts
   Counters, Equity Bars, KaTeX Formulas,
   FAQ, Code Tabs, Calculator, Glossary,
   Sticky Scene, Kill Switch Sim, Annotations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initCounters();
    initEquityBars();
    initFormulas();
    initCodeTabs();
    initCalculator();
    initGlossary();
    initStickyScene();
    initCodeAnnotations();
});

/* ============================================
   COUNTERS — Animated number counting
   ============================================ */
function initCounters() {
    const counters = document.querySelectorAll('[data-count]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(el) {
    const target = parseInt(el.dataset.count);
    const duration = 2000;
    const startTime = performance.now();

    function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutExpo(progress);

        const current = Math.floor(easedProgress * target);
        el.textContent = current.toLocaleString('fr-FR');

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = target.toLocaleString('fr-FR');
        }
    }

    requestAnimationFrame(update);
}

/* ============================================
   EQUITY BARS — Animated fill on scroll
   ============================================ */
function initEquityBars() {
    const bars = document.querySelectorAll('.equity-fill');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const width = entry.target.dataset.width;
                setTimeout(() => {
                    entry.target.style.width = width + '%';
                }, 300);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    bars.forEach(bar => observer.observe(bar));
}

/* ============================================
   FORMULAS — KaTeX rendering
   ============================================ */
function initFormulas() {
    const formulas = {
        formula1: 'L_n = L_0 \\times m^{(n-1)}',
        formula2: '\\text{Espacement} = \\text{TRV} \\times K_{\\text{spacing}}',
        formula3: 'P_{\\text{avg}} = \\frac{\\sum_{i=1}^{n} V_i \\times P_i}{\\sum_{i=1}^{n} V_i}',
        formula4: 'TP = P_{\\text{avg}} \\pm (\\text{ATR} \\times K_{\\text{tp}})',
        formula5: 'TRV = \\text{Mean}\\left( TR_{\\text{sorted}}\\left[\\, \\alpha \\cdot N \\;\\ldots\\; (1-\\alpha) \\cdot N \\,\\right] \\right)',
        formula6: '\\text{Si } \\; \\text{Equity} \\leq \\text{Balance}_{\\text{initial}} \\times 0.50 \\; \\Rightarrow \\; \\text{LIQUIDATION}'
    };

    Object.entries(formulas).forEach(([id, formula]) => {
        const el = document.getElementById(id);
        if (el && typeof katex !== 'undefined') {
            try {
                katex.render(formula, el, {
                    displayMode: true,
                    throwOnError: false,
                    output: 'html'
                });
            } catch (e) {
                el.textContent = formula;
            }
        }
    });
}

/* ============================================
   FAQ — Toggle
   ============================================ */
function toggleFaq(el) {
    const item = el.closest('.faq-item');
    const wasActive = item.classList.contains('active');

    // Close all
    document.querySelectorAll('.faq-item.active').forEach(faq => {
        faq.classList.remove('active');
    });

    // Open clicked (if it wasn't already open)
    if (!wasActive) {
        item.classList.add('active');
    }
}

// Expose toggleFaq globally (used via onclick in HTML)
window.toggleFaq = toggleFaq;

/* ============================================
   CODE TABS — Code showcase toggle
   ============================================ */
function initCodeTabs() {
    const tabs = document.querySelectorAll('.code-tab');
    const panels = document.querySelectorAll('.code-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = 'tab-' + tab.dataset.tab;

            // Deactivate all
            tabs.forEach(t => t.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));

            // Activate clicked
            tab.classList.add('active');
            const panel = document.getElementById(targetId);
            if (panel) panel.classList.add('active');
        });
    });
}

/* ============================================
   COMPOUND INTEREST CALCULATOR
   ============================================ */
function initCalculator() {
    const capitalSlider = document.getElementById('calcCapital');
    const returnSlider = document.getElementById('calcReturn');
    const yearsSlider = document.getElementById('calcYears');

    if (!capitalSlider || !returnSlider || !yearsSlider) return;

    function updateCalculator() {
        const capital = parseInt(capitalSlider.value);
        const annualReturn = parseInt(returnSlider.value) / 100;
        const years = parseInt(yearsSlider.value);

        // Update displayed values
        document.getElementById('calcCapitalValue').textContent = capital.toLocaleString('fr-FR') + ' \u20AC';
        document.getElementById('calcReturnValue').textContent = (annualReturn * 100) + ' %';
        document.getElementById('calcYearsValue').textContent = years + (years > 1 ? ' ans' : ' an');

        // Calculate compound interest for each year
        const yearlyValues = [capital];
        for (let i = 1; i <= years; i++) {
            yearlyValues.push(yearlyValues[i - 1] * (1 + annualReturn));
        }

        const finalValue = Math.round(yearlyValues[years]);
        const gain = finalValue - capital;

        // Update summary
        document.getElementById('calcStartDisplay').textContent = capital.toLocaleString('fr-FR') + ' \u20AC';
        document.getElementById('calcEndDisplay').textContent = finalValue.toLocaleString('fr-FR') + ' \u20AC';
        document.getElementById('calcGainDisplay').textContent = '+' + gain.toLocaleString('fr-FR') + ' \u20AC';

        // Draw chart
        drawCalcChart(yearlyValues);
    }

    capitalSlider.addEventListener('input', updateCalculator);
    returnSlider.addEventListener('input', updateCalculator);
    yearsSlider.addEventListener('input', updateCalculator);

    // Initial render
    updateCalculator();
}

function drawCalcChart(values) {
    const container = document.getElementById('calcChart');
    if (!container) return;

    const width = container.offsetWidth || 350;
    const height = 200;
    const padding = { top: 20, right: 15, bottom: 30, left: 60 };

    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxVal = Math.max(...values);
    const minVal = 0;

    // Build SVG
    let svg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;

    // Grid lines
    const gridLines = 4;
    for (let i = 0; i <= gridLines; i++) {
        const y = padding.top + (chartH / gridLines) * i;
        const val = Math.round(maxVal - (maxVal / gridLines) * i);
        svg += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}"
                       stroke="rgba(255,255,255,0.05)" stroke-width="1"/>`;
        svg += `<text x="${padding.left - 8}" y="${y + 4}" text-anchor="end"
                       fill="#707090" font-size="10" font-family="JetBrains Mono, monospace">${(val / 1000).toFixed(0)}k</text>`;
    }

    // Area + Line
    const points = values.map((val, i) => {
        const x = padding.left + (i / (values.length - 1)) * chartW;
        const y = padding.top + chartH - ((val - minVal) / (maxVal - minVal)) * chartH;
        return { x, y };
    });

    // Area fill
    let areaPath = `M${points[0].x},${padding.top + chartH}`;
    points.forEach(p => { areaPath += ` L${p.x},${p.y}`; });
    areaPath += ` L${points[points.length - 1].x},${padding.top + chartH} Z`;

    svg += `<defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
        </linearGradient>
    </defs>`;
    svg += `<path d="${areaPath}" fill="url(#areaGrad)"/>`;

    // Line
    let linePath = `M${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
        linePath += ` L${points[i].x},${points[i].y}`;
    }
    svg += `<path d="${linePath}" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;

    // Dots + labels
    points.forEach((p, i) => {
        svg += `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#10b981" stroke="#050509" stroke-width="2"/>`;
        // Year label
        svg += `<text x="${p.x}" y="${height - 5}" text-anchor="middle"
                       fill="#707090" font-size="10" font-family="JetBrains Mono, monospace">An ${i}</text>`;
        // Value label on dots
        if (i === 0 || i === points.length - 1) {
            svg += `<text x="${p.x}" y="${p.y - 10}" text-anchor="middle"
                           fill="#10b981" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">${Math.round(values[i]).toLocaleString('fr-FR')}\u20AC</text>`;
        }
    });

    svg += '</svg>';
    container.innerHTML = svg;
}

/* ============================================
   GLOSSARY — Interactive tooltips
   ============================================ */
const GLOSSARY_TERMS = {
    'ASIC': {
        title: 'ASIC (Australian Securities and Investments Commission)',
        desc: "Le r\u00E9gulateur financier australien, \u00E9quivalent de l'AMF en France. Il supervise les march\u00E9s financiers et prot\u00E8ge les investisseurs."
    },
    'Forex': {
        title: 'Forex (Foreign Exchange)',
        desc: "Le march\u00E9 des changes, o\u00F9 s'\u00E9changent les devises du monde entier. C'est le plus grand march\u00E9 financier au monde (6 600 milliards $/jour)."
    },
    'RSI': {
        title: 'RSI (Relative Strength Index)',
        desc: "Indicateur oscillant entre 0 et 100 qui mesure la vitesse et le changement des mouvements de prix. En dessous de 30 = survente, au-dessus de 70 = surachat."
    },
    'ATR': {
        title: 'ATR (Average True Range)',
        desc: "Indicateur de volatilit\u00E9 qui mesure l'amplitude moyenne des mouvements de prix sur une p\u00E9riode donn\u00E9e. Plus l'ATR est \u00E9lev\u00E9, plus le march\u00E9 est volatil."
    },
    'ProfitNet': {
        title: 'Profit Net',
        desc: "Le b\u00E9n\u00E9fice total apr\u00E8s d\u00E9duction de toutes les pertes et commissions. C'est le \u00AB vrai \u00BB gain du bot."
    },
    'ProfitFactor': {
        title: 'Profit Factor',
        desc: "Ratio gains bruts / pertes brutes. Un PF de 3.0 signifie que pour chaque euro perdu, le bot en gagne 3. Au-dessus de 2.0 est consid\u00E9r\u00E9 excellent."
    },
    'WinRate': {
        title: 'Taux de R\u00E9ussite (Win Rate)',
        desc: "Pourcentage de trades gagnants sur le total. 80% signifie que 8 trades sur 10 sont gagnants."
    },
    'SharpeRatio': {
        title: 'Sharpe Ratio',
        desc: "Mesure le rendement ajust\u00E9 au risque. Au-dessus de 1.0 = bon, au-dessus de 2.0 = excellent. Compare le rendement au risque pris pour l'obtenir."
    },
    'Drawdown': {
        title: 'Drawdown (Perte maximale)',
        desc: "La perte maximale subie depuis un pic de capital. Un drawdown de 28% signifie qu'\u00E0 un moment, le compte a perdu 28% de sa valeur maximale avant de remonter."
    },
    'RecoveryFactor': {
        title: 'Recovery Factor (Facteur de R\u00E9cup\u00E9ration)',
        desc: "Ratio profit net / drawdown max. Mesure la capacit\u00E9 \u00E0 r\u00E9cup\u00E9rer apr\u00E8s une perte. Au-dessus de 3.0 est tr\u00E8s bon."
    },
    'RSI_Tip': {
        title: 'RSI \u2014 En langage simple',
        desc: "Comme une jauge d'essence du march\u00E9. Quand c'est dans le rouge (< 30), le prix est \u00AB en panne s\u00E8che \u00BB et devrait remonter. Quand c'est plein (> 70), il est \u00AB plein \u00E0 craquer \u00BB et devrait baisser."
    },
    'ATR_Tip': {
        title: 'ATR \u2014 En langage simple',
        desc: "Comme un compteur de nervosit\u00E9 du march\u00E9. Quand le chiffre est haut, le march\u00E9 s'agite dans tous les sens. Quand il est bas, tout est calme. Le bot adapte son filet en fonction."
    },
    'Grid_Tip': {
        title: 'Grille \u2014 En langage simple',
        desc: "Comme un filet de p\u00EAche pos\u00E9 sur les prix. Plut\u00F4t que de deviner O\u00D9 le prix va aller, on pose un filet \u00E0 plusieurs niveaux et on attrape les mouvements dans les deux sens."
    },
    'KillSwitch_Tip': {
        title: 'Kill Switch \u2014 En langage simple',
        desc: "Comme un disjoncteur \u00E9lectrique \u00E0 la maison. Si les pertes d\u00E9passent un seuil dangereux (50%), tout se coupe automatiquement pour \u00E9viter la catastrophe."
    },
    'Drawdown_Tip': {
        title: 'Drawdown \u2014 En langage simple',
        desc: "La plus grosse vague de perte avant de remonter. Imaginez une montagne russe : le drawdown, c'est la plus grande descente entre un sommet et un creux."
    },
    'ProfitFactor_Tip': {
        title: 'Profit Factor \u2014 En langage simple',
        desc: "Pour chaque euro perdu, combien le bot en gagne. Un profit factor de 4, c'est comme si pour chaque pi\u00E8ce de 1\u20AC tomb\u00E9e dans un trou, on en ramassait 4."
    }
};

function initGlossary() {
    const tooltip = document.getElementById('glossaryTooltip');
    if (!tooltip) return;

    let activeGlossary = null;

    // Event delegation
    document.addEventListener('mouseover', (e) => {
        const el = e.target.closest('.glossary');

        if (el && el !== activeGlossary) {
            activeGlossary = el;
            const termKey = el.dataset.term;
            if (!termKey || !GLOSSARY_TERMS[termKey]) {
                activeGlossary = null;
                return;
            }
            const term = GLOSSARY_TERMS[termKey];
            tooltip.innerHTML = `<strong>${term.title}</strong>${term.desc}`;
            tooltip.style.left = e.clientX + 15 + 'px';
            tooltip.style.top = e.clientY + 15 + 'px';
            tooltip.classList.add('visible');
        } else if (!el && activeGlossary) {
            activeGlossary = null;
            tooltip.classList.remove('visible');
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (activeGlossary) {
            positionTooltip(e, tooltip);
        }
    });
}

function positionTooltip(e, tooltip) {
    const x = e.clientX;
    const y = e.clientY;
    const tooltipRect = tooltip.getBoundingClientRect();
    const padding = 15;

    let left = x + padding;
    let top = y - tooltipRect.height - padding;

    // Keep in viewport
    if (left + tooltipRect.width > window.innerWidth) {
        left = x - tooltipRect.width - padding;
    }
    if (top < 0) {
        top = y + padding;
    }

    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
}

/* ============================================
   STICKY SCENE — Pin visual while steps scroll
   ============================================ */
function initStickyScene() {
    if (window.innerWidth < 900) return;

    const scene = document.querySelector('.sticky-scene');
    if (!scene) return;

    const visual = scene.querySelector('.sticky-visual');
    const steps = scene.querySelectorAll('.sticky-step');
    if (!visual || !steps.length) return;

    const section = scene.closest('.section');
    if (section) section.classList.add('sticky-active');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const stepNum = entry.target.dataset.step;
                steps.forEach(s => s.classList.remove('step-active'));
                entry.target.classList.add('step-active');
                visual.setAttribute('data-active-step', stepNum);
            }
        });
    }, {
        threshold: 0.6,
        rootMargin: '-20% 0px -20% 0px'
    });

    steps.forEach(step => observer.observe(step));
}


/* ============================================
   CODE ANNOTATIONS — Toggle on click (mobile)
   ============================================ */
function initCodeAnnotations() {
    const markers = document.querySelectorAll('.code-annotation-marker');
    if (!markers.length) return;

    markers.forEach(marker => {
        marker.addEventListener('click', (e) => {
            e.stopPropagation();
            const annotation = marker.closest('.code-annotation');
            const wasActive = annotation.classList.contains('annotation-active');
            document.querySelectorAll('.code-annotation.annotation-active')
                .forEach(a => a.classList.remove('annotation-active'));
            if (!wasActive) annotation.classList.add('annotation-active');
        });
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.code-annotation.annotation-active')
            .forEach(a => a.classList.remove('annotation-active'));
    });
}
