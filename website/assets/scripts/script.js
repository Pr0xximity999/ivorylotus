function showHim() {
    // Show him and play his noise
    var jermaDiv = document.getElementById('jermaDiv')
    jermaDiv.style.display = 'block';
    document.getElementById('jermaSound').play()

    // Remove all evidence
    new Promise(resolve => setTimeout(resolve, '2000')).then(() => {
        document.getElementById('jermaSound').remove();
        document.getElementById('jermaDiv').remove();
        document.getElementById('jermaButton').remove();
    });
}

function changeHue(){
    const hueInput = document.getElementById("hue");
    document.documentElement.setAttribute('data-hue', hueInput.value);
    document.getElementById("hue-label").textContent = hueInput.value
}

function changeSat(){
    const satInput = document.getElementById("sat");
    document.documentElement.setAttribute('data-sat', satInput.value + "%");
    document.getElementById("sat-label").textContent = satInput.value + "%"
}