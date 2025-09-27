// Game state
console.log('=== IMPOSTER GAME v1.0.0 LOADING ===');

// Debug function available immediately
window.debugTimer = function() {
    console.log('=== EARLY TIMER DEBUG ===');
    console.log('Function called successfully');
    const timer = document.getElementById('discussion-timer');
    const display = document.getElementById('timer-display');
    const button = document.getElementById('ready-to-vote');
    
    console.log('Timer element:', timer);
    console.log('Display element:', display);
    console.log('Button element:', button);
    
    if (timer) {
        timer.style.display = 'block';
        timer.style.background = 'red';
        timer.style.color = 'white';
        timer.style.padding = '20px';
        timer.style.zIndex = '9999';
        console.log('Made timer visible with red background');
    }
};

console.log('Debug function defined');

let socket;
let currentScreen = 'home';
let discussionTimer = null;
let gameState = {
    player: null,
    room: null,
    language: 'telugu',
    isHost: false,
    gamePhase: 'lobby', // lobby, discussion, voting, results
    selectedVote: null,
    hasVoted: false
};

// UI Text in multiple languages
const uiText = {
    telugu: {
        connecting: 'కనెక్ట్ అవుతోంది...',
        connected: 'కనెక్ట్ అయింది!',
        connectionError: 'కనెక్షన్ లోపం',
        roomCreated: 'గది సృష్టించబడింది!',
        roomJoined: 'గదిలో చేరారు!',
        roomNotFound: 'గది కనుగొనబడలేదు',
        roomFull: 'గది నిండిపోయింది',
        gameInProgress: 'గేమ్ ఇప్పటికే మొదలైంది',
        playerNameRequired: 'మీ పేరు అవసరం',
        roomCodeRequired: 'గది కోడ్ అవసరం',
        copySuccess: 'కాపీ అయింది!',
        notEnoughPlayers: 'తగినంత ఆటగాళ్లు లేరు (కనీసం 3)',
        youAreHost: 'మీరు హోస్ట్',
        gameStarted: 'గేమ్ మొదలైంది!',
        roundStarted: 'కొత్త రౌండ్ మొదలైంది'
    },
    english: {
        connecting: 'Connecting...',
        connected: 'Connected!',
        connectionError: 'Connection Error',
        roomCreated: 'Room Created!',
        roomJoined: 'Joined Room!',
        roomNotFound: 'Room not found',
        roomFull: 'Room is full',
        gameInProgress: 'Game already in progress',
        playerNameRequired: 'Player name is required',
        roomCodeRequired: 'Room code is required',
        copySuccess: 'Copied!',
        notEnoughPlayers: 'Not enough players (minimum 3)',
        youAreHost: 'You are the host',
        gameStarted: 'Game Started!',
        roundStarted: 'New round started'
    }
};

