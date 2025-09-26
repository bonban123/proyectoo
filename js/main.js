// Configuración global del portfolio
class PortfolioManager {
    constructor() {
        this.practices = [
            { name: "HTML Básico", folder: "html-basico", description: "Estructura y semántica HTML5" },
            { name: "CSS Avanzado", folder: "css-avanzado", description: "Estilos, Grid y Flexbox" },
            { name: "JavaScript ES6+", folder: "javascript-es6", description: "Programación moderna" },
            { name: "Formularios", folder: "formularios", description: "Validación y envío" },
            { name: "Canvas 2D", folder: "canvas-2d", description: "Gráficos y animaciones" },
            { name: "APIs REST", folder: "apis-rest", description: "Comunicación con servidor" }
        ];
        
        this.init();
    }

    init() {
        this.generatePracticesGrid();
        this.initializeAnimations();
        this.setupNavigation();
    }

    generatePracticesGrid() {
        const practicesGrid = document.querySelector('.practices-grid');
        if (!practicesGrid) return;

        this.practices.forEach((practice, index) => {
            const practiceCard = document.createElement('div');
            practiceCard.className = 'practice-card';
            practiceCard.innerHTML = `
                <div class="card-header">
                    <h3>${practice.name}</h3>
                    <span class="card-number">${(index + 1).toString().padStart(2, '0')}</span>
                </div>
                <div class="card-body">
                    <p>${practice.description}</p>
                </div>
                <div class="card-footer">
                    <a href="practicas/${practice.folder}/" class="card-link" target="_blank">
                        Ver Práctica →
                    </a>
                </div>
            `;
            
            // Animación de entrada escalonada
            practiceCard.style.animationDelay = `${index * 0.1}s`;
            practicesGrid.appendChild(practiceCard);
        });
    }

    initializeAnimations() {
        // Animación de elementos flotantes
        const floatingElements = document.querySelectorAll('.element');
        floatingElements.forEach((element, index) => {
            element.style.animationDelay = `${index * 0.5}s`;
        });

        // Intersection Observer para animaciones
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observar elementos que necesitan animación
        document.querySelectorAll('.practice-card, .project-info, .project-preview').forEach(el => {
            observer.observe(el);
        });
    }

    setupNavigation() {
        // Navegación suave
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Menú móvil
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        
        if (navToggle) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
    }
}

// Función para descargar PDF
function downloadPDF() {
    const link = document.createElement('a');
    link.href = 'docs/RunnerJS_Proyecto.pdf';
    link.download = 'RunnerJS_Proyecto.pdf';
    link.click();
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new PortfolioManager();
});
