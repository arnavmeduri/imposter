const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Serve static files with aggressive no-cache headers
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    // Aggressive cache busting for all files
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    res.setHeader('Last-Modified', new Date().toUTCString());
    res.setHeader('ETag', Date.now().toString());
  }
}));

// Game state
const rooms = new Map();
const players = new Map();

// Load game words dynamically from data/words/*.json
const wordsDirectory = path.join(__dirname, 'data', 'words');

function loadGameWords() {
  const loaded = {};
  try {
    if (!fs.existsSync(wordsDirectory)) {
      console.warn(`Words directory not found at ${wordsDirectory}.`);
      return loaded;
    }
    const files = fs.readdirSync(wordsDirectory).filter(f => f.endsWith('.json'));
    files.forEach(file => {
      const languageKey = path.basename(file, '.json');
      try {
        const content = fs.readFileSync(path.join(wordsDirectory, file), 'utf8');
        const parsed = JSON.parse(content);
        if (parsed && parsed.categories && typeof parsed.categories === 'object') {
          loaded[languageKey] = parsed;
        } else {
          console.warn(`Invalid schema in ${file}. Expected { categories: { ... } }`);
        }
      } catch (e) {
        console.error(`Failed to load words file ${file}:`, e.message);
      }
    });
  } catch (e) {
    console.error('Failed to read words directory:', e.message);
  }
  return loaded;
}

let gameWords = loadGameWords();

function getWordsForLanguage(language) {
  if (gameWords[language]) return gameWords[language];
  if (gameWords['english']) return gameWords['english'];
  const firstLang = Object.keys(gameWords)[0];
  if (firstLang) return gameWords[firstLang];
  // Fallback to an empty structure to avoid crashes
  return { categories: {} };
}

// Game logic functions
function generateRoomCode() {
  return Math.random().toString(36).substr(2, 6).toUpperCase();
}

function createRoom(hostId, language = 'telugu') {
  const roomCode = generateRoomCode();
  const room = {
    code: roomCode,
    hostId,
    players: [],
    gameState: 'waiting', // waiting, playing, voting, ended
    currentRound: 0,
    category: null,
    word: null,
    imposterId: null,
    language: language,
    maxPlayers: 10,
    minPlayers: 3,
    votes: new Map(), // playerId -> votedForId
    gamePhase: 'lobby' // lobby, discussion, voting, results
  };
  rooms.set(roomCode, room);
  return room;
}

function joinRoom(playerId, playerName, roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return { success: false, error: 'Room not found' };
  
  if (room.players.length >= room.maxPlayers) {
    return { success: false, error: 'Room is full' };
  }
  
  if (room.gameState !== 'waiting') {
    return { success: false, error: 'Game already in progress' };
  }
  
  const player = {
    id: playerId,
    name: playerName,
    room: roomCode,
    isImposter: false,
    hasVoted: false
  };
  
  room.players.push(player);
  players.set(playerId, player);
  
  return { success: true, room, player };
}

function startGame(roomCode) {
  const room = rooms.get(roomCode);
  if (!room || room.players.length < room.minPlayers) {
    return { success: false, error: 'Not enough players' };
  }
  
  // Select random category and word
  const langWords = getWordsForLanguage(room.language);
  const categories = langWords.categories;
  const categoryNames = Object.keys(categories);
  const selectedCategory = categoryNames[Math.floor(Math.random() * categoryNames.length)];
  const words = categories[selectedCategory];
  const selectedWord = words[Math.floor(Math.random() * words.length)];
  
  // Select random imposter
  const randomIndex = Math.floor(Math.random() * room.players.length);
  const imposterId = room.players[randomIndex].id;
  
  // Update room state
  room.gameState = 'playing';
  room.gamePhase = 'discussion';
  room.category = selectedCategory;
  room.word = selectedWord;
  room.imposterId = imposterId;
  room.currentRound++;
  room.votes.clear();
  
  // Update player states
  room.players.forEach(player => {
    player.isImposter = player.id === imposterId;
    player.hasVoted = false;
  });
  
  return { success: true, room };
}

function processVoting(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return null;
  
  // Count votes
  const voteCount = new Map();
  room.players.forEach(player => {
    voteCount.set(player.id, 0);
  });
  
  room.votes.forEach(votedForId => {
    if (voteCount.has(votedForId)) {
      voteCount.set(votedForId, voteCount.get(votedForId) + 1);
    }
  });
  
  // Find player with most votes
  let maxVotes = 0;
  let votedOutPlayerId = null;
  let playersWithMaxVotes = [];
  
  voteCount.forEach((votes, playerId) => {
    if (votes > maxVotes) {
      maxVotes = votes;
      votedOutPlayerId = playerId;
      playersWithMaxVotes = [playerId];
    } else if (votes === maxVotes && votes > 0) {
      playersWithMaxVotes.push(playerId);
    }
  });
  
  // Determine if imposter won
  const imposterPlayer = room.players.find(p => p.id === room.imposterId);
  const votedOutPlayer = room.players.find(p => p.id === votedOutPlayerId);
  
  // Imposter wins if:
  // 1. No one gets voted out (all votes are 0 or tied)
  // 2. Someone else gets voted out (not the imposter)
  // 3. There's a tie in votes (unclear consensus)
  const imposterWon = (maxVotes === 0) || 
                     (playersWithMaxVotes.length > 1) || 
                     (votedOutPlayerId !== room.imposterId);
  
  // Create voting results
  const votingResults = room.players.map(player => ({
    playerId: player.id,
    playerName: player.name,
    votes: voteCount.get(player.id) || 0,
    isImposter: player.id === room.imposterId
  }));
  
  return {
    imposterWon,
    imposterName: imposterPlayer.name,
    votedOutPlayer: votedOutPlayer ? votedOutPlayer.name : 'No one',
    votingResults,
    correctWord: room.word
  };
}

// Socket.io event handlers
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  // Expose available languages to clients (optional future use)
  socket.emit('languages', { languages: Object.keys(gameWords) });
  
  socket.on('create-room', (data) => {
    const { playerName, language } = data;
    const room = createRoom(socket.id, language);
    const joinResult = joinRoom(socket.id, playerName, room.code);
    
    if (joinResult.success) {
      socket.join(room.code);
      socket.emit('room-created', { 
        roomCode: room.code, 
        room: room,
        player: joinResult.player 
      });
      io.to(room.code).emit('player-joined', { 
        players: room.players,
        newPlayer: joinResult.player 
      });
    }
  });
  
  socket.on('join-room', (data) => {
    const { playerName, roomCode } = data;
    const joinResult = joinRoom(socket.id, playerName, roomCode.toUpperCase());
    
    if (joinResult.success) {
      socket.join(roomCode.toUpperCase());
      socket.emit('room-joined', { 
        room: joinResult.room,
        player: joinResult.player 
      });
      io.to(roomCode.toUpperCase()).emit('player-joined', { 
        players: joinResult.room.players,
        newPlayer: joinResult.player 
      });
    } else {
      socket.emit('join-error', { error: joinResult.error });
    }
  });
  
  socket.on('start-game', (data) => {
    const { roomCode } = data;
    const room = rooms.get(roomCode);
    
    if (room && room.hostId === socket.id) {
      const gameResult = startGame(roomCode);
      
      if (gameResult.success) {
        // Send game start to all players with their specific information
        room.players.forEach(player => {
          const playerSocket = [...io.sockets.sockets.values()].find(s => s.id === player.id);
          if (playerSocket) {
            playerSocket.emit('game-started', {
              category: room.category,
              word: player.isImposter ? 'మోసగాడు' : room.word, // 'Imposter' in Telugu
              isImposter: player.isImposter,
              gameState: room.gameState
            });
          }
        });
        
        io.to(roomCode).emit('game-state-update', {
          gameState: room.gameState,
          currentRound: room.currentRound,
          players: room.players.map(p => ({ 
            id: p.id, 
            name: p.name, 
            hasVoted: p.hasVoted 
          }))
        });
      } else {
        socket.emit('game-error', { error: gameResult.error });
      }
    }
  });
  
  socket.on('start-voting', (data) => {
    const { roomCode } = data;
    const room = rooms.get(roomCode);
    
    if (room) {
      room.gamePhase = 'voting';
      io.to(roomCode).emit('voting-started', { gamePhase: room.gamePhase });
    }
  });
  
  socket.on('submit-vote', (data) => {
    const { roomCode, votedFor } = data;
    const room = rooms.get(roomCode);
    
    if (room && room.gamePhase === 'voting') {
      // Record the vote
      room.votes.set(socket.id, votedFor);
      
      // Mark player as voted
      const player = room.players.find(p => p.id === socket.id);
      if (player) {
        player.hasVoted = true;
      }
      
      // Check if all players have voted
      const allVoted = room.players.every(p => p.hasVoted);
      
      if (allVoted) {
        // Process voting results
        const results = processVoting(roomCode);
        room.gamePhase = 'results';
        room.gameState = 'ended';
        
        // Send results to all players
        io.to(roomCode).emit('game-results', results);
      } else {
        // Send vote update
        const voteCount = new Map();
        room.players.forEach(player => {
          voteCount.set(player.id, 0);
        });
        
        room.votes.forEach(votedForId => {
          if (voteCount.has(votedForId)) {
            voteCount.set(votedForId, voteCount.get(votedForId) + 1);
          }
        });
        
        const voteData = room.players.map(player => ({
          playerId: player.id,
          playerName: player.name,
          votes: voteCount.get(player.id) || 0
        }));
        
        io.to(roomCode).emit('vote-update', { votes: voteData });
      }
    }
  });
  
  socket.on('cancel-round', (data) => {
    const { roomCode } = data;
    const room = rooms.get(roomCode);
    
    if (room && room.hostId === socket.id) {
      // Reset room to waiting state
      room.gameState = 'waiting';
      room.gamePhase = 'lobby';
      room.category = null;
      room.word = null;
      room.imposterId = null;
      room.votes.clear();
      
      // Reset all players
      room.players.forEach(player => {
        player.isImposter = false;
        player.hasVoted = false;
      });
      
      // Notify all players to return to lobby
      io.to(roomCode).emit('round-cancelled', { 
        message: 'రౌండ్ రద్దు చేయబడింది / Round cancelled by host'
      });
    }
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    const player = players.get(socket.id);
    if (player) {
      const room = rooms.get(player.room);
      if (room) {
        // Remove player from room
        room.players = room.players.filter(p => p.id !== socket.id);
        
        // If host left, assign new host or delete room
        if (room.hostId === socket.id) {
          if (room.players.length > 0) {
            room.hostId = room.players[0].id;
            io.to(room.code).emit('new-host', { 
              newHostId: room.hostId,
              newHostName: room.players[0].name 
            });
          } else {
            rooms.delete(room.code);
          }
        }
        
        // Notify remaining players
        if (room.players.length > 0) {
          io.to(room.code).emit('player-left', { 
            players: room.players,
            leftPlayer: player 
          });
        }
      }
      players.delete(socket.id);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} to play the game`);
});
