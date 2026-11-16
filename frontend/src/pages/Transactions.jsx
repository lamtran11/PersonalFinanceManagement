import TransactionList from '../components/TransactionList'

function Transactions({transactions, editingTransaction,addTransaction, updateTransaction, deleteTransaction,
                      startEditingTransaction, cancelEditingTransaction,currentPage, totalPages, setCurrentPage,
                      appliedFilterType, setAppliedFilterType, appliedFilterTransactionDate, 
                      setAppliedFilterTransactionDate, setTransactions}) {
  return (
    <div>
      <TransactionList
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
        />
    </div>
  )
}

export default Transactions