// Shared Header Component for Fintech Platform
class SharedHeader {
    constructor() {
        this.currentPage = this.getCurrentPage();
        this.init();
    }

    getCurrentPage() {
        const path = window.location.pathname;
        const filename = path.split('/').pop() || 'index.html';
        return filename;
    }

    getBasePath() {
        const path = window.location.pathname;
        // If we're in the pages folder, we need to go up one level
        if (path.includes('/pages/')) {
            return '../';
        }
        return './';
    }

    init() {
        this.createHeader();
        this.addActiveStates();
    }

    createHeader() {
        const basePath = this.getBasePath();
        const header = document.createElement('header');
        header.className = 'site-header';
        header.innerHTML = `
            <div class="container header-inner">
                <div class="brand">
                    <a href="${basePath}index.html" class="brand-link">
                        <i class="fas fa-chart-line brand-icon"></i>
                        Acme Fintech
                    </a>
                </div>
                <nav class="nav">
                    <a href="${basePath}index.html" class="nav-link" data-page="index.html">
                        <i class="fas fa-home"></i>
                        <span>Home</span>
                    </a>
                    <a href="${basePath}pages/onboarding.html" class="nav-link" data-page="onboarding.html">
                        <i class="fas fa-user-plus"></i>
                        <span>Onboarding</span>
                    </a>
                    <a href="${basePath}pages/working-capital.html" class="nav-link" data-page="working-capital.html">
                        <i class="fas fa-calculator"></i>
                        <span>Working Capital</span>
                    </a>
                    <a href="${basePath}pages/treasury.html" class="nav-link" data-page="treasury.html">
                        <i class="fas fa-coins"></i>
                        <span>Treasury</span>
                    </a>
                    <a href="${basePath}pages/admin.html" class="nav-link" data-page="admin.html">
                        <i class="fas fa-cog"></i>
                        <span>Admin</span>
                    </a>
                </nav>
                <div class="header-actions">
                    <button class="header-toggle" id="mobileMenuToggle" aria-label="Toggle menu">
                        <i class="fas fa-bars"></i>
                    </button>
                </div>
            </div>
        `;

        // Insert header at the beginning of body
        document.body.insertBefore(header, document.body.firstChild);

        // Add mobile menu functionality
        this.initMobileMenu();
    }

    addActiveStates() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            const page = link.getAttribute('data-page');
            if (page === this.currentPage) {
                link.classList.add('active');
            }
        });

        // Also check for brand link
        const brandLink = document.querySelector('.brand-link');
        if (this.currentPage === 'index.html') {
            brandLink.classList.add('active');
        }
    }

    initMobileMenu() {
        const toggle = document.getElementById('mobileMenuToggle');
        const nav = document.querySelector('.nav');
        
        if (toggle && nav) {
            toggle.addEventListener('click', () => {
                nav.classList.toggle('mobile-open');
                const icon = toggle.querySelector('i');
                if (nav.classList.contains('mobile-open')) {
                    icon.className = 'fas fa-times';
                } else {
                    icon.className = 'fas fa-bars';
                }
            });

            // Close mobile menu when clicking on a link
            const navLinks = nav.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    nav.classList.remove('mobile-open');
                    const icon = toggle.querySelector('i');
                    icon.className = 'fas fa-bars';
                });
            });

            // Close mobile menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!nav.contains(e.target) && !toggle.contains(e.target)) {
                    nav.classList.remove('mobile-open');
                    const icon = toggle.querySelector('i');
                    icon.className = 'fas fa-bars';
                }
            });
        }
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SharedHeader();
});