// DOM elements
const elements = {
    // Screens
    homeScreen: document.getElementById('home-screen'),
    joinRoomScreen: document.getElementById('join-room-screen'),
    lobbyScreen: document.getElementById('lobby-screen'),
    gameScreen: document.getElementById('game-screen'),
    loadingScreen: document.getElementById('loading-screen'),
    
    // Forms and inputs
    languageSelect: document.getElementById('language'),
    playerNameInput: document.getElementById('player-name'),
    roomCodeInput: document.getElementById('room-code'),
    
    // Buttons
    createRoomBtn: document.getElementById('create-room-btn'),
    joinRoomBtn: document.getElementById('join-room-btn'),
    joinRoomSubmit: document.getElementById('join-room-submit'),
    backFromJoin: document.getElementById('back-from-join'),
    leaveRoom: document.getElementById('leave-room'),
    startGame: document.getElementById('start-game'),
    copyCode: document.getElementById('copy-code'),
    
    // Display elements
    displayRoomCode: document.getElementById('display-room-code'),
    hostName: document.getElementById('host-name'),
    playerCount: document.getElementById('player-count'),
    playersList: document.getElementById('players-list'),
    joinError: document.getElementById('join-error'),
    
    // Game elements
    gameCategory: document.getElementById('game-category'),
    currentRound: document.getElementById('current-round'),
    playerWord: document.getElementById('player-word'),
    wordCard: document.getElementById('word-card'),
    imposterIndicator: document.getElementById('imposter-indicator'),
    
    // Game actions
    discussionTimer: document.getElementById('discussion-timer'),
    timerDisplay: document.getElementById('timer-display'),
    readyToVote: document.getElementById('ready-to-vote'),
    votingPhase: document.getElementById('voting-phase'),
    votingPlayersList: document.getElementById('voting-players-list'),
    gameResults: document.getElementById('game-results'),
    resultsTitle: document.getElementById('results-title'),
    resultsContent: document.getElementById('results-content'),
    nextRound: document.getElementById('next-round'),
    endGame: document.getElementById('end-game'),
    hostControls: document.getElementById('host-controls'),
    waitingForHost: document.getElementById('waiting-for-host'),
    leaveGame: document.getElementById('leave-game'),
    hostGameControls: document.getElementById('host-game-controls'),
    cancelRound: document.getElementById('cancel-round'),
    
    // Modals
    errorModal: document.getElementById('error-modal'),
    successModal: document.getElementById('success-modal'),
    errorMessage: document.getElementById('error-message'),
    successMessage: document.getElementById('success-message'),
    errorOk: document.getElementById('error-ok'),
    successOk: document.getElementById('success-ok')
};

// Utility functions
function getText(key) {
    return uiText[gameState.language][key] || key;
}

function showScreen(screenName) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Force hide loading screen
    elements.loadingScreen.classList.remove('active');
    
    // Show requested screen
    const screen = elements[screenName + 'Screen'];
    if (screen) {
        screen.classList.add('active');
        currentScreen = screenName;
    }
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorModal.classList.add('active');
}

function showSuccess(message) {
    elements.successMessage.textContent = message;
    elements.successModal.classList.add('active');
}

function hideModals() {
    elements.errorModal.classList.remove('active');
    elements.successModal.classList.remove('active');
}

function showJoinError(message) {
    elements.joinError.textContent = message;
    elements.joinError.classList.add('active');
    setTimeout(() => {
        elements.joinError.classList.remove('active');
    }, 5000);
}

function getPlayerInitials(name) {
    return name.split(' ').map(word => word.charAt(0)).join('').substring(0, 2).toUpperCase();
}

function updatePlayersList(players) {
    const container = elements.playersList;
    container.innerHTML = '';
    
    players.forEach((player, index) => {
        const isHost = player.id === gameState.room.hostId;
        const isCurrentPlayer = player.id === gameState.player.id;
        
        const playerDiv = document.createElement('div');
        playerDiv.className = 'player-item';
        playerDiv.innerHTML = `
            <div class="player-avatar">${getPlayerInitials(player.name)}</div>
            <div class="player-name">${player.name}</div>
            ${isHost ? '<span class="host-badge">HOST</span>' : ''}
        `;
        
        if (isCurrentPlayer) {
            playerDiv.style.background = '#e0e7ff';
        }
        
        container.appendChild(playerDiv);
    });
    
    elements.playerCount.textContent = players.length;
}

// Removed redundant game players list function

function startDiscussionTimer(duration = 120) { // 2 minutes default
    let timeLeft = duration;
    console.log('Timer function called, showing elements...');
    
    // Ensure elements exist before trying to show them
    if (elements.discussionTimer && elements.readyToVote && elements.timerDisplay) {
        elements.discussionTimer.style.display = 'block';
        elements.readyToVote.style.display = 'block';
        
        // Set initial timer display
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        elements.timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        console.log('Timer elements shown, starting countdown...');
        
        discussionTimer = setInterval(() => {
            timeLeft--;
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            elements.timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            if (timeLeft <= 0) {
                clearInterval(discussionTimer);
                elements.discussionTimer.style.display = 'none';
                elements.readyToVote.style.display = 'none';
                startVotingPhase();
            }
        }, 1000);
    } else {
        console.error('Timer elements not found!');
    }
}

