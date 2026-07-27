// ====================================================================
// KARUNADU PROPERTIES - ADVANCED INTERACTIVE REAL ESTATE ENGINE
// ====================================================================

document.addEventListener('DOMContentLoaded', function () {
    // 1. Initialize AOS (Animate on Scroll)
    AOS.init({
        duration: 850,
        easing: 'ease-out-cubic',
        once: true,
        offset: 80
    });

    // 2. Set Current Year in Footer
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // 3. Initialize Interactive Components
    initNavigation();
    initAnimatedCounters();
    initPropertyFilters();
    initHeroSearch();
    initPropertyModal();
    initEMICalculator();
    initFAQAccordion();
});

// ==========================================
// NAVIGATION & STICKY NAVBAR
// ==========================================
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    // Sticky Navbar logic
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle logic
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });

        // Close menu when clicking a link (on mobile)
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    const icon = mobileBtn.querySelector('i');
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            });
        });
    }
}

// ==========================================
// ANIMATED ACHIEVEMENT COUNTERS
// ==========================================
function initAnimatedCounters() {
    const counters = document.querySelectorAll('.counter');
    const statsSection = document.getElementById('stats');

    if (!counters.length || !statsSection) return;

    let started = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !started) {
                started = true;
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const duration = 2000; // 2 seconds animation
                    const startTime = performance.now();

                    function updateCounter(currentTime) {
                        const elapsedTime = currentTime - startTime;
                        const progress = Math.min(elapsedTime / duration, 1);
                        
                        // Ease-out expo function for smooth deceleration
                        const easeOut = 1 - Math.pow(2, -10 * progress);
                        const currentVal = Math.floor(easeOut * target);

                        counter.textContent = currentVal;

                        if (progress < 1) {
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.textContent = target;
                        }
                    }

                    requestAnimationFrame(updateCounter);
                });
            }
        });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
}

// ==========================================
// PROPERTY TABS & LIVE FILTERING
// ==========================================
function initPropertyFilters() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const propertyCards = document.querySelectorAll('.property-card');

    if (!filterTabs.length || !propertyCards.length) return;

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active state from all tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            // Add active state to clicked tab
            tab.classList.add('active');

            const filterValue = tab.getAttribute('data-filter');

            // Filter cards smoothly
            propertyCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');

                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.classList.remove('hide');
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.style.transition = 'opacity 0.4s ease';
                        card.style.opacity = '1';
                    }, 50);
                } else {
                    card.classList.add('hide');
                }
            });
        });
    });
}

// ==========================================
// HERO SMART SEARCH & FILTER
// ==========================================
function initHeroSearch() {
    const searchForm = document.getElementById('property-search-form');
    if (!searchForm) return;

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const locationVal = document.getElementById('hero-location').value;
        const typeVal = document.getElementById('hero-type').value;
        const budgetVal = document.getElementById('hero-budget').value;

        const propertyCards = document.querySelectorAll('.property-card');
        const filterTabs = document.querySelectorAll('.filter-tab');

        // Reset filter tabs to 'All Listings' visually while applying custom search
        filterTabs.forEach(t => t.classList.remove('active'));
        if (filterTabs[0]) filterTabs[0].classList.add('active');

        let matchCount = 0;

        propertyCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            const cardLocation = card.getAttribute('data-location');
            const cardPrice = parseInt(card.getAttribute('data-price'), 10) || 0;

            let matchLocation = (locationVal === 'all') || (cardLocation === locationVal);
            let matchType = (typeVal === 'all') || (cardCategory === typeVal);
            let matchBudget = true;

            if (budgetVal !== 'all') {
                if (budgetVal === 'above') {
                    matchBudget = cardPrice >= 25000000;
                } else {
                    matchBudget = cardPrice <= parseInt(budgetVal, 10);
                }
            }

            if (matchLocation && matchType && matchBudget) {
                card.classList.remove('hide');
                matchCount++;
            } else {
                card.classList.add('hide');
            }
        });

        // Scroll smoothly to properties section to view results
        const propertiesSection = document.getElementById('properties');
        if (propertiesSection) {
            propertiesSection.scrollIntoView({ behavior: 'smooth' });
        }

        // Provide user feedback if no exact match found
        if (matchCount === 0) {
            alert(`No exact matching properties found for Location: ${locationVal !== 'all' ? locationVal : 'Any'} & Type: ${typeVal !== 'all' ? typeVal : 'Any'}. Displaying all our premier properties instead!`);
            propertyCards.forEach(card => card.classList.remove('hide'));
        }
    });
}

// ==========================================
// PROPERTY QUICK-VIEW MODAL ENGINE
// ==========================================
function initPropertyModal() {
    const modalBackdrop = document.getElementById('property-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalBody = document.getElementById('modal-body-content');
    const viewBtns = document.querySelectorAll('.view-details-btn');

    if (!modalBackdrop || !closeModalBtn || !modalBody || !viewBtns.length) return;

    // Rich Property Database Dictionary
    const propertyDatabase = {
        'prop1': {
            title: 'Premium Villa in Tilakwadi',
            location: 'Tilakwadi, Belagavi',
            price: '₹ 1.45 Crore',
            image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80',
            type: 'For Sale',
            beds: '4 Bedrooms',
            baths: '3 Bathrooms',
            area: '2,400 Sq. Ft.',
            facing: 'East Facing (100% Vastu Compliant)',
            parking: '2 Covered Car Parkings',
            status: 'Ready to Move',
            description: 'Experience luxurious living in the highly sought-after cultural heart of Belagavi—Tilakwadi. Featuring opulent Italian marble flooring, expansive modular kitchen, private landscaped lawn, and state-of-the-art automated home security systems. Situated within walking distance from schools and parks.'
        },
        'prop2': {
            title: 'Luxury 3BHK Apartment',
            location: 'Hindwadi, Belagavi',
            price: '₹ 25,000 / month',
            image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80',
            type: 'For Rent',
            beds: '3 Bedrooms',
            baths: '2 Bathrooms',
            area: '1,600 Sq. Ft.',
            facing: 'North-East Facing',
            parking: '1 Reserved Parking',
            status: 'Semi-Furnished & Vacant',
            description: 'Elevated lifestyle living on the 6th floor offering panoramic sunset views across Hindwadi. Equipped with wardrobes in all rooms, branded split ACs in master suite, modern clubhouse access, rooftop infinity gymnasium, and round-the-clock 24/7 solar backup power.'
        },
        'prop3': {
            title: 'Prime Commercial Space',
            location: 'Camp Area, Belagavi',
            price: '₹ 3.20 Crore',
            image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80',
            type: 'Commercial Sale',
            beds: 'Executive Suite',
            baths: '4 Modern Restrooms',
            area: '3,000 Sq. Ft.',
            facing: 'North Facing Road Frontage',
            parking: '12 Visitor Parking Slots',
            status: 'Grade-A Building',
            description: 'Strategically situated directly along the bustling commercial boulevard of Camp Area. Offering magnificent triple-height glass facade branding opportunity, private high-speed elevator access, 3-phase power transformer, and existing structural layout suitable for IT conglomerates, banks, or luxury retail showrooms.'
        },
        'prop4': {
            title: 'Ultra-Modern Duplex Bungalow',
            location: 'Sadashiv Nagar, Belagavi',
            price: '₹ 2.10 Crore',
            image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80',
            type: 'For Sale',
            beds: '5 Master Bedrooms',
            baths: '4 Bathrooms',
            area: '3,200 Sq. Ft.',
            facing: 'East Facing Corner Plot',
            parking: '3 Covered Garage Slots',
            status: 'Newly Built',
            description: 'Architectural masterpiece featuring contemporary glass-panel balconies, double-height ceiling lounge, private cinema home-theater room on the second level, and imported sanitary wares. Located in Belagavi’s premier elite VIP residential township with 24/7 security patrol.'
        },
        'prop5': {
            title: 'Executive Corporate Office Suite',
            location: 'RPD Cross, Belagavi',
            price: '₹ 65,000 / month',
            image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80',
            type: 'Commercial Lease',
            beds: '45 Workstations Capacity',
            baths: '2 Washroom Pantries',
            area: '1,800 Sq. Ft.',
            facing: 'Main Road Visibility',
            parking: '6 Dedicated Car Spots',
            status: 'Fully Furnished & Wired',
            description: 'Plug-and-play corporate infrastructure located directly at RPD Cross. Comes equipped with acoustic meeting boardroom, reception lobby, server room racks, central duct air conditioning, and ergonomic workstation desk setups ready for rapid corporate team deployment.'
        },
        'prop6': {
            title: 'Designer 2BHK Luxury Penthouse',
            location: 'Mandoli Road, Belagavi',
            price: '₹ 75 Lakhs',
            image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=900&q=80',
            type: 'For Sale',
            beds: '2 Bedrooms + Deck',
            baths: '2 Bathrooms',
            area: '1,350 Sq. Ft.',
            facing: 'West Facing Sunset Deck',
            parking: '1 Stilt Parking',
            status: 'Immediate Possession',
            description: 'Breathtaking top-floor luxury penthouse boasting a huge private terrace deck overlooking Belagavi lush greenery. Features open German conceptual kitchen, teakwood main doorway, smart mood ambient LED lighting, and direct access to peaceful rooftop meditation zones.'
        }
    };

    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const propId = btn.getAttribute('data-prop-id');
            const data = propertyDatabase[propId];

            if (!data) return;

            // Generate WhatsApp Pre-filled text
            const waMsg = encodeURIComponent(`Hello Karunadu Properties, I would like to book a site visit and enquire about "${data.title}" (${data.location}) listed at ${data.price}.`);
            const waUrl = `https://wa.me/918660377442?text=${waMsg}`;

            modalBody.innerHTML = `
                <div class="modal-grid-inner">
                    <div class="modal-img-wrapper">
                        <img src="${data.image}" alt="${data.title}">
                        <div class="modal-img-price">${data.price}</div>
                    </div>
                    <div class="modal-details">
                        <span class="sub-heading" style="margin-bottom:8px;">${data.type}</span>
                        <h3>${data.title}</h3>
                        <span class="modal-loc"><i class="fas fa-map-marker-alt"></i> ${data.location}</span>
                        
                        <p class="modal-desc">${data.description}</p>
                        
                        <div class="modal-highlights">
                            <div class="highlight-box"><i class="fas fa-bed"></i> <span>${data.beds}</span></div>
                            <div class="highlight-box"><i class="fas fa-bath"></i> <span>${data.baths}</span></div>
                            <div class="highlight-box"><i class="fas fa-vector-square"></i> <span>${data.area}</span></div>
                            <div class="highlight-box"><i class="fas fa-compass"></i> <span>${data.facing}</span></div>
                            <div class="highlight-box"><i class="fas fa-car"></i> <span>${data.parking}</span></div>
                            <div class="highlight-box"><i class="fas fa-check-circle"></i> <span>${data.status}</span></div>
                        </div>

                        <div class="modal-cta-group">
                            <a href="${waUrl}" target="_blank" class="btn-whatsapp-modal">
                                <i class="fab fa-whatsapp"></i> <span>Instant WhatsApp Site Visit Booking</span>
                            </a>
                            <a href="tel:+918660377442" class="btn-outline-full" style="margin-top: 0; justify-content: center; gap: 8px;">
                                <i class="fas fa-phone-alt"></i> <span>Call Advisor: +91 8660377442</span>
                            </a>
                        </div>
                    </div>
                </div>
            `;

            modalBackdrop.classList.add('open');
            document.body.style.overflow = 'hidden'; // Stop background scrolling
        });
    });

    // Close Modal mechanics
    function closeModal() {
        modalBackdrop.classList.remove('open');
        document.body.style.overflow = 'auto';
    }

    closeModalBtn.addEventListener('click', closeModal);
    
    modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) {
            closeModal();
        }
    });
}

// ==========================================
// SMART EMI & LOAN CALCULATOR ENGINE
// ==========================================
function initEMICalculator() {
    const priceInput = document.getElementById('calc-price');
    const downInput = document.getElementById('calc-down');
    const rateInput = document.getElementById('calc-rate');
    const tenureInput = document.getElementById('calc-tenure');

    if (!priceInput || !downInput || !rateInput || !tenureInput) return;

    const valPrice = document.getElementById('val-price');
    const valDown = document.getElementById('val-down');
    const valRate = document.getElementById('val-rate');
    const valTenure = document.getElementById('val-tenure');

    const outEMI = document.getElementById('out-emi');
    const outLoan = document.getElementById('out-loan');
    const outInterest = document.getElementById('out-interest');
    const outTotal = document.getElementById('out-total');

    const barPrincipal = document.getElementById('bar-principal');
    const barInterest = document.getElementById('bar-interest');
    const pctPrincipal = document.getElementById('pct-principal');
    const pctInterest = document.getElementById('pct-interest');

    // Number formatter for Indian Currency Style
    function formatINR(number) {
        return '₹ ' + Math.round(number).toLocaleString('en-IN');
    }

    function calculateEMI() {
        const price = parseFloat(priceInput.value);
        const down = parseFloat(downInput.value);
        const rate = parseFloat(rateInput.value);
        const years = parseFloat(tenureInput.value);

        // Ensure Down Payment is never more than 90% of property price
        if (down >= price) {
            downInput.value = Math.floor(price * 0.5);
            return calculateEMI();
        }

        const loanAmount = price - down;
        const monthlyRate = (rate / 12) / 100;
        const totalMonths = years * 12;

        // Mathematical compound formula for EMI
        const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
        const totalPayment = emi * totalMonths;
        const totalInterest = totalPayment - loanAmount;

        // Update Text labels
        valPrice.textContent = formatINR(price);
        valDown.textContent = formatINR(down);
        valRate.textContent = rate.toFixed(1) + '%';
        valTenure.textContent = years + (years === 1 ? ' Year' : ' Years');

        outEMI.innerHTML = `${formatINR(emi)} <span>/mo</span>`;
        outLoan.textContent = formatINR(loanAmount);
        outInterest.textContent = formatINR(totalInterest);
        outTotal.textContent = formatINR(totalPayment);

        // Progress Bar Calculation
        const principalShare = Math.round((loanAmount / totalPayment) * 100);
        const interestShare = 100 - principalShare;

        barPrincipal.style.width = principalShare + '%';
        barInterest.style.width = interestShare + '%';
        pctPrincipal.textContent = principalShare + '%';
        pctInterest.textContent = interestShare + '%';
    }

    // Attach real-time input event listeners
    [priceInput, downInput, rateInput, tenureInput].forEach(slider => {
        slider.addEventListener('input', calculateEMI);
    });

    // Run initial calculation
    calculateEMI();
}

// ==========================================
// INTERACTIVE FAQ ACCORDION
// ==========================================
function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (!question) return;

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Optionally close all other items for clean single-accordion look
            faqItems.forEach(i => i.classList.remove('active'));

            // Toggle clicked item
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}
