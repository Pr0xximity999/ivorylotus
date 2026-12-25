import fs from 'fs';
import { JSDOM } from 'jsdom';

export async function ViewPhoto(res, id) {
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

            // List of replacements
            var replacements = {
                '{{title}}': photo.title,
                '{{description}}': photo.description,
                '{{url}}': photo.url,
                '{{url.thumbnail}}': encodeURI(photo.url)+ "?th=w",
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