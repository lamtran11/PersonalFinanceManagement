import { NavLink } from 'react-router-dom'

function Sidebar() {
    // disabled: true = feature not built yet (shown dimmed, not clickable)
    const menuItems = [
        { label: '概要', path: '/overview' },
        { label: '取引', path: '/transactions' },
        { label: 'カテゴリ', path: '/categories' },
        { label: '予算', path: '/budget' },
        { label: 'カード', disabled: true },
        { label: '分析', disabled: true },
        { label: '目標', disabled: true }
    ]

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <div className="logo-icon">PF</div>
                <h2>家計簿</h2>
            </div>

            <nav className="sidebar-nav">
                {menuItems.map((item) =>
                    item.disabled ? (
                        <span key={item.label} className="sidebar-item disabled">
                            {item.label}
                            <small className="sidebar-badge">準備中</small>
                        </span>
                    ) : (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                        >
                            {item.label}
                        </NavLink>
                    )
                )}
            </nav>

        </aside>
    )
}

export default Sidebar