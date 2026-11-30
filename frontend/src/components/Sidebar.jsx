import { NavLink } from 'react-router-dom'

function Sidebar() {
    const menuItems = [
    { label: '概要', path: '/overview' },
    { label: '取引', path: '/transactions' },
    { label: 'カテゴリ', path: '/categories' },
    { label: 'カード', path: '/cards' },
    { label: '分析', path: '/analytics' },
    { label: '予算', path: '/budget' },
    { label: '目標', path: '/goals' }
    ]

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <div className="logo-icon">PF</div>
                <h2>家計簿</h2>
            </div>
            
            <nav className="sidebar-nav">
            {menuItems.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>  `sidebar-item ${isActive ? 'active' : ''}`}
                >
                    {item.label}
                </NavLink>
            ))}
            </nav>

        </aside>
    )
}

export default Sidebar