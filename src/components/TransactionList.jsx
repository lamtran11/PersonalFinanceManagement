import TransactionItem from './TransactionItem'
import { useState } from 'react'

//- App.jsx quản lý state duy nhất.
//- TransactionList.jsx nhận state từ props.
//- Khi thêm giao dịch, TransactionList.jsx gọi hàm setTransactions được truyền xuống.
//Vậy TransactionList.jsx không cần tạo một state transactions mới nữa.
function TransactionList({transactions, setTransactions, deleteTransaction, 
                          startEditingTransaction, editingTransaction,
                          updateTransaction,cancelEditingTransaction, handleSubmitTransaction,
                          addTransaction}) {

  const [type, setType] = useState('EXPENSE')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [transactionDate, setTransactionDate] = useState('')

  const [filterType, setFilterType] = useState('ALL')
  const [filterTransactionDate, setFilterTransactionDate] = useState('')

  const [appliedFilterType, setAppliedFilterType] = useState('ALL')
  const [appliedFilterTransactionDate, setAppliedFilterTransactionDate] = useState('')

  function applyFilter() {
    setAppliedFilterType(filterType);
    setAppliedFilterTransactionDate(filterTransactionDate);
  }

  function clearFilter() {
    setFilterType('ALL')
    setFilterTransactionDate('')
    setAppliedFilterType('ALL')
    setAppliedFilterTransactionDate('')
  }

  const filteredTransactions = transactions.filter(
    (transaction) => { 
      if (appliedFilterType === "ALL") {
        return true
      }
      return transaction.type === appliedFilterType
    })

  const dateFilteredTransactions = filteredTransactions.filter(
    (transaction) => {
      if(appliedFilterTransactionDate === '') {
        return true
      }
      return transaction.transactionDate === appliedFilterTransactionDate
    })

  function handleEditTransaction (transaction) {
    startEditingTransaction(transaction);

    setType(transaction.type);
    setAmount(String(transaction.amount));
    setCategory(transaction.category);
    setDescription(transaction.description || '');
    setTransactionDate(transaction.transactionDate || '');
  }

  async function handleSubmitTransaction() {   
    if (!category.trim() || amount === '' || Number(amount) <= 0) {
      return
    }
  
    if(editingTransaction !== null) {
      try {
      await updateTransaction({
        type,
        amount,
        category:category.trim(),
        description:description.trim(),
        transactionDate
      });
      setCategory('')
      setAmount('')
      setDescription('')
      setTransactionDate('')
      setType('EXPENSE')

      } catch (error) {
      console.error('Failed to update transaction:', error)
    }
      return
    } 
    // const newTransaction = {
    //   id: Date.now(),
    //   type,
    //   amount: Number(amount),
    //   category: category.trim(),
    //   description: description.trim(),
    //   transactionDate,
    // }
    // setTransactions([...transactions, newTransaction])
    // setCategory('')
    // setAmount('')
    // setDescription('')
    // setTransactionDate('')
    // setType('EXPENSE')
    try {
      //Vì POST là thao tác bất đồng bộ. Ta cần đợi backend lưu thành công 
      //rồi mới reset form. Nếu POST thất bại, dữ liệu người dùng nhập vẫn còn.
      await addTransaction({
        //Khi kết nối backend, mình không cần tạo id: Date.now() nữa. Backend sẽ tạo ID
        type,
        amount: Number(amount),
        category: category.trim(),
        description: description.trim(),
        transactionDate
      })

      setCategory('')
      setAmount('')
      setDescription('')
      setTransactionDate('')
      setType('EXPENSE')

    } catch (error) {
      console.error('Failed to add transaction:', error)
    }
  }

  function cancelEditing() {
    cancelEditingTransaction()
    setCategory('')
    setAmount('')
    setDescription('')
    setTransactionDate('')
    setType('EXPENSE')
  }

  return (
    <div className="transaction-page">
      <div className="transaction-form">
        <h2 className="form-title">Add Transaction</h2>

        <label className="form-field">
          Type
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </label>

        <label className="form-field">
          Category
          <input
            type="text"
            placeholder="e.g. Food, 娯楽費"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
        </label>

        <label className="form-field">
          Amount (¥)
          <input
            type="number"
            min="1"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>

        <label className="form-field">
          Description
          <input
            type="text"
            placeholder="e.g. Lunch, 映画鑑賞"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label className="form-field">
          Transaction Date
          <input
            type="date"
            value={transactionDate}
            onChange={(event) => setTransactionDate(event.target.value)}
          />
        </label>

        <button type="button" onClick={handleSubmitTransaction}>
          {editingTransaction === null ? "Add Transaction" : "Save Changes"}
        </button>

        {editingTransaction !== null && (
        <button
            type="button"
            onClick={cancelEditing}
        >
            Cancel
        </button>
        )}

      </div>


      <div className="transaction-list">
        <h2>Recent Transactions</h2>

      <div className="filter-controls">
        <select
          className="filter-select"
          value={filterType}
          onChange={(event) => setFilterType(event.target.value)}
        >
          <option value="ALL">All Transactions</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
          <option value="OTHERS">Others</option>
        </select>

        <input
          className="filter-date"
          type="date"
          value={filterTransactionDate}
          onChange={(event) => setFilterTransactionDate(event.target.value)}
        />

        <button className="filter-apply-button" onClick={applyFilter}>
          Apply Filter
        </button>

        <button className="filter-clear-button" onClick={clearFilter}>
          Clear Filter
        </button>
      </div>

    
        {transactions.length === 0 ? (<p className="empty-message">No transactions yet.</p>) :

        (dateFilteredTransactions.length === 0 ? (<p className="empty-message">No transactions match this filter.</p>) : 
        (dateFilteredTransactions.map((transaction) => (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              deleteTransaction={deleteTransaction}
              startEditingTransaction={startEditingTransaction}
              handleEditTransaction={handleEditTransaction}
              updateTransaction={updateTransaction}
              cancelEditing={cancelEditing}
            />
          ))
        ))}
      </div>


    </div>
  )
}

export default TransactionList