function startVotingPhase() {
    gameState.gamePhase = 'voting';
    elements.votingPhase.style.display = 'block';
    elements.readyToVote.style.display = 'none';
    
    // Create voting list
    updateVotingList();
    
    // Notify server
    socket.emit('start-voting', { roomCode: gameState.room.code });
}

function updateVotingList() {
    const container = elements.votingPlayersList;
    container.innerHTML = '';
    
    gameState.room.players.forEach(player => {
        if (player.id === gameState.player.id) return; // Can't vote for yourself
        
        const playerDiv = document.createElement('div');
        playerDiv.className = 'voting-player-item';
        playerDiv.innerHTML = `
            <div class="vote-avatar">${getPlayerInitials(player.name)}</div>
            <div class="vote-player-name">${player.name}</div>
            <div class="vote-count" style="display: none;">0</div>
        `;
        
        playerDiv.addEventListener('click', () => {
            if (gameState.hasVoted) return;
            
            // Clear previous selection
            document.querySelectorAll('.voting-player-item').forEach(item => {
                item.classList.remove('selected');
            });
            
            // Select this player
            playerDiv.classList.add('selected');
            gameState.selectedVote = player.id;
            
            // Submit vote
            submitVote(player.id);
        });
        
        container.appendChild(playerDiv);
    });
}

function submitVote(votedPlayerId) {
    if (gameState.hasVoted) return;
    
    gameState.hasVoted = true;
    socket.emit('submit-vote', {
        roomCode: gameState.room.code,
        votedFor: votedPlayerId
    });
    
    // Update UI
    document.querySelectorAll('.voting-player-item').forEach(item => {
        item.classList.add('voted');
    });
}

function showGameResults(results) {
    elements.gameResults.style.display = 'block';
    elements.votingPhase.style.display = 'none';
    
    const { imposterWon, imposterName, votingResults, correctWord } = results;
    
    let content = `<div class="result-item imposter-revealed">
        <strong>మోసగాడు / Imposter:</strong> ${imposterName}
    </div>`;
    
    if (correctWord) {
        content += `<div class="result-item">
            <strong>అసలు పదం / The word was:</strong> ${correctWord}
        </div>`;
    }
    
    content += '<div class="result-item"><strong>ఓట్లు / Votes:</strong><br>';
    votingResults.forEach(result => {
        content += `${result.playerName}: ${result.votes} votes<br>`;
    });
    content += '</div>';
    
    if (imposterWon) {
        content = `<div class="winner-announcement">
            మోసగాడు గెలిచాడు! / Imposter Wins!
        </div>` + content;
    } else {
        content = `<div class="loser-announcement">
            మోసగాడు పట్టుబడ్డాడు! / Imposter Caught!
        </div>` + content;
    }
    
    elements.resultsContent.innerHTML = content;
    
    // Show appropriate controls based on host status
    console.log('=== GAME RESULTS DEBUG ===');
    console.log('isHost:', gameState.isHost);
    console.log('hostControls element:', elements.hostControls);
    console.log('waitingForHost element:', elements.waitingForHost);
    console.log('nextRound button:', elements.nextRound);
    console.log('endGame button:', elements.endGame);
    
    if (gameState.isHost) {
        console.log('HOST: Showing host controls');
        if (elements.hostControls) {
            elements.hostControls.classList.add('visible');
            elements.hostControls.classList.remove('hidden');
            elements.hostControls.style.display = 'block';
            elements.hostControls.style.visibility = 'visible';
            console.log('Host controls made visible with class');
            console.log('Host controls computed style:', window.getComputedStyle(elements.hostControls).display);
        }
        if (elements.nextRound) {
            elements.nextRound.style.display = 'inline-block';
            elements.nextRound.style.visibility = 'visible';
            console.log('Next round button forced visible');
        }
        if (elements.endGame) {
            elements.endGame.style.display = 'inline-block';
            elements.endGame.style.visibility = 'visible';
            console.log('End game button forced visible');
        }
        if (elements.waitingForHost) {
            elements.waitingForHost.classList.remove('visible');
            elements.waitingForHost.classList.add('hidden');
            elements.waitingForHost.style.display = 'none';
        }
    } else {
        console.log('NON-HOST: Showing waiting message');
        if (elements.hostControls) {
            elements.hostControls.classList.remove('visible');
            elements.hostControls.classList.add('hidden');
            elements.hostControls.style.display = 'none';
        }
        if (elements.waitingForHost) {
            elements.waitingForHost.classList.add('visible');
            elements.waitingForHost.classList.remove('hidden');
            console.log('Waiting message made visible with class');
        }
    }
}

