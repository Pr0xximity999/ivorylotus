try {
    const photos = await fetch("https://ori.ivorylotus.dev/photo/all")
        .then(res => res.json());

    photos.sort((a, b) => a.taken_dt < b.taken_dt ? 1 : -1)

    const photos_collection = document.getElementById("photo-album");
    const photo_element = document.getElementById("placeholder-photo");
    photo_element.style.removeProperty("display");

    const dateFormatter = new Intl.DateTimeFormat("en-UK", {
        dateStyle: 'long',
        timeStyle: 'short'
    });

    const batch_size = 10;

    for (let i = 0; i < photos.length; i += batch_size) {
        const element_batch = document.createDocumentFragment();
        const batch = photos.slice(i, i + batch_size);

        batch.forEach((photo, batch_i) => {
            const photo_elementC = photo_element.cloneNode(true);
            photo_elementC.id = `photo-${batch_i}`
            photo_elementC.hidden = false;


            photo_elementC.querySelector("#photo-id").textContent = photo.id
            photo_elementC.querySelector("#title").textContent = photo.title
            photo_elementC.querySelector("#description").textContent = photo.description
            photo_elementC.querySelector("#link").href = `/photo-album/view/${photo.id}`
            photo_elementC.querySelector("#taken_dt").textContent = dateFormatter.format(new Date(photo.taken_dt))

            const img = photo_elementC.querySelector("#url")
            const photoBox = photo_elementC.querySelector(".cardBox");
            img.crossOrigin = "anonymous"; // For canvas reading
            img.loading = "lazy"
            img.addEventListener("load", () => {
                colorElementByImage(photoBox, img)
            }, { once: true });
            
            img.src = encodeURI(photo.url) + "?th=j"
            img.classList.add("clickable")
            img.onclick = () => {
                const dialog = document.getElementById("view-photo");
                dialog.showModal()

                // Fill the dialog
                document.getElementById("view-photo-img").src = photo.url
                document.getElementById("view-photo-title").textContent = photo.title
                document.getElementById("view-photo-description").textContent = photo.description
                document.getElementById("view-photo-taken").textContent = `Taken at: ${dateFormatter.format(new Date(photo.taken_dt))}`

                // Color the dialog
                colorElementByImage(dialog, img)
            };
            element_batch.appendChild(photo_elementC)
        });

        photos_collection.appendChild(element_batch);
        await new Promise(resolve => requestAnimationFrame(resolve));
    }

    photo_element.remove();
}
catch (err) {
    console.error(`Loading photos failed: ${err}`);
}