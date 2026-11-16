import SummaryCard from '../components/SummaryCard'
import { Link } from 'react-router-dom'

function Overview({ summary, recentTransactions }) {
    return (
        <div className="overview-content">
            <div className="summary-container">
                <SummaryCard
                    title="収入合計"
                    amount={summary.totalIncome.toLocaleString('ja-JP')}
                />

                <SummaryCard
                    title="支出合計"
                    amount={summary.totalExpense.toLocaleString('ja-JP')}
                />

                <SummaryCard
                    title="残高"
                    amount={summary.balance.toLocaleString('ja-JP')}
                />
            </div>

            <div className="recent-transactions">
                <h2>最近の取引</h2>

                {recentTransactions.map((transaction) => (
                    <div
                        className="recent-transaction-item"
                        key={transaction.id}
                    >
                        <p>{transaction.transactionDate}</p>
                        <p>{transaction.category.name}</p>
                        <p>{transaction.description || '-'}</p>
                        <p>
                            {transaction.amount.toLocaleString('ja-JP')} 円
                        </p>
                    </div>
                ))}

                <Link to="/transactions">
                    すべての取引を見る
                </Link>
            </div>
        </div>
    )
}

export default Overview