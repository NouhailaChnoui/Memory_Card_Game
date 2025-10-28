class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.time = 0;
        this.timer = null;
        this.gameStarted = false;
        this.isPaused = false;
        this.difficulty = 'easy';
        this.theme = 'default';
        this.totalPairs = 0;
        
        this.initializeGame();
        this.bindEvents();
        this.loadBestScores();
        this.setupResponsive();
    }

    initializeGame() {
        // Elements du jeu
        this.gameBoard = document.getElementById('game-board');
        this.timeDisplay = document.getElementById('time');
        this.movesDisplay = document.getElementById('moves');
        this.scoreDisplay = document.getElementById('score');
        this.levelDisplay = document.getElementById('level');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
        
        // Elements mobile
        this.mobileTime = document.getElementById('mobile-time');
        this.mobileMoves = document.getElementById('mobile-moves');
        this.mobileScore = document.getElementById('mobile-score');
        
        // Boutons et contrôles
        this.startBtn = document.getElementById('start-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.difficultySelect = document.getElementById('difficulty');
        this.themeSelect = document.getElementById('theme');
        
        // Boutons mobile
        this.mobileStart = document.getElementById('mobile-start');
        this.mobileReset = document.getElementById('mobile-reset');
        this.mobilePause = document.getElementById('mobile-pause');
        
        // Navigation mobile
        this.menuToggle = document.getElementById('menu-toggle');
        this.closeSidebar = document.getElementById('close-sidebar');
        this.sidebar = document.getElementById('sidebar');
        this.sidebarOverlay = document.getElementById('sidebar-overlay');
        
        // Message
        this.message = document.getElementById('message');
        this.messageTitle = document.getElementById('message-title');
        this.messageText = document.getElementById('message-text');
        this.closeMessageBtn = document.getElementById('close-message');
        this.playAgainBtn = document.getElementById('play-again');
    }

    bindEvents() {
        // Contrôles principaux
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        
        // Contrôles mobile
        this.mobileStart.addEventListener('click', () => this.startGame());
        this.mobileReset.addEventListener('click', () => this.resetGame());
        this.mobilePause.addEventListener('click', () => this.togglePause());
        
        // Configuration
        this.difficultySelect.addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.updateLevelDisplay();
        });
        
        this.themeSelect.addEventListener('change', (e) => {
            this.theme = e.target.value;
            document.body.setAttribute('data-theme', this.theme);
        });
        
        // Navigation mobile
        this.menuToggle.addEventListener('click', () => this.toggleSidebar());
        this.closeSidebar.addEventListener('click', () => this.closeSidebarMenu());
        this.sidebarOverlay.addEventListener('click', () => this.closeSidebarMenu());
        
        // Message
        this.closeMessageBtn.addEventListener('click', () => this.hideMessage());
        this.playAgainBtn.addEventListener('click', () => {
            this.hideMessage();
            this.resetGame();
            this.startGame();
        });
        
        // Redimensionnement
        window.addEventListener('resize', () => this.handleResize());
    }

    setupResponsive() {
        this.handleResize();
    }

    handleResize() {
        const width = window.innerWidth;
        this.adjustCardSizes(width);
    }

    adjustCardSizes(width) {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            if (width < 480) {
                card.style.fontSize = '16px';
            } else if (width < 768) {
                card.style.fontSize = '18px';
            } else {
                card.style.fontSize = '24px';
            }
        });
    }

    toggleSidebar() {
        this.sidebar.classList.add('active');
        this.sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeSidebarMenu() {
        this.sidebar.classList.remove('active');
        this.sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    getGridSize() {
        const sizes = {
            easy: { rows: 4, cols: 4, pairs: 8 },
            medium: { rows: 4, cols: 5, pairs: 10 },
            hard: { rows: 5, cols: 6, pairs: 15 },
            expert: { rows: 6, cols: 6, pairs: 18 }
        };
        return sizes[this.difficulty];
    }

    generateCards() {
        const { pairs } = this.getGridSize();
        this.totalPairs = pairs;
        
        const emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', 
                       '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦄',
                       '🐙', '🐠', '🐬', '🦈', '🐘', '🦒', '🦓', '🐪', '🦏', '🦘'];
        
        const selectedEmojis = emojis.slice(0, pairs);
        let cards = [...selectedEmojis, ...selectedEmojis];
        
        return this.shuffleArray(cards);
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    createCard(emoji, index) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.emoji = emoji;
        card.dataset.index = index;
        
        card.addEventListener('click', () => this.flipCard(card));
        
        return card;
    }

    renderBoard() {
        this.gameBoard.innerHTML = '';
        const { rows, cols } = this.getGridSize();
        
        this.gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        this.gameBoard.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        
        this.cards.forEach((emoji, index) => {
            const card = this.createCard(emoji, index);
            this.gameBoard.appendChild(card);
        });
        
        this.adjustCardSizes(window.innerWidth);
    }

    startGame() {
        if (this.gameStarted) return;
        
        this.closeSidebarMenu();
        this.gameStarted = true;
        this.isPaused = false;
        this.cards = this.generateCards();
        this.renderBoard();
        this.updateLevelDisplay();
        this.updateProgress();
        this.pauseBtn.textContent = '⏸️ Pause';
        this.mobilePause.textContent = '⏸️ Pause';
        
        this.showMessage('Prêt?', 'Le jeu commence! Retournez les cartes pour trouver les paires.', 'info');
        
        setTimeout(() => {
            this.hideMessage();
            this.startTimer();
        }, 2000);
    }

    resetGame() {
        this.stopTimer();
        this.gameStarted = false;
        this.isPaused = false;
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.time = 0;
        this.updateDisplay();
        this.updateProgress();
        this.gameBoard.innerHTML = '';
        this.hideMessage();
        this.pauseBtn.textContent = '⏸️ Pause';
        this.mobilePause.textContent = '⏸️ Pause';
    }

    togglePause() {
        if (!this.gameStarted) return;
        
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.stopTimer();
            this.pauseBtn.textContent = '▶️ Reprendre';
            this.mobilePause.textContent = '▶️ Reprendre';
            this.showMessage('Jeu en Pause', 'Cliquez sur "Reprendre" pour continuer.', 'info');
        } else {
            this.startTimer();
            this.pauseBtn.textContent = '⏸️ Pause';
            this.mobilePause.textContent = '⏸️ Pause';
            this.hideMessage();
        }
    }

    flipCard(card) {
        if (!this.gameStarted || this.isPaused || 
            card.classList.contains('flipped') || 
            card.classList.contains('matched') || 
            this.flippedCards.length === 2) {
            return;
        }

        card.classList.add('flipped');
        card.textContent = card.dataset.emoji;
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateDisplay();
            this.checkMatch();
        }
    }

    checkMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.dataset.emoji === card2.dataset.emoji) {
            setTimeout(() => {
                card1.classList.add('matched');
                card2.classList.add('matched');
                this.flippedCards = [];
                this.matchedPairs++;
                this.updateProgress();
                
                if (this.isGameComplete()) {
                    this.endGame();
                }
            }, 500);
        } else {
            setTimeout(() => {
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                card1.textContent = '';
                card2.textContent = '';
                this.flippedCards = [];
            }, 1000);
        }
    }

    isGameComplete() {
        return this.matchedPairs === this.totalPairs;
    }

    startTimer() {
        this.timer = setInterval(() => {
            if (!this.isPaused) {
                this.time++;
                this.updateDisplay();
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateDisplay() {
        // Desktop
        this.timeDisplay.textContent = `${this.time}s`;
        this.movesDisplay.textContent = this.moves;
        
        // Mobile
        this.mobileTime.textContent = `${this.time}s`;
        this.mobileMoves.textContent = this.moves;
        
        // Score
        const baseScore = 1000;
        const timePenalty = this.time * 2;
        const movesPenalty = this.moves * 3;
        const score = Math.max(0, baseScore - timePenalty - movesPenalty);
        
        this.scoreDisplay.textContent = score;
        this.mobileScore.textContent = score;
    }

    updateProgress() {
        const progress = (this.matchedPairs / this.totalPairs) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${Math.round(progress)}%`;
    }

    updateLevelDisplay() {
        const levelNames = {
            easy: 'Facile',
            medium: 'Moyen', 
            hard: 'Difficile',
            expert: 'Expert'
        };
        this.levelDisplay.textContent = levelNames[this.difficulty];
    }

    endGame() {
        this.stopTimer();
        const score = parseInt(this.scoreDisplay.textContent);
        this.saveBestScore(score);
        
        this.showMessage(
            '🎉 Félicitations!',
            `Vous avez terminé le jeu!<br><br>
            <strong>Temps:</strong> ${this.time} secondes<br>
            <strong>Mouvements:</strong> ${this.moves}<br>
            <strong>Score final:</strong> ${score}<br><br>
            Voulez-vous rejouer?`,
            'success'
        );
    }

    showMessage(title, text, type) {
        this.messageTitle.textContent = title;
        this.messageText.innerHTML = text;
        this.message.classList.remove('hidden');
    }

    hideMessage() {
        this.message.classList.add('hidden');
    }

    saveBestScore(score) {
        const bestScores = JSON.parse(localStorage.getItem('memoryBestScores') || '{}');
        const currentBest = bestScores[this.difficulty] || 0;
        
        if (score > currentBest) {
            bestScores[this.difficulty] = score;
            localStorage.setItem('memoryBestScores', JSON.stringify(bestScores));
            this.loadBestScores();
        }
    }

    loadBestScores() {
        const bestScores = JSON.parse(localStorage.getItem('memoryBestScores') || '{}');
        const scoreItems = document.querySelectorAll('.score-item');
        
        const difficulties = ['easy', 'medium', 'hard', 'expert'];
        const levelNames = ['Facile', 'Moyen', 'Difficile', 'Expert'];
        
        difficulties.forEach((diff, index) => {
            const score = bestScores[diff] || '--';
            scoreItems[index].textContent = `${levelNames[index]}: ${score}`;
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});