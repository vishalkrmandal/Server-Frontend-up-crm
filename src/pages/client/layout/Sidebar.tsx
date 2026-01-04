// Frontend\src\pages\client\layout\Sidebar.tsx

"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Link, useLocation } from "react-router-dom"
import {
  BarChart2,
  DollarSign,
  User,
  Monitor,
  Users,
  Briefcase,
  HeadphonesIcon,
  Home,
  UserPlus,
  BarChart3,
  Percent,
  CreditCard,
  PlusCircle,
  ArrowUpDown,
  ArrowDownToLine,
  List,
  Trophy,
  History,
  Wallet,
  // CopyPlus,
  Copy,
  UsersRound,
  ChevronDown,
  ChevronRight,
  Bot,
  BarChart,
  // BarChart,

} from "lucide-react"

interface SidebarProps {
  open: boolean
  setOpen: (open: boolean) => void
  isMobile?: boolean
  onItemClick?: () => void
}

interface MenuItem {
  title: string
  icon: React.ElementType
  path?: string
  submenu?: {
    title: string
    path: string

    icon: React.ElementType  // Add this line

  }[]
}

export default function Sidebar({ open, isMobile = false, onItemClick }: SidebarProps) {
  const location = useLocation()

  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({})

  const [isHoveringCollapsed, setIsHoveringCollapsed] = useState(false)
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const menuItems: MenuItem[] = [
    {
      title: "Dashboard",
      icon: Home,
      path: "/client/dashboard",
    },
    {
      title: "Financial Operations",
      icon: DollarSign,
      submenu: [

        { title: "Deposit", path: "/client/financial/deposit", icon: Wallet },
        { title: "Withdrawal", path: "/client/financial/withdrawal", icon: ArrowDownToLine },
        { title: "Transfer", path: "/client/financial/transfer", icon: ArrowUpDown },
        { title: "Transaction History", path: "/client/financial/history", icon: History },

      ],
    },
    {
      title: "My Account",
      icon: User,
      submenu: [

        { title: "Open New Account", path: "/client/account/new", icon: PlusCircle },
        { title: "Account List", path: "/client/account/list", icon: List },
        { title: "Trading Contest", path: "/client/account/trading-contest", icon: Trophy },

      ],
    },
    {
      title: "Trading Platforms",
      icon: Monitor,
      path: "/client/trading-platforms",
    },
    {
      title: "Refer A Friend",
      icon: Users,
      path: "/client/refer-friend",
    },
    {
      title: "Partner Zone",
      icon: Briefcase,
      submenu: [

        { title: "Create IB Account", path: "/client/partner/new-account", icon: UserPlus },
        { title: "Partner Dashboard", path: "/client/partner/dashboard", icon: BarChart3 },
        { title: "IB Commission", path: "/client/partner/ib-commission", icon: Percent },
        { title: "IB Withdrawal", path: "/client/partner/ib-withdrawal", icon: CreditCard },
      ],
    },
    {
      title: "Copy Trading",
      icon: Copy,
      submenu: [
        // { title: "Copy Request", path: "/client/copy-trading/copy-request", icon: CopyPlus },
        { title: "Rating", path: "/client/copy-trading/rating", icon: UsersRound },
        { title: "Master", path: "/client/copy-trading/master", icon: UsersRound },
        { title: "Copier", path: "/client/copy-trading/copier", icon: UsersRound },
        { title: "Terms & Conditions", path: "/client/copy-trading/terms-conditions", icon: UsersRound },
      ],
    },
    {
      title: "BOTX",
      icon: Bot,
      submenu: [
        { title: "Request Botx", path: "/client/botx", icon: Bot },
        { title: "Botx Statics", path: "/client/botx-summary", icon: BarChart }
      ]
    },

    {
      title: "Wallet",
      icon: Wallet,
      path: "/client/wallet",
    },
    {
      title: "Customer Support",
      icon: HeadphonesIcon,
      submenu: [{ title: "My Enquiries", path: "/client/support/clientportal", icon: UsersRound },],
    },
  ]

  const toggleMenu = (title: string) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [title]: !prev[title],
    }))
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const isSubmenuActive = (submenu: { title: string; path: string }[]) => {
    return submenu.some(item => location.pathname === item.path)
  }

  const handleItemClick = () => {
    if (onItemClick) {
      onItemClick()
    }
  }

  // Handle hover for collapsed sidebar
  const handleSidebarMouseEnter = () => {
    if (!isMobile && !open) {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHoveringCollapsed(true)
      }, 50) // Reduced delay for faster response
    }
  }

  const handleSidebarMouseLeave = () => {
    if (!isMobile && !open) {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
      hoverTimeoutRef.current = setTimeout(() => {
        setIsHoveringCollapsed(false)
      }, 150) // Optimized delay for smooth exit
    }
  }

  // Determine if sidebar should show expanded view
  const shouldShowExpanded = open || isMobile || (!isMobile && !open && isHoveringCollapsed)

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const initializeExpandedMenus = () => {
      const newExpandedMenus: Record<string, boolean> = {}
      menuItems.forEach(item => {
        if (item.submenu) {
          const hasActiveItem = item.submenu.some(subItem => location.pathname === subItem.path)
          if (hasActiveItem) {
            newExpandedMenus[item.title] = true
          }
        }
      })
      setExpandedMenus(newExpandedMenus)
    }
    initializeExpandedMenus()
  }, [])

  useEffect(() => {
    const updateExpandedMenus = () => {
      setExpandedMenus(prev => {
        const newExpandedMenus = { ...prev }
        menuItems.forEach(item => {
          if (item.submenu) {
            const hasActiveItem = item.submenu.some(subItem => location.pathname === subItem.path)
            if (hasActiveItem && !newExpandedMenus[item.title]) {
              newExpandedMenus[item.title] = true
            }
          }
        })
        return newExpandedMenus
      })
    }
    updateExpandedMenus()
  }, [location.pathname])

  return (
    <aside
      className={`
      ${isMobile
          ? `fixed left-0 top-0 z-50 h-full w-64 transform transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : '-translate-x-full'
          }`
          : `${shouldShowExpanded ? "w-56" : "w-20"} transition-all duration-500 ease-in-out`
        } flex flex-col flex-shrink-0 rounded-r-lg overflow-hidden h-full
        ${isMobile
          ? 'bg-gradient-to-t from-[#AFE1CE] via-[#CAF0E8] to-[#CAF0E8] dark:from-[#111315] dark:via-[#111315] dark:to-[#111315]'
          : 'bg-gradient-to-t from-[#AFE1CE]/90 via-[#CAF0E8]/50 to-[#EAF3F1] dark:from-[#111315] dark:via-[#111315] dark:to-[#111315] dark:backdrop-blur-md'
        }
      `}
      onMouseEnter={handleSidebarMouseEnter}
      onMouseLeave={handleSidebarMouseLeave}
    >
      {/* Animated Background Layer */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-800 dark:to-indigo-900"> */}
      {/* Sidebar-specific animated blobs */}
      {/* <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-8 left-8 w-28 h-28 bg-blue-300/60 rounded-full mix-blend-multiply filter blur-xl animate-blob dark:bg-blue-600/30"></div>
          <div className="absolute top-1/3 right-6 w-24 h-24 bg-purple-300/50 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000 dark:bg-purple-600/25"></div>
          <div className="absolute bottom-1/3 left-6 w-26 h-26 bg-indigo-300/55 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000 dark:bg-indigo-600/30"></div>
          <div className="absolute bottom-12 right-10 w-20 h-20 bg-cyan-300/45 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-1000 dark:bg-cyan-600/20"></div>
          <div className="absolute top-2/3 left-1/3 w-18 h-18 bg-teal-300/40 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-3000 dark:bg-teal-600/25"></div>
          <div className="absolute top-1/2 right-8 w-16 h-16 bg-pink-300/35 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-5000 dark:bg-pink-600/20"></div>
        </div>
      </div> */}

      {/* Header */}
      <div className="flex h-16 items-center justify-center border-gray-200 dark:border-gray-700 transition-all duration-500 ease-in-out flex-shrink-0">
        <div className={`transition-all duration-500 ease-in-out ${shouldShowExpanded ? 'opacity-100 scale-100' : 'opacity-100 scale-100'}`}>
          {shouldShowExpanded ? (
            <div className="flex items-center space-x-2 gap-0.5 text-gray-800 dark:text-white font-bold text-2xl">
              <img
                src="/logo-removebg.png"
                alt={import.meta.env.VITE_SITE_NAME + " Logo"}
                className="h-8 w-auto text-gray-800 dark:text-white whitespace-nowrap transition-all duration-500 ease-in-out"
              />
            </div>
          ) : (
            <BarChart2 className="h-8 w-8 text-gray-800 dark:text-white transition-all duration-500 ease-in-out" />
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-2 px-2 mb-4 overflow-y-auto flex-1 scrollbar-hidden min-h-0">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.title} className="relative">
              {item.submenu ? (
                <div>
                  {/* Parent Menu Item */}
                  <button
                    onClick={() => toggleMenu(item.title)}
                    className={`flex w-full items-center rounded-sidebar px-3 py-2 text-sm font-medium transition-all duration-300 ease-in-out ${isSubmenuActive(item.submenu)
                      ? "bg-gradient-to-r from-[#134E5E] via-[#71B280] to-[#134E5E] bg-[length:200%_auto] text-white font-semibold hover:bg-[position:right_center]"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-[#134E5E] hover:via-[#71B280] hover:to-[#134E5E] hover:bg-[length:200%_auto] hover:text-white hover:font-semibold hover:bg-[position:right_center]"
                      }${shouldShowExpanded ? "" : " justify-center"}`}
                  >
                    <item.icon className={`h-5 w-5 transition-all duration-300 ease-in-out ${isSubmenuActive(item.submenu)
                      ? "text-gray-900 dark:text-gray-100"
                      : "text-gray-500 dark:text-gray-400"
                      }`} />
                    <div className={`ml-3 flex-1 flex items-center justify-between transition-all duration-500 ease-in-out overflow-hidden ${shouldShowExpanded ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0 ml-0'
                      }`}>
                      <span className="text-left whitespace-nowrap">{item.title}</span>
                      {expandedMenus[item.title] ? (
                        <ChevronDown className="h-4 w-4 transition-all duration-300 ease-in-out flex-shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 transition-all duration-300 ease-in-out flex-shrink-0" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Submenu with Hierarchical Lines */}
                  <div className={`relative mt-1 transition-all duration-400 ease-in-out overflow-hidden ${shouldShowExpanded && expandedMenus[item.title]
                    ? 'opacity-100 max-h-96'
                    : 'opacity-0 max-h-0'
                    }`}>
                    <ul className="space-y-1">
                      {item.submenu.map((subItem, index) => (
                        <li key={subItem.title} className="relative">
                          {/* Curved Hierarchical Line for each item */}
                          <div className={`absolute left-6 top-0 h-full w-8 flex items-center transition-all duration-400 ease-in-out ${shouldShowExpanded && expandedMenus[item.title] ? 'opacity-100' : 'opacity-0'
                            }`}>
                            <svg
                              className="w-8 h-12 text-[#389370] dark:text-gray-600"
                              viewBox="0 0 32 48"
                              fill="none"
                            >
                              {/* Vertical line from top */}
                              {index > 0 && (
                                <path
                                  d="M 12 0 L 12 24"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  fill="none"
                                />
                              )}

                              {/* Curved connection to horizontal line */}
                              <path
                                d={index === item.submenu!.length - 1
                                  ? "M 12 24 Q 12 28 16 28 L 32 28" // Last item: curved corner only
                                  : "M 12 24 Q 12 28 16 28 L 32 28 M 12 28 L 12 48" // Middle items: curve + continue down
                                }
                                stroke="currentColor"
                                strokeWidth="1.5"
                                fill="none"
                              />
                            </svg>
                          </div>

                          <Link
                            to={subItem.path}
                            onClick={handleItemClick}
                            className={`block rounded-sidebar ml-12 px-3 py-2 text-sm font-medium transition-all duration-300 ease-in-out ${isActive(subItem.path)
                              ? "bg-gradient-to-r from-[#4CB8C4] via-[#3CD3AD] to-[#4CB8C4] bg-[length:200%_auto] text-white font-semibold hover:bg-[position:right_center]"
                              : "text-gray-600 dark:text-gray-200 hover:bg-gradient-to-r hover:from-[#4CB8C4] hover:via-[#3CD3AD] hover:to-[#4CB8C4] hover:bg-[length:200%_auto] hover:text-white hover:font-semibold hover:bg-[position:right_center]"
                              }`}

                          >
                            <span className="whitespace-nowrap">{subItem.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                /* Single Menu Item */
                <Link
                  to={item.path || "#"}
                  onClick={handleItemClick}
                  className={`flex items-center rounded-sidebar px-3 py-2 text-sm font-medium transition-all duration-300 ease-in-out ${isActive(item.path || "")
                    ? "bg-gradient-to-r from-[#4CB8C4] via-[#3CD3AD] to-[#4CB8C4] bg-[length:200%_auto] text-white font-semibold hover:bg-[position:right_center]"
                    : "text-gray-600 dark:text-gray-200 hover:bg-gradient-to-r hover:from-[#4CB8C4] hover:via-[#3CD3AD] hover:to-[#4CB8C4] hover:bg-[length:200%_auto] hover:text-white hover:font-semibold hover:bg-[position:right_center]"
                    } ${shouldShowExpanded ? "" : "justify-center"}`}
                >
                  <item.icon className={`h-5 w-5 transition-all duration-300 ease-in-out ${isActive(item.path || "")
                    ? "text-gray-900 dark:text-gray-100"
                    : "text-gray-500 dark:text-gray-200"
                    }`} />
                  <span className={`ml-3 whitespace-nowrap transition-all duration-500 ease-in-out overflow-hidden ${shouldShowExpanded ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0 ml-0'
                    }`}>
                    {item.title}
                  </span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}