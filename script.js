class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameMode = 'pvp';
        this.difficulty = 'easy';
        this.gameActive = true;
        this.winPatterns = [
            [0,1,2], [3,4,5], [6,7,8],
            [0,3,6], [1,4,7], [2,5,8],
            [0,4,8], [2,4,6]
        ];
        this.init();
    }

    init() {
        this.cells = document.querySelectorAll('.cell');
        this.status = document.getElementById('status');
        this.resetBtn = document.getElementById('reset');
        this.pvpBtn = document.getElementById('pvp');
        this.pvcBtn = document.getElementById('pvc');
        this.difficultyDiv = document.getElementById('difficulty');
        this.easyBtn = document.getElementById('easy');
        this.mediumBtn = document.getElementById('medium');
        this.hardBtn = document.getElementById('hard');
        this.resultOverlay = document.getElementById('resultOverlay');
        this.resultMessage = document.getElementById('resultMessage');

        this.cells.forEach(cell => cell.addEventListener('click', (e) => this.handleClick(e)));
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.pvpBtn.addEventListener('click', () => this.setMode('pvp'));
        this.pvcBtn.addEventListener('click', () => this.setMode('pvc'));
        this.easyBtn.addEventListener('click', () => this.setDifficulty('easy'));
        this.mediumBtn.addEventListener('click', () => this.setDifficulty('medium'));
        this.hardBtn.addEventListener('click', () => this.setDifficulty('hard'));
        this.resultOverlay.addEventListener('click', () => this.hideResult());
    }

    handleClick(e) {
        const index = parseInt(e.target.dataset.index);
        
        if (this.board[index] || !this.gameActive) return;
        
        this.makeMove(index, this.currentPlayer);
        
        if (this.gameMode === 'pvc' && this.gameActive && this.currentPlayer === 'O') {
            setTimeout(() => this.computerMove(), 500);
        }
    }

    makeMove(index, player) {
        this.board[index] = player;
        this.cells[index].textContent = player;
        this.cells[index].classList.add(player.toLowerCase());
        
        if (this.checkWin()) {
            this.status.textContent = `Player ${player} wins!`;
            this.gameActive = false;
            this.highlightWin();
            setTimeout(() => this.showResult(`${player} Wins!`, 'win'), 500);
        } else if (this.board.every(cell => cell)) {
            this.status.textContent = "It's a draw!";
            this.gameActive = false;
            setTimeout(() => this.showResult('Draw!', 'draw'), 500);
        } else {
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.status.textContent = `Player ${this.currentPlayer}'s turn`;
        }
    }

    computerMove() {
        let move;
        
        if (this.difficulty === 'easy') {
            move = this.randomMove();
        } else if (this.difficulty === 'medium') {
            move = Math.random() < 0.5 ? this.randomMove() : this.minimax(this.board, 'O').index;
        } else {
            move = this.minimax(this.board, 'O').index;
        }
        
        this.makeMove(move, 'O');
    }

    randomMove() {
        const emptyCells = this.board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }

    minimax(board, player) {
        const emptyCells = board.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
        
        if (this.checkWinForBoard(board, 'X')) return { score: -10 };
        if (this.checkWinForBoard(board, 'O')) return { score: 10 };
        if (emptyCells.length === 0) return { score: 0 };
        
        const moves = [];
        
        for (let i = 0; i < emptyCells.length; i++) {
            const move = { index: emptyCells[i] };
            board[emptyCells[i]] = player;
            
            const result = this.minimax(board, player === 'O' ? 'X' : 'O');
            move.score = result.score;
            
            board[emptyCells[i]] = '';
            moves.push(move);
        }
        
        return player === 'O' 
            ? moves.reduce((best, move) => move.score > best.score ? move : best)
            : moves.reduce((best, move) => move.score < best.score ? move : best);
    }

    checkWinForBoard(board, player) {
        return this.winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            return board[a] === player && board[b] === player && board[c] === player;
        });
    }

    checkWin() {
        return this.winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            return this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c];
        });
    }

    highlightWin() {
        this.winPatterns.forEach(pattern => {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.cells[a].classList.add('winning-cell');
                this.cells[b].classList.add('winning-cell');
                this.cells[c].classList.add('winning-cell');
            }
        });
    }

    setMode(mode) {
        this.gameMode = mode;
        this.pvpBtn.classList.toggle('active', mode === 'pvp');
        this.pvcBtn.classList.toggle('active', mode === 'pvc');
        this.difficultyDiv.style.display = mode === 'pvc' ? 'block' : 'none';
        this.resetGame();
    }

    setDifficulty(level) {
        this.difficulty = level;
        this.easyBtn.classList.toggle('active', level === 'easy');
        this.mediumBtn.classList.toggle('active', level === 'medium');
        this.hardBtn.classList.toggle('active', level === 'hard');
        this.resetGame();
    }

    showResult(message, type) {
        this.resultMessage.textContent = message;
        this.resultMessage.className = `result-message ${type}`;
        this.resultOverlay.classList.add('show');
    }

    hideResult() {
        this.resultOverlay.classList.remove('show');
        setTimeout(() => {
            this.board = Array(9).fill('');
            this.currentPlayer = 'X';
            this.gameActive = true;
            this.status.textContent = "Player X's turn";
            
            this.cells.forEach(cell => {
                cell.textContent = '';
                cell.className = 'cell';
            });
        }, 300);
    }

    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.status.textContent = "Player X's turn";
        this.hideResult();
        
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });
    }
}

new TicTacToe();