
import { supabase } from './Js/supabase.js';

/* ELEMENTS */
const menuGrid = document.querySelector('.menu-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

let websiteMenu = [];

/* HTML SECURITY */
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

/* SAFE IMAGE URL */
function safeImage(url) {
    try {
        const parsed = new URL(url);

        if (['http:', 'https:'].includes(parsed.protocol)) {
            return escapeHTML(parsed.href);
        }
    } catch {}

    return '';
}

/* FETCH MENU FROM SUPABASE */
async function loadWebsiteMenu() {
    if (!menuGrid) return;

    menuGrid.innerHTML = '<p class="menu-loading">Loading our menu...</p>';

    try {
        const { data, error } = await supabase
            .from('menu_items')
            .select('id, name, description, price, category, image_url')
            .order('created_at', { ascending: true });

        if (error) throw error;

        websiteMenu = data || [];

        renderWebsiteMenu();

    } catch (error) {
        console.error('Supabase menu error:', error);

        menuGrid.innerHTML = `
            <p class="menu-loading">
                Unable to load menu. Please try again later.
            </p>
        `;
    }
}

/* RENDER MENU USING EXISTING CARD DESIGN */
function renderWebsiteMenu() {

    if (!websiteMenu.length) {
        menuGrid.innerHTML = `
            <p class="menu-loading">
                Our menu is being updated. Please check back soon.
            </p>
        `;
        updateCategoryCounts();
        return;
    }

    menuGrid.innerHTML = websiteMenu.map((item, index) => {

        const name = escapeHTML(item.name);
        const description = escapeHTML(item.description || '');
        const category = escapeHTML(item.category);
        const price = Number(item.price);

        const image = safeImage(item.image_url);
        const imageMarkup = image
            ? `<img src="${image}" alt="${name}" loading="lazy" onerror="this.style.opacity='.2'">`
            : '<div class="menu-image-placeholder"></div>';

        return `
            <article class="menu-card" data-category="${category}">

                <div class="card-image">

                    ${imageMarkup}

                    <span class="item-number">
                        ${String(index + 1).padStart(2, '0')}
                    </span>

                </div>

                <div class="card-content">

                    <div class="item-title">
                        <h3>${name}</h3>
                        <span>$${Number.isFinite(price) ? price.toFixed(2) : '0.00'}</span>
                    </div>

                    <p>${description}</p>

                    <div class="item-bottom">
                        <span>${category.toUpperCase()}</span>
                        <span>↗</span>
                    </div>

                </div>

            </article>
        `;

    }).join('');

    updateCategoryCounts();
    applyFilter();
}

/* UPDATE FILTER COUNTS */
function updateCategoryCounts() {

    filterButtons.forEach(button => {

        const filter = button.dataset.filter;

        if (filter === 'all') {
            const count = button.querySelector('span');

            if (count) count.textContent = websiteMenu.length;
            else button.textContent = `All Items ${websiteMenu.length}`;

            return;
        }

        const total = websiteMenu.filter(
            item => item.category === filter
        ).length;

        const existingCount = button.querySelector('.filter-count');

        if (existingCount) {
            existingCount.textContent = total;
        } else {
            button.insertAdjacentHTML(
                'beforeend',
                ` <span class="filter-count">${total}</span>`
            );
        }
    });
}

/* CATEGORY FILTER */
function applyFilter() {

    const active = document.querySelector('.filter-btn.active');
    const filter = active?.dataset.filter || 'all';

    document.querySelectorAll('.menu-card').forEach(card => {

        card.classList.toggle(
            'hide',
            filter !== 'all' && card.dataset.category !== filter
        );

    });
}

filterButtons.forEach(button => {

    button.addEventListener('click', () => {

        filterButtons.forEach(btn => btn.classList.remove('active'));

        button.classList.add('active');

        applyFilter();

    });

});

/* MOBILE NAVIGATION */
if (menuToggle && navLinks) {

    menuToggle.addEventListener('click', () => {

        navLinks.classList.toggle('show');

        menuToggle.textContent =
            navLinks.classList.contains('show') ? '✕' : '☰';

    });

    document.querySelectorAll('.nav-links a').forEach(link => {

        link.addEventListener('click', () => {

            navLinks.classList.remove('show');
            menuToggle.textContent = '☰';

        });

    });

}

/* INITIALIZE */
loadWebsiteMenu();
