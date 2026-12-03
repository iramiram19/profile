// Full-screen photo viewer for the portfolio page. Click any photo in a
// project gallery or in University Events to see it large, then move through
// the rest of that set with the arrow buttons, the arrow keys or a swipe.
(function () {
    const groups = document.querySelectorAll('.modal-gallery, .events-grid');
    if (!groups.length) return;

    const viewer = document.createElement('div');
    viewer.className = 'photo-viewer';
    viewer.hidden = true;
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Photo viewer');
    viewer.innerHTML =
        '<button type="button" class="viewer-close" aria-label="Close">&times;</button>' +
        '<button type="button" class="viewer-nav viewer-prev" aria-label="Previous photo">&#8249;</button>' +
        '<figure class="viewer-figure">' +
            '<img class="viewer-img" alt="">' +
            '<figcaption class="viewer-caption"></figcaption>' +
        '</figure>' +
        '<button type="button" class="viewer-nav viewer-next" aria-label="Next photo">&#8250;</button>' +
        '<div class="viewer-counter"></div>';
    document.body.appendChild(viewer);

    const img = viewer.querySelector('.viewer-img');
    const caption = viewer.querySelector('.viewer-caption');
    const counter = viewer.querySelector('.viewer-counter');
    const closeButton = viewer.querySelector('.viewer-close');

    let photos = [];
    let index = 0;
    let opener = null;

    // Generic alt text like "Screen 2" only repeats the counter, so it isn't shown.
    function captionFor(alt) {
        return /^(Screen|University Event) \d+$/.test(alt) ? '' : alt;
    }

    function show(newIndex, direction) {
        index = (newIndex + photos.length) % photos.length;
        const photo = photos[index];

        img.classList.remove('from-left', 'from-right');
        void img.offsetWidth; // restart the slide-in animation
        if (direction) img.classList.add(direction > 0 ? 'from-right' : 'from-left');

        img.src = photo.src;
        img.alt = photo.alt;
        caption.textContent = captionFor(photo.alt);
        counter.textContent = (index + 1) + ' / ' + photos.length;

        // Start loading the next photo so moving forward feels instant.
        new Image().src = photos[(index + 1) % photos.length].src;
    }

    function open(group, startIndex, thumbnail) {
        photos = [...group.querySelectorAll('img')];
        opener = thumbnail;
        viewer.hidden = false;
        document.documentElement.classList.add('viewer-open');
        show(startIndex, 0);
        closeButton.focus();
    }

    function close() {
        viewer.hidden = true;
        document.documentElement.classList.remove('viewer-open');
        img.removeAttribute('src');
        if (opener) opener.focus();
    }

    groups.forEach(function (group) {
        group.querySelectorAll('img').forEach(function (thumbnail, i) {
            thumbnail.tabIndex = 0;
            thumbnail.setAttribute('role', 'button');
            thumbnail.addEventListener('click', function () {
                open(group, i, thumbnail);
            });
            thumbnail.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    open(group, i, thumbnail);
                }
            });
        });
    });

    viewer.querySelector('.viewer-prev').addEventListener('click', function () { show(index - 1, -1); });
    viewer.querySelector('.viewer-next').addEventListener('click', function () { show(index + 1, 1); });
    closeButton.addEventListener('click', close);

    // Clicking the dark background (not the photo or a button) closes the viewer.
    viewer.addEventListener('click', function (e) {
        if (e.target === viewer || e.target.classList.contains('viewer-figure')) close();
    });

    document.addEventListener('keydown', function (e) {
        if (viewer.hidden) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') show(index + 1, 1);
        else if (e.key === 'ArrowLeft') show(index - 1, -1);
        else return;
        e.preventDefault();
    });

    // Swipe left or right on touch screens.
    let touchStartX = null;
    viewer.addEventListener('touchstart', function (e) {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });
    viewer.addEventListener('touchend', function (e) {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
})();
