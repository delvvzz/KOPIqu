// Wait for DOM content to load
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Synchronize ScrollTrigger with Lenis
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // 2. Custom Cursor
    const cursor = document.querySelector('.cursor');
    document.addEventListener('mousemove', (e) => {
        gsap.to(cursor, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.1
        });
    });

    const magneticElements = document.querySelectorAll('.magnetic, .logo, .menu-toggle, .bento-item, .nav-links a');
    magneticElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });

    // 3. Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 4. Fullscreen Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const fullscreenMenu = document.getElementById('fullscreen-menu');
    const navLinks = document.querySelectorAll('.nav-links li');
    let menuOpen = false;

    menuToggle.addEventListener('click', () => {
        menuOpen = !menuOpen;
        if (menuOpen) {
            fullscreenMenu.classList.add('active');
            gsap.fromTo(navLinks, 
                { y: 50, opacity: 0 }, 
                { y: 0, opacity: 1, stagger: 0.1, duration: 0.8, ease: "power4.out", delay: 0.4 }
            );
            menuToggle.querySelector('span').textContent = 'CLOSE';
        } else {
            fullscreenMenu.classList.remove('active');
            menuToggle.querySelector('span').textContent = 'MENU';
        }
    });

    // Close menu on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            menuOpen = false;
            fullscreenMenu.classList.remove('active');
            menuToggle.querySelector('span').textContent = 'MENU';
        });
    });

    // 5. Magnetic Hover Interaction
    document.querySelectorAll('.magnetic').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });

    // 6. GSAP ScrollTrigger Animations

    // Hero Parallax
    gsap.to('.parallax-img', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: 200,
        scale: 1.2
    });

    gsap.to('.hero-content', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        },
        y: -100,
        opacity: 0
    });

    // About Section Text Reveal
    const revealText = document.querySelector('.reveal-text');
    const content = revealText.textContent;
    revealText.innerHTML = content.split('').map(char => `<span>${char}</span>`).join('');

    gsap.to('.reveal-text span', {
        scrollTrigger: {
            trigger: '.about',
            start: 'top 80%',
            end: 'top 20%',
            scrub: true,
        },
        opacity: 1,
        stagger: 0.1,
        ease: "power2.out"
    });

    gsap.from('.image-mask', {
        scrollTrigger: {
            trigger: '.about',
            start: 'top 60%',
        },
        clipPath: 'inset(100% 0% 0% 0%)',
        duration: 1.5,
        ease: "power4.inOut"
    });

    // Bento Grid Animation
    gsap.from('.bento-item', {
        scrollTrigger: {
            trigger: '.bento-grid',
            start: 'top 80%',
        },
        y: 100,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power4.out"
    });

    // Stats Counter
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        
        ScrollTrigger.create({
            trigger: counter,
            start: "top 90%",
            onEnter: () => {
                let count = 0;
                const updateCount = () => {
                    const increment = target / 100;
                    if (count < target) {
                        count += increment;
                        counter.innerText = Math.ceil(count);
                        setTimeout(updateCount, 20);
                    } else {
                        counter.innerText = target;
                    }
                };
                updateCount();
            }
        });
    });

    // 7. Testimonial Slider
    const slides = document.querySelectorAll('.testimonial-slide');
    const nextBtn = document.querySelector('.next-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const progressBar = document.querySelector('.progress');
    let currentSlide = 0;

    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        slides[index].classList.add('active');
        
        // Progress bar animation
        const progress = ((index + 1) / slides.length) * 100;
        gsap.to(progressBar, { width: `${progress}%`, duration: 0.5 });

        // Text animation
        gsap.from(slides[index].querySelector('.quote'), {
            y: 30,
            opacity: 0,
            duration: 0.8,
            ease: "power4.out"
        });
    }

    nextBtn.addEventListener('click', () => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    });

    prevBtn.addEventListener('click', () => {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(currentSlide);
    });

    // Initialize first slide
    showSlide(0);

    // 8. CTA Background Animation
    gsap.to('.cta-bg-gradient', {
        scale: 1.5,
        opacity: 0.2,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    // 9. Page Transitions / Reveal on Load
    window.addEventListener('load', () => {
        const tl = gsap.timeline();
        tl.to('.noise', { opacity: 0.05, duration: 1 })
          .from('.logo', { y: -20, opacity: 0, duration: 0.8, ease: "power4.out" }, "-=0.5")
          .from('.menu-toggle', { y: -20, opacity: 0, duration: 0.8, ease: "power4.out" }, "-=0.6")
          .from('.hero-tagline', { y: 20, opacity: 0, duration: 0.8, ease: "power4.out" }, "-=0.4")
          .from('.hero-title', { y: 30, opacity: 0, duration: 1, ease: "power4.out" }, "-=0.6")
          .from('.hero-subheading', { y: 20, opacity: 0, duration: 0.8, ease: "power4.out" }, "-=0.4")
          .from('.hero-btns', { y: 20, opacity: 0, duration: 0.8, ease: "power4.out" }, "-=0.4");
    });
});
