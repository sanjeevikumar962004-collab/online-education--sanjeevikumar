// Global Variables
const apiKey = ""; // Insert your Gemini API Key here

// --- UTILITY FUNCTIONS ---

// 1. Error Page Toggle
function toggleErrorPage(show) {
    const errorPage = document.getElementById('errorPage');
    if (errorPage) {
        if (show) {
            errorPage.classList.add('active');
            document.body.style.overflow = 'hidden'; 
        } else {
            errorPage.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }
}

// 2. Key Press Handler (AI Input)
function handleKeyPress(event) {
    if (event.key === "Enter") {
        generateSyllabus();
    }
}

// 3. Password Visibility Toggle
function togglePassword(inputId, icon) {
    const input = document.getElementById(inputId);
    if (input.type === "password") {
        input.type = "text";
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = "password";
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// 4. Input Error UI Helper
function showError(input, message) {
    const group = input.closest('.form-group');
    
    // Handle elements without a form-group parent (like newsletter)
    if (!group) {
        input.style.borderColor = '#ef4444';
        input.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        input.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(0)' }
        ], { duration: 300 });
        
        setTimeout(() => { 
            input.style.borderColor = ''; 
            input.style.backgroundColor = ''; 
        }, 2000);
        return;
    }

    let errorDisplay = group.querySelector('.error-text');
    if (!errorDisplay) {
        errorDisplay = document.createElement('div');
        errorDisplay.className = 'error-text';
        group.appendChild(errorDisplay);
    }
    
    errorDisplay.innerText = message;
    group.classList.add('error');
    errorDisplay.style.display = 'block';
}

// 5. Generic Form Handler (Login, Signup, Contact, Newsletter)
function handleFormSubmit(event, formType) {
    event.preventDefault();
    const form = event.target;
    let isValid = true;
    
    // Reset previous errors
    const formGroups = form.querySelectorAll('.form-group');
    formGroups.forEach(group => {
        group.classList.remove('error');
        const errorMsg = group.querySelector('.error-text');
        if(errorMsg) errorMsg.style.display = 'none';
    });

    // Check required fields
    const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
    inputs.forEach(input => {
        if (!input.value.trim()) {
            showError(input, "Please fill in this necessary detail.");
            isValid = false;
        }
    });

    // Signup specific: Password matching
    if (formType === 'signup' && isValid) {
        const pass = document.getElementById('password');
        const confirmPass = document.getElementById('confirmPassword');
        
        if (pass && confirmPass && pass.value !== confirmPass.value) {
            showError(confirmPass, "Passwords do not match.");
            isValid = false;
        }
        
        if (pass && pass.value.length < 6) {
            showError(pass, "Password must be at least 6 characters.");
            isValid = false;
        }
    }

    // Success Action
    if (isValid) {
        const btn = form.querySelector('button[type="submit"]');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            btn.disabled = true;
        }
        // Redirect to error page simulation
        setTimeout(() => { window.location.href = 'error.html'; }, 1500);
    }
}

// --- GEMINI AI INTEGRATION ---
async function generateSyllabus() {
    const topicInput = document.getElementById('topicInput');
    const resultBox = document.getElementById('aiResult');
    const contentBox = document.getElementById('aiContent');

    if (!topicInput || !resultBox || !contentBox) return;

    const topic = topicInput.value;
    if (!topic.trim()) { alert("Please enter a topic first!"); return; }
    if (!apiKey) { toggleErrorPage(true); return; }

    resultBox.classList.add('active');
    contentBox.innerHTML = '<span class="loading-dots">Thinking</span>';

    const prompt = `Create a concise, encouraging 4-week study syllabus for: "${topic}". Format it clearly with "Week 1:", "Week 2:", etc., and bullet points. Keep it simple and actionable.`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        if (!response.ok) throw new Error('API Error');

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\* (.*?)\n/g, '• $1\n')
            .replace(/\n/g, '<br>');

        contentBox.innerHTML = formattedText;

    } catch (error) {
        console.error(error);
        toggleErrorPage(true);
        contentBox.innerHTML = ''; 
    }
}

// --- DASHBOARD CHARTS ---
function renderDashboardCharts() {
    const perfCtx = document.getElementById('performanceChart');
    const distCtx = document.getElementById('distributionChart');

    if (perfCtx && typeof Chart !== 'undefined') {
        new Chart(perfCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Enrollments',
                    data: [150, 220, 280, 260, 310, 350],
                    borderColor: '#ec4899',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                }
            }
        });
    }

    if (distCtx && typeof Chart !== 'undefined') {
        new Chart(distCtx, {
            type: 'doughnut',
            data: {
                labels: ['Technology', 'Business', 'Design', 'Science', 'Languages'],
                datasets: [{
                    data: [35, 25, 20, 12, 8],
                    backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: '#cbd5e1', boxWidth: 12, padding: 15 } }
                }
            }
        });
    }
}

// --- MAIN INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {

    // 1. MOBILE MENU & DROPDOWN TOGGLE
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const dropdownTriggers = document.querySelectorAll('.dropdown-trigger');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isFlex = navMenu.style.display === 'flex';
            if(isFlex) {
                // Reset nav
                navMenu.style.display = ''; navMenu.style.position = ''; navMenu.style.flexDirection = ''; navMenu.style.top = ''; navMenu.style.left = ''; navMenu.style.width = ''; navMenu.style.background = ''; navMenu.style.padding = ''; navMenu.style.zIndex = '';
                
                // Reset dropdowns
                document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.remove('active'));
            } else {
                navMenu.style.display = 'flex'; navMenu.style.flexDirection = 'column'; navMenu.style.position = 'absolute'; navMenu.style.top = '70px'; navMenu.style.left = '0'; navMenu.style.width = '100%'; navMenu.style.background = '#0a0a0f'; navMenu.style.padding = '20px'; navMenu.style.zIndex = '999';
            }
        });
    }

    // Dropdown Trigger Logic (Mobile)
    dropdownTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            // Only trigger click behavior on mobile/tablet
            if (window.innerWidth <= 1024) {
                e.preventDefault(); 
                const parent = trigger.parentElement;
                const menu = parent.querySelector('.dropdown-menu');
                const icon = trigger.querySelector('i');

                if (menu) {
                    menu.classList.toggle('active');
                    if (icon) {
                        icon.style.transform = menu.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
                    }
                }
            }
        });
    });

    // 2. NAVBAR SCROLL EFFECT
    const nav = document.querySelector('nav');
    if (nav) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) nav.classList.add('scrolled');
            else nav.classList.remove('scrolled');
        });
    }

    // 3. SCROLL REVEAL ANIMATIONS
    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('active');
            });
        }, { threshold: 0.1 });
        revealElements.forEach(el => revealObserver.observe(el));
    }

    // 4. ANIMATED STATS (Index Page)
    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        const animateStats = () => {
            const counters = document.querySelectorAll('.counter');
            const duration = 2000;
            counters.forEach(counter => {
                const target = +counter.getAttribute('data-target');
                const startTime = performance.now();
                const updateCount = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const ease = 1 - Math.pow(1 - progress, 4);
                    counter.innerText = Math.floor(ease * target);
                    if (progress < 1) requestAnimationFrame(updateCount);
                    else counter.innerText = target;
                };
                requestAnimationFrame(updateCount);
            });
        };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) { animateStats(); observer.unobserve(entry.target); }
            });
        }, { threshold: 0.5 });
        observer.observe(statsSection);
    }

    // 5. COURSE FILTERING (Simple Tabs)
    const simpleTabs = document.querySelectorAll('.filter-tabs .tab');
    if (simpleTabs.length > 0) {
        const cards = document.querySelectorAll('.courses-grid .course-card');
        simpleTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                simpleTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const filter = tab.getAttribute('data-filter');
                cards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    card.style.animation = 'none'; card.offsetHeight; card.style.animation = null;
                    if (filter === 'all' || filter === category) { card.style.display = 'block'; card.style.animation = 'fadeIn 0.5s ease forwards'; }
                    else card.style.display = 'none';
                });
            });
        });
    }

    // 6. ADVANCED SEARCH & FILTER (Courses Page)
    const searchInput = document.getElementById('searchInput');
    const tagBtns = document.querySelectorAll('.category-tags .tag-btn');
    if (searchInput && tagBtns.length > 0) {
        const cards = document.querySelectorAll('.course-card');
        const filterCourses = (category, searchText) => {
            const term = searchText.toLowerCase();
            cards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                const title = card.getAttribute('data-title').toLowerCase();
                const matchesCategory = category === 'all' || cardCategory === category;
                const matchesSearch = title.includes(term);
                if (matchesCategory && matchesSearch) { card.style.display = 'block'; card.style.animation = 'none'; card.offsetHeight; card.style.animation = 'fadeIn 0.5s ease forwards'; }
                else card.style.display = 'none';
            });
        };
        tagBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tagBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                filterCourses(btn.getAttribute('data-filter'), searchInput.value);
            });
        });
        searchInput.addEventListener('input', (e) => {
            const activeTag = document.querySelector('.tag-btn.active');
            filterCourses(activeTag ? activeTag.getAttribute('data-filter') : 'all', e.target.value);
        });
    }
    // NEW CODE: Handle the Icon Click
if (searchIcon && searchInput) {
    searchIcon.addEventListener('click', () => {
        const query = searchInput.value.trim(); // Get text without extra spaces

        if (query.length > 0) {
            // Case 1: Input has text -> Go to Error Page
            // Change 'error.html' to your actual file name
            window.location.href = "error.html"; 
        } else {
            // Case 2: Input is empty -> Show warning
            alert("Please fill in the search field first.");
            
            // Optional: Focus back on the input and change placeholder style
            searchInput.focus();
        }
    });
}

    // 7. NEWSLETTER FORM HANDLING
    const newsletterForm = document.querySelector('.subscribe-form');
    if (newsletterForm) {
        const emailInput = newsletterForm.querySelector('input');
        if (emailInput) emailInput.required = true;
        newsletterForm.addEventListener('submit', (e) => handleFormSubmit(e, 'newsletter'));
    }

    // 8. DASHBOARD CHARTS
    renderDashboardCharts();
});