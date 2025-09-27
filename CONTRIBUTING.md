# Contributing to Imposter Game

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## We Develop with Github
We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

## We Use [Github Flow](https://guides.github.com/introduction/flow/index.html), So All Code Changes Happen Through Pull Requests
Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes.
5. Make sure your code lints.
6. Issue that pull request!

## Any contributions you make will be under the MIT Software License
In short, when you submit code changes, your submissions are understood to be under the same [MIT License](http://choosealicense.com/licenses/mit/) that covers the project. Feel free to contact the maintainers if that's a concern.

## Report bugs using Github's [issues](https://github.com/yourname/imposter-game/issues)
We use GitHub issues to track public bugs. Report a bug by [opening a new issue](); it's that easy!

**Great Bug Reports** tend to have:

- A quick summary and/or background
- Steps to reproduce
  - Be specific!
  - Give sample code if you can
- What you expected would happen
- What actually happens
- Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

## Use a Consistent Coding Style

* 2 spaces for indentation rather than tabs
* You can try running `npm run lint` for style unification

## Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourname/imposter-game.git
   cd imposter-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

## Project Structure

```
imposter-game/
├── public/             # Frontend files
│   ├── index.html     # Main HTML file
│   ├── app.js         # Client-side JavaScript
│   ├── styles.css     # Styling
│   └── manifest.json  # PWA manifest
├── server.js          # Node.js server
├── package.json       # Dependencies
└── README.md          # Project documentation
```

## Feature Requests

We're always looking for new ideas! Here are some areas where contributions would be especially welcome:

### High Priority
- **UI/UX Improvements**: Better responsive design, animations, accessibility
- **Game Features**: New game modes, customizable timer settings, scoring system
- **Language Support**: Add more languages beyond Telugu and English
- **Performance**: Optimize for larger numbers of players

### Medium Priority
- **Admin Features**: Room moderation, player management
- **Statistics**: Game history, player stats, leaderboards
- **Themes**: Different visual themes and customization options
- **Sound Effects**: Audio feedback for game events

### Technical Improvements
- **Testing**: Unit tests, integration tests
- **Documentation**: API documentation, deployment guides
- **Security**: Input validation, rate limiting, anti-cheat measures
- **Scalability**: Redis integration, clustering support

## Language Localization

We currently support:
- **Telugu** (తెలుగు)
- **English**

To add a new language:

1. Add translations to the `texts` object in `app.js`
2. Update the language selector in `index.html`
3. Test all UI elements in the new language
4. Update documentation

Example translation structure:
```javascript
texts: {
  te: { // Telugu
    welcome: 'స్వాగతం',
    // ... more translations
  },
  en: { // English
    welcome: 'Welcome',
    // ... more translations
  },
  // Add your language here
  fr: { // French
    welcome: 'Bienvenue',
    // ... more translations
  }
}
```

## Code of Conduct

### Our Pledge
We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

## License
By contributing, you agree that your contributions will be licensed under its MIT License.

## Questions?
Feel free to open an issue with the `question` label or reach out to the maintainers directly.

---

## Quick Start for Contributors

Want to jump in quickly? Here are some good first issues:

1. **Add a new language** - Follow the localization guide above
2. **Improve mobile responsiveness** - Test on various devices and fix layout issues
3. **Add sound effects** - Implement audio feedback for game events
4. **Create new themes** - Design alternative color schemes and styles
5. **Write tests** - Add unit tests for game logic functions

**Happy coding!** 🎮✨
