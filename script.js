//  фильтрация, корзина, подсчет суммы, обработка событий

// Глобальная переменная с товарами и их ценами
const products = [
    { id: 1, name: "Капучино", price: 220, category: "молочный", image: "images/cappuccino.jpg", link: "cappuccino.html" },
    { id: 2, name: "Эспрессо", price: 150, category: "классический", image: "images/espresso.jpg", link: "espresso.html" },
    { id: 3, name: "Латте", price: 240, category: "молочный", image: "images/latte.jpg", link: "latte.html" },
    { id: 4, name: "Фильтр кофе", price: 200, category: "фильтр", image: "images/filtrcoffee.jpg", link: "filtrcoffee.html" }
];

// изменяемая переменная (массив корзина)
let cart = [];  

//  добавим для LOCALSTORAGE: Функция для сохранения корзины в LocalStorage
function saveCartToLocalStorage() {
    localStorage.setItem('coffeeShopCart', JSON.stringify(cart));
}

// добавим для  LOCALSTORAGE: Функция для загрузки корзины из LocalStorage
function loadCartFromLocalStorage() {
    const savedCart = localStorage.getItem('coffeeShopCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        renderCart(); // отображаем загруженную корзину на странице
    }
}

// получим элементы со стр-цы
const productsContainer = document.getElementById("products-container"); // конт для товаров
const filterButtons = document.querySelectorAll(".filter-btn"); // пер для хр всех кнопок фильтров // оп в каталоге
const cartItemsContainer = document.getElementById("cart-items"); // куда вст товары доб пользователем
const cartTotalElement = document.getElementById("cart-total"); // ит сумма
const checkoutBtn = document.getElementById("checkout-btn"); // оплата
const clearCartBtn = document.getElementById("clear-cart-btn"); // оч корзину 

// отр товаров с фильтрацией (показ товаров выбр ктегорией)
const renderProducts = (category = "все") => {
    // Фильтруем товары по категории
    let filteredProducts = products;
    if (category !== "все") {
        filteredProducts = products.filter(product => product.category === category);
    }
    
    // очищаем контейнер (без дубл)
    productsContainer.innerHTML = "";
    
    // отображаем каждый товар массива
    filteredProducts.forEach(product => {
        const productCard = document.createElement("div");
        productCard.classList.add("product-card"); //доб класс стиля карточке товара 
        productCard.setAttribute("data-id", product.id);// и плюсом идет нмер товара 1 2 3 4
        // нап карточку содержимым
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" width="200">
            <p><strong>${product.name}</strong></p>
            <p class="product-price"> ${product.price} ₽</p>
            <a href="${product.link}" class="details-link">Подробнее</a>
            <button class="add-to-cart-btn" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">Добавить в корзину</button>
        `;
        
        productsContainer.appendChild(productCard); // вст в конт на странице 
    });
    
    // ф оживл кнопки доб в корзину 
    attachAddToCartEvents();
};

// кнопки корзины
const attachAddToCartEvents = () => {
    const addButtons = document.querySelectorAll(".add-to-cart-btn"); // нах все кн с нужным классом
    addButtons.forEach(button => {
        button.addEventListener("click", (event) => {
            event.preventDefault();
            const id = Number(button.dataset.id);
            const name = button.dataset.name;
            const price = Number(button.dataset.price);
            
            // находим полный объект товара
            const product = products.find(p => p.id === id);
            
            // Добавляем в корзину
            addToCart(product);
        });
    });
};

// ф доб в корзину
const addToCart = (product) => {
    // есть ли уже такой товар в корзине
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        // если есть — увеличиваем количество
        existingItem.quantity += 1;
    } else {
        // если нет — добавляем новый
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    
    // перерисовываем корзину
    renderCart();
    // Добавляем для  LOCALSTORAGE: Сохраняем обновленную корзину
    saveCartToLocalStorage();
};



// ф удал товара из корз
const removeFromCart = (id) => {
    cart = cart.filter(item => item.id !== id);
    renderCart();
};

// ф изм кол-ва
const updateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
        removeFromCart(id);
        return;
    }
    
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity = newQuantity;
    }
    renderCart();
    // добавим для  LOCALSTORAGE: Сохраняем обновленную корзину
    saveCartToLocalStorage();
};

// подсчет тотал суммы 
const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
};

// отр корзины
const renderCart = () => {
    // очищаем контейнер корзины
    cartItemsContainer.innerHTML = "";
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p>Корзина пуста</p>";
        cartTotalElement.textContent = "Итого: 0 ₽";
        return;
    }
    
    // отображаем каждый товар в корзине
    cart.forEach(item => {
        const cartItem = document.createElement("div");
        cartItem.classList.add("cart-item");
        cartItem.innerHTML = `
            <span>${item.name}</span>
            <div class="cart-item-controls">
                <button class="quantity-minus" data-id="${item.id}">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-plus" data-id="${item.id}">+</button>
                <button class="remove-item" data-id="${item.id}">🗑️</button>
            </div>
            <span>${item.price * item.quantity} ₽</span>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    // добавляем обработчики для кнопок управления количеством
    document.querySelectorAll(".quantity-minus").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);
            const item = cart.find(i => i.id === id);
            if (item) {
                updateQuantity(id, item.quantity - 1);
            }
        });
    });
    
    document.querySelectorAll(".quantity-plus").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);
            const item = cart.find(i => i.id === id);
            if (item) {
                updateQuantity(id, item.quantity + 1);
            }
        });
    });
    
    document.querySelectorAll(".remove-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);
            removeFromCart(id);
        });
    });
    
    // обновляем итоговую сумму
    const total = calculateTotal();
    cartTotalElement.textContent = `Итого: ${total} ₽`;
};

// ф отчистки корз
const clearCart = () => {
    cart = [];
    renderCart();
    // добавим для LOCALSTORAGE: Сохраняем пустую корзину
    saveCartToLocalStorage();
};

// оплата
const checkout = () => {
    if (cart.length === 0) {
        alert(" Корзина пуста! Добавьте товары для оплаты.");
    } else {
        const total = calculateTotal();
        alert('Оплата прошла успешно! Сумма: ${total} ₽. Спасибо за покупку!');
        clearCart();  // очищаем корзину после успешной оплаты
    }
};

// ф фильтры (настраиваем)
const setupFilters = () => {
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            // убираем активный класс у всех кнопок
            filterButtons.forEach(btn => btn.classList.remove("active"));
            // добавляем активный класс нажатой кнопке
            button.classList.add("active");
            // получаем категорию из data-атрибута (нужнуюб короч)
            const category = button.dataset.category;
            // отображаем товары с фильтром
            renderProducts(category);
        });
    });
};

// погождать пока стр загрузится 
document.addEventListener("DOMContentLoaded", () => {
    // добавим для  LOCALSTORAGE: Загружаем сохраненную корзину при старте
    loadCartFromLocalStorage();
    
    // отображаем все товары
    renderProducts("все");
    
    // настраиваем фильтры чтоб реаг на клики
    setupFilters();
    
    // настраиваем кнопки корзины
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", checkout);
    }
    
    if (clearCartBtn) {
        clearCartBtn.addEventListener("click", clearCart);
    }
});