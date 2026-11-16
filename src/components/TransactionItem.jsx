function TransactionItem({ transaction, deleteTransaction, handleEditTransaction,
}) {
  
  const isIncome = transaction.type === 'INCOME'

  return (
    <div className="transaction-item">
      <div className="transaction-details">
        <span className={`transaction-type ${isIncome ? 'income' : 'expense'}`}>
          {isIncome ? 'INCOME' : 'EXPENSE'}
        </span>

        <p className="transaction-category">
          {transaction.category.name}
        </p>

        {transaction.description && (
          <p className="transaction-description">
            {transaction.description}
          </p>
        )}

        {transaction.transactionDate && (
          <p className="transaction-date">
            {transaction.transactionDate}
          </p>
        )}
      </div>

      <div className="transaction-actions">
        <p className={`transaction-amount ${isIncome ? 'income' : 'expense'}`}>
          {isIncome ? '+' : '-'}¥
          {Number(transaction.amount).toLocaleString('ja-JP')}
        </p>

        <button
          type="button"
          className="delete-button"
          onClick={() => deleteTransaction(transaction.id)}
          aria-label={`Delete ${transaction.category.name} transaction`}
        >
          削除
        </button>

         <button
          type="button"
          className="editing-button"
          onClick={() => handleEditTransaction(transaction)}
        >
          編集
        </button>
      </div>
    </div>
  )
}

export default TransactionItem