import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

function Header() {
    const location = useLocation()
    const navigate = useNavigate()
    const [pageTitle, setPageTitle] = useState('Domain Portfolio')
    const [headerButtonText, setHeaderButtonText] = useState('Add New Domain')
    const [sidebarActive, setSidebarActive] = useState(false)

    useEffect(() => {
        // Update header based on current route
        switch(location.pathname) {
            case '/dashboard':
            case '/':
                setPageTitle('Domain Portfolio')
                // setHeaderButtonText('Add New Domain')
                break
            case '/dns':
                setPageTitle('DNS Records Manager')
                // setHeaderButtonText('Add DNS Record')
                break
            case '/zones':
                setPageTitle('Zones Management')
                // setHeaderButtonText('Add Zone')
                break
            default:
                setPageTitle('Domain Portfolio')
                // setHeaderButtonText('Add New Domain')
        }
    }, [location.pathname])

    const toggleSidebar = () => {
        setSidebarActive(!sidebarActive)
        // Dispatch event to toggle sidebar in RootLayout
        const event = new CustomEvent('toggleSidebar', { 
            detail: { active: !sidebarActive } 
        })
        window.dispatchEvent(event)
    }

    const handleHeaderAction = () => {
        switch(location.pathname) {
            case '/dashboard':
            case '/':
                // alert('Add New Domain functionality would open here')
                break
            case '/dns':
                // Trigger the modal in DNSManager component
                const dnsEvent = new CustomEvent('openDNSModal')
                window.dispatchEvent(dnsEvent)
                break
            case '/zones':
                // Trigger the modal in ZonesManagement component
                const zoneEvent = new CustomEvent('openZoneModal')
                window.dispatchEvent(zoneEvent)
                break
            default:
                // alert('Add New Domain functionality would open here')
        }
    }

    // Listen for sidebar state changes from RootLayout
    useEffect(() => {
        const handleSidebarChange = (e) => {
            setSidebarActive(e.detail.active)
        }

        window.addEventListener('sidebarStateChanged', handleSidebarChange)
        return () => window.removeEventListener('sidebarStateChanged', handleSidebarChange)
    }, [])

    // Listen for keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault()
                const searchInput = document.querySelector('.search-input')
                if (searchInput) searchInput.focus()
            }
            
            if (e.key === 'Escape') {
                // Close any open modals
                const modals = document.querySelectorAll('.modal.active')
                modals.forEach(modal => {
                    const closeEvent = new CustomEvent('closeModal')
                    window.dispatchEvent(closeEvent)
                })
                
                // Close sidebar if open
                if (sidebarActive) {
                    setSidebarActive(false)
                    const event = new CustomEvent('toggleSidebar', { 
                        detail: { active: false } 
                    })
                    window.dispatchEvent(event)
                }
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [sidebarActive])

    return (
        <header className="header">
            <div className="header-left">
                <button 
                    className="menu-toggle" 
                    id="menuToggle"
                    onClick={toggleSidebar}
                >
                    <i className="fas fa-bars" />
                </button>
                <h1 className="page-title" id="pageTitle">
                    {pageTitle}
                </h1>
            
            </div>
            {/* <div className="header-right">
                <div className="search-container">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search domains, records, settings..."
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                const searchTerm = e.target.value
                                if (searchTerm) {
                                    const searchEvent = new CustomEvent('search', { 
                                        detail: { term: searchTerm, page: location.pathname } 
                                    })
                                    window.dispatchEvent(searchEvent)
                                }
                            }
                        }}
                    />
                    <span className="search-icon">
                        <i className="fas fa-search" />
                    </span>
                </div>
                <button 
                    className="btn btn-primary" 
                    id="headerActionBtn"
                    onClick={handleHeaderAction}
                >
                    <i className="fas fa-plus"></i>
                    <span>{headerButtonText}</span>
                </button>
            </div> */}
        </header>
    )
}

export default Header