// second page dom elements
const done = document.querySelector(".done")
const second_page = document.querySelector(".second-page")
const expBtn = document.getElementById("exp-btn")
const incBtn = document.getElementById("inc-btn")
const parentDiv = document.querySelector(".all-container")
const input = document.getElementById("input")
const buttons = document.querySelectorAll(".numbers p")

// first page dom elements
const transactionsContainer = document.querySelector(".transactions-container")
const first_page = document.querySelector(".first")
const addBtn = document.getElementById("add")
const totalLoss = document.getElementById("totalLoss")
const totalProfit = document.getElementById("totalProfit")
const totalbal = document.getElementById("total-bal")

let selectedBox = null;
let expenseAmount = getData('expenses')
let incomeAmount = getData('income');

function saveTransactions(transactions){
    localStorage.setItem('transactions',JSON.stringify(transactions))
}

function loadtransactions(){
    return JSON.parse(localStorage.getItem('transactions')) || [];
}

let transactions = loadtransactions();

function saveData(key,data){
    localStorage.setItem(key,JSON.stringify(data))
}

function getData(key){
    return JSON.parse(localStorage.getItem(key)) || [];
}

addBtn.addEventListener('click',()=>{
    document.querySelector('.footer').style.display = 'none';
    first_page.classList.add("first-page")
    second_page.classList.remove("second-page")
})

// Second pag functions...
 async function fetchingData(){
    const fetchData = await fetch(`exp.json`)
    const data = await fetchData.json()
    showExpense_Income_details(data)
}

 function showExpense_Income_details(data){
    expBtn.style.color = 'black'
    let expenses = data.expense;
    let income = data.income;
    showData(expenses,'expenses')
    expBtn.addEventListener('click',()=>{
        expBtn.style.color = 'black'
        incBtn.style.color = ''
        showData(expenses,'expenses')
    })

    incBtn.addEventListener('click',()=>{
        expBtn.style.color = ''
        incBtn.style.color = 'black'
        showData(income,'income')
    })
}
function showData(type,category){
    parentDiv.innerHTML = "";
    type.forEach(item => {
        let box = document.createElement("div")
        box.className = "box";
        box.dataset.id = item.id;
        box.dataset.category = category;
        box.style.backgroundColor = item.color;
        box.innerHTML = `
        <p class="icon">${item.icon}</p>
        <p class="name">${item.name}</p>
        `
        parentDiv.appendChild(box)

        box.addEventListener('click',()=>{
            document.querySelector('.footer').style.display = 'block';
            input.value = "";
            selectedBox = box;
        })
    })
}
// done.addEventListener('click',()=>{
//     if(!selectedBox){
//         alert('Please select an item!')
//         return;
//     }

//     if(input?.value.trim() === '' || isNaN(Number(input.value))){
//         alert('Please enter amount')
//         input.value = '';
//         return;
//     }
//     if(input.value === 'undefined' || input.value === 'Error') return input.value = ''
//     transactionHistory(selectedBox)
//     selectedBox = null;

//     })

done.addEventListener('click', () => {
    if (!selectedBox) {
        alert('Please select an item!');
        return;
    }

    // Normalize input value and validate strictly
    const raw = input?.value ?? '';
    const trimmed = String(raw).trim();

    if (!trimmed || trimmed === 'undefined' || trimmed === 'Error' || isNaN(Number(trimmed))) {
        alert('Please enter an amount');
        input.value = '';
        return;
    }

    // valid numeric amount — proceed
    transactionHistory(selectedBox);
    selectedBox = null;
});

function renderTransaction(transaction){
    let transaction_details = document.createElement("div")
    transaction_details.dataset.category = transaction.category;
    transaction_details.dataset.id = transaction.id;
    transaction_details.className = "transaction-details";
    
    let valueColor = transaction.category === 'expenses' ? 'red' : 'lightgreen';

    transaction_details.innerHTML = `
            <div class="img-text">
            <p>${transaction.producticon}</p>
            <p>${transaction.productName}</p>
            </div>
            <div class="paise-date">
                <p class="input-value" style="color:${valueColor}">$ <span>${transaction.amount}</span></p>
                <p>${transaction.date}</p>
            </div>
    `
    transaction_details.addEventListener('click',()=>{
        dleteUpdate(transaction_details)
    })

    transactionsContainer.appendChild(transaction_details)
}

function transactionHistory(box){
    const productName = box.querySelector(".name").innerText;
    const producticon = box.querySelector(".icon").innerText;
    const category = box.dataset.category;
    const amount = Number(input.value);
    const date = dateAndTime();

    const transaction = {
        id: Date.now(),

        productName,
        producticon,
        category,
        amount,
        date
    };

    transactions.push(transaction);
    saveTransactions(transactions);

    renderTransaction(transaction);

    first_page.classList.remove("first-page")
    second_page.classList.add("second-page")

    
    if(box.dataset.category === 'expenses'){
        let value = Number(input.value);
        expenseAmount.push(value)
        saveData('expenses',expenseAmount) //Save Data;
        let amount = expenseAmount.reduce((num,acc) => num + acc ,0);
        totalLoss.innerText = `${amount}`
    }

    if(box.dataset.category === 'income'){
        let amountVal = Number(input.value);
        incomeAmount.push(amountVal)
        saveData('income',incomeAmount);
        let amountInc = incomeAmount.reduce((num,acc) => num + acc ,0);
        totalProfit.innerText = `${amountInc}`
    }

    const IncAmt = incomeAmount.reduce((num,acc) => num + acc ,0);
    const ExpAmt = expenseAmount.reduce((num,acc) => num + acc ,0);
    const totalBalAmt = IncAmt - ExpAmt;
    
    totalbal.innerText = ` ${totalBalAmt}`;
}

function dleteUpdate(box){
    const value = Number(box.querySelector("span").innerText);
    const category = box.dataset.category;
    const id = Number(box.dataset.id);

    transactions = transactions.filter(t => t.id !== id);
    saveTransactions(transactions);

    if(category === 'expenses'){
        // remove this value from expense array
        const index = expenseAmount.indexOf(value);
        if(index !== -1) {
            expenseAmount.splice(index, 1);
            saveData('expenses',expenseAmount);
        }
        // recalc total expense
        const ExpAmt = expenseAmount.reduce((num,acc) => num + acc ,0);
        totalLoss.innerText = `${ExpAmt}`
    }

    if(category === 'income'){
        // remove this value from income array
        const index = incomeAmount.indexOf(value);
        if(index !== -1) {
            incomeAmount.splice(index, 1);
            saveData('income',incomeAmount);
        }
        // recalc total income
        const IncAmt = incomeAmount.reduce((num,acc) => num + acc ,0);
        totalProfit.innerText = `${IncAmt}`
    }

    // recalc balance
    const IncAmt = incomeAmount.reduce((num,acc) => num + acc ,0);
    const ExpAmt = expenseAmount.reduce((num,acc) => num + acc ,0);
    const totalBalAmt = IncAmt - ExpAmt;
    totalbal.innerText = `${totalBalAmt}`

    // finally remove the box from UI
    box.remove();
}

function calculation(){
    buttons.forEach(btn => {
        btn.addEventListener("click",()=>{
            const value = btn.dataset.value;
            
            if(value === "AC"){
                input.value = "";
            }else if(value === "Del"){
                input.value = input.value.slice(0,-1)
            }else if(value === "="){
                try{
                    input.value = eval(input.value);
                }catch{
                    input.value = "Error";
                }
                }else if(input.value === "Error"){
                    input.value = "";
                }else{
                    if (!input.value || input.value === 'undefined') input.value = '';
                    input.value += value;
                }
        })
    })
}
function dateAndTime(){
    let date = new Date()
    const dayName = date.toLocaleString('en-US',{weekday:'short'});
    const monthName = date.toLocaleString('en-US',{month:'short'})
    const day = date.getDate();

    const dateandtime = `${dayName}, ${day} ${monthName}`
    return dateandtime;
}

calculation()
fetchingData()

window.addEventListener('DOMContentLoaded',() => {
    expenseAmount.forEach(val => {
        totalLoss.innerText = expenseAmount.reduce((a,b) => a + b, 0)
    })

    incomeAmount.forEach(val => {
        totalProfit.innerText = incomeAmount.reduce((a,b) => a + b, 0)
    })

    const totalBalAmt = incomeAmount.reduce((a,b) => a + b, 0) - expenseAmount.reduce((a,b) => a + b, 0);
    totalbal.innerText = totalBalAmt;
})

window.addEventListener('DOMContentLoaded',()=>{
    transactions.forEach(t => renderTransaction(t))
})




