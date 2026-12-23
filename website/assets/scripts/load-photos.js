try {
    const photos = await fetch("https://ori.ivorylotus.dev/photo/all")
        .then(res => res.json());

    photos.sort((a, b) => a.taken_dt < b.taken_dt ? 1 : -1)
    const photos_collection = document.getElementById("photo-album");
    const photo_element = document.getElementById("placeholder-photo");

    photos.forEach((photo, i) => {
        const photo_elementC = photo_element.cloneNode(true);
        photo_elementC.id = `photo-${i}`
        photo_elementC.hidden = false;


        photo_elementC.querySelector("#photo-id").textContent = photo.id
        photo_elementC.querySelector("#title").textContent = photo.title
        photo_elementC.querySelector("#description").textContent = photo.description
        photo_elementC.querySelector("#link").href = `/pages/photo-album/view.html?photoId=${photo.id}`
        photo_elementC.querySelector("#url").src = photo.url + "?th=w"
        photo_elementC.querySelector("#url").loading = "lazy"
        photo_elementC.querySelector("#taken_dt").textContent = Intl.DateTimeFormat("en-UK", { dateStyle: 'long', timeStyle: 'short' }).format(new Date(photo.taken_dt))
        photos_collection.appendChild(photo_elementC);

        const main = photo_elementC.querySelector("section-photo")
        main.classList.add("clickable")
        main.onclick = () => {
            document.getElementById("view-photo").showModal()

            // Data view
            document.getElementById("view-photo-img").src = photo.url
            document.getElementById("view-photo-title").textContent = photo.title
            document.getElementById("view-photo-description").textContent = photo.description
            document.getElementById("view-photo-taken").textContent = `Taken at: ${Intl.DateTimeFormat("en-UK", { dateStyle: 'long', timeStyle: 'short' }).format(new Date(photo.taken_dt))}`
        };
    });
    photo_element.remove();
}
catch (err) {
    console.error(`Loading photos failed: ${err}`);
}