
const express = require('express');
const session = require('express-session');
const crypto = require('crypto');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
const dotenv = require("dotenv");
dotenv.config();

const INSTAGRAM_CONFIG = {
    appId: process.env.INSTAGRAM_APP_ID,
    appSecret: process.env.INSTAGRAM_APP_SECRET,
    redirectUri: process.env.INSTAGRAM_REDIRECT_URI,
    baseUrl: 'https://api.instagram.com',
    scopes: 'instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments,instagram_business_content_publish,instagram_business_manage_insights'
};

app.use(session({
    secret: 'supersecretkey',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));


// Serve static files from "public" folder
app.use(express.static(path.join(__dirname, 'public')));

app.get('/auth/instagram', async (req, res) => {
    try {
        // Generar state 
        const state = crypto.randomBytes(32).toString('hex');
        const redirectURL = `${INSTAGRAM_CONFIG.baseUrl}/oauth/authorize?client_id=${INSTAGRAM_CONFIG.appId}&redirect_uri=${INSTAGRAM_CONFIG.redirectUri}&scope=${INSTAGRAM_CONFIG.scopes}&response_type=code&state=${state}&force_reauth=true`;
        req.session.instagramState = state;
        res.redirect(redirectURL);

    } catch (error) {
        console.error('Error initiating Instagram OAuth:', error);
        res.status(500).json({ error: 'Error initiating Instagram login' });
    }
});

//Insatagram callback redirect URI
app.get('/auth/instagram/callback', async (req, res) => {

    const { code, error } = req.query;
    if (error) return res.status(400).send(`Instagram auth failed: ${error}`);
    if (!code) return res.status(400).send("Missing ?code parameter from Instagram");

    try {
        // Exchange code for short-lived token
        const tokenResponse = await fetch(`${INSTAGRAM_CONFIG.baseUrl}/oauth/access_token`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                client_id: process.env.INSTAGRAM_APP_ID,
                client_secret: process.env.INSTAGRAM_APP_SECRET,
                grant_type: "authorization_code",
                redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
                code: code,
            }),
        });

        const data = await tokenResponse.json();

        if (data.error_message) {
            console.error("Instagram token error:", data);
            return res.status(400).send(`Instagram token error: ${data.error_message}`);
        }

        PAGE_ACCESS_TOKEN = data.access_token;

        const igAccountUrl = `https://graph.instagram.com/me?access_token=${PAGE_ACCESS_TOKEN}`;
        const igRes = await fetch(igAccountUrl);
        const igData = await igRes.json();

        console.log(igRes)
        if (!igData.id)
            return res.send("No Instagram Business account linked to this Facebook Page.");

        IG_BUSINESS_ID = igData.id;

        req.session.instagramToken = PAGE_ACCESS_TOKEN;
        req.session.instagramUserId = IG_BUSINESS_ID;

        // Redirect back to frontend page with token in query string
        res.redirect(`/index.html?token=${data.access_token}`);

    } catch (err) {
        console.error("Exchange error:", err);
        res.status(500).send("Error exchanging code for token");
    }

});


app.get('/home', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
