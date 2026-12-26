import fs from 'fs';
import { JSDOM } from 'jsdom';
import sharp from 'sharp';


export async function ViewPhoto(req, res) {
    const id = req.params["id"].toString();
    const user_agent = req.headers["user-agent"] ?? "";

    fs.readFile("website/photo-album/view.html", "utf8", async (err, data) => {
        if (err) {
            console.error("Loading photo failed!: " + err);
            res.status(404).redirect('/404');
            return;
        }

        try {
            const photo = await fetch(`https://ori.ivorylotus.dev/photo/` + id)
                .then(res => res.json());
            const taken_dt = Intl.DateTimeFormat("en-UK", { dateStyle: 'long', timeStyle: 'short' }).format(new Date(photo.taken_dt));

            // Some user agents get the big image, while some would trip over large images
            let url_thumb = photo.url + "?th=w";
            let url_card = "sumamry"
            const allowed_agents = ["discord", "telegram"]
            allowed_agents.forEach(elem => {
                if (user_agent.toLowerCase().includes(elem)) {
                    url_thumb += photo.url 
                    url_card = "summary_large_image"
                }  
            });

            // Process image dimensions in case of landscape rotations
            const image_res = await fetch(url_thumb);
            if (!image_res.ok) throw new Error(`Photo fetching for metadata failed: ${photo_res.status}`);
            const image_meta = await sharp(Buffer.from(await image_res.arrayBuffer())).metadata();
            const is_sideways = image_meta.orientation >= 5;
            const image_width = is_sideways ? image_meta.height : image_meta.width;
            const image_height = is_sideways ? image_meta.width : image_meta.height;


            // List of replacements
            var replacements = {
                '{{title}}': photo.title,
                '{{description}}': photo.description,
                '{{url}}': photo.url,
                '{{url.thumbnail}}': encodeURI(url_thumb),
                '{{url.card}}': url_card,
                '{{url.width}}': image_width,
                '{{url.height}}': image_height,
                '{{url.mime}}': `image/${image_meta.format}`,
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
                            (node.nodeName == 'IMG' && node.src) ||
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
                var node = treeWalker.currentNode;
                if (node.nodeName == 'IMG') {
                    node.src = replacer(node.src);
                } else if (node.nodeName == "A") {
                    node.href = replacer(node.href);
                } else if (node.nodeName == 'META') {
                    node.content = replacer(node.content)
                } else { // Inner html content (textcontent)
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

    });
}