function validatePlayerName() {
    const name = elements.playerNameInput.value.trim();
    if (!name) {
        showError(getText('playerNameRequired'));
        return false;
    }
    return name;
}

function validateRoomCode() {
    const code = elements.roomCodeInput.value.trim();
    if (!code || code.length !== 6) {
        showError(getText('roomCodeRequired'));
        return false;
    }
    return code.toUpperCase();
}

// Socket connection and event handlers
function initializeSocket() {
    // Don't show loading screen at all - go directly to home
    console.log('Initializing socket...');
    
    socket = io();
    
    socket.on('connect', () => {
        console.log('Connected to server');
        // Ensure we're on home screen
        showScreen('home');
    });
    
    socket.on('disconnect', () => {
        console.log('Disconnected from server');
        showError(getText('connectionError'));
    });
    
    socket.on('room-created', (data) => {
        gameState.room = data.room;
        gameState.player = data.player;
        gameState.isHost = true;
        
        elements.displayRoomCode.textContent = data.roomCode;
        elements.hostName.textContent = data.player.name;
        updatePlayersList(data.room.players);
        elements.startGame.style.display = 'block';
        
        showScreen('lobby');
    });
    
    socket.on('room-joined', (data) => {
        gameState.room = data.room;
        gameState.player = data.player;
        gameState.isHost = data.player.id === data.room.hostId;
        
        elements.displayRoomCode.textContent = data.room.code;
        const hostPlayer = data.room.players.find(p => p.id === data.room.hostId);
        elements.hostName.textContent = hostPlayer ? hostPlayer.name : 'Unknown';
        updatePlayersList(data.room.players);
        elements.startGame.style.display = gameState.isHost ? 'block' : 'none';
        
        showScreen('lobby');
    });
    
    socket.on('join-error', (data) => {
        showJoinError(data.error);
    });
    
    socket.on('player-joined', (data) => {
        if (gameState.room) {
            gameState.room.players = data.players;
            updatePlayersList(data.players);
        }
    });
    
    socket.on('player-left', (data) => {
        if (gameState.room) {
            gameState.room.players = data.players;
            updatePlayersList(data.players);
        }
    });
    
    socket.on('new-host', (data) => {
        if (gameState.player && gameState.player.id === data.newHostId) {
            gameState.isHost = true;
            elements.startGame.style.display = 'block';
            showSuccess(getText('youAreHost'));
        }
        elements.hostName.textContent = data.newHostName;
    });
    
    socket.on('game-started', (data) => {
        gameState.gamePhase = 'discussion';
        gameState.hasVoted = false;
        gameState.selectedVote = null;
        
        elements.gameCategory.textContent = data.category;
        elements.playerWord.textContent = data.word;
        elements.currentRound.textContent = gameState.room ? gameState.room.currentRound : 1;
        
        if (data.isImposter) {
            elements.imposterIndicator.style.display = 'block';
            elements.wordCard.style.background = 'linear-gradient(135deg, #dc2626, #ef4444)';
        } else {
            elements.imposterIndicator.style.display = 'none';
            elements.wordCard.style.background = 'linear-gradient(135deg, #4c51bf, #5a67d8)';
        }
        
        // Hide previous game elements
        elements.votingPhase.style.display = 'none';
        elements.gameResults.style.display = 'none';
        elements.nextRound.style.display = 'none';
        
        // Show host controls during game
        if (gameState.isHost) {
            elements.hostGameControls.style.display = 'flex';
        } else {
            elements.hostGameControls.style.display = 'none';
        }
        
        showScreen('game');
        hideModals(); // Ensure no modals are blocking
        
        // Force hide loading screen if it's still showing
        elements.loadingScreen.classList.remove('active');
        
        // Start discussion timer immediately
        console.log('Starting discussion timer...');
        startDiscussionTimer(120); // 2 minutes
    });
    
    socket.on('game-state-update', (data) => {
        if (data.currentRound) {
            elements.currentRound.textContent = data.currentRound;
        }
    });
    
    socket.on('game-error', (data) => {
        showError(data.error);
    });
    
    socket.on('voting-started', (data) => {
        if (gameState.gamePhase !== 'voting') {
            clearInterval(discussionTimer);
            startVotingPhase();
        }
    });
    
    socket.on('vote-update', (data) => {
        // Update vote counts in real-time
        data.votes.forEach(voteData => {
            const playerElement = [...document.querySelectorAll('.voting-player-item')]
                .find(elem => elem.querySelector('.vote-player-name').textContent === voteData.playerName);
            if (playerElement) {
                const voteCount = playerElement.querySelector('.vote-count');
                voteCount.textContent = voteData.votes;
                voteCount.style.display = voteData.votes > 0 ? 'block' : 'none';
            }
        });
    });
    
    socket.on('game-results', (data) => {
        showGameResults(data);
    });
    
    socket.on('round-cancelled', (data) => {
        clearInterval(discussionTimer);
        showScreen('lobby');
        showSuccess(data.message);
    });
}

