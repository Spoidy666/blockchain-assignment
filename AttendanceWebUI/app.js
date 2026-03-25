// Contract ABI based on the provided Solidity code
const contractABI = [
    {
        "inputs": [
            { "internalType": "uint256", "name": "_id", "type": "uint256" },
            { "internalType": "string", "name": "_name", "type": "string" }
        ],
        "name": "addStudent",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_id", "type": "uint256" },
            { "internalType": "string", "name": "_date", "type": "string" }
        ],
        "name": "markAttendance",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_id", "type": "uint256" },
            { "internalType": "string", "name": "_date", "type": "string" }
        ],
        "name": "checkAttendance",
        "outputs": [
            { "internalType": "bool", "name": "", "type": "bool" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_id", "type": "uint256" }
        ],
        "name": "getStudent",
        "outputs": [
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "studentCount",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

let provider;
let signer;
let contract;

const connectWalletBtn = document.getElementById('connectWalletBtn');
const walletAddressDiv = document.getElementById('walletAddress');
const contractAddressInput = document.getElementById('contractAddress');

// Initialize Connection
async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            provider = new ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            const address = await signer.getAddress();

            walletAddressDiv.textContent = `Connected: ${address.substring(0, 6)}...${address.substring(38)}`;
            connectWalletBtn.textContent = 'Wallet Connected';
            connectWalletBtn.classList.replace('primary', 'secondary');

            initContract();
        } catch (error) {
            console.error(error);
            alert('Failed to connect wallet');
        }
    } else {
        alert('Please install MetaMask to use this app!');
    }
}

function initContract() {
    const address = contractAddressInput.value.trim();
    if (address && signer) {
        contract = new ethers.Contract(address, contractABI, signer);
    }
}

contractAddressInput.addEventListener('input', initContract);
connectWalletBtn.addEventListener('click', connectWallet);

// Listen for MetaMask account changes
if (window.ethereum) {
    window.ethereum.on('accountsChanged', function (accounts) {
        if (accounts.length > 0) {
            connectWallet();
        } else {
            walletAddressDiv.textContent = 'Not connected';
            connectWalletBtn.textContent = 'Connect Wallet';
            connectWalletBtn.classList.replace('secondary', 'primary');
            signer = null;
            contract = null;
        }
    });
}

// Utility to display messages
function showMessage(elementId, message, isError = false) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.className = `result ${isError ? 'error' : 'success'}`;
    setTimeout(() => { el.textContent = ''; }, 5000);
}

// Ensure contract is ready
function isContractReady() {
    if (!signer) {
        alert("Please connect your wallet first!");
        return false;
    }
    if (!contract || !contractAddressInput.value) {
        alert("Please enter the deployed contract address!");
        contractAddressInput.focus();
        return false;
    }
    return true;
}

// Add Student
document.getElementById('addStudentBtn').addEventListener('click', async () => {
    if (!isContractReady()) return;

    const id = document.getElementById('newStudentId').value;
    const name = document.getElementById('newStudentName').value;

    if (!id || !name) {
        showMessage('addStudentResult', 'Please fill all fields', true);
        return;
    }

    // Add UI loading indication
    const btn = document.getElementById('addStudentBtn');
    const originalText = btn.textContent;
    btn.textContent = 'Confirming...';
    btn.disabled = true;

    try {
        const tx = await contract.addStudent(id, name);
        showMessage('addStudentResult', 'Transaction sent. Waiting for confirmation...');
        await tx.wait();
        showMessage('addStudentResult', `Student ${name} added successfully!`);
        document.getElementById('newStudentId').value = '';
        document.getElementById('newStudentName').value = '';
    } catch (error) {
        console.error(error);
        showMessage('addStudentResult', error.reason || 'Transaction failed', true);
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
});

// Mark Attendance
document.getElementById('markAttendanceBtn').addEventListener('click', async () => {
    if (!isContractReady()) return;

    const id = document.getElementById('markStudentId').value;
    const date = document.getElementById('markDate').value; // Format: YYYY-MM-DD

    if (!id || !date) {
        showMessage('markAttendanceResult', 'Please fill all fields', true);
        return;
    }

    const btn = document.getElementById('markAttendanceBtn');
    const originalText = btn.textContent;
    btn.textContent = 'Confirming...';
    btn.disabled = true;

    try {
        const tx = await contract.markAttendance(id, date);
        showMessage('markAttendanceResult', 'Transaction sent. Waiting for confirmation...');
        await tx.wait();
        showMessage('markAttendanceResult', `Attendance marked for ID ${id} on ${date}!`);
        document.getElementById('markStudentId').value = '';
        document.getElementById('markDate').value = '';
    } catch (error) {
        console.error(error);
        showMessage('markAttendanceResult', error.reason || 'Transaction failed', true);
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
});

// Check Attendance
document.getElementById('checkAttendanceBtn').addEventListener('click', async () => {
    if (!isContractReady()) return;

    const id = document.getElementById('checkStudentId').value;
    const date = document.getElementById('checkDate').value;

    if (!id || !date) {
        showMessage('checkAttendanceResult', 'Please fill all fields', true);
        return;
    }

    try {
        const isPresent = await contract.checkAttendance(id, date);
        if (isPresent) {
            showMessage('checkAttendanceResult', `Student ${id} was PRESENT on ${date}`);
        } else {
            showMessage('checkAttendanceResult', `Student ${id} was ABSENT/Not Marked on ${date}`);
        }
    } catch (error) {
        console.error(error);
        showMessage('checkAttendanceResult', 'Failed to fetch record', true);
    }
});

// Get Student Details
document.getElementById('getStudentBtn').addEventListener('click', async () => {
    if (!isContractReady()) return;

    const id = document.getElementById('getStudentId').value;
    const resultBox = document.getElementById('getStudentResult');

    if (!id) {
        resultBox.textContent = 'Please enter a Student ID';
        resultBox.className = 'result error details-box active';
        return;
    }

    try {
        const [name, totalAttendance] = await contract.getStudent(id);

        if (!name) {
            resultBox.innerHTML = `<strong>Error:</strong> Student not found or not registered.`;
            resultBox.className = 'result error details-box active';
            return;
        }

        resultBox.innerHTML = `
            <strong>Name:</strong> ${name} <br/>
            <strong>Total Attendance:</strong> ${totalAttendance.toString()} days
        `;
        resultBox.className = 'result success details-box active';
    } catch (error) {
        console.error(error);
        resultBox.textContent = 'Failed to fetch details';
        resultBox.className = 'result error details-box active';
    }
});

// View All Students
document.getElementById('viewAllStudentsBtn').addEventListener('click', async () => {
    if (!isContractReady()) return;
    
    const btn = document.getElementById('viewAllStudentsBtn');
    const originalText = btn.textContent;
    btn.textContent = 'Loading...';
    btn.disabled = true;

    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = ''; 
    document.getElementById('allStudentsResult').classList.add('active');

    try {
        const count = await contract.studentCount();
        const totalToFind = count.toNumber();
        
        if (totalToFind === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="padding: 1rem 0.5rem; text-align: center; color: var(--text-muted);">No students registered yet.</td></tr>';
            return;
        }

        let id = 1;
        let found = 0;
        let maxSearch = 1000; // Search up to ID 1000 to prevent infinite loop
        
        // Scan for students since mapping keys are not enumerable
        while(found < totalToFind && id <= maxSearch) {
            try {
                const [name, totalAttendance] = await contract.getStudent(id);
                if (name) {
                    const tr = document.createElement('tr');
                    tr.style.borderBottom = '1px solid var(--glass-border)';
                    tr.innerHTML = `
                        <td style="padding: 0.75rem 0.5rem;">${id}</td>
                        <td style="padding: 0.75rem 0.5rem;">${name}</td>
                        <td style="padding: 0.75rem 0.5rem;">${totalAttendance.toString()} days</td>
                    `;
                    tbody.appendChild(tr);
                    found++;
                }
            } catch (err) {
                // Ignore errors caused by missing mapping items
            }
            id++;
        }

        if (found === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="padding: 1rem 0.5rem; text-align: center; color: var(--text-muted);">No students found in the searched range (IDs 1-1000).</td></tr>';
        }

    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="3" style="padding: 1rem 0.5rem; color: var(--error);">Failed to fetch students. Ensure the contract is connected properly.</td></tr>';
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
});
