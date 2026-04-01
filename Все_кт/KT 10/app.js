const pages = {
    home: {
        title: 'Maison Élégance | Главная',
        content: `
            <div class="page">
                <h1>Французский шарм<br>в каждой детали</h1>
                <div class="hero-quote">
                    <p>"Изысканность — это когда не замечаешь лишнего, но чувствуешь главное"</p>
                    <div class="author">— Коко Шанель</div>
                </div>
                <p>Добро пожаловать во вселенную Maison Élégance, где каждая деталь рассказывает свою историю. Мы верим, что красота кроется в гармонии традиций и современности, в союзе вневременной элегантности и творческой смелости.</p>
                <p>Наш парижский дом приглашает вас открыть для себя уникальное искусство жизни, где французское изящество встречается с искренностью эмоций. Каждый наш проект — это ода красоте, праздник элегантности во всех её проявлениях.</p>
                
                <div class="features">
                    <div class="feature-card">
                        <div class="feature-icon">🌸</div>
                        <h4>Парижская элегантность</h4>
                        <p>Нотки французского изящества в каждом творении</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🥐</div>
                        <h4>Искусство жизни</h4>
                        <p>Философия красоты в повседневности</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🎨</div>
                        <h4>Творческое совершенство</h4>
                        <p>Гармония традиций и инноваций</p>
                    </div>
                </div>
            </div>
        `
    },
    about: {
        title: 'Maison Élégance | О нас',
        content: `
            <div class="page">
                <h1>Наша история<br>с 2015 года</h1>
                <p>Рожденная в самом сердце Парижа, Maison Élégance появилась из страсти к искусству, красоте и французскому совершенству. Наше путешествие началось в маленькой мастерской в районе Маре, где каждое творение создавалось с любовью и трепетом.</p>
                <p>Сегодня мы выросли, но никогда не теряли своей души. Наша команда мастеров и творцов продолжает хранить французские традиции, одновременно открываясь инновациям и современности.</p>
                
                <div class="stats">
                    <div class="stat-card">
                        <div class="stat-number">10 лет</div>
                        <div class="stat-label">Совершенства</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">500+</div>
                        <div class="stat-label">Реализованных проектов</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">∞</div>
                        <div class="stat-label">Французской страсти</div>
                    </div>
                </div>
                
                <h2>Наша команда</h2>
                <div class="team">
                    <div class="team-member">
                        <div class="member-avatar">👩‍🎨</div>
                        <h4>Софи Лоран</h4>
                        <p>Арт-директор</p>
                    </div>
                    <div class="team-member">
                        <div class="member-avatar">👨‍🎨</div>
                        <h4>Пьер Бомон</h4>
                        <p>Дизайнер интерьеров</p>
                    </div>
                    <div class="team-member">
                        <div class="member-avatar">👩‍💼</div>
                        <h4>Камиль Ренар</h4>
                        <p>Стилист-консультант</p>
                    </div>
                </div>
            </div>
        `
    },
    contacts: {
        title: 'Maison Élégance | Контакты',
        content: `
            <div class="page">
                <h1>Давайте выпьем кофе<br>вместе</h1>
                <p>Мы будем рады встретиться с вами за чашечкой парижского кофе, чтобы обсудить ваши проекты. Будь вы в Париже или в любой точке мира — мы всегда готовы вас услышать.</p>
                
                <div class="contacts-grid">
                    <div class="contact-card">
                        <div class="contact-icon">📧</div>
                        <h3>Email</h3>
                        <p><a href="mailto:bonjour@maison-elegance.ru">bonjour@maison-elegance.ru</a></p>
                    </div>
                    <div class="contact-card">
                        <div class="contact-icon">📞</div>
                        <h3>Телефон</h3>
                        <p><a href="tel:+74951234567">+7 (495) 123-45-67</a></p>
                    </div>
                    <div class="contact-card">
                        <div class="contact-icon">📍</div>
                        <h3>Адрес</h3>
                        <p>ул. Тверская, 16, Москва<br>Россия</p>
                    </div>
                    <div class="contact-card">
                        <div class="contact-icon">🕰️</div>
                        <h3>Режим работы</h3>
                        <p>Пн - Пт: 10:00 - 19:00<br>Сб: 11:00 - 18:00</p>
                    </div>
                </div>
                
                <div class="map-placeholder">
                    <div class="contact-icon">🗺️</div>
                    <p>В самом центре Москвы, с парижским настроением</p>
                    <small>Метро: Тверская, Пушкинская, Чеховская</small>
                </div>
            </div>
        `
    }
};

let currentPage = 'home';

function loadPage(pageName, addToHistory = true) {
    if (!pages[pageName]) {
        pageName = 'home';
    }
    
    const pageContainer = document.getElementById('page-container');
    
    // Показываем загрузку
    pageContainer.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
        </div>
    `;
    
    // Имитация загрузки
    setTimeout(() => {
        pageContainer.innerHTML = pages[pageName].content;
        document.title = pages[pageName].title;
        updateActiveNav(pageName);
        currentPage = pageName;
        
        // Плавный скролл к началу страницы
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }, 100);
}

function updateActiveNav(pageName) {
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('data-page');
        if (linkPage === pageName) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function navigateTo(pageName) {
    if (currentPage === pageName) return;
    
    const url = pageName === 'home' ? '/' : `/${pageName}`;
    history.pushState({ page: pageName }, '', url);
    loadPage(pageName, true);
}

function handleRoute() {
    const path = window.location.pathname;
    let pageName = 'home';
    
    if (path === '/about') {
        pageName = 'about';
    } else if (path === '/contacts') {
        pageName = 'contacts';
    } else if (path !== '/' && path !== '') {
        pageName = 'home';
        history.replaceState({ page: 'home' }, '', '/');
    }
    
    if (currentPage !== pageName) {
        loadPage(pageName, false);
    }
}

function init() {
    handleRoute();
    
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            navigateTo(page);
        });
    });
    
    window.addEventListener('popstate', (event) => {
        if (event.state && event.state.page) {
            loadPage(event.state.page, false);
        } else {
            handleRoute();
        }
    });
    
    // Мобильное меню
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('show');
        });
    }
}

document.addEventListener('DOMContentLoaded', init);