// Event listeners
function setupEventListeners() {
    // Language selection
    elements.languageSelect.addEventListener('change', (e) => {
        gameState.language = e.target.value;
    });
    
    // Navigation buttons
    elements.createRoomBtn.addEventListener('click', () => {
        const playerName = validatePlayerName();
        if (playerName) {
            socket.emit('create-room', {
                playerName: playerName,
                language: gameState.language
            });
        }
    });
    
    elements.joinRoomBtn.addEventListener('click', () => {
        const playerName = validatePlayerName();
        if (playerName) {
            showScreen('joinRoom');
        }
    });
    
    elements.joinRoomSubmit.addEventListener('click', () => {
        const playerName = validatePlayerName();
        const roomCode = validateRoomCode();
        if (playerName && roomCode) {
            socket.emit('join-room', {
                playerName: playerName,
                roomCode: roomCode
            });
        }
    });
    
    elements.backFromJoin.addEventListener('click', () => {
        showScreen('home');
    });
    
    elements.leaveRoom.addEventListener('click', () => {
        if (socket) {
            socket.disconnect();
            socket.connect();
        }
        gameState.room = null;
        gameState.player = null;
        gameState.isHost = false;
        showScreen('home');
    });
    
    elements.startGame.addEventListener('click', () => {
        if (gameState.room && gameState.room.players.length >= 3) {
            socket.emit('start-game', {
                roomCode: gameState.room.code
            });
        } else {
            showError(getText('notEnoughPlayers'));
        }
    });
    
    elements.copyCode.addEventListener('click', async () => {
        const originalText = elements.copyCode.textContent;
        try {
            await navigator.clipboard.writeText(gameState.room.code);
            // Show copied feedback
            elements.copyCode.textContent = 'కాపీ అయింది! / Copied!';
            elements.copyCode.style.background = '#4CAF50';
            setTimeout(() => {
                elements.copyCode.textContent = originalText;
                elements.copyCode.style.background = '';
            }, 2000);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = gameState.room.code;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            // Show copied feedback
            elements.copyCode.textContent = 'కాపీ అయింది! / Copied!';
            elements.copyCode.style.background = '#4CAF50';
            setTimeout(() => {
                elements.copyCode.textContent = originalText;
                elements.copyCode.style.background = '';
            }, 2000);
        }
    });
    
    // Game action buttons
    elements.readyToVote.addEventListener('click', () => {
        clearInterval(discussionTimer);
        elements.discussionTimer.style.display = 'none';
        elements.readyToVote.style.display = 'none';
        startVotingPhase();
    });
    
    elements.nextRound.addEventListener('click', () => {
        if (gameState.isHost) {
            socket.emit('start-game', {
                roomCode: gameState.room.code
            });
        }
    });
    
    elements.endGame.addEventListener('click', () => {
        if (socket) {
            socket.disconnect();
            socket.connect();
        }
        gameState.room = null;
        gameState.player = null;
        gameState.isHost = false;
        gameState.gamePhase = 'lobby';
        showScreen('home');
    });
    
    elements.leaveGame.addEventListener('click', () => {
        if (socket) {
            socket.disconnect();
            socket.connect();
        }
        gameState.room = null;
        gameState.player = null;
        gameState.isHost = false;
        gameState.gamePhase = 'lobby';
        showScreen('home');
    });
    
    // Host game control buttons
    elements.cancelRound.addEventListener('click', () => {
        if (gameState.isHost && confirm('రౌండ్ రద్దు చేయాలా? / Cancel this round?')) {
            // Stop timer and return to lobby
            clearInterval(discussionTimer);
            socket.emit('cancel-round', { roomCode: gameState.room.code });
            showScreen('lobby');
        }
    });
    
    // Removed duplicate end game early button - using main end game button instead
    
    // Modal close handlers
    elements.errorOk.addEventListener('click', hideModals);
    elements.successOk.addEventListener('click', hideModals);
    
    // Close modals when clicking outside
    elements.errorModal.addEventListener('click', (e) => {
        if (e.target === elements.errorModal) {
            hideModals();
        }
    });
    
    elements.successModal.addEventListener('click', (e) => {
        if (e.target === elements.successModal) {
            hideModals();
        }
    });
    
    // Enter key handlers
    elements.playerNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            elements.createRoomBtn.click();
        }
    });
    
    elements.roomCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            elements.joinRoomSubmit.click();
        }
    });
    
    // Room code input formatting
    elements.roomCodeInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    });
}

