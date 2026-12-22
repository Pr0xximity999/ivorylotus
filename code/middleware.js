const utils = require("../code/utils/utilities.js");

let ip = "";
let referer = "";
let page = "";
function logVisit (req, res) {
    let subdirectory = req.url.split("/");

    //check if the subdirectory is a page or landingpage
    if(['', 'pages'].includes(subdirectory[1]) || subdirectory[1][-1] == '')
    {
        
        if(ip !== req.headers['x-forwarded-for'] || referer !== req.headers['referer'])
        {
            ip = req.headers['x-forwarded-for']
            if(!ip) ip = req.ip.split(":")[3];
            referer = req.headers['referer']
            page = req.url
            console.log(
                `${utils.GetFullDateTime()}| ` +
                `[${ip}] ` +
                `To: ${referer} | `+
                `From: ${page}`);
        }
    }
}
module.exports = {
    logVisit
}