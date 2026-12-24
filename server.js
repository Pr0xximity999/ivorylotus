//dependencies
const path = require('path');
const cors = require("cors");
const express = require("express");
const { logVisit } = require("./code/middleware.js");
const { ViewPhoto } = require("./code/load-photo.js")
require('dotenv').config();

//Building the app
const app = express();
const port = process.env.PORT;

//Middleware
app.use(cors());

app.use((req, res, next) => {
    let subdirectory = req.url.split("/");

    //check if the subdirectory is a page or landingpage
    //Prevents running these methods for every asset that's loaded
    if (req.url === '/' || ['pages'].includes(subdirectory[1])) {
        logVisit(req, res);
    }
    next();
});
app.use(express.static("./website"));

//Photo inspector
app.get('/pages/photo-album/view/:id', (req, res) => {
    ViewPhoto(res, req.params["id"].toString())
})


// Not found location
app.get('/404', (req, res) => {
    res.sendFile(path.join(__dirname, "./website/pages/404.html"))
})


//Default
app.use((req, res, next) => {
    res.status(404).redirect('/404')
})

// start the Express server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}...`);
}).on('error', (err) => {
    console.error('Server startup error:', err);
});