// PWA Support
function setupPWA() {
    // Service worker registration
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    console.log('SW registered: ', registration);
                })
                .catch((registrationError) => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }
    
    // Add to home screen prompt
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button
        const installBtn = document.createElement('button');
        installBtn.textContent = 'ఇన్‌స్టాల్ చేయండి / Install App';
        installBtn.className = 'btn btn-secondary';
        installBtn.style.position = 'fixed';
        installBtn.style.bottom = '20px';
        installBtn.style.right = '20px';
        installBtn.style.zIndex = '1000';
        
        installBtn.addEventListener('click', () => {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                }
                deferredPrompt = null;
                installBtn.remove();
            });
        });
        
        document.body.appendChild(installBtn);
        
        // Hide after 10 seconds
        setTimeout(() => {
            if (installBtn.parentNode) {
                installBtn.remove();
            }
        }, 10000);
    });
}

// Debug function to test timer manually
function debugTimer() {
    console.log('=== TIMER DEBUG ===');
    console.log('discussionTimer element:', elements.discussionTimer);
    console.log('timerDisplay element:', elements.timerDisplay);
    console.log('readyToVote element:', elements.readyToVote);
    
    if (elements.discussionTimer) {
        console.log('Timer element found, testing...');
        elements.discussionTimer.style.display = 'block';
        elements.discussionTimer.style.background = 'red'; // Make it visible
        elements.timerDisplay.textContent = 'TEST TIMER';
        console.log('Timer should be visible now');
    } else {
        console.error('Timer elements not found!');
    }
}

// Make debug function available globally
window.debugTimer = debugTimer;

