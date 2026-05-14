// Category buttons functionality
document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        // Remove active class from all buttons
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        this.classList.add('active');
        
        // Get the category to filter
        const category = this.dataset.category;
        const products = document.querySelectorAll('.product-card');
        
        // Show/hide products based on category
        products.forEach(product => {
            if (category === 'all' || product.dataset.category === category) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    });
});

// Header scroll effect
window.addEventListener('scroll', function() {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(2, 6, 23, 0.95)';
        header.style.padding = '0.5rem 5%';
    } else {
        header.style.background = 'rgba(2, 6, 23, 0.8)';
        header.style.padding = '0.8rem 5%';
    }
});

// Heart/Favorite button functionality - Now plus button for cart
let favorites = [];
try {
    favorites = JSON.parse(localStorage.getItem('favorites')) || [];
} catch(e) {
    favorites = [];
}

// Create add to cart buttons for each product
function initHeartButtons() {
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(function(card, index) {
        const productId = 'product-' + index;
        
        // Check if button already exists
        if (card.querySelector('.favorite-btn')) return;
        
        card.style.position = 'relative';
        
// Create clickable + button for adding to cart
        var heartBtn = document.createElement('button');
        heartBtn.className = 'favorite-btn';
        heartBtn.setAttribute('data-product-id', productId);
        heartBtn.setAttribute('data-product-name', card.querySelector('h3').textContent);
        heartBtn.setAttribute('data-product-category', card.querySelector('.category').textContent);
        heartBtn.innerHTML = '+';
        
        heartBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            var pid = this.getAttribute('data-product-id');
            var pName = this.getAttribute('data-product-name');
            var pCategory = this.getAttribute('data-product-category');
            
            // Add to cart
            cart.push({ name: pName, category: pCategory, id: Date.now() });
            try {
                localStorage.setItem('cart', JSON.stringify(cart));
            } catch(err) {}
            updateCartCount();
            
            // Show check mark animation
            this.innerHTML = '✓';
            this.classList.add('active');
            this.style.background = '#10b981';
            this.style.transform = 'scale(1.2)';
            
            // Reset after 1.5 seconds
            setTimeout(function() {
                heartBtn.innerHTML = '+';
                heartBtn.classList.remove('active');
                heartBtn.style.background = '';
                heartBtn.style.transform = '';
            }, 1500);
        });
        
        card.appendChild(heartBtn);
    });
}

// Cart functionality
var cart = [];
try {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
} catch(e) {
    cart = [];
}

function addToCart(productName, productCategory) {
    cart.push({ name: productName, category: productCategory, id: Date.now() });
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch(e) {}
    updateCartCount();
}

function updateCartCount() {
    var cartBadge = document.getElementById('cart-count');
    if (cartBadge) {
        cartBadge.textContent = cart.length;
    }
    var totalItems = document.getElementById('total-items');
    if (totalItems) {
        totalItems.textContent = cart.length;
    }
}

function renderCart() {
    var cartItems = document.getElementById('cart-items');
    if (!cartItems) return;
    
    if (cart.length > 0) {
        // Group items by name
        var itemCounts = {};
        cart.forEach(function(item) {
            if (itemCounts[item.name]) {
                itemCounts[item.name]++;
            } else {
                itemCounts[item.name] = 1;
            }
        });
        
        var html = '';
        for (var name in itemCounts) {
            var qty = itemCounts[name];
            html += '<div class="cart-item">';
            html += '<span>' + name + '</span>';
            html += '<div class="qty-controls">';
            html += '<button onclick="decreaseItem(\'' + name.replace(/'/g, "\\'") + '\')" class="qty-btn">−</button>';
            html += '<span class="qty-num">' + qty + '</span>';
            html += '<button onclick="increaseItem(\'' + name.replace(/'/g, "\\'") + '\')" class="qty-btn">+</button>';
            html += '</div>';
            html += '</div>';
        }
        cartItems.innerHTML = html;
    } else {
        cartItems.innerHTML = '<p class="empty-cart">السلة فارغة</p>';
    }
}

function increaseItem(name) {
    // Find first item with this name to get category
    var item = cart.find(function(i) { return i.name === name; });
    if (item) {
        cart.push({ name: item.name, category: item.category, id: Date.now() });
    }
    try { localStorage.setItem('cart', JSON.stringify(cart)); } catch(e) {}
    renderCart();
    updateCartCount();
}

function decreaseItem(name) {
    // Find first occurrence of this name and remove it
    var idx = cart.findIndex(function(i) { return i.name === name; });
    if (idx >= 0) {
        cart.splice(idx, 1);
    }
    try { localStorage.setItem('cart', JSON.stringify(cart)); } catch(e) {}
    renderCart();
    updateCartCount();
}

function clearItem(name) {
    cart = cart.filter(function(item) {
        return item.name !== name;
    });
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch(e) {}
    renderCart();
    updateCartCount();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch(e) {}
    renderCart();
    updateCartCount();
}

function orderViaWhatsApp() {
    if (cart.length === 0) {
        alert('السلة فارغة! أضف منتجات أولاً');
        return;
    }

    function normalizePhone(number) {
        return number.replace(/[^0-9]/g, '');
    }

    // Group items by name and count quantity
    var itemCounts = {};
    cart.forEach(function(item) {
        if (itemCounts[item.name]) {
            itemCounts[item.name]++;
        } else {
            itemCounts[item.name] = 1;
        }
    });

    var itemsList = '';
    for (var name in itemCounts) {
        var qty = itemCounts[name];
        itemsList += '• ' + name + (qty > 1 ? ' ×' + qty : '') + '\n';
    }

    var message = 'أريد طلب التالي:' + '\n\n' + itemsList;

    // Use full international phone number without + sign
    var phone = normalizePhone('201507885566');
    var url = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);

    var win = window.open(url, '_blank');
    if (!win) {
        // Fallback if popup is blocked
        window.location.href = url;
    }
}

// Initialize everything on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    renderCart();
    initHeartButtons();
});
