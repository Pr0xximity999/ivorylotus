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

function changeHue() {
    const hueInput = document.getElementById("hue");
    document.documentElement.setAttribute('data-hue', hueInput.value);
    document.getElementById("hue-label").textContent = hueInput.value
}

function changeSat() {
    const satInput = document.getElementById("sat");
    document.documentElement.setAttribute('data-sat', satInput.value + "%");
    document.getElementById("sat-label").textContent = satInput.value + "%"
}

function changeVal() {
    const valInput = document.getElementById("val");
    document.documentElement.setAttribute('data-val', valInput.value + "%");
    document.getElementById("val-label").textContent = valInput.value + "%"
}

function colorElementByImage(elem_c, elem_i) {
    const { r, g, b } = getAverageRGB(elem_i);
    const { h, s, v } = rgb2hsv(r, g, b);
    elem_c.setAttribute("data-hue", h);
    elem_c.setAttribute("data-sat", s * 4 + "%");
    elem_c.setAttribute("data-val", v / 5 + "%");
}

function getAverageRGB(imgEl) {

    var blockSize = 5, // only visit every 5 pixels
        defaultRGB = { r: 0, g: 0, b: 0 }, // for non-supporting envs
        canvas = document.createElement('canvas'),
        context = canvas.getContext && canvas.getContext('2d'),
        data, width, height,
        i = -4,
        length,
        rgb = { r: 0, g: 0, b: 0 },
        count = 0;

    if (!context) {
        return defaultRGB;
    }

    height = canvas.height = imgEl.naturalHeight || imgEl.offsetHeight || imgEl.height;
    width = canvas.width = imgEl.naturalWidth || imgEl.offsetWidth || imgEl.width;

    context.drawImage(imgEl, 0, 0);

    try {
        data = context.getImageData(0, 0, width, height);
    } catch (e) {
        /* security error, img on diff domain */
        return defaultRGB;
    }

    length = data.data.length;

    while ((i += blockSize * 4) < length) {
        ++count;
        rgb.r += data.data[i];
        rgb.g += data.data[i + 1];
        rgb.b += data.data[i + 2];
    }

    // ~~ used to floor values
    rgb.r = ~~(rgb.r / count);
    rgb.g = ~~(rgb.g / count);
    rgb.b = ~~(rgb.b / count);

    return rgb;

}

function rgb2hsv(r, g, b) {
    let rabs, gabs, babs, rr, gg, bb, h, s, v, diff, diffc, percentRoundFn;
    rabs = r / 255;
    gabs = g / 255;
    babs = b / 255;
    v = Math.max(rabs, gabs, babs),
        diff = v - Math.min(rabs, gabs, babs);
    diffc = c => (v - c) / 6 / diff + 1 / 2;
    percentRoundFn = num => Math.round(num * 100) / 100;
    if (diff == 0) {
        h = s = 0;
    } else {
        s = diff / v;
        rr = diffc(rabs);
        gg = diffc(gabs);
        bb = diffc(babs);

        if (rabs === v) {
            h = bb - gg;
        } else if (gabs === v) {
            h = (1 / 3) + rr - bb;
        } else if (babs === v) {
            h = (2 / 3) + gg - rr;
        }
        if (h < 0) {
            h += 1;
        } else if (h > 1) {
            h -= 1;
        }
    }
    return {
        h: Math.round(h * 360),
        s: percentRoundFn(s * 100),
        v: percentRoundFn(v * 100)
    };
}