// Debug function for buttons
window.debugButtons = function() {
    console.log('=== BUTTON DEBUG ===');
    console.log('hostControls:', elements.hostControls);
    console.log('waitingForHost:', elements.waitingForHost);
    console.log('nextRound button:', elements.nextRound);
    console.log('endGame button:', elements.endGame);
    
    if (elements.hostControls) {
        elements.hostControls.style.display = 'block';
        elements.hostControls.style.background = 'yellow';
        console.log('Made host controls visible');
    }
};

// Debug function to force hide loading screen
window.hideLoading = function() {
    console.log('=== FORCE HIDE LOADING ===');
    console.log('Loading screen element:', elements.loadingScreen);
    
    if (elements.loadingScreen) {
        elements.loadingScreen.classList.remove('active');
        elements.loadingScreen.style.display = 'none';
        elements.loadingScreen.style.visibility = 'hidden';
        elements.loadingScreen.style.zIndex = '-1';
        elements.loadingScreen.remove(); // Completely remove from DOM
        console.log('Forced loading screen to hide and removed from DOM');
    }
    
    // Also force show home screen
    if (elements.homeScreen) {
        elements.homeScreen.classList.add('active');
        elements.homeScreen.style.display = 'block';
        console.log('Forced home screen to show');
    }
};

// Debug function to force show host controls
window.forceShowHostControls = function() {
    console.log('=== FORCE SHOW HOST CONTROLS ===');
    const hostControls = document.getElementById('host-controls');
    const waitingForHost = document.getElementById('waiting-for-host');
    const nextRound = document.getElementById('next-round');
    const endGame = document.getElementById('end-game');
    const gameResults = document.getElementById('game-results');
    
    console.log('=== ELEMENT CHECK ===');
    console.log('hostControls:', hostControls);
    console.log('waitingForHost:', waitingForHost);
    console.log('nextRound:', nextRound);
    console.log('endGame:', endGame);
    console.log('gameResults:', gameResults);
    
    if (hostControls) {
        hostControls.classList.add('visible');
        hostControls.style.display = 'block !important';
        hostControls.style.visibility = 'visible !important';
        hostControls.style.opacity = '1 !important';
        hostControls.style.background = 'lime';
        hostControls.style.border = '3px solid red';
        console.log('Host controls forced visible with bright colors');
    }
    
    if (nextRound) {
        nextRound.style.display = 'block !important';
        nextRound.style.visibility = 'visible !important';
        nextRound.style.background = 'yellow';
        nextRound.style.border = '3px solid blue';
        console.log('Next round button forced visible');
    }
    
    if (endGame) {
        endGame.style.display = 'block !important';
        endGame.style.visibility = 'visible !important';
        endGame.style.background = 'orange';
        console.log('End game button forced visible');
    }
    
    if (waitingForHost) {
        waitingForHost.classList.remove('visible');
        waitingForHost.style.display = 'none !important';
        console.log('Waiting message hidden');
    }
    
    if (gameResults) {
        gameResults.style.display = 'block !important';
        console.log('Game results shown');
    }
};

// Auto-hide loading screen immediately
function forceRemoveLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.remove();
        console.log('Loading screen removed from DOM');
    }
}

// Initialize app
function init() {
    // Immediately remove loading screen from DOM
    forceRemoveLoadingScreen();
    
    // Start with home screen immediately
    showScreen('home');
    
    setupEventListeners();
    setupPWA();
    initializeSocket();
    
    // Set default language
    gameState.language = elements.languageSelect.value;
    
    // Focus on player name input
    elements.playerNameInput.focus();
    
    // Log that app is initialized
    console.log('App initialized. Loading screen removed, started with home screen.');
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Handle page visibility changes (for mobile browser tab switching)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && socket && !socket.connected) {
        socket.connect();
    }
});

// Handle online/offline events
window.addEventListener('online', () => {
    if (socket && !socket.connected) {
        socket.connect();
    }
});

window.addEventListener('offline', () => {
    showError('आपका इंटरनेट कनेक्शन टूट गया है / Your internet connection is lost');
});
