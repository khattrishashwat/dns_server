// import React from 'react'
// import { NavLink } from 'react-router-dom'

// const Sidebar = ({ active, onNavigate }) => {
//     const navItems = [
//         { 
//             path: '/dashboard', 
//             icon: 'fas fa-chart-pie', 
//             text: 'Dashboard',
//             page: 'dashboard'
//         },
//         { 
//             path: '/dns', 
//             icon: 'fas fa-network-wired', 
//             text: 'DNS Manager',
//             page: 'dns'
//         },
//         { 
//             path: '/zones', 
//             icon: 'fas fa-server', 
//             text: 'Zones Management',
//             page: 'zones'
//         },
//     ]

//        const handleClick = (page, e) => {
//         e.preventDefault();
        
// console.log("page",page)     ;   localStorage.setItem('activePage', page);
        
//         // Trigger custom event for components to listen
//         const event = new CustomEvent('pageChanged', { detail: { page } });
//         window.dispatchEvent(event);
        
//         if (onNavigate && typeof onNavigate === 'function') {
//             onNavigate();
//         }
//     }
//     return (
//         <aside className={`sidebar ${active ? 'active' : ''}`} id="sidebar">
//             <div className="logo">
//                 <div className="logo-icon">DNS</div>
//                 <div className="logo-text">DNS Manager</div>
//             </div>
            
//             <ul className="nav-menu">
//                 {navItems.map(item => (
//                     <li className="nav-item" key={item.path}>
//                         <NavLink 
//                             to={item.path}
//                             className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
//                             // onClick={() => onNavigate && onNavigate()}
//                          onClick={(e) => handleClick(item.page, e)}
//                             data-page={item.page}
//                         >
//                             <span className="nav-icon">
//                                 <i className={item.icon}></i>
//                             </span>
//                             <span className="nav-text">{item.text}</span>
//                         </NavLink>
//                     </li>
//                 ))}
//             </ul>
            
//             <div className="sidebar-footer">
//                 <div className="user-info">
//                     <div className="user-avatar">JD</div>
//                     <div className="user-details">
//                         <div className="user-name">John Doe</div>
//                         <div className="user-role">Admin</div>
//                     </div>
//                 </div>
//             </div>
//         </aside>
//     )
// }

// export default Sidebar

import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

const Sidebar = ({ active, onNavigate }) => {
    const navigate = useNavigate();
    
    const navItems = [
        { 
            path: '/dashboard', 
            icon: 'fas fa-chart-pie', 
            text: 'Dashboard',
            page: 'dashboard'
        },
        { 
            path: '/dns', 
            icon: 'fas fa-network-wired', 
            text: 'DNS Manager',
            page: 'dns'
        },
        { 
            path: '/zones', 
            icon: 'fas fa-server', 
            text: 'Zones Management',
            page: 'zones'
        },
    ]

    const handleClick = (path, page, e) => {
        // Store the active page in localStorage
        localStorage.setItem('activePage', page);
        
        // Trigger custom event for components to listen
        const event = new CustomEvent('pageChanged', { detail: { page } });
        window.dispatchEvent(event);
        
        // Call the onNavigate callback if provided
        if (onNavigate && typeof onNavigate === 'function') {
            onNavigate();
        }
        
        // Navigate programmatically if needed (optional)
        // navigate(path);
    }
    
    return (
        <aside className={`sidebar ${active ? 'active' : ''}`} id="sidebar">
            <div className="logo">
                <div className="logo-icon">DNS</div>
                <div className="logo-text">DNS Manager</div>
            </div>
            
            <ul className="nav-menu">
                {navItems.map(item => (
                    <li className="nav-item" key={item.path}>
                        <NavLink 
                            to={item.path}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            onClick={(e) => handleClick(item.path, item.page, e)}
                            data-page={item.page}
                        >
                            <span className="nav-icon">
                                <i className={item.icon}></i>
                            </span>
                            <span className="nav-text">{item.text}</span>
                        </NavLink>
                    </li>
                ))}
            </ul>
            
            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">JD</div>
                    <div className="user-details">
                        <div className="user-name">John Doe</div>
                        <div className="user-role">Admin</div>
                    </div>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar


