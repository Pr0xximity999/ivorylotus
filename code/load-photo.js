import fs from 'fs';
import { JSDOM } from 'jsdom';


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
            const big_image_agents = ["discord"];
            const is_big = big_image_agents.some(agent => user_agent.toLowerCase().includes(agent));

            const url_thumb = is_big ? photo.url : `${photo.url}?th=w`;
            const url_card = is_big ? "summary_large_image" : "summary";

            const ext = new URL(photo.url).pathname.split('.').pop().toLowerCase();
            const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;


            // List of replacements
            var replacements = {
                '{{title}}': photo.title,
                '{{description}}': photo.description,
                '{{url}}': photo.url,
                '{{url.thumbnail}}': encodeURI(url_thumb),
                '{{url.card}}': url_card,
                '{{url.mime}}': `image/${mime}`,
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