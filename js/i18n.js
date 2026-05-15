// Sistema multilingüe súper básico para simular (Inglés/Español)
const translations = {
    es: {
        "nav.home": "Inicio",
        "nav.catalog": "Catálogo",
        "nav.benefits": "Beneficios",
        "nav.blog": "Blog",
        "btn.account": "Mi Cuenta",
        "hero.badge": "Nueva plataforma educativa",
        "hero.title1": "Desbloquea tu potencial",
        "hero.title2": "con",
        "hero.desc": "Accede a los mejores infoproductos, cursos, plantillas y herramientas diseñadas para estudiantes que quieren destacar en la era digital.",
        "hero.cta1": "Explorar Catálogo",
        "hero.cta2": "Saber más"
    },
    en: {
        "nav.home": "Home",
        "nav.catalog": "Catalog",
        "nav.benefits": "Benefits",
        "nav.blog": "Blog",
        "btn.account": "My Account",
        "hero.badge": "New educational platform",
        "hero.title1": "Unlock your potential",
        "hero.title2": "with",
        "hero.desc": "Access the best info-products, courses, templates, and tools designed for students who want to stand out in the digital age.",
        "hero.cta1": "Explore Catalog",
        "hero.cta2": "Learn more"
    }
};

let currentLang = 'es';

document.addEventListener('DOMContentLoaded', () => {
    const langBtn = document.getElementById('lang-toggle');
    
    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'es' ? 'en' : 'es';
            applyTranslations(currentLang);
            
            // Efecto visual rápido
            document.body.style.opacity = 0.5;
            setTimeout(() => { document.body.style.opacity = 1; }, 200);
        });
    }
});

function applyTranslations(lang) {
    const t = translations[lang];
    if(!t) return;
    
    // Aquí puedes añadir todos los IDs que quieras traducir. Solo como ejemplo rápido en el Index:
    const ids = {
        'nav-home': t["nav.home"],
        'nav-catalog': t["nav.catalog"],
        'nav-benefits': t["nav.benefits"],
        'nav-account': t["btn.account"],
        'badge-text': t["hero.badge"],
        'hero-title-main': t["hero.title1"],
        'hero-desc': t["hero.desc"],
        'hero-cta-main': t["hero.cta1"]
    };

    for(const [id, text] of Object.entries(ids)) {
        const el = document.getElementById(id);
        if(el) {
            // Preservar iconos u otros elementos HTML si es necesario
            if(el.children.length === 0 || id === 'nav-account') {
                 // Simplificación
                if(el.querySelector('i')) {
                    const i = el.querySelector('i').outerHTML;
                    el.innerHTML = text + ' ' + i;
                } else {
                    el.textContent = text;
                }
            } else if (id === 'hero-title-main') {
                 el.innerHTML = text + `<br>${t["hero.title2"]} <span class="text-gradient">ProBoost</span>`;
            } else if (id === 'badge-text') {
                 el.innerHTML = `<span class="badge-dot"></span> ${text}`;
            }
        }
    }
}
