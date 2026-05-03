/* ================= 1. TIME & SCROLL PROGRESS ================= */
function updateTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    document.getElementById('live-time').innerText = `IND — ${timeStr}`;
}
setInterval(updateTime, 1000); updateTime();

let scrollVelocity = 0;
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
    const scrollPx = document.documentElement.scrollTop;
    const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    document.getElementById('scroll-progress').style.width = `${(scrollPx / winHeightPx) * 100}%`;
    
    // Calculate velocity for 3D stars
    scrollVelocity = window.scrollY - lastScrollY;
    
    // Navbar hide/show
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 100) {
        if (scrollVelocity > 0) navbar.classList.add('nav-hidden');
        else navbar.classList.remove('nav-hidden');
    } else navbar.classList.remove('nav-hidden');
    
    lastScrollY = window.scrollY;
});

/* ================= 2. LENIS SMOOTH SCROLL ================= */
const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

document.querySelectorAll('a.nav-link, .btn').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if(this.getAttribute('target') === '_blank') return;
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        if(targetSection) lenis.scrollTo(targetSection, { offset: 0 });
    });
});

/* ================= 3. SCROLL REVEAL ================= */
const observerOptions = { root: null, rootMargin: '0px', threshold: 0.15 };
const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('active'); observer.unobserve(entry.target); }
    });
}, observerOptions);

/* ================= 4. SITE LOAD ANIMATION ================= */
window.addEventListener('DOMContentLoaded', () => {
    const mainSite = document.getElementById('main-site-content');
    const navbar = document.getElementById('navbar');
    const sidebar = document.getElementById('sidebar');
    setTimeout(() => {
        mainSite.classList.add('site-loaded');
        navbar.classList.add('intro-visible');
        sidebar.classList.add('sidebar-intro-visible');
        setTimeout(() => {
            document.querySelectorAll('#main-site-content .reveal-up').forEach(el => observer.observe(el));
            document.querySelectorAll('.hero .reveal-up').forEach(el => el.classList.add('active'));
            initNeuralOrb(); // Start Canvas Animation
        }, 300);
    }, 100); 
});

/* ================= 5. SPRING PHYSICS CURSOR & HOVER SOUNDS ================= */
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let outline = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const hoverSound = document.getElementById('hover-sound');

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    cursorDot.style.left = `${mouse.x}px`; cursorDot.style.top = `${mouse.y}px`;
    resetIdleTimer();
});

// Lerp loop for outline
function renderCursor() {
    outline.x += (mouse.x - outline.x) * 0.15; // Spring factor
    outline.y += (mouse.y - outline.y) * 0.15;
    cursorOutline.style.transform = `translate(-50%, -50%) translate3d(${outline.x}px, ${outline.y}px, 0)`;
    requestAnimationFrame(renderCursor);
}
renderCursor();

document.body.addEventListener('mouseover', (e) => {
    if(e.target.closest('.hover-trigger') || e.target.closest('a') || e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) {
        cursorOutline.style.width = '60px'; cursorOutline.style.height = '60px';
        cursorOutline.style.borderColor = '#00ffff'; cursorOutline.style.backgroundColor = 'rgba(0,255,255,0.05)';
        // Play tiny hover tick
        const tick = hoverSound.cloneNode(); tick.volume = 0.1; tick.play().catch(()=>{});
    }
});
document.body.addEventListener('mouseout', (e) => {
    if(e.target.closest('.hover-trigger') || e.target.closest('a') || e.target.closest('button') || e.target.closest('input') || e.target.closest('textarea')) {
        cursorOutline.style.width = '30px'; cursorOutline.style.height = '30px';
        cursorOutline.style.borderColor = 'rgba(255, 255, 255, 0.3)'; cursorOutline.style.backgroundColor = 'transparent';
    }
});

/* ================= 6. PRO GLARE & 3D CARD PHYSICS ================= */
function initCardPhysics() {
    const cardWraps = document.querySelectorAll('.tree-card-wrapper');
    cardWraps.forEach(wrap => {
        const el = wrap.querySelector('.card');
        if(!el) return;
        wrap.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left; const y = e.clientY - rect.top;
            
            // Update CSS vars for Glare
            el.style.setProperty('--mouse-x', `${x}px`);
            el.style.setProperty('--mouse-y', `${y}px`);

            // 3D Tilt
            const centerX = rect.width / 2; const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -6; 
            const rotateY = ((x - centerX) / centerX) * 6;
            el.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        wrap.addEventListener('mouseleave', () => { el.style.transform = `rotateX(0deg) rotateY(0deg)`; });
    });
}

/* ================= 7. GITHUB API & MODALS ================= */
const modal = document.getElementById('case-modal');
function openModal(name, desc) { document.getElementById('modal-title').innerText = name.replace(/-/g, ' '); document.getElementById('modal-desc').innerText = desc !== 'null' ? desc : 'Architecture and code logic overview.'; modal.style.display = 'flex'; setTimeout(() => modal.style.opacity = '1', 10); }
function closeModal() { modal.style.opacity = '0'; setTimeout(() => modal.style.display = 'none', 400); }

async function fetchGitHubRepos() {
    const containerInner = document.getElementById('repos-container-inner');
    try {
        const response = await fetch('https://api.github.com/users/Chiragchoudhary26/repos?sort=updated&per_page=6');
        const repos = await response.json();
        containerInner.innerHTML = ''; 
        repos.forEach((repo, index) => {
            const desc = repo.description ? repo.description : "null"; 
            const displayDesc = repo.description ? repo.description : "Scalable logic implementation."; 
            const lang = repo.language ? repo.language : "Code";
            const delayClass = `delay-${(index % 3 + 1) * 100}`;
            
            const cardHtml = `
            <div class="tree-card-wrapper reveal-up ${delayClass}">
                <div class="tree-dot"></div><div class="tree-connector"></div>
                <div class="card">
                    <div class="card-content">
                        <i class="fab fa-github"></i><h3>${repo.name.replace(/-/g, ' ')}</h3><p>${displayDesc}</p>
                        <div class="repo-meta">
                            <span><i class="fas fa-circle" style="font-size:6px;"></i> ${lang}</span>
                            <div style="display:flex; gap:10px;">
                                <button type="button" class="link-btn hover-trigger" onclick="openModal('${repo.name}', '${desc.replace(/'/g, "\\'")}')">Details</button>
                                <a href="${repo.html_url}" target="_blank" class="link-btn hover-trigger" style="background:#fff; color:#000;">Source</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
            containerInner.innerHTML += cardHtml;
        });
        document.querySelectorAll('#repos-container-inner .reveal-up').forEach(el => observer.observe(el));
        initCardPhysics();
    } catch (error) { containerInner.innerHTML = `<p style="color: #ff5f56;">Error connecting to GitHub nodes.</p>`; }
}
fetchGitHubRepos();

/* ================= 8. TERMINAL EASTER EGG ================= */
const terminal = document.getElementById('terminal-overlay'); const termInput = document.getElementById('term-input'); const termOutput = document.getElementById('term-output');
document.addEventListener('keydown', (e) => { if (e.shiftKey && e.key.toLowerCase() === 't') { e.preventDefault(); terminal.classList.toggle('show'); if(terminal.classList.contains('show')) setTimeout(() => termInput.focus(), 100); } });
termInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') {
        let val = termInput.value.trim().toLowerCase(); termOutput.innerHTML += `<div style="margin-top:10px;"><span style="color:#00ffff">~</span> ${val}</div>`;
        if(val === 'whoami') termOutput.innerHTML += `<div style="color:#00ffff;">Chirag Choudhary. System Optimizer. Java Explorer.</div>`;
        else if(val === 'skills') termOutput.innerHTML += `<div style="color:#aaa;">UI/UX [||||||||||]<br>Logic [||||||||  ]<br>SysOS [||||||||||]</div>`;
        else if(val === 'clear') termOutput.innerHTML = ''; else if(val === 'exit') terminal.classList.remove('show'); else if(val !== '') termOutput.innerHTML += `<div style="color:#ff5f56;">Command not found: ${val}</div>`;
        termInput.value = ''; termOutput.scrollTop = termOutput.scrollHeight;
    }
});

/* ================= 9. AUDIO & FORMS ================= */
const audio = document.getElementById('ambient-sound'); const audioIcon = document.getElementById('audio-icon'); let isPlaying = false;
function toggleAudio() { if(isPlaying) { audio.pause(); audioIcon.className = "fas fa-play"; } else { audio.play(); audioIcon.className = "fas fa-pause"; } isPlaying = !isPlaying; }
function playStarSound() { const sound = document.getElementById('star-sound'); const newSound = sound.cloneNode(); newSound.volume = 0.2; newSound.play().catch(e => {}); }

document.getElementById('contact-form').addEventListener('submit', function(e) { 
    e.preventDefault(); const toast = document.getElementById("toast"); 
    toast.classList.add("show"); setTimeout(() => { toast.classList.remove("show"); }, 3000); this.reset(); 
});
var typed = new Typed('#typed-output', { strings: ['web applications.', 'system architectures.', 'digital experiences.'], typeSpeed: 40, backSpeed: 20, backDelay: 2000, loop: true });

/* ================= 10. NEURAL ORB CANVAS (HTML5) ================= */
function initNeuralOrb() {
    const canvas = document.getElementById('neural-orb');
    const ctx = canvas.getContext('2d');
    canvas.width = 350; canvas.height = 350;
    
    let particles = [];
    const center = { x: 175, y: 175 };
    const radius = 160;

    for(let i=0; i<40; i++) {
        particles.push({
            x: center.x + (Math.random() - 0.5) * radius * 1.5,
            y: center.y + (Math.random() - 0.5) * radius * 1.5,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            size: Math.random() * 2 + 1
        });
    }

    function drawOrb() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Orb bounds tracking
        let mouseOrbX = mouse.x - canvas.getBoundingClientRect().left;
        let mouseOrbY = mouse.y - canvas.getBoundingClientRect().top;

        particles.forEach((p, i) => {
            p.x += p.vx; p.y += p.vy;
            
            // Constrain to circle
            const distToCenter = Math.hypot(p.x - center.x, p.y - center.y);
            if(distToCenter > radius) {
                p.vx *= -1; p.vy *= -1;
                p.x += p.vx * 2; p.y += p.vy * 2;
            }

            // Mouse interact
            const distToMouse = Math.hypot(p.x - mouseOrbX, p.y - mouseOrbY);
            if(distToMouse < 80) {
                p.x -= (mouseOrbX - p.x) * 0.02;
                p.y -= (mouseOrbY - p.y) * 0.02;
            }

            ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
            ctx.fillStyle = '#00ffff'; ctx.fill();

            // Connect lines
            for(let j=i+1; j<particles.length; j++) {
                const p2 = particles[j];
                const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                if(dist < 50) {
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(0, 255, 255, ${1 - dist/50})`;
                    ctx.lineWidth = 0.5; ctx.stroke();
                }
            }
        });
        requestAnimationFrame(drawOrb);
    }
    drawOrb();
}

/* ================= 11. PREMIUM 3D SPACE BACKGROUND ================= */
const canvasContainer = document.getElementById('canvas-container'); const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x030303, 0.06);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000); const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight); canvasContainer.appendChild(renderer.domElement);

function createDustTexture() { const c = document.createElement('canvas'); c.width = 32; c.height = 32; const ctx = c.getContext('2d'); const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16); grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.2, 'rgba(255,255,255,0.4)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = grad; ctx.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }

const bgGeo = new THREE.BufferGeometry(); const bgPosArray = new Float32Array(2000 * 3); for(let i = 0; i < 6000; i++) bgPosArray[i] = (Math.random() - 0.5) * 30; bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPosArray, 3)); const bgMat = new THREE.PointsMaterial({ size: 0.03, color: 0x888888, transparent: true, opacity: 0.5, depthWrite: false }); const bgMesh = new THREE.Points(bgGeo, bgMat); scene.add(bgMesh);
const fgGeo = new THREE.BufferGeometry(); const fgPosArray = new Float32Array(1000 * 3); for(let i = 0; i < 3000; i++) fgPosArray[i] = (Math.random() - 0.5) * 15; fgGeo.setAttribute('position', new THREE.BufferAttribute(fgPosArray, 3)); const fgMat = new THREE.PointsMaterial({ size: 0.08, map: createDustTexture(), color: 0xffffff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }); const fgMesh = new THREE.Points(fgGeo, fgMat); scene.add(fgMesh);
camera.position.z = 5;

const shootingStars = [];
function fireShootingStar(targetX, targetY) {
    const vec = new THREE.Vector3((targetX / window.innerWidth) * 2 - 1, -(targetY / window.innerHeight) * 2 + 1, 0.5); vec.unproject(camera); const dir = vec.sub(camera.position).normalize(); const distance = -camera.position.z / dir.z; const targetPos = camera.position.clone().add(dir.multiplyScalar(distance));
    const starMesh = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00ffff })); starMesh.scale.z = 40; starMesh.position.set((Math.random() - 0.5) * 15, 8 + Math.random() * 3, camera.position.z - 3); starMesh.lookAt(targetPos); scene.add(starMesh);
    shootingStars.push({ mesh: starMesh, velocity: targetPos.clone().sub(starMesh.position).normalize().multiplyScalar(0.7), target: targetPos, life: 80 }); playStarSound();
}

window.addEventListener('click', (event) => { 
    if(event.target.closest('a') || event.target.closest('button') || event.target.closest('input') || event.target.closest('textarea') || event.target.closest('.hover-trigger')) return;
    if(document.getElementById('terminal-overlay').classList.contains('show') || document.getElementById('case-modal').style.display === 'flex') return;
    fireShootingStar(event.clientX, event.clientY); 
});

let idleTimeout; let starInterval;
function resetIdleTimer() { clearTimeout(idleTimeout); clearInterval(starInterval); idleTimeout = setTimeout(() => { starInterval = setInterval(() => { fireShootingStar(mouse.x, mouse.y); }, 3000); }, 10000); }
resetIdleTimer();

const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate); const elapsedTime = clock.getElapsedTime();
    // Dynamic rotation based on scroll velocity
    let dynamicRot = 0.01 + (Math.abs(scrollVelocity) * 0.0001);
    
    bgMesh.rotation.y += dynamicRot * 0.5; bgMesh.rotation.x = elapsedTime * 0.005;
    fgMesh.rotation.y += dynamicRot; fgMesh.rotation.x = elapsedTime * 0.015;
    
    fgMesh.position.x += ((mouse.x/window.innerWidth - 0.5) * 1.5 - fgMesh.position.x) * 0.02; 
    fgMesh.position.y += (-(mouse.y/window.innerHeight - 0.5) * 1.5 - fgMesh.position.y) * 0.02;
    camera.position.z = 5 - (window.scrollY * 0.002); 
    
    for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i]; star.mesh.position.add(star.velocity); star.life -= 1;
        if (star.mesh.position.distanceTo(star.target) < 1 || star.life <= 0) { scene.remove(star.mesh); star.mesh.geometry.dispose(); star.mesh.material.dispose(); shootingStars.splice(i, 1); }
    }
    renderer.render(scene, camera);
    scrollVelocity *= 0.9; // Friction to slow down velocity
}
animate();
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });