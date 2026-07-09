// --- MOCK DATABASE (State) ---
const mockUser = {
    username: "Danj",
    password: "12345678",
    name: "Dan Jnr",
    accountNumber: "4829-1049-55",
    balance: 5000.00,
    transactions: [
        {date: "2026-07-01", type: "Deposit", details: "Initial Setup", amount: 5000.00 }
    ]
};

// --- DOM ELEMENTS ---
// Pages
const loginPage = document.getElementById("login-page");
const dashboardPage = document.getElementById("dashboard-page");

// Auth Elements
const loginForm = document.getElementById("login-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginError = document.getElementById("login-error");
const logoutBtn = document.getElementById("logout-btn");

// Dashboard Elements
const userDisplay = document.getElementById("user-display");
const accNumDisplay = document.getElementById("acc-num-display");
const balanceDisplay = document.getElementById("balance-display");
const transactionRows = document.getElementById("transaction-rows");

// Action Elements
const amountInput = document.getElementById("amount-input");
const depositBtn = document.getElementById("deposit-btn");
const withdrawBtn = document.getElementById("withdraw-btn");
const transferForm = document.getElementById("transfer-form");
const recipientAccInput = document.getElementById("recipient-acc");
const transferAmountInput = document.getElementById("transfer-amount");


// --- FUNCTIONS ---

// Helper to get formatted date string (YYYY-MM-DD)
function getCurrentDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

// Update UI Text fields and balance values
function updateUI() {
    userDisplay.innerText = mockUser.name;
    accNumDisplay.innerText = mockUser.accountNumber;
    balanceDisplay.innerText = `GHS${mockUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    
    // Clear out old table entries
    transactionRows.innerHTML = "";
    
    // Reverse array to see latest transactions on top
    [...mockUser.transactions].reverse().forEach(tx => {
        const row = document.createElement("tr");
        
        const isNegative = tx.type === "Withdraw" || tx.type === "Transfer Out";
        const amountClass = isNegative ? "amt-withdraw" : "amt-deposit";
        const prefix = isNegative ? "-" : "+";

        row.innerHTML = `
            <td>${tx.date}</td>
            <td><strong>${tx.type}</strong></td>
            <td>${tx.details}</td>
            <td class="${amountClass}">${prefix}GHS${Math.abs(tx.amount).toFixed(2)}</td>
        `;
        transactionRows.appendChild(row);
    });
}

// Log a transaction record into array
function logTransaction(type, details, amount) {
    mockUser.transactions.push({
        date: getCurrentDate(),
        type: type,
        details: details,
        amount: parseFloat(amount)
    });
    updateUI();
}


// --- EVENT LISTENERS ---

// Handle Form Submission for Login
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const enteredUsername = usernameInput.value.trim();
    const enteredPassword = passwordInput.value;

    if (enteredUsername === mockUser.username && enteredPassword === mockUser.password) {
        // Successful authentication switch views
        loginPage.classList.add("hidden");
        dashboardPage.classList.remove("hidden");
        loginError.classList.add("hidden");
        
        // Reset login inputs
        loginForm.reset();
        
        // Render initial account state
        updateUI();
    } else {
        loginError.classList.remove("hidden");
    }
});

// Handle Logout action
logoutBtn.addEventListener("click", () => {
    dashboardPage.classList.add("hidden");
    loginPage.classList.remove("hidden");
});

// Handle Deposits
depositBtn.addEventListener("click", () => {
    const value = parseFloat(amountInput.value);
    
    if (isNaN(value) || value <= 0) {
        alert("Please enter a valid amount greater than GHS0.");
        return;
    }

    mockUser.balance += value;
    logTransaction("Deposit", "ATM Cash Deposit", value);
    amountInput.value = ""; // Clear input fields
});

// Handle Withdrawals
withdrawBtn.addEventListener("click", () => {
    const value = parseFloat(amountInput.value);

    if (isNaN(value) || value <= 0) {
        alert("Please enter a valid amount greater than GHS0.");
        return;
    }

    if (value > mockUser.balance) {
        alert("Insufficient funds for this withdrawal.");
        return;
    }

    mockUser.balance -= value;
    logTransaction("Withdraw", "ATM Cash Withdrawal", value);
    amountInput.value = "";
});

// Handle Transfers
transferForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const targetAccount = recipientAccInput.value.trim();
    const value = parseFloat(transferAmountInput.value);

    if (isNaN(value) || value <= 0) {
        alert("Please enter a valid transfer amount.");
        return;
    }

    if (value > mockUser.balance) {
        alert("Insufficient funds for this transfer request.");
        return;
    }

    mockUser.balance -= value;
    logTransaction("Transfer Out", `Sent to Acc: ${targetAccount}`, value);
    transferForm.reset();
});