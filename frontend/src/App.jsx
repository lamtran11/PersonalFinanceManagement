//function App() định nghĩa component.
//return trả về JSX mô tả giao diện.
//React xử lý JSX và cập nhật DOM để trình duyệt hiển thị giao diện.
import './App.css'
import SummaryCard from './components/SummaryCard'
import TransactionList from './components/TransactionList'
import Sidebar from './components/Sidebar'
import { useState, useEffect } from 'react'
import {
    getTransactions,
    createTransaction,
    updateTransaction as updateTransactionApi,
    deleteTransaction as deleteTransactionApi,
    getTransactionSummary
} from './api/transactionApi'
import Overview from './pages/Overview'
import { Routes, Route, Navigate } from 'react-router-dom'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Budget from './pages/Budget'


function App() {
    //Hiện tại trong App.jsx, m đang truyền dữ liệu cố định vào SummaryCard:
    //Nên dù m thêm giao dịch mới trong TransactionList.jsx, số tiền trên SummaryCard vẫn không thay đổi.
    //Tại sao? Vì transactions đang được quản lý bằng useState bên trong TransactionList. App.jsx không truy cập được state đó.
    const [transactions, setTransactions] = useState([])

    const [editingTransaction, setEditingTransaction] = useState(null)

    const [summary, setSummary] = useState({
        totalIncome: 0,
        totalExpense: 0,
        balance: 0
    })

    const [currentPage, setCurrentPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const [appliedFilterType, setAppliedFilterType] = useState('ALL')
    const [appliedFilterTransactionDate, setAppliedFilterTransactionDate] = useState('')

    const [recentTransactions, setRecentTransactions] = useState([])

    useEffect(() => {
      loadTransactions()
    // [currentPage, appliedFilterType, appliedFilterTransactionDate]
    // Khi mount và mỗi khi một trong ba giá trị thay đổi
    }, [
      currentPage,
      appliedFilterType,
      appliedFilterTransactionDate
    ])

    useEffect(() => {
        loadSummary()
        loadRecentTransactions()
    }, [])

    async function loadTransactions() {
        try {
            const data = await getTransactions({
              page: currentPage,
              type: appliedFilterType === 'ALL' ? '' : appliedFilterType,
              startDate: appliedFilterTransactionDate,
              endDate: appliedFilterTransactionDate
            })

            setTransactions(data.content)
            setTotalPages(data.totalPages)
            setTotalElements(data.totalElements)

        } catch (error) {
            console.error('Failed to load transactions:', error)
        }
}

    async function loadRecentTransactions() {
    try {
        const data = await getTransactions({
            page: 0,
            size: 5,
            sortBy: 'transactionDate',
            direction: 'desc'
        })

        setRecentTransactions(data.content)

    } catch (error) {
        console.error('Failed to load recent transactions:', error)
    }
}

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
        await createTransaction(formData)

        // Sau khi thêm thành công, tải lại danh sách từ backend.
        // Điều này giúp dữ liệu trên trang hiện tại luôn đồng bộ với database.
        await loadTransactions()
        await loadSummary()
        await loadRecentTransactions()
    }

        //ID trùng → trả về object đã cập nhật.
    //ID không trùng → giữ nguyên transaction.
    //setTransactions(updatedTransactions) → lưu mảng mới vào state.
    async function updateTransaction(formData) {
        const updatedTransaction = await updateTransactionApi(
            editingTransaction.id,
            formData
        )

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
            return transaction
        })

        setTransactions(updatedTransactions)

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
        await loadRecentTransactions()
    }

    async function deleteTransaction(idToDelete) {
        await deleteTransactionApi(idToDelete)

        //Không nên trực tiếp xóa phần tử khỏi mảng state bằng splice() hoặc sửa mảng gốc.
        //Thay vào đó, dùng filter() để tạo một mảng mới không chứa giao dịch cần xóa.
        const updatedTransactions = transactions.filter(
            (transaction) => transaction.id !== idToDelete
        )

        setTransactions(updatedTransactions)
        await loadSummary()
        await loadRecentTransactions()
    }

    function startEditingTransaction(transaction) {
        setEditingTransaction(transaction)
    }

    function cancelEditingTransaction() {
        setEditingTransaction(null)
    }



    const totalIncome = transactions
        .filter(
            (transaction) => transaction.type === "INCOME"
        )
        .reduce(
            (total, transaction) => total + transaction.amount, 0
        )

    const totalExpense = transactions
        .filter(
            (transaction) => transaction.type === "EXPENSE"
        )
        .reduce(
            (total, transaction) => total + transaction.amount, 0
        )

    const balance = totalIncome - totalExpense

    return (
        <div className="app-layout">

            <Sidebar />
            <main className="main-content">
                <section id="center">

                    <div className="page-title">
                        
                        <h1>家計簿システム</h1>
                    </div>

                    <Routes>
                        <Route
                            path="/overview"
                            element={
                            <Overview
                                summary={summary}
                                recentTransactions={recentTransactions}
                            />
                            }
                        />
                        <Route
                            path="/transactions"
                            element={
                                <Transactions
                                    transactions={transactions}
                                    editingTransaction={editingTransaction}
                                    addTransaction={addTransaction}
                                    updateTransaction={updateTransaction}
                                    deleteTransaction={deleteTransaction}
                                    startEditingTransaction={startEditingTransaction}
                                    cancelEditingTransaction={cancelEditingTransaction}
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    setCurrentPage={setCurrentPage}
                                    setTransactions={setTransactions}
                                    appliedFilterType={appliedFilterType}
                                    setAppliedFilterType={setAppliedFilterType}
                                    appliedFilterTransactionDate={appliedFilterTransactionDate}
                                    setAppliedFilterTransactionDate={setAppliedFilterTransactionDate}
                                />
                            }
                        />

                        <Route
                            path="/categories"
                            element={<Categories />}
                        />        

                        <Route
                            path="/budget"
                            element={<Budget />}
                        />

                        <Route
                            path="*"
                            element={<Navigate to="/overview" replace />}
                        />


                    </Routes>

                    {/* <Overview
                    summary={summary}
                    transactions={transactions}
                    setTransactions={setTransactions}
                    deleteTransaction={deleteTransaction}
                    startEditingTransaction={startEditingTransaction}
                    editingTransaction={editingTransaction}
                    updateTransaction={updateTransaction}
                    cancelEditingTransaction={cancelEditingTransaction}
                    addTransaction={addTransaction}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    setCurrentPage={setCurrentPage}
                    appliedFilterType={appliedFilterType}
                    setAppliedFilterType={setAppliedFilterType}
                    appliedFilterTransactionDate={appliedFilterTransactionDate}
                    setAppliedFilterTransactionDate={setAppliedFilterTransactionDate}
                    /> */}
                </section>
            </main>
        </div>
    )
}

export default App
