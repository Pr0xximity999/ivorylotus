//dependencies
const path = require('path');
const cors = require("cors");
const express = require("express");
const {logVisit} = require("./code/middleware");
require('dotenv').config();

//Building the app
const app = express();

//Middleware
app.use(cors());
app.use((req, res, next) =>{
    let subdirectory = req.url.split("/");

    //check if the subdirectory is a page or landingpage
    //Prevents running these methods for every asset that's loaded
    if(req.url === '/' || ['pages'].includes(subdirectory[1])) {     
        logVisit(req, res);
    }
    next();
});
app.use(express.static("./website")); 

// Not found location
app.get('/404', (req, res) => {
    res.sendFile(path.join(__dirname, "./website/pages/404.html"))
})

//Default
app.use((req, res, next) => {
    res.status(404).redirect('/404')
})

// start the Express server
app.listen(process.env.PORT, () => {
    console.log(`Server running at http://localhost:${process.env.PORT}...`);
}).on('error', (err) => {
    console.error('Server startup error:', err);
});
