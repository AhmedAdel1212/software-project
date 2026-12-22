
let galleryPhotos = [];
let galleryIndex = 0;

async function loadGallery(hotelId) {
    const gallery = document.getElementById("gallery");
    if (!gallery) return;

    try {
        galleryPhotos = await apiFetch(`/hotels/${encodeURIComponent(hotelId)}/images`);
    } catch (error) {
        galleryPhotos = [];
    }

    gallery.innerHTML = "";

    if (galleryPhotos.length === 0) {
        gallery.hidden = true;
        return;
    }

    gallery.hidden = false;

    galleryPhotos.forEach((photo, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = index === 0 ? "gallery-item gallery-main" : "gallery-item";
        button.setAttribute("aria-label", `Open photo ${index + 1}: ${photo.caption || ""}`);
        button.appendChild(createImage(photo.image_url, photo.caption || "Hotel photo", PLACEHOLDER_HOTEL_IMAGE));

        if (photo.caption) {
            const caption = document.createElement("span");
            caption.className = "gallery-caption";
            caption.textContent = photo.caption;
            button.appendChild(caption);
        }

        button.onclick = () => openLightbox(index);
        gallery.appendChild(button);
    });
}

function showLightboxPhoto() {
    const photo = galleryPhotos[galleryIndex];
    const image = document.getElementById("lightbox-image");
    image.onerror = () => {
        image.onerror = null;
        image.src = PLACEHOLDER_HOTEL_IMAGE;
    };
    image.src = photo.image_url;
    image.alt = photo.caption || "Hotel photo";
    document.getElementById("lightbox-caption").textContent =
        `${photo.caption || ""}  (${galleryIndex + 1} / ${galleryPhotos.length})`;
}

function openLightbox(index) {
    galleryIndex = index;
    showLightboxPhoto();
    document.getElementById("lightbox").hidden = false;
}

function closeLightbox() {
    document.getElementById("lightbox").hidden = true;
}

function moveLightbox(step) {
    galleryIndex = (galleryIndex + step + galleryPhotos.length) % galleryPhotos.length;
    showLightboxPhoto();
}

(function setupLightbox() {
    const lightbox = document.getElementById("lightbox");
    if (!lightbox) return;

    lightbox.querySelector(".lightbox-close").onclick = closeLightbox;
    lightbox.querySelector(".lightbox-prev").onclick = () => moveLightbox(-1);
    lightbox.querySelector(".lightbox-next").onclick = () => moveLightbox(1);

    // Click on the dark background closes it
    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", event => {
        if (lightbox.hidden) return;
        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") moveLightbox(-1);
        if (event.key === "ArrowRight") moveLightbox(1);
    });
})();
