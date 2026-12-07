
/* =========================================
   DINEWITHWEALTH KITCHEN
   MAIN JAVASCRIPT
   ========================================= */


/* =========================================
   WEBSITE SETTINGS
   EDIT THESE DETAILS
   ========================================= */

const SITE_SETTINGS = {

    // Restaurant WhatsApp number
    // Use international format without + or spaces.
    // Example: 2348012345678

    whatsappNumber: "2348148183253",


    // Restaurant location: Osogbo city centre

    latitude: 7.7827,

    longitude: 4.5418,

    mapLabel: "DineWithWealth Kitchen - Osogbo, Nigeria"

};



/* =========================================
   WAIT FOR PAGE TO LOAD
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {


    /* =====================================
       1. MOBILE NAVIGATION
       ===================================== */

    const menuToggle = document.getElementById("menuToggle");

    const mainNav = document.getElementById("mainNav");


    // Open and close mobile navigation

    menuToggle.addEventListener("click", () => {

        const isOpen = mainNav.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });


    // Close navigation after selecting a section

    mainNav.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", () => {

            mainNav.classList.remove("open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );

            menuToggle.textContent = "☰";

        });

    });



    /* =====================================
       2. MENU CATEGORY FILTERING
       ===================================== */

    const filterButtons = document.querySelectorAll(".filter-btn");

    const foodCards = document.querySelectorAll(".food-card");


    // Function to filter menu items

    function applyFilter(category) {

        foodCards.forEach(card => {

            if (
                category === "all" ||
                card.dataset.category === category
            ) {

                card.hidden = false;

            } else {

                card.hidden = true;

            }

        });


        // Update active filter button

        filterButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === category
            );

        });

    }


    // Filter button events

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            const category = button.dataset.filter;

            applyFilter(category);

        });

    });


    // Dropdown menu filter events

    document.querySelectorAll(
        ".dropdown-panel a[data-filter]"
    ).forEach(link => {

        link.addEventListener("click", () => {

            applyFilter(link.dataset.filter);

        });

    });



    /* =====================================
       3. WHATSAPP ORDERING SYSTEM
       ===================================== */


    // Function to open WhatsApp

    function openWhatsApp(message) {

        const number = SITE_SETTINGS.whatsappNumber.replace(
            /\D/g,
            ""
        );


        // Require a valid WhatsApp number

        if (!number) {

            alert("The restaurant WhatsApp number is unavailable.");

            return;

        }


        // Create WhatsApp URL

        const whatsappURL =
            `https://wa.me/${number}?text=${encodeURIComponent(message)}`;


        // Open WhatsApp

        window.open(
            whatsappURL,
            "_blank",
            "noopener,noreferrer"
        );

    }



    /* =====================================
       4. GENERAL WHATSAPP BUTTONS
       ===================================== */

    const whatsappButtons = document.querySelectorAll(
        "[data-whatsapp]"
    );


    whatsappButtons.forEach(button => {

        button.addEventListener("click", event => {

            event.preventDefault();


            openWhatsApp(
                "Hello DineWithWealth Kitchen, I'd like to make an order. Please share your menu."
            );

        });

    });



    /* =====================================
       5. SHOPPING CART AND CHECKOUT
       ===================================== */

    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");
    const cartClose = document.getElementById("cartClose");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.querySelector(".cart-count");
    const checkoutForm = document.getElementById("checkoutForm");
    const checkoutButton = document.getElementById("checkoutButton");

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("dwwCart") || "[]");
    } catch {
        cart = [];
    }

    function saveCart() {
        localStorage.setItem("dwwCart", JSON.stringify(cart));
    }

    function formatPrice(amount) {
        return `₦${amount.toLocaleString("en-NG")}`;
    }

    function openCart() {
        cartOverlay.hidden = false;
        cartDrawer.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
        document.querySelectorAll(".cart-trigger").forEach(button => {
            button.setAttribute("aria-expanded", "true");
        });
        document.body.style.overflow = "hidden";
    }

    function closeCart() {
        cartDrawer.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
        cartOverlay.hidden = true;
        document.querySelectorAll(".cart-trigger").forEach(button => {
            button.setAttribute("aria-expanded", "false");
        });
        document.body.style.overflow = "";
    }

    function renderCart() {
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        cartCount.textContent = itemCount;
        cartCount.setAttribute("aria-label", `${itemCount} cart items`);
        cartTotal.textContent = formatPrice(total);
        checkoutButton.disabled = cart.length === 0;

        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
            return;
        }

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-line">
                <div>
                    <h3>${item.name}</h3>
                    <span class="cart-line-price">${formatPrice(item.price)} each</span>
                </div>
                <div class="quantity-control" aria-label="Quantity for ${item.name}">
                    <button type="button" data-cart-action="decrease" data-cart-item="${item.name}" aria-label="Decrease ${item.name} quantity">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-cart-action="increase" data-cart-item="${item.name}" aria-label="Increase ${item.name} quantity">＋</button>
                </div>
            </div>
        `).join("");
    }

    function addToCart(name, price) {
        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name, price, quantity: 1 });
        }

        saveCart();
        renderCart();
        openCart();
    }

    document.querySelectorAll(".order-item").forEach(button => {
        button.addEventListener("click", () => {
            const card = button.closest(".food-card");
            addToCart(card.dataset.item, Number(card.dataset.price));
        });
    });

    document.querySelectorAll(".cart-trigger").forEach(button => {
        button.addEventListener("click", openCart);
    });

    cartClose.addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && cartDrawer.classList.contains("open")) {
            closeCart();
        }
    });

    cartItems.addEventListener("click", event => {
        const button = event.target.closest("[data-cart-action]");
        if (!button) return;

        const item = cart.find(entry => entry.name === button.dataset.cartItem);
        if (!item) return;

        if (button.dataset.cartAction === "increase") {
            item.quantity += 1;
        } else {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                cart = cart.filter(entry => entry.name !== item.name);
            }
        }

        saveCart();
        renderCart();
    });

    checkoutForm.addEventListener("submit", event => {
        event.preventDefault();

        if (cart.length === 0) {
            alert("Please add at least one meal to your cart.");
            return;
        }

        const customerName = document.getElementById("customerName").value.trim();
        const customerPhone = document.getElementById("customerPhone").value.trim();
        const customerEmail = document.getElementById("customerEmail").value.trim();
        const deliveryAddress = document.getElementById("deliveryAddress").value.trim();

        if (!customerName || !customerPhone || !deliveryAddress) {
            checkoutForm.reportValidity();
            return;
        }

        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const orderLines = cart.map(item =>
            `• ${item.quantity} × ${item.name} - ${formatPrice(item.price * item.quantity)}`
        ).join("\n");

        const customerDetails = {
            name: customerName,
            phone: customerPhone,
            email: customerEmail,
            address: deliveryAddress
        };

        const message =
            `Hello DineWithWealth Kitchen, I'd like to place an order.\n\n` +
            `Customer: ${customerName}\n` +
            `Phone: ${customerPhone}\n` +
            `Email: ${customerEmail || "Not provided"}\n` +
            `Delivery address: ${deliveryAddress}\n\n` +
            `Order:\n${orderLines}\n\n` +
            `Estimated total: ${formatPrice(total)}\n\n` +
            `Please confirm availability and delivery details.`;

        fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customer: customerDetails,
                items: cart,
                total,
                source: "website"
            })
        }).catch(() => {
            console.warn("Order notification could not be submitted.");
        });

        openWhatsApp(message);
    });

    renderCart();



    /* =====================================
       6. CUSTOMER REVIEWS
       ===================================== */

    const reviewForm = document.getElementById("reviewForm");
    const reviewStatus = document.getElementById("reviewStatus");
    const reviewGrid = document.querySelector(".review-grid");

    function createReviewCard(review) {
        const card = document.createElement("article");
        card.className = "review-card";

        const stars = document.createElement("div");
        stars.className = "stars";
        stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

        const comment = document.createElement("p");
        comment.textContent = `"${review.comment}"`;

        const name = document.createElement("strong");
        name.textContent = `— ${review.name}`;

        card.append(stars, comment, name);
        return card;
    }

    async function loadReviews() {
        try {
            const response = await fetch("/api/reviews");
            if (!response.ok) return;

            const reviews = await response.json();
            reviews.slice(0, 6).reverse().forEach(review => {
                reviewGrid.append(createReviewCard(review));
            });
        } catch {
            console.warn("Customer reviews could not be loaded.");
        }
    }

    if (reviewForm) {
        reviewForm.addEventListener("submit", async event => {
            event.preventDefault();

            const formData = new FormData(reviewForm);
            const review = {
                name: formData.get("reviewName"),
                rating: Number(formData.get("reviewRating")),
                comment: document.getElementById("reviewComment").value
            };

            reviewStatus.textContent = "Submitting...";

            try {
                const response = await fetch("/api/reviews", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(review)
                });

                if (!response.ok) {
                    throw new Error("Review rejected");
                }

                reviewGrid.append(createReviewCard(review));
                reviewStatus.textContent = "Thank you! Your review has been added.";
                reviewForm.reset();
            } catch {
                reviewStatus.textContent = "We could not submit your review. Please try again.";
            }
        });

        loadReviews();
    }



    /* =====================================
       7. INTERACTIVE RESTAURANT MAP
       USING LEAFLET + OPENSTREETMAP
       ===================================== */

    const mapElement = document.getElementById(
        "restaurantMap"
    );


    if (mapElement && window.L) {


        // Create map

        const map = L.map("restaurantMap").setView(

            [
                SITE_SETTINGS.latitude,
                SITE_SETTINGS.longitude
            ],

            13

        );


        // Add OpenStreetMap tiles

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",

            {

                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

                maxZoom: 19

            }

        ).addTo(map);



        // Add restaurant location marker

        L.marker([

            SITE_SETTINGS.latitude,
            SITE_SETTINGS.longitude

        ])

        .addTo(map)

        .bindPopup(`

            <strong>${SITE_SETTINGS.mapLabel}</strong>

            <br>

            Osogbo, Osun State, Nigeria

        `)

        .openPopup();



        // Refresh map dimensions

        setTimeout(() => {

            map.invalidateSize();

        }, 250);


        // Refresh map when browser resizes

        window.addEventListener("resize", () => {

            map.invalidateSize();

        });


    } else if (mapElement) {

        mapElement.innerHTML = `

            <p style="padding:20px;color:#222">

                Map could not load. Please check your internet connection.

            </p>

        `;

    }



    /* =====================================
       8. PRIVACY AND COOKIE CONTROLS
       ===================================== */

    const policyDialog = document.getElementById("policyDialog");
    const policyOverlay = document.getElementById("policyOverlay");
    const policyTitle = document.getElementById("policyTitle");
    const policyContent = document.getElementById("policyContent");
    const policyClose = document.getElementById("policyClose");
    const cookieBanner = document.getElementById("cookieBanner");

    const privacyContent = `
        <p>DineWithWealth Kitchen respects your privacy. This policy explains what information is collected through this website and how it is used.</p>
        <h3>Information we collect</h3>
        <p>When you place an order, we may collect your name, phone number, email address, delivery address and selected meals. When you submit a review, we collect the name, rating and comment you provide.</p>
        <h3>How we use information</h3>
        <p>Order details are used to process enquiries, confirm availability, arrange delivery and communicate about your order. Reviews may be displayed publicly on this website.</p>
        <h3>WhatsApp and third-party services</h3>
        <p>Checkout opens WhatsApp. Information included in the WhatsApp message is processed by WhatsApp according to its own privacy policy. Map tiles and external fonts or images may be delivered by third-party providers.</p>
        <h3>Storage and retention</h3>
        <p>Shopping cart details may be stored locally in your browser. Submitted order and review information is stored only for the purposes described above and may be retained as required for legitimate business operations.</p>
        <h3>Your choices</h3>
        <p>You may request review or personal-information removal or ask questions about privacy by using the restaurant contact details on this page.</p>
        <h3>Contact</h3>
        <p>DineWithWealth Kitchen, Osogbo, Osun State, Nigeria.</p>
    `;

    const cookieContent = `
        <p>This website uses browser storage to provide a practical and secure ordering experience.</p>
        <h3>Essential storage</h3>
        <p>Local storage remembers items in your shopping cart and records your cookie consent choice. These functions do not require optional advertising or analytics tracking.</p>
        <h3>External services</h3>
        <p>The website may load content and map services from Google Fonts, Unsplash, Leaflet and OpenStreetMap. Those providers may receive standard network information such as your IP address.</p>
        <h3>Your consent</h3>
        <p>You can accept or decline the cookie notice. Declining does not remove essential storage needed for cart functionality.</p>
    `;

    function closePolicy() {
        policyDialog.close();
        policyOverlay.hidden = true;
    }

    document.querySelectorAll("[data-policy]").forEach(button => {
        button.addEventListener("click", () => {
            const isPrivacy = button.dataset.policy === "privacy";
            policyTitle.textContent = isPrivacy ? "Privacy Policy" : "Cookie Policy";
            policyContent.innerHTML = isPrivacy ? privacyContent : cookieContent;
            policyOverlay.hidden = false;
            policyDialog.showModal();
        });
    });

    policyClose.addEventListener("click", closePolicy);
    policyOverlay.addEventListener("click", closePolicy);

    const cookieConsent = localStorage.getItem("dwwCookieConsent");

    if (!cookieConsent) {
        cookieBanner.hidden = false;
    }

    document.getElementById("cookieAccept").addEventListener("click", () => {
        localStorage.setItem("dwwCookieConsent", "accepted");
        cookieBanner.hidden = true;
    });

    document.getElementById("cookieDecline").addEventListener("click", () => {
        localStorage.setItem("dwwCookieConsent", "declined");
        cookieBanner.hidden = true;
    });



    /* =====================================
       9. AUTOMATIC COPYRIGHT YEAR
       ===================================== */

    const yearElement = document.getElementById("year");


    if (yearElement) {

        yearElement.textContent = new Date().getFullYear();

    }



    /* =====================================
       8. WEBSITE INITIALIZATION
       ===================================== */

    console.log(
        "DineWithWealth Kitchen website loaded successfully!"
    );

});
