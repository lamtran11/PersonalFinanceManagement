//function App() định nghĩa component.
//return trả về JSX mô tả giao diện.
//React xử lý JSX và cập nhật DOM để trình duyệt hiển thị giao diện.
import './App.css'
import SummaryCard from './components/SummaryCard'
import TransactionList from './components/TransactionList'
import { useState, useEffect } from 'react'
import { getTransactions, createTransaction, 
         updateTransaction as updateTransactionApi
        ,deleteTransaction as deleteTransactionApi,
        getTransactionSummary} from './api/transactionApi'

function App() {

useEffect(() => {
  async function loadTransactions() {
    try {
      const data = await getTransactions()
      setTransactions(data.content)
    } catch (error) {
      console.error('Failed to load transactions:', error)
    }
  }
  loadTransactions()
  loadSummary()
}, []) 

async function loadSummary() {
  try {
    // Call getTransactionSummary()
    const data = await getTransactionSummary()
    setSummary(data)

    // Update summary state
  } catch (error) {
    console.error('Failed to load summary:', error)
  }
}

//Vì việc lưu dữ liệu xuống PostgreSQL cần thời gian. 
//Mình cần await để chờ backend trả kết quả trước khi cập nhật React state.
async function addTransaction(formData) {
  const savedTransaction = await createTransaction(formData)
  setTransactions([
    // Keep existing transactions
    ...transactions,
    // Add savedTransaction
    savedTransaction
  ])

  await loadSummary()
}


//Hiện tại trong App.jsx, m đang truyền dữ liệu cố định vào SummaryCard:
//Nên dù m thêm giao dịch mới trong TransactionList.jsx, số tiền trên SummaryCard vẫn không thay đổi.
//Tại sao? Vì transactions đang được quản lý bằng useState bên trong TransactionList. App.jsx không truy cập được state đó.
const [transactions, setTransactions] = useState([])

const [editingTransaction, setEditingTransaction] = useState (null)

const [summary, setSummary] = useState({
  totalIncome: 0,
  totalExpense: 0,
  balance: 0
})

function startEditingTransaction (transaction) {
  setEditingTransaction(transaction);
}

function cancelEditingTransaction() {
  setEditingTransaction(null)
}

//ID trùng → trả về object đã cập nhật.
//ID không trùng → giữ nguyên transaction.
//setTransactions(updatedTransactions) → lưu mảng mới vào state.
async function updateTransaction (formData) {

 const updatedTransaction = await updateTransactionApi(editingTransaction.id, formData);

//setTransactions() phải nhận cả mảng, không phải một transaction đơn lẻ.
 const updatedTransactions = transactions.map((transaction) => {
  if (transaction.id === updatedTransaction.id) {
    // return {
    //   //Trong JavaScript, toán tử ... (spread) giúp sao chép các thuộc tính của object hiện tại, 
    //   //sau đó mình có thể ghi đè thuộc tính cần thay đổi.
    //   ...transaction,
    //   type: formData.type,
    //   amount: Number(formData.amount),
    //   category: formData.category,
    //   description: formData.description,
    //   transactionDate: formData.transactionDate
    // }

  //Nhưng bây giờ backend đã trả về updatedTransaction sau khi lưu database.
  //Vì vậy, khi ID trùng nhau, ta chỉ cần:
    return updatedTransaction
  }
   //Nhưng transactions là cả mảng, còn map() đang xử lý từng phần tử một. Nếu trả về cả mảng ở đây, 
   //mỗi phần tử trong mảng kết quả sẽ trở thành một mảng lồng nhau — không đúng cấu trúc dữ liệu mình muốn.
   //return transactions;
    return transaction;
  })

  setTransactions(updatedTransactions);

  //Có một lỗi nhỏ về luồng xử lý cần nghĩ tới: sau khi cập nhật thành công, editingTransaction 
  //vẫn giữ transaction cũ. Nếu không reset nó, lần submit tiếp theo ứng dụng vẫn nghĩ m đang Edit.
  setEditingTransaction(null)
  //M đang reset form trong updateTransaction() ở App.jsx, nhưng các state như setCategory, 
  // setAmount, setDescription, setTransactionDate, setType lại được khai báo trong TransactionList.jsx. 
  // Vì vậy, App.jsx không thể trực tiếp reset những state này nếu chúng không được truyền từ component con lên.
  // setCategory('')
  // setAmount('')
  // setDescription('')
  // setTransactionDate('')
  // setType('EXPENSE')

  //Khi Edit, amount hoặc type có thể thay đổi. Ví dụ, m sửa một transaction từ EXPENSE thành INCOME, 
  //Summary phải tính lại cả Total Income lẫn Total Expense.
  await loadSummary()
}


const totalIncome = transactions
.filter(
  (transaction) => transaction.type === "INCOME"
)
.reduce(
  (total,transaction) => total + transaction.amount, 0
)

const totalExpense = transactions
.filter(
  (transaction) => transaction.type === "EXPENSE"
)
.reduce(
  (total, transaction) => total + transaction.amount, 0
) 

const balance = totalIncome - totalExpense;


async function deleteTransaction (idToDelete) {

  await deleteTransactionApi(idToDelete)

  //Không nên trực tiếp xóa phần tử khỏi mảng state bằng splice() hoặc sửa mảng gốc. 
  //Thay vào đó, dùng filter() để tạo một mảng mới không chứa giao dịch cần xóa.
  const updatedTransactions = transactions.filter((transaction) => transaction.id !== idToDelete)
  setTransactions(updatedTransactions);
  
  await loadSummary()
}

  return (
    <section id="center">
      <div className="page-title">
        <h1>個人財務管理システム</h1>
      </div>

      <div className="summary-container">
       
      <SummaryCard title="Total Income" amount={summary.totalIncome.toLocaleString('ja-JP')} />
      <SummaryCard title="Total Expense" amount={summary.totalExpense.toLocaleString('ja-JP')} />
      <SummaryCard title="Balance" amount={summary.balance.toLocaleString('ja-JP')} />

      </div>

      <div className="transactions">
        <h2>Transactions</h2>
        <TransactionList
          transactions={transactions}
          setTransactions={setTransactions}
          deleteTransaction={deleteTransaction}
          startEditingTransaction={startEditingTransaction}

          //Giờ mình cần cho TransactionList biết transaction nào đang được edit. 
          //Hiện tại state editingTransaction nằm trong App.jsx, nên ta truyền nó xuống qua props.
          editingTransaction={editingTransaction}
          updateTransaction={updateTransaction}
          cancelEditingTransaction={cancelEditingTransaction}

          //truyền function addTransaction từ App.jsx xuống TransactionList.jsx.
          addTransaction={addTransaction}
        />
      </div>
    </section>
  )
}

export default App

