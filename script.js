/**
 * Quantum Solver - Logic
 * Real-time math assistant with text-based expression parsing.
 */

class QuantumSolver {
    constructor() {
        this.input = document.getElementById('math-input');
        this.resultValue = document.getElementById('result-value');
        this.preview = document.getElementById('expression-preview');
        this.historyList = document.getElementById('timeline-list');
        
        this.history = JSON.parse(localStorage.getItem('quantum_history')) || [];
        
        this.init();
    }

    init() {
        // Real-time input handling
        this.input.addEventListener('input', () => this.handleInput());
        
        // Enter key to save to history
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.saveToHistory();
            }
        });

        // Chip button handling
        document.querySelectorAll('.chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const cmd = chip.dataset.cmd;
                this.insertAtCursor(this.input, cmd);
                this.handleInput();
                this.input.focus();
            });
        });

        // History UI
        this.updateHistoryUI();
        
        // Toggles
        document.getElementById('history-toggle').onclick = () => document.getElementById('timeline-panel').classList.add('open');
        document.getElementById('close-timeline').onclick = () => document.getElementById('timeline-panel').classList.remove('open');
        document.getElementById('clear-history').onclick = () => this.clearHistory();
    }

    handleInput() {
        const rawValue = this.input.value.trim();
        if (!rawValue) {
            this.resetDisplay();
            return;
        }

        try {
            const calculatedResult = this.evaluate(rawValue);
            this.resultValue.innerText = calculatedResult;
            this.preview.innerText = rawValue;
            this.resultValue.style.color = 'var(--text-main)';
        } catch (err) {
            this.resultValue.style.color = 'rgba(244, 63, 94, 0.5)';
            this.preview.innerText = 'Analyzing expression...';
        }
    }

    resetDisplay() {
        this.resultValue.innerText = '0';
        this.preview.innerText = '---';
        this.resultValue.style.color = 'var(--text-main)';
    }

    evaluate(expr) {
        // Sanitize and prepare
        let s = expr.toLowerCase();
        
        // Replace visual shorthand with Math equivalents
        s = s.replace(/sin\(/g, 'Math.sin(')
             .replace(/cos\(/g, 'Math.cos(')
             .replace(/tan\(/g, 'Math.tan(')
             .replace(/sqrt\(/g, 'Math.sqrt(')
             .replace(/log\(/g, 'Math.log10(')
             .replace(/ln\(/g, 'Math.log(')
             .replace(/pi/g, 'Math.PI')
             .replace(/e/g, 'Math.E')
             .replace(/\^/g, '**');

        // Note: Defaulting to Radians for this clean interface.
        // If users want degrees, I'll add a subtle toggle later.
        
        // Evaluate using a safe Function wrapper
        // We allow letters, numbers, and basic math symbols
        const sanitized = s.replace(/[^-+/*()0-9. a-zMathPI\^,]/g, '');
        
        try {
            // Need to handle commas in functions like pow(x,y)
            const result = new Function(`return ${sanitized}`)();
            if (typeof result !== 'number' || isNaN(result) || !isFinite(result)) return '...';
            
            // Format result
            return Math.round(result * 100000000) / 100000000;
        } catch {
            return '...';
        }
    }

    saveToHistory() {
        const expr = this.input.value.trim();
        const res = this.resultValue.innerText;
        
        if (!expr || res === '0' || res === '...') return;

        this.history.unshift({ expr, res });
        if (this.history.length > 30) this.history.pop();
        
        localStorage.setItem('quantum_history', JSON.stringify(this.history));
        this.updateHistoryUI();
        
        // Clear input with a nice animation feel
        this.input.value = '';
        this.resetDisplay();
    }

    updateHistoryUI() {
        if (!this.historyList) return;
        
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="empty-state">Your history will appear here</div>';
            return;
        }

        this.historyList.innerHTML = '';
        this.history.forEach(item => {
            const div = document.createElement('div');
            div.className = 'timeline-item';
            div.innerHTML = `
                <div class="tm-expr">${item.expr}</div>
                <div class="tm-res">${item.res}</div>
            `;
            div.onclick = () => {
                this.input.value = item.expr;
                this.handleInput();
                document.getElementById('timeline-panel').classList.remove('open');
            };
            this.historyList.appendChild(div);
        });
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('quantum_history');
        this.updateHistoryUI();
    }

    insertAtCursor(input, value) {
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const text = input.value;
        const before = text.substring(0, start);
        const after = text.substring(end, text.length);
        input.value = before + value + after;
        input.selectionStart = input.selectionEnd = start + value.length;
    }
}

// Spark the solver
window.onload = () => {
    new QuantumSolver();
};
