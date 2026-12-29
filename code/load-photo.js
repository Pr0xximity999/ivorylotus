import fs from 'fs/promises';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';

export async function ViewPhotoRaw(req, res) {
    try {
        const id = req.params["id"].toString();
        if (!/^[\w-]+$/.test(id)) return res.sendStatus(400); // no path tricks

        //First check if the photo is cached
        const cached = `cache/${id}.jpg`
        let image = await fs.readFile(cached).catch(() => null);

        // If not cached, process the photo
        if (!image) {
            // Fetch photo
            const photo_res = await fetch(`https://ori.ivorylotus.dev/photo/` + id);
            if (!photo_res.ok) throw new Error(`Failed to fetch photo: ${photo_res.status}`);
            const photo = await photo_res.json();

            // Buffer photo into bytes
            const image_res = await fetch(photo.url);
            if (!image_res.ok) throw new Error(`Photo fetching for metadata failed: ${image_res.status}`);
            image = Buffer.from(await image_res.arrayBuffer());

            // Process image dimensions in case of landscape rotations
            const { orientation } = await sharp(image).metadata();
            if (orientation > 1) {
                image = await sharp(image)
                    .rotate()           // Rotate by EXIF data
                    .keepIccProfile()   // Preserve the colors
                    .jpeg({ quality: 100, chromaSubsampling: '4:4:4' })
                    .toBuffer();
            }

            // Cache photo
            await fs.mkdir("cache", { recursive: true });
            await fs.writeFile(cached, image);
        }

        res.type("image/jpeg").send(image)

    }
    catch (err) {
        console.error("Processing photo failed!: " + err);
        res.status(404).redirect('/404');
        return;
    }
}

export async function ViewPhoto(req, res) {
    try {
        const id = req.params.id;
        const user_agent = (req.headers["user-agent"] ?? "").toLowerCase();
        const data = await fs.readFile("website/photo-album/view.html", "utf8");

        const photo_res = await fetch(`https://ori.ivorylotus.dev/photo/${id}`);
        if (!photo_res.ok) throw new Error(`Photo lookup failed: ${photo_res.status}`);
        const photo = await photo_res.json();
        const taken_dt = Intl.DateTimeFormat("en-UK", { dateStyle: 'long', timeStyle: 'short' }).format(new Date(photo.taken_dt));

        // Some user agents get the big image, while some would trip over large images
        const is_big = ["discord", "telegram"].some(agent => user_agent.includes(agent));
        const url_thumb = is_big
            ? `https://ivorylotus.dev/photo-album/image/${encodeURIComponent(id)}`
            : encodeURI(`${photo.url}?th=wf`);

        // List of replacements
        const replacements = {
            '{{title}}': photo.title,
            '{{description}}': photo.description,
            '{{url}}': photo.url,
            '{{url.thumbnail}}': url_thumb,
            '{{url.card}}': is_big ? "summary_large_image" : "summary",
            '{{url.mime}}': is_big ? "image/jpeg" : "image/webp",
            '{{taken_dt}}': `Taken at ${taken_dt}`
        };

        // Setup the replacer function
        var keys = Object.keys(replacements);
        var regex = new RegExp(keys.join('|'), 'g');
        var replacer = function (str) {
            return str.replace(regex, function (key) {
                return replacements[key];
            });
        }

        const dom = new JSDOM(data);
        const doc = dom.window.document;
        const { NodeFilter } = dom.window;

        // Setup what parts of the DOM gets walked trough
        var treeWalker = doc.createTreeWalker(
            doc.documentElement,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    if ((node.nodeName == '#text' && node.nodeValue) ||
                        (node.nodeName == 'A' && node.href) ||
                        (node.nodeName === 'IMG' && (
                            node.hasAttribute('src') ||
                            node.hasAttribute('width') ||
                            node.hasAttribute('height')
                        )) ||
                        (node.nodeName == 'META' && node.content)) {
                        return NodeFilter.FILTER_ACCEPT;
                    }
                    // Skip this node, but still consider its child nodes
                    return NodeFilter.FILTER_SKIP;
                }
            },
            false
        );

        // Handle different types of nodes
        while (treeWalker.nextNode()) {
            const node = treeWalker.currentNode;
            if (node.nodeName === 'IMG') {
                if (node.hasAttribute('src')) {
                    node.setAttribute('src', replacer(node.getAttribute('src')));
                }
                if (node.hasAttribute('width')) {
                    node.setAttribute('width', replacer(node.getAttribute('width')));
                }
                if (node.hasAttribute('height')) {
                    node.setAttribute('height', replacer(node.getAttribute('height')));
                }
            } else if (node.nodeName === 'A') {
                node.setAttribute('href', replacer(node.getAttribute('href')));
            } else if (node.nodeName === 'META') {
                node.setAttribute('content', replacer(node.getAttribute('content')));
            } else {
                node.nodeValue = replacer(node.nodeValue);
            }
        }

        // Send templated HTML back
        res.send(dom.serialize());
        return;
    }
    catch (err) {
        console.error(`Loading photo failed: ${err}`);
        res.status(404).redirect('/404');
    }
}