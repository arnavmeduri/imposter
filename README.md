# 🎭 మోసగాడు గేమ్ - Imposter Game

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v14+-green.svg)](https://nodejs.org/)
[![Contributions Welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg?style=flat)](CONTRIBUTING.md)

A multiplayer "Imposter" game with Telugu language support that can be played on web browsers, Android, and iPhone devices.

**Perfect for parties, family gatherings, and online hangouts!** 🎉

## Features

- **Multilingual Support**: Telugu and English languages
- **Cross-Platform**: Works on web browsers, Android, and iPhone
- **Real-time Multiplayer**: 3-10 players per room
- **Room-based System**: Join games using unique 6-character codes
- **Responsive Design**: Optimized for mobile and desktop
- **PWA Support**: Can be installed as an app on mobile devices
- **Dark Mode**: Automatic dark mode support based on device preference

## How to Play

1. **Create or Join a Room**: 
   - One player creates a room and shares the 6-character code
   - Other players join using the code

2. **Game Setup**:
   - All players see a category (e.g., "Animals", "Food", etc.)
   - All players except one (the imposter) see the same word
   - The imposter sees "మోసగాడు" (Imposter) instead

3. **Gameplay**:
   - Players discuss the word without saying it directly
   - The imposter tries to blend in and figure out the word
   - Other players try to identify the imposter

4. **Goal**:
   - Regular players: Find the imposter
   - Imposter: Avoid being detected and guess the word

## Installation and Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. **Clone or download the project**
2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open the game**:
   - Visit `http://localhost:3000` in your browser
   - Share this URL with other players to join

### Mobile Installation

The game supports Progressive Web App (PWA) features:

1. **Android**: Open in Chrome and tap "Add to Home Screen"
2. **iPhone**: Open in Safari and tap "Add to Home Screen"

## Customization

### Adding New Languages (Game Words)

Words are now stored as JSON files in `data/words/`.

1. Create a new file: `data/words/<language>.json`
2. Use this schema:
   ```json
   {
     "categories": {
       "Category Name": ["Word1", "Word2", "Word3"],
       "Another Category": ["WordA", "WordB"]
     }
   }
   ```
3. Start a room with that language (the value you pass from the client should match `<language>`)
4. Restart the server

Examples:
- `data/words/english.json`
- `data/words/telugu.json`

### Adding UI Translations (Optional)

Add UI text in `public/app.js` under the `uiText` object and add your language to the selector in `public/index.html`.

### Customizing Game Rules

Modify these variables in `server.js`:
- `maxPlayers`: Maximum players per room (default: 10)
- `minPlayers`: Minimum players to start (default: 3)

## Technical Architecture

- **Backend**: Node.js with Express and Socket.io for real-time communication
- **Frontend**: Vanilla JavaScript with responsive CSS
- **Real-time Communication**: WebSockets for instant multiplayer updates
- **Mobile Support**: Progressive Web App with offline caching
- **Fonts**: Google Fonts with Telugu script support

## File Structure

```
imposter_new/
├── server.js              # Main server file
├── package.json          # Dependencies and scripts
├── public/              # Static files
│   ├── index.html       # Main HTML file
│   ├── styles.css       # Responsive CSS styles
│   ├── app.js          # Frontend JavaScript
│   ├── sw.js           # Service worker for PWA
│   └── manifest.json   # PWA manifest
└── README.md           # This file
```

## Browser Compatibility

- **Modern Browsers**: Chrome, Firefox, Safari, Edge (latest versions)
- **Mobile Browsers**: Chrome Mobile, Safari Mobile, Samsung Internet
- **Features**: WebSockets, CSS Grid, Flexbox, Service Workers

## Deployment

### Local Network (same WiFi)
```bash
# Find your local IP address
ifconfig # On Mac/Linux
ipconfig # On Windows

# Share http://YOUR_IP:3000 with other players
```

### Cloud Deployment
The app can be deployed to:
- Heroku
- Railway
- Vercel (with serverless functions)
- DigitalOcean App Platform
- AWS/Google Cloud/Azure

## Contributing

To add new features or languages:
1. Fork the repository
2. Create your feature branch
3. Test thoroughly on multiple devices
4. Submit a pull request

## License

MIT License - feel free to use and modify for your needs.

## Support

For issues or questions:
- Check the console for error messages
- Ensure all players are on the same network/server
- Verify WebSocket connections are not blocked by firewalls

---

## 🤝 Contributing

We welcome contributions from everyone! Whether you're a beginner or an experienced developer, there are many ways to help:

### Quick Ways to Contribute
- 🐛 **Report bugs** - Found an issue? Let us know!
- 💡 **Suggest features** - Have an idea? We'd love to hear it!
- 🌍 **Add languages** - Help make the game accessible to more people
- 📱 **Improve mobile experience** - Make it work better on phones/tablets
- 🎨 **Design improvements** - Better UI/UX is always welcome

**See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.**

---

**Made with ❤️ for the global gaming community** 🎮
