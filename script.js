// Tax brackets for PPh Article 17
const TAX_BRACKETS = [
    { min: 0, max: 60000000, rate: 0.05 },
    { min: 60000001, max: 250000000, rate: 0.15 },
    { min: 250000001, max: 500000000, rate: 0.25 },
    { min: 500000001, max: 5000000000, rate: 0.30 },
    { min: 5000000001, max: Infinity, rate: 0.35 }
];

class PPh17Calculator {
    constructor() {
        this.incomeInput = document.getElementById('income');
        this.calculateBtn = document.getElementById('calculate-btn');
        this.resultSection = document.getElementById('result-section');
        this.breakdownSection = document.getElementById('breakdown-section');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        this.calculateBtn.addEventListener('click', () => this.calculateTax());
        this.incomeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.calculateTax();
            }
        });
        
        // Format input as user types
        this.incomeInput.addEventListener('input', (e) => {
            this.formatCurrencyInput(e.target);
        });
    }

    formatCurrencyInput(input) {
        // Remove all non-digit characters
        let value = input.value.replace(/\D/g, '');
        
        // Format with thousand separators
        if (value) {
            value = parseInt(value).toLocaleString('id-ID');
        }
        
        input.value = value;
    }

    parseInputValue(value) {
        // Remove all non-digit characters and convert to number
        return parseInt(value.replace(/\D/g, '')) || 0;
    }

    validateInput(income) {
        if (income <= 0) {
            this.showError('Penghasilan harus lebih dari 0');
            return false;
        }
        
        if (income > 999999999999) { // 999 billion limit
            this.showError('Penghasilan terlalu besar');
            return false;
        }
        
        this.clearError();
        return true;
    }

    showError(message) {
        this.incomeInput.classList.add('error');
        
        let errorDiv = document.querySelector('.error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            this.incomeInput.parentNode.appendChild(errorDiv);
        }
        
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }

    clearError() {
        this.incomeInput.classList.remove('error');
        const errorDiv = document.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }

    calculateProgressiveTax(income) {
        let totalTax = 0;
        let breakdown = [];
        
        for (const bracket of TAX_BRACKETS) {
            if (income <= bracket.min - 1) {
                break;
            }
            
            const taxableInThisBracket = Math.min(income, bracket.max) - Math.max(0, bracket.min - 1);
            const taxForThisBracket = taxableInThisBracket * bracket.rate;
            
            if (taxableInThisBracket > 0) {
                totalTax += taxForThisBracket;
                breakdown.push({
                    range: this.formatBracketRange(bracket),
                    taxableAmount: taxableInThisBracket,
                    rate: bracket.rate,
                    tax: taxForThisBracket
                });
            }
        }
        
        return { totalTax, breakdown };
    }

    formatBracketRange(bracket) {
        const min = this.formatCurrency(bracket.min);
        const max = bracket.max === Infinity ? 'ke atas' : this.formatCurrency(bracket.max);
        
        if (bracket.max === Infinity) {
            return `Di atas ${min}`;
        } else {
            return `${min} - ${max}`;
        }
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    formatPercentage(rate) {
        return (rate * 100).toFixed(1) + '%';
    }

    calculateTax() {
        const incomeValue = this.parseInputValue(this.incomeInput.value);
        
        if (!this.validateInput(incomeValue)) {
            return;
        }

        const { totalTax, breakdown } = this.calculateProgressiveTax(incomeValue);
        const netIncome = incomeValue - totalTax;
        const effectiveRate = (totalTax / incomeValue) * 100;

        this.displayResults(incomeValue, totalTax, netIncome, effectiveRate, breakdown);
    }

    displayResults(grossIncome, totalTax, netIncome, effectiveRate, breakdown) {
        // Update result values
        document.getElementById('gross-income').textContent = this.formatCurrency(grossIncome);
        document.getElementById('total-tax').textContent = this.formatCurrency(totalTax);
        document.getElementById('net-income').textContent = this.formatCurrency(netIncome);
        document.getElementById('effective-rate').textContent = effectiveRate.toFixed(2) + '%';

        // Show result section
        this.resultSection.style.display = 'block';

        // Display breakdown
        this.displayBreakdown(breakdown);
        this.breakdownSection.style.display = 'block';

        // Smooth scroll to results
        this.resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    displayBreakdown(breakdown) {
        const breakdownContainer = document.getElementById('tax-breakdown');
        breakdownContainer.innerHTML = '';

        breakdown.forEach(item => {
            const breakdownItem = document.createElement('div');
            breakdownItem.className = 'breakdown-item';
            
            breakdownItem.innerHTML = `
                <div class="breakdown-range">${item.range}</div>
                <div class="breakdown-calculation">
                    ${this.formatCurrency(item.taxableAmount)} × ${this.formatPercentage(item.rate)}
                </div>
                <div class="breakdown-tax">${this.formatCurrency(item.tax)}</div>
            `;
            
            breakdownContainer.appendChild(breakdownItem);
        });
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PPh17Calculator();
});

// Add some sample calculations for testing
window.testCalculations = {
    test1: () => {
        document.getElementById('income').value = '50000000';
        document.getElementById('calculate-btn').click();
    },
    test2: () => {
        document.getElementById('income').value = '100000000';
        document.getElementById('calculate-btn').click();
    },
    test3: () => {
        document.getElementById('income').value = '300000000';
        document.getElementById('calculate-btn').click();
    },
    test4: () => {
        document.getElementById('income').value = '1000000000';
        document.getElementById('calculate-btn').click();
    },
    test5: () => {
        document.getElementById('income').value = '6000000000';
        document.getElementById('calculate-btn').click();
    }
};