async function LoadPhoto(id) {
    try {
        const photo = await fetch("https://ori.ivorylotus.dev/photo/" + id)
            .then(res => res.json());


        const photo_element = document.getElementById("view-photo")
        
        document.getElementById("view-photo-title").textContent = photo.title
        document.getElementById("view-photo-description").textContent = photo.description
        document.getElementById("view-photo-img").src = photo.url
        document.getElementById("view-photo-img").loading = "lazy"
        document.getElementById("view-photo-taken").textContent = Intl.DateTimeFormat("en-UK", { dateStyle: 'long', timeStyle: 'short' }).format(new Date(photo.taken_dt))
        photos_collection.appendChild(photo_element);

        const main = document.getElementById("section-photo")
        main.classList.add("clickable")
        main.onclick = () => {
            document.getElementById("view-photo").showModal()

            // Data view
            document.getElementById("view-photo-img").src = photo.url
            document.getElementById("view-photo-title").textContent = photo.title
            document.getElementById("view-photo-description").textContent = photo.description
            document.getElementById("view-photo-taken").textContent = `Taken at: ${Intl.DateTimeFormat("en-UK", { dateStyle: 'long', timeStyle: 'short' }).format(new Date(photo.taken_dt))}`
        };
    }
    catch (err) {
        console.error(`Loading photos failed: ${err}`);
    }

}

function GetURLParameter(sParam) {
    var sPageURL = window.location.search.substring(1);
    var sURLVariables = sPageURL.split('&');
    for (var i = 0; i < sURLVariables.length; i++) {
        var sParameterName = sURLVariables[i].split('=');
        if (sParameterName[0] == sParam) {
            return sParameterName[1];
        }
    }
}

const id = GetURLParameter("photoId")
await LoadPhoto(id)