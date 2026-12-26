const utils = require("../code/utils/utilities.js");

let ip = "";
let referer = "";
let page = "";
let agent = "";

function logVisit(req, res) {

    if (ip !== req.headers['x-forwarded-for'] || referer !== req.headers['referer']) {
        ip = req.headers['x-forwarded-for'];
        referer = req.headers['referer'];
        page = req.url;
        agent = req.headers['user-agent'];
        
        if (!ip) ip = req.ip.split(":")[3];
        console.log(
            `${utils.GetFullDateTime()} ` +
            `[${ip}] ` +
            `To: ${referer} | ` +
            `From: ${page} | ` +
            `Agent: ${agent}`);
    }
}

module.exports = {
    logVisit
}