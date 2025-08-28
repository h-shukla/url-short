const express = require("express");
const app = express();
const cors = require("cors");
const mongoose = require("mongoose");
const UrlModel = require("./UrlModel");

// env setup
require("dotenv").config({
    path: "./.env",
    quiet: true,
});
const port = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(cors());

// db connection
mongoose
    .connect(process.env.DB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.log(err));

app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.post("/shorten", async (req, res) => {
    const shortUrl = Math.random().toString(36).substring(2, 8);
    const prevEntry = await UrlModel.findOne({ shortUrl: shortUrl });
    console.log(req.body.originalUrl);
    if (prevEntry) {
        res.status(500).json({ message: "Internal Server Error!" });
    }
    try {
        const newEntry = await UrlModel.create({
            originalUrl: req.body.originalUrl,
            shortUrl: shortUrl,
        });
        res.status(200).json({
            message: "URL shortened successfully!",
            url: newEntry.shortUrl,
        });
    } catch (error) {
        console.log(error);
        res.status(400).json({ message: "Error creating short URL!" });
    }
});

app.get("/:shortUrl", async (req, res) => {
    const shortUrl = req.params.shortUrl;
    if (!shortUrl) {
        return res.status(400).json({ message: "Short URL is required!" });
    }
    try {
        const entry = await UrlModel.findOne({ shortUrl: shortUrl });
        res.redirect(entry.originalUrl);
    } catch (error) {
        console.log(error);
        res.status(404).json({ message: "Short URL not found!" });
    }
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
