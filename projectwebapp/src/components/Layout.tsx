import React from 'react'
import { useLocation } from 'react-router-dom'
import BottomNavigation from './BottomNavigation'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
    const isFullScreen = location.pathname === '/camera';
    const hideNav = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <div className="flex flex-col min-h-screen mobile-container">
      <main className={`flex-1 ${isFullScreen ? '' : 'pb-20 mobile-responsive'}`}>
        <div className="animate-fade-in">
          {children}
        </div>
      </main>
        {!isFullScreen && !hideNav && <BottomNavigation />}
    </div>
  )
}