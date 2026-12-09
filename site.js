// ---------- Glass circles: specular highlight follows the pointer ----------
document.querySelectorAll('.orb').forEach((orb) => {
    orb.addEventListener('pointermove', (e) => {
        const r = orb.getBoundingClientRect();
        orb.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
        orb.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
    });
    orb.addEventListener('pointerleave', () => {
        orb.style.removeProperty('--mx');
        orb.style.removeProperty('--my');
    });
});

// ---------- Lightbox (PDFs, images, video) ----------
// Gallery only: PDFs are plain links that open in a new tab.
let dialog, body, titleEl, captionEl, openLink, lastTrigger;

function buildLightbox() {
    dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-labelledby', 'lightbox-title');
    dialog.innerHTML =
        '<div class="lightbox-bar">' +
            '<h2 id="lightbox-title"></h2>' +
            '<a class="btn ghost" id="lightbox-open">Open in new tab</a>' +
            '<button class="close-btn" type="button">Close</button>' +
        '</div>' +
        '<div class="lightbox-body"></div>' +
        '<p class="lightbox-caption"></p>';
    body = dialog.querySelector('.lightbox-body');
    titleEl = dialog.querySelector('#lightbox-title');
    captionEl = dialog.querySelector('.lightbox-caption');
    openLink = dialog.querySelector('#lightbox-open');
    dialog.querySelector('.close-btn').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // click on backdrop
    dialog.addEventListener('close', () => {
        body.innerHTML = '';
        if (lastTrigger) lastTrigger.focus();
    });
    document.body.appendChild(dialog);
}

function openLightbox(trigger) {
    if (!dialog) buildLightbox();
    lastTrigger = trigger;
    const src = trigger.dataset.lightbox;
    const type = trigger.dataset.type;
    const heading = trigger.querySelector('h3');
    const thumb = trigger.querySelector('img');
    const caption = trigger.querySelector('p');

    titleEl.textContent = heading ? heading.textContent : (thumb ? thumb.alt : 'Video');
    captionEl.textContent = caption ? caption.textContent : '';
    captionEl.hidden = !captionEl.textContent;
    openLink.href = src;
    openLink.target = '_blank';
    openLink.rel = 'noopener';
    openLink.innerHTML = 'Open in new tab<span class="sr-only"> (opens a new tab)</span>';

    body.innerHTML = '';
    let el;
    if (type === 'img') {
        el = document.createElement('img');
        el.src = src;
        el.alt = thumb ? thumb.alt : '';
    } else if (type === 'video') {
        el = document.createElement('video');
        el.src = src;
        el.controls = true;           // no autoplay: the visitor starts it (1.4.2, 2.2.2)
        el.setAttribute('aria-label', caption ? caption.textContent : 'Video');
    }
    body.appendChild(el);
    dialog.showModal();
    dialog.querySelector('.close-btn').focus();
}

document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lightbox]');
    if (!t) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;   // let "open in new tab" work
    e.preventDefault();
    openLightbox(t);
});
