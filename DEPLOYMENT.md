# Deployment Guide - Imposter Game

This guide covers multiple ways to deploy your Telugu Imposter Game to make it accessible over the internet.

## 🚀 Quick Deployment Options

### 1. **Railway (Recommended - Free & Easy)**

Railway is perfect for this Node.js app with minimal setup:

1. **Create account**: Go to [railway.app](https://railway.app) and sign up
2. **Connect GitHub**: Connect your GitHub account
3. **Deploy from GitHub**:
   - Push your code to GitHub
   - Click "Deploy from GitHub" on Railway
   - Select your repository
   - Railway auto-detects Node.js and deploys

4. **Environment Variables**: None needed for basic setup
5. **Custom Domain**: Railway provides a free subdomain like `yourapp.railway.app`
6. **Auto-deploys**: Automatically redeploys when you push to GitHub

**Deployment time**: ~3 minutes
**Cost**: Free tier with generous limits

### 1.5. **Render (Free Alternative to Heroku)**

Render has replaced Heroku as a popular free option:

1. **Create account**: Go to [render.com](https://render.com) and sign up
2. **Connect GitHub**: Link your GitHub repository
3. **Create Web Service**:
   - Choose "Web Service"
   - Connect your repository
   - Build Command: `npm install`
   - Start Command: `npm start`
4. **Deploy**: Render automatically builds and deploys

**URL**: `https://your-app-name.onrender.com`
**Cost**: Free tier available (apps may sleep after 15 minutes of inactivity)

### 2. **Heroku (Note: No Longer Free)**

⚠️ **Important**: Heroku eliminated free tier in November 2022. Now requires paid plan (~$7/month).

1. **Install Heroku CLI**: Download from [heroku.com](https://devcenter.heroku.com/articles/heroku-cli)

2. **Create Heroku app**:
   ```bash
   # Login to Heroku
   heroku login
   
   # Create app (replace 'your-app-name' with unique name)
   heroku create your-imposter-game
   
   # Deploy
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

3. **Open your app**:
   ```bash
   heroku open
   ```

**URL**: `https://your-app-name.herokuapp.com`

### 3. **Vercel (Serverless)**

Vercel works great for this app:

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel
   ```

3. **Follow prompts** - Vercel will give you a live URL

**Note**: For Vercel, you might need to add a `vercel.json` file (I'll create one below).

### 4. **DigitalOcean App Platform**

1. Go to [digitalocean.com](https://digitalocean.com)
2. Create account and navigate to "Apps"
3. "Create App" → Connect GitHub → Select repository
4. Choose "Basic" plan (free tier available)
5. Deploy!

**URL**: `https://yourapp.ondigitalocean.app`

### 5. **Netlify (with Functions)**

For Netlify deployment with serverless functions:

1. Go to [netlify.com](https://netlify.com)
2. "Add new site" → "Import an existing project"
3. Connect GitHub and select repository
4. Configure build settings (I'll add netlify.toml below)

---

## 📁 Deployment Configuration Files

Let me create the necessary config files for different platforms:

### For Vercel (`vercel.json`):
```json
{
  "version": 2,
  "name": "imposter-game",
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/socket.io/(.*)",
      "dest": "/server.js"
    },
    {
      "src": "/(.*)",
      "dest": "/server.js"
    }
  ]
}
```

### For Netlify (`netlify.toml`):
```toml
[build]
  command = "npm install"
  functions = "functions"
  publish = "public"

[dev]
  command = "npm start"
  port = 3000

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### For Railway/Heroku (already configured via `package.json`)

The `package.json` already has the correct start script.

---

## 🌐 Local Network Deployment (Same WiFi)

To share with friends on the same WiFi network:

1. **Find your local IP**:
   ```bash
   # On Mac/Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # On Windows
   ipconfig | findstr IPv4
   ```

2. **Start server**:
   ```bash
   npm start
   ```

3. **Share URL**: Give friends `http://YOUR_LOCAL_IP:3000`
   - Example: `http://192.168.1.100:3000`

4. **Firewall**: Make sure port 3000 is open on your firewall

---

## 🔧 Production Optimizations

For production deployment, consider these optimizations:

### 1. **Environment Variables**
Create a `.env` file (don't commit this):
```bash
PORT=3000
NODE_ENV=production
```

Update `server.js`:
```javascript
const PORT = process.env.PORT || 3000;
```

### 2. **Enable Compression**
```bash
npm install compression
```

Add to `server.js`:
```javascript
const compression = require('compression');
app.use(compression());
```

### 3. **Rate Limiting**
```bash
npm install express-rate-limit
```

### 4. **HTTPS Redirect**
Most platforms handle this automatically, but you can force it:
```javascript
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https') {
    res.redirect(`https://${req.header('host')}${req.url}`);
  } else {
    next();
  }
});
```

---

## 📱 Custom Domain Setup

### Free Custom Domain Options:
1. **Freenom**: Free domains (.tk, .ml, .ga, .cf)
2. **NoIP**: Free subdomain service
3. **DuckDNS**: Free subdomain service

### Paid Domain Setup:
1. **Buy domain**: Namecheap, GoDaddy, Cloudflare
2. **DNS Setup**: Point A record to your deployment IP
3. **SSL**: Most platforms provide free SSL automatically

---

## 🚨 Important Notes

### Security Considerations:
- The current setup is for fun/personal use
- For public internet deployment, consider:
  - Rate limiting for room creation
  - Input validation and sanitization
  - Anti-spam measures
  - User authentication (optional)

### Performance:
- Current setup supports ~50-100 concurrent players
- For more users, consider Redis for scaling Socket.io

### Monitoring:
- Use platform-specific monitoring tools
- Check logs: `heroku logs --tail` (for Heroku)

---

## 🎯 Recommended for Beginners:

1. **Railway** - Easiest deployment
2. **Heroku** - Most documentation available
3. **Vercel** - Great performance

All provide free tiers perfect for your game!

---

## 📞 Troubleshooting

### Common Issues:

1. **WebSocket Connection Fails**:
   - Ensure platform supports WebSockets
   - Check if ports are correctly configured

2. **App Crashes on Startup**:
   - Check logs for errors
   - Ensure all dependencies are in `package.json`

3. **Can't Connect from Mobile**:
   - Ensure HTTPS is enabled
   - Check if URL is accessible from mobile browser

4. **Game State Not Syncing**:
   - WebSocket connection issue
   - Check browser console for errors

Need help? Most deployment platforms have excellent documentation and support!
