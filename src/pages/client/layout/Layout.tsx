// Frontend/src/pages/client/layout/Layout.tsx - Complete file with SessionIndicator

"use client"

import { useState, useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { Toaster } from 'react-hot-toast'
import Sidebar from "./Sidebar"
import Header from "./Header"
import { NotificationProvider } from "@/context/NotificationContext"
import ImpersonationBanner from '@/pages/auth/ImpersonationBanner'
// import SessionIndicator from '@/components/SessionIndicator'
import { useAuth } from "@/hooks/useAuth"
import ActivityMonitor from '@/components/ActivityMonitor';
import AuthService from '@/services/authService';


export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const location = useLocation()

  // const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 })
  // const [isDragging, setIsDragging] = useState(false)
  // const [hasDragged, setHasDragged] = useState(false)

  const { getAllActiveSessions } = useAuth()
  const activeSessions = getAllActiveSessions()
  const hasAdminAccess = activeSessions.some(role => role === 'admin' || role === 'superadmin')
  console.log('Active role:', hasAdminAccess)

  // Preserve scroll position and URL state on reload
  useEffect(() => {
    // Save current scroll position and URL to sessionStorage
    const saveState = () => {
      sessionStorage.setItem('scrollPosition', window.scrollY.toString())
      sessionStorage.setItem('currentPath', location.pathname)
    }

    // Restore state on mount
    const restoreState = () => {
      const savedScroll = sessionStorage.getItem('scrollPosition')

      if (savedScroll) {
        setTimeout(() => {
          window.scrollTo(0, parseInt(savedScroll))
        }, 100)
      }
    }

    // Add event listeners
    window.addEventListener('beforeunload', saveState)

    // Restore state on component mount
    restoreState()

    return () => {
      window.removeEventListener('beforeunload', saveState)
    }
  }, [location.pathname])

  // Handle responsive sidebar behavior
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)

      // Auto-adjust sidebar based on screen size
      if (mobile && sidebarOpen) {
        setSidebarOpen(false)
      } else if (!mobile && !sidebarOpen) {
        setSidebarOpen(true)
      }
    }

    // Set initial state
    const mobile = window.innerWidth < 768
    setIsMobile(mobile)
    setSidebarOpen(!mobile)

    // Add resize listener
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const closeSidebar = () => {
    if (isMobile) {
      setSidebarOpen(false)
    }
  }

  // const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
  //   setIsDragging(true)
  //   setHasDragged(false)

  //   const rect = e.currentTarget.getBoundingClientRect()

  //   // Handle both mouse and touch events
  //   const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  //   const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

  //   const offsetX = clientX - rect.left
  //   const offsetY = clientY - rect.top

  //   const dragElement = e.currentTarget as HTMLElement

  //   const handleMove = (e: MouseEvent | TouchEvent) => {
  //     setHasDragged(true)

  //     // Handle both mouse and touch events
  //     const moveClientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  //     const moveClientY = 'touches' in e ? e.touches[0].clientY : e.clientY

  //     const newX = moveClientX - offsetX
  //     const newY = moveClientY - offsetY

  //     dragElement.style.left = `${newX}px`
  //     dragElement.style.top = `${newY}px`
  //     dragElement.style.transform = 'none'

  //     requestAnimationFrame(() => {
  //       setDragPosition({ x: newX, y: newY })
  //     })
  //   }

  //   const handleEnd = () => {
  //     setIsDragging(false)
  //     document.removeEventListener('mousemove', handleMove)
  //     document.removeEventListener('mouseup', handleEnd)
  //     document.removeEventListener('touchmove', handleMove)
  //     document.removeEventListener('touchend', handleEnd)

  //     setTimeout(() => setHasDragged(false), 50)
  //   }

  //   // Add both mouse and touch event listeners
  //   document.addEventListener('mousemove', handleMove)
  //   document.addEventListener('mouseup', handleEnd)
  //   document.addEventListener('touchmove', handleMove)
  //   document.addEventListener('touchend', handleEnd)
  // }

  // Add session expiry handlers
  const handleSessionExpiring = (timeRemaining: number) => {
    console.log(`Session expiring in ${timeRemaining} minutes`);
    // Could show a toast notification here
  };

  const handleSessionExpired = () => {
    AuthService.logout(undefined, undefined, 'Session expired');
  };

  return (
    <NotificationProvider userType="client">
      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          style: {
            background: 'var(--background)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
          },
          success: {
            iconTheme: {
              primary: 'var(--primary)',
              secondary: 'var(--primary-foreground)',
            },
          },
          error: {
            iconTheme: {
              primary: 'var(--destructive)',
              secondary: 'var(--destructive-foreground)',
            },
          },
        }}
      />

      {/* Main app container with animated background */}
      <div className="relative min-h-screen bg-background">
        {/* Animated Background Decoration */}
        {/* <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob dark:bg-purple-600 dark:opacity-35"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000 dark:bg-blue-600 dark:opacity-35"></div>
          <div className="absolute top-40 left-1/2 transform -translate-x-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000 dark:bg-pink-600 dark:opacity-35"></div> */}

        {/* Additional decorative blobs for more visual interest */}
        {/* <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob animation-delay-1000 dark:bg-yellow-600 dark:opacity-25"></div>
          <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-green-300 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob animation-delay-3000 dark:bg-green-600 dark:opacity-25"></div>
          <div className="absolute top-3/4 right-1/3 w-60 h-60 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-5000 dark:bg-indigo-600 dark:opacity-30"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-cyan-300 rounded-full mix-blend-multiply filter blur-xl opacity-50 animate-blob animation-delay-6000 dark:bg-cyan-600 dark:opacity-25"></div>
          <div className="absolute top-10 left-10 w-32 h-32 bg-teal-300 rounded-full mix-blend-multiply filter blur-xl opacity-45 animate-blob animation-delay-7000 dark:bg-teal-600 dark:opacity-20"></div>
        </div> */}

        <ImpersonationBanner />

        {/* Main layout container with subtle background */}
        <div className="flex h-screen bg-gradient-to-t from-[#AFE1CE]/90 via-[#AFE1CE]/30 to-[#AFE1CE]/10 dark:bg-gradient-to-t dark:from-[#111315] dark:via-[#111315] dark:to-[#111315] backdrop-blur-sm">
          {/* Mobile Overlay */}
          {isMobile && sidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
              onClick={closeSidebar}
              aria-label="Close sidebar"
            />
          )}

          {/* Sidebar Container */}
          <div className={`${isMobile ? 'fixed z-50' : 'relative z-10'} transition-all duration-300 ease-in-out`}>
            <Sidebar
              open={sidebarOpen}
              setOpen={setSidebarOpen}
              isMobile={isMobile}
              onItemClick={closeSidebar}
            />
          </div>

          {/* Main Content Area */}
          <div className="flex flex-1 flex-col overflow-hidden bg-gradient-to-t from-[#AFE1CE]/40 via-[#C5DCDB]/20 to-transparent dark:bg-gradient-to-t dark:from-[#111315] dark:via-[#111315] dark:to-[#111315]">
            {/* Header */}
            <Header
              toggleSidebar={toggleSidebar}
              sidebarOpen={sidebarOpen}
              isMobile={isMobile}
            />

            {/* Main Content */}
            <main className="flex-1 overflow-auto relative bg-gradient-to-t from-[#AFE1CE]/30 via-[#C5DCDB]/15 to-transparent dark:bg-gradient-to-t dark:from-[#111315] dark:via-[#111315] dark:to-[#111315]backdrop-blur-sm">
              <div className="mx-auto p-2 max-w-7xl border-[#A5DCDB]-500 rounded-lg ">
                <div className="min-h-full ">
                  <Outlet />
                </div>
              </div>
            </main>

            {/* Session Indicator - Only show if admin/superadmin session exists */}
            {/* {hasAdminAccess && ( 
              // <div
              //   className={`fixed z-[100] cursor-move select-none session-indicator-drag ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              //   style={{
              //     left: dragPosition.x || 'calc(100% - 200px)',
              //     top: dragPosition.y || '80px',
              //     transform: dragPosition.x ? 'none' : 'translateX(-100%)',
              //     touchAction: 'none' // Prevent default touch behaviors
              //   }}
              //   onMouseDown={handleMouseDown}
              //   onTouchStart={handleMouseDown}
              //   onClick={(e) => {
              //     if (hasDragged) {
              //       e.stopPropagation()
              //       e.preventDefault()
              //     }
              //   }}
              // >
              // <div style={{ pointerEvents: hasDragged ? 'none' : 'auto' }}>
              //   <SessionIndicator />
              // </div>
              // </div>
            )} */}
          </div>
        </div>
      </div>

      {/* Add ActivityMonitor before closing div */}
      <ActivityMonitor
        onSessionExpiring={handleSessionExpiring}
        onSessionExpired={handleSessionExpired}
      />
    </NotificationProvider>
  )
}