import { NavLink } from 'react-router-dom'

function Sidebar() {
    const menuItems = [
    { label: 'Overview', path: '/overview' },
    { label: 'Transactions', path: '/transactions' },
    { label: 'Categories', path: '/categories' },
    { label: 'Cards', path: '/cards' },
    { label: 'Analytics', path: '/analytics' },
    { label: 'Budget', path: '/budget' },
    { label: 'Goals', path: '/goals' }
    ]

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <div className="logo-icon">PF</div>
                <h2>Personal Finance</h2>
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
