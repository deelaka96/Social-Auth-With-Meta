# Instagram OAuth Demo App

This is a simple **Node.js + Express + Instagram OAuth** demo application.  
It allows users to log in with Instagram, exchange the authorization code for an access token.
---

# Requirements

- [Node.js](https://nodejs.org/) v16+  
- [npm](https://www.npmjs.com/)  
- [ngrok](https://ngrok.com/) (for public HTTPS callback URL during local dev)  
- An **Instagram Developer App** (create via [Meta Developers](https://developers.facebook.com/))  

---

# Setup

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` file** in the project root:

   ```env
   PORT=3000
   INSTAGRAM_CLIENT_ID=your_instagram_client_id
   INSTAGRAM_CLIENT_SECRET=your_instagram_client_secret
   INSTAGRAM_REDIRECT_URI=https://<your-ngrok-subdomain>.ngrok.io/callback
   ```

   🔑 Replace values with your Instagram app credentials.

4. **Run the server**
   ```bash
   npm start
   ```

   The app will start on:
   ```
   http://localhost:3000
   ```

5. **Expose with ngrok** (for Instagram callback)
   ```bash
   ngrok http 3000
   ```
   Copy the HTTPS URL (e.g. `https://1234abcd.ngrok.io`)  
   Update your **Instagram App Redirect URI** in the developer dashboard to:

   ```
   https://1234abcd.ngrok.io/callback
   ```

---

## 📡 API Endpoints

| Endpoint             | Method | Description |
|----------------------|--------|-------------|
| `/instagram-auth`    | GET    | Redirects to Instagram login page |
| `/callback`          | GET    | Instagram redirect URL, exchanges `code` for token |
| `/api/me`            | GET    | Returns authenticated user’s profile |
| `/api/media`         | GET    | Returns user’s recent media (images/videos) |
| `/api/logout`        | GET    | Logs out and clears session |

---

## 💻 Frontend

The `public/index.html` provides a simple UI:
- **Login with Instagram** button → Starts OAuth flow  
- Displays the **access token** after successful login  
- You can extend it with calls to `/api/me` and `/api/media`  

---
