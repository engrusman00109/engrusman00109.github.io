function openLightbox(src, caption) {
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImg');
    const cap = document.getElementById('lightboxCaption');
    if (!modal || !img) return;
    img.src = src;
    if (cap) cap.innerText = caption || '';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
    const modal = document.getElementById('lightboxModal');
    if (!modal) return;
    if (!e || e.target.id === 'lightboxModal' || e.target.classList.contains('lightbox-close')) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
});

let isTechnical = true;
function toggleAudience() {
    isTechnical = !isTechnical;
    const label = document.getElementById('toggleLabel');
    const heroDesc = document.getElementById('heroDesc');
    const plainBoxes = document.querySelectorAll('.plain-box');
    const techBoxes = document.querySelectorAll('.tech-box');

    if (isTechnical) {
        if (label) label.innerText = 'View: Technical & Plain English';
        if (heroDesc && heroDesc.dataset.tech) heroDesc.innerHTML = heroDesc.dataset.tech;
        plainBoxes.forEach(b => { b.style.display = 'block'; b.style.gridColumn = ''; });
        techBoxes.forEach(b => { b.style.display = 'block'; });
    } else {
        if (label) label.innerText = 'View: Plain English Only';
        if (heroDesc && heroDesc.dataset.plain) heroDesc.innerHTML = heroDesc.dataset.plain;
        plainBoxes.forEach(b => { b.style.display = 'block'; b.style.gridColumn = '1 / -1'; });
        techBoxes.forEach(b => { b.style.display = 'none'; });
    }
}
