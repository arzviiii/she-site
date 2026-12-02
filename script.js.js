document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'she_cosmetics_cart_v1';

    const toPersianDigits = (num) => {
        const persian = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return String(num).replace(/\d/g, (digit) => persian[digit]);
    };

    const formatPrice = (price) => {
        return `${toPersianDigits(Number(price).toLocaleString('en-US'))} تومان`;
    };

    const toastEl = document.getElementById('toast-msg');
    let toastTimer = null;

    const showToast = (message) => {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2800);
    };

    // ================= منوی موبایل =================
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mainNav = document.getElementById('main-nav');

    mobileMenuBtn.addEventListener('click', () => {
        const isOpen = mainNav.classList.toggle('active');
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    // ================= جستجوی زنده محصولات =================
    const searchToggleBtn = document.getElementById('search-toggle-btn');
    const searchPanel = document.getElementById('search-bar-panel');
    const searchInput = document.getElementById('live-search-input');
    const closeSearchBtn = document.getElementById('close-search-btn');
    const searchStatusText = document.getElementById('search-status-text');
    const productCards = Array.from(document.querySelectorAll('.product-card'));

    const filterProducts = (query) => {
        const normalized = query.trim().toLowerCase();
        let visibleCount = 0;

        productCards.forEach((card) => {
            const searchable = (card.dataset.title || '').toLowerCase();
            const isMatch = !normalized || searchable.includes(normalized);
            card.classList.toggle('hidden-by-search', !isMatch);
            if (isMatch) visibleCount += 1;
        });

        if (!normalized) {
            searchStatusText.textContent = '';
            return;
        }

        searchStatusText.textContent = visibleCount > 0
            ? `${toPersianDigits(visibleCount)} محصول مرتبط پیدا شد.`
            : 'محصولی با این عبارت پیدا نشد.';
    };

    const openSearch = () => {
        searchPanel.classList.add('active');
        searchPanel.setAttribute('aria-hidden', 'false');
        searchToggleBtn.setAttribute('aria-expanded', 'true');
        searchInput.focus();
    };

    const closeSearch = () => {
        searchPanel.classList.remove('active');
        searchPanel.setAttribute('aria-hidden', 'true');
        searchToggleBtn.setAttribute('aria-expanded', 'false');
        searchInput.value = '';
        filterProducts('');
    };

    searchToggleBtn.addEventListener('click', () => {
        if (searchPanel.classList.contains('active')) {
            closeSearch();
        } else {
            openSearch();
        }
    });

    closeSearchBtn.addEventListener('click', closeSearch);
    searchInput.addEventListener('input', (e) => filterProducts(e.target.value));

    // ================= مودال آزمون تشخیص نوع پوست =================
    const quizModal = document.getElementById('quiz-modal');
    const openQuizBtn = document.getElementById('open-quiz-modal');
    const closeQuizBtn = document.getElementById('close-quiz-modal');
    const quizOptions = document.querySelectorAll('.quiz-opt-btn');
    const quizResultBox = document.getElementById('quiz-result-box');

    const openQuiz = () => {
        quizModal.classList.add('active');
        quizModal.setAttribute('aria-hidden', 'false');
        closeQuizBtn.focus();
    };

    const closeQuiz = () => {
        quizModal.classList.remove('active');
        quizModal.setAttribute('aria-hidden', 'true');
        openQuizBtn.focus();
    };

    openQuizBtn.addEventListener('click', openQuiz);
    closeQuizBtn.addEventListener('click', closeQuiz);
    quizModal.addEventListener('click', (e) => {
        if (e.target === quizModal) closeQuiz();
    });

    quizOptions.forEach((btn) => {
        btn.addEventListener('click', () => {
            quizResultBox.textContent = btn.dataset.result || '';
            quizResultBox.style.display = 'block';
        });
    });

    // ================= سبد خرید با ذخیره در localStorage =================
    const loadCart = () => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    let cart = loadCart();
    const cartDrawer = document.getElementById('cart-drawer');
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartCountEl = document.getElementById('cart-count');
    const cartTotalEl = document.getElementById('cart-total-price');
    const checkoutBtn = document.getElementById('checkout-btn');

    const saveCart = () => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch {
            // در صورت محدودیت فضای مرورگر، سبد در حافظه جاری باقی می‌ماند
        }
    };

    const updateQty = (index, delta) => {
        const item = cart[index];
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
        renderCart();
    };

    const removeItem = (index) => {
        cart.splice(index, 1);
        saveCart();
        renderCart();
    };

    const addToCart = (id, name, price) => {
        const safePrice = Number(price);
        if (!name || Number.isNaN(safePrice) || safePrice <= 0) return;

        const existing = cart.find((item) => item.id === id || item.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id: id || name, name, price: safePrice, qty: 1 });
        }
        saveCart();
        renderCart();
    };

    const renderCart = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

        cartCountEl.textContent = toPersianDigits(totalItems);
        cartTotalEl.textContent = formatPrice(totalPrice);
        cartItemsContainer.textContent = '';

        if (cart.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.className = 'empty-cart-msg';
            emptyMsg.textContent = 'سبد خرید شما در حال حاضر خالی است.';
            cartItemsContainer.appendChild(emptyMsg);
            return;
        }

        cart.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'cart-item-row';

            const infoCol = document.createElement('div');
            const titleEl = document.createElement('strong');
            titleEl.textContent = item.name;
            const subEl = document.createElement('div');
            subEl.style.color = '#59606d';
            subEl.style.fontSize = '0.78rem';
            subEl.textContent = formatPrice(item.price * item.qty);
            infoCol.append(titleEl, subEl);

            const controlsCol = document.createElement('div');
            controlsCol.className = 'qty-controls';

            const plusBtn = document.createElement('button');
            plusBtn.type = 'button';
            plusBtn.className = 'qty-btn';
            plusBtn.textContent = '+';
            plusBtn.setAttribute('aria-label', `افزایش تعداد ${item.name}`);
            plusBtn.addEventListener('click', () => updateQty(index, 1));

            const qtySpan = document.createElement('span');
            qtySpan.textContent = toPersianDigits(item.qty);

            const minusBtn = document.createElement('button');
            minusBtn.type = 'button';
            minusBtn.className = 'qty-btn';
            minusBtn.textContent = '−';
            minusBtn.setAttribute('aria-label', `کاهش تعداد ${item.name}`);
            minusBtn.addEventListener('click', () => updateQty(index, -1));

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'remove-btn';
            delBtn.textContent = 'حذف';
            delBtn.addEventListener('click', () => removeItem(index));

            controlsCol.append(plusBtn, qtySpan, minusBtn, delBtn);
            row.append(infoCol, controlsCol);
            cartItemsContainer.appendChild(row);
        });
    };

    const openCart = () => {
        cartDrawer.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
        cartBtn.setAttribute('aria-expanded', 'true');
        closeCartBtn.focus();
    };

    const closeCart = () => {
        cartDrawer.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
        cartBtn.setAttribute('aria-expanded', 'false');
        cartBtn.focus();
    };

    document.querySelectorAll('.add-to-cart-btn:not(:disabled)').forEach((btn) => {
        btn.addEventListener('click', () => {
            const { id, name, price } = btn.dataset;
            addToCart(id, name, price);
            showToast(`«${name}» به سبد خرید اضافه شد.`);
        });
    });

    document.getElementById('calculate-routine-btn').addEventListener('click', () => {
        const routineBundle = [
            { id: 'routine-clean', name: 'فوم شستشوی ملایم', price: 450000 },
            { id: 'routine-treat', name: 'سرم هیالورونیک اسید', price: 680000 },
            { id: 'routine-moist', name: 'کرم ژل مرطوب‌کننده', price: 740000 },
            { id: 'routine-protect', name: 'ضدآفتاب بی‌رنگ SPF50', price: 590000 }
        ];
        routineBundle.forEach((p) => addToCart(p.id, p.name, p.price));
        openCart();
        showToast('پکیج کامل روتین ۴ مرحله‌ای به سبد اضافه شد.');
    });

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('ابتدا محصولی به سبد خرید اضافه کنید.');
            return;
        }
        showToast('پیش‌نمایش سفارش ثبت شد (در نسخه وردپرس به درگاه پرداخت ووکامرس متصل می‌شود).');
    });

    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (quizModal.classList.contains('active')) closeQuiz();
            if (cartDrawer.classList.contains('open')) closeCart();
            if (searchPanel.classList.contains('active')) closeSearch();
        }
    });

    renderCart();
});