import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import NavigationManu from '@/components/shared/navigationMenu/NavigationMenu'
import Header from '@/components/shared/header/Header'
import useBootstrapUtils from '@/hooks/useBootstrapUtils'
// import SupportDetails from '@/components/supportDetails'

const RootLayout = () => {
    const pathName = useLocation().pathname
    useBootstrapUtils(pathName)

    return (
        <div className="dashboard-container">
            <div class="overlay" id="overlay"></div>
            <Header />
            <NavigationManu />
          
                    <Outlet />
             
        </div>
    )
}

export default RootLayout