// router.tsx - Updated with referral signup routes
import { createBrowserRouter, RouteObject } from 'react-router-dom';
import Layout from "./pages/client/layout/Layout"
import Dashboard from "./pages/client/Dashboard/ClientDashboard"
import Deposit from "./pages/client/financial/Deposit"
import Withdrawal from "./pages/client/financial/Withdrawal"
import Transfer from "./pages/client/financial/Transfer"
import TransactionHistory from "./pages/client/financial/TransactionHistory"
import OpenNewAccount from "./pages/client/account/OpenNewAccount"
import AccountList from "./pages/client/account/AccountList"
import TradingContest from "./pages/client/account/TradingContest"
import TradingPlatforms from './pages/client/Trading/TradingPlatforms';
import ReferFriend from './pages/client/Refer/ReferFriend';
import CreatePartnerAccount from './pages/client/Partner/CreatePartnerAccount';
import IBDashboard from './pages/client/Partner/IBDashboard';
import TicketDetail from './pages/client/support/app/client/ticket/TicketDetail';
import ClientPortal from './pages/client/support/app/client/ClientPortal';
import ProfilePage from './pages/client/layout/profile/ProfilePage';
import IBWithdrawal from './pages/client/Partner/IBWithdrawal';
import TradeCommission from './pages/client/Partner/TradeCommission';
import PartnerSummary from './pages/client/Partner/Commission/PartnerSummary';
import CopyRequest from './pages/client/copy/CopyRequest';



import AdminPortal from './pages/admin/support/admin/AdminPortal';
import AdminTicketDetail from './pages/admin/support/admin/ticket/AdminTicketDetail';
import AdminNewTicket from './pages/admin/support/admin/CreateTicket';
import AdminClientDetail from './pages/admin/support/admin/ticket/ClientDetail';
import AdminLayout from './pages/admin/layout/Layout';
import AdminDashboard from './pages/admin/dashboard/AdminDashboard';
import ClientsPage from './pages/admin/features/ClientsPage';
import DepositsPage from './pages/admin/features/DepositsPage';
import WithdrawalsPage from './pages/admin/features/WithdrawalsPage';
import TransactionsPage from './pages/admin/features/TransactionsPage';
import IBPartnersPage from './pages/admin/Ibpartner/IBPartnersPage';
import ConfigurationPage from './pages/admin/configure/ConfigurePage';
import ClientTickets from './pages/admin/support/admin/ticket/ClientTickets';
import IBWithdrawalManagement from './pages/admin/Ibpartner/IBWithdrawalManagement';
import PlatformManagement from './pages/admin/platform/PlatformManagement';
import MailManagement from './pages/admin/mail/MailManagement';

// Role-based login components
import ClientLogin from './pages/auth/sign-in/ClientLogin';
import AdminLogin from './pages/auth/sign-in/AdminLogin';
import SuperAdminLogin from './pages/auth/sign-in/SuperAdminLogin';
import AgentLogin from './pages/auth/sign-in/AgentLogin';
// import SignIn from './pages/auth/sign-in/SignIn';
import SignUp from './pages/auth/sign-in/SignUp';
import ReferralRouteHandler from './pages/auth/sign-in/ReferralRouteHandler';
import ResetPassword from './pages/auth/sign-in/components/ResetPassword';
import ProtectedRoute from './ProtectedRoute';
import { Navigate } from 'react-router-dom';


import AgentRegistration from './pages/admin/agent/AgentRegistration';
import SuperadminLayout from './pages/superAdmin/layout/Layout';
import AdminRegistration from './pages/superAdmin/AdminRegistration';
import SuperadminConfigurationPage from './pages/superAdmin/configure/ConfigurePage';
import AgentLayout from './pages/agent/layout/Layout';
import CopyPage from './pages/admin/copy/CopyPage';
import Rating from './pages/client/copy/Rating';
import Master from './pages/client/copy/Master';
import Copier from './pages/client/copy/Copier';
import TermsConditions from './pages/client/copy/TermsConditions';
import MasterProfile from './pages/client/copy/MasterProfile';
import MasterForm from './pages/client/copy/MasterForm';
import AdminMaster from './pages/admin/copy/AdminMaster';
import AdminCopier from './pages/admin/copy/AdminCopier';
import AdminMasterForm from './pages/admin/copy/AdminMasterForm';
import PrincipalLockPage from './pages/admin/features/PrincipalLockPage';

import Botx from './pages/client/botx/Botx';
import AdminBotxManagement from './pages/admin/botx/AdminBotxManagement';
import AdminBotxSummary from './pages/admin/botx/AdminBotxSummary';
import BotxSummary from './pages/client/botx/BotxSummary';
import NotFound from './pages/NotFound';
import KYCVerificationPage from './pages/admin/features/KYCVerificationPage';
import DepositIncentives from './pages/admin/wallet/DepositIncentives';
import WalletWithdrawals from './pages/admin/wallet/WalletWithdrawals';
import Wallet from './pages/client/wallet/Wallet';
import BotxIncentives from './pages/admin/wallet/BotxIncentives';



const routes: RouteObject[] = [
  // Root and default client login routes
  {
    path: '/',
    element: <ClientLogin />
  },
  {
    path: '/login',
    element: <ClientLogin />
  },

  // Role-based login routes
  {
    path: '/login/admin',
    element: <AdminLogin />
  },
  {
    path: '/login/superadmin',
    element: <SuperAdminLogin />
  },
  {
    path: '/login/agent',
    element: <AgentLogin />
  },

  // Auth routes
  {
    path: '/reset-password/:token',
    element: <ResetPassword />
  },
  {
    path: '/signup',
    element: <SignUp />
  },
  {
    path: '/signup/:referralCode',
    element: <ReferralRouteHandler />
  },

  // Client routes (protected)
  {
    element: <ProtectedRoute allowedRoles={['client']} />,
    children: [
      {
        path: '/client',
        element: <Layout />,
        children: [
          // FIXED: Add explicit redirect from /client to /client/dashboard
          {
            index: true,
            element: <Navigate to="/client/dashboard" replace />
          },

          // FIXED: Add explicit dashboard route
          {
            path: 'dashboard',
            element: <Dashboard />
          },

          // Profile
          {
            path: 'profile',
            children: [
              {
                path: 'my-profile',
                element: <ProfilePage />
              }
            ]
          },

          // Financial Operations
          {
            path: 'financial',
            children: [
              {
                path: 'deposit',
                element: <Deposit />
              },
              {
                path: 'withdrawal',
                element: <Withdrawal />
              },
              {
                path: 'transfer',
                element: <Transfer />
              },
              {
                path: 'history',
                element: <TransactionHistory />
              }
            ]
          },

          // My Account
          {
            path: 'account',
            children: [
              {
                path: 'new',
                element: <OpenNewAccount />
              },
              {
                path: 'list',
                element: <AccountList />
              },
              {
                path: 'trading-contest',
                element: <TradingContest />
              }
            ]
          },

          // Trading Platforms
          {
            path: 'trading-platforms',
            element: <TradingPlatforms />
          },

          // Refer A Friend
          {
            path: 'refer-friend',
            element: <ReferFriend />
          },

          // Partner Zone - UPDATED ROUTES
          {
            path: 'partner',
            children: [
              {
                path: 'new-account',
                element: <CreatePartnerAccount />
              },
              {
                path: 'dashboard',
                element: <IBDashboard />
              },
              {
                path: 'ib-withdrawal',
                element: <IBWithdrawal />
              },
              {
                path: 'ib-commission',
                element: <TradeCommission />
              },
              {
                path: 'summary',
                element: <PartnerSummary />
              },
              {
                path: 'ib-commission/:partnerId',
                element: <TradeCommission />
              }

            ]
          },
          {
            path: 'copy-trading',
            children: [
              {
                path: 'copy-request',
                element: <CopyRequest />
              },
              {
                path: 'rating',
                element: <Rating />
              },
              {
                path: 'master',
                element: <Master />
              },
              {
                path: 'master/create',
                element: <MasterForm />
              },
              {
                path: 'master/update/:masterId',
                element: <MasterForm />
              },
              {
                path: 'master/:traderId',
                element: <MasterProfile />
              },
              {
                path: 'copier',
                element: <Copier />
              },
              {
                path: 'terms-conditions',
                element: <TermsConditions />
              }
            ]
          },
          {
            path: 'Botx',
            element: <Botx />
          },
          {
            path: 'botx-summary',
            element: <BotxSummary />
          },

          {
            path: 'wallet',
            element: <Wallet />
          },

          // Customer Support
          {
            path: 'support',
            children: [
              {
                path: 'clientportal',
                element: <ClientPortal />
              },
              {
                path: 'ticket/:id',
                element: <TicketDetail />
              },
            ]
          },

        ]
      }
    ]
  },

  // Admin routes (protected)
  {
    element: <ProtectedRoute allowedRoles={['admin', 'superadmin']} />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          // FIXED: Add explicit redirect from /admin to /admin/dashboard  
          {
            index: true,
            element: <Navigate to="/admin/dashboard" replace />
          },

          // FIXED: Add explicit admin dashboard route
          {
            path: 'dashboard',
            element: <AdminDashboard />
          },

          // Admin Features
          {
            path: 'features',
            children: [
              {
                path: 'clients',
                element: <ClientsPage />
              },
              {
                path: 'deposits',
                element: <DepositsPage />
              },
              {
                path: 'withdrawals',
                element: <WithdrawalsPage />
              },
              {
                path: 'transactions',
                element: <TransactionsPage />
              },
              {

                path: 'principal-lock',
                element: <PrincipalLockPage />
              },
              {
                path: 'kyc-verification',
                element: <KYCVerificationPage />
              }
            ]
          },
          {
            path: 'partner',
            children: [
              {
                path: 'ib-partners',
                element: <IBPartnersPage />
              },
              {
                path: 'ib-withdrawals',
                element: <IBWithdrawalManagement />
              }
            ]
          },
          // Admin Configure
          {
            path: 'configure',
            element: <ConfigurationPage />
          },
          {
            path: 'platform-management',
            element: <PlatformManagement />
          },

          {
            path: 'wallet',
            children: [
              {
                path: 'withdrawals',
                element: <WalletWithdrawals />
              },
              {
                path: 'deposit-incentives',
                element: <DepositIncentives />
              },
              {
                path: 'botx-incentives',  // Add this route
                element: <BotxIncentives />
              },
            ]
          },

          // Admin Support
          {
            path: 'support',
            children: [
              {
                path: 'portal',
                element: <AdminPortal />
              },
              {
                path: 'ticket/:id',
                element: <AdminTicketDetail />
              },
              {
                path: 'new-ticket',
                element: <AdminNewTicket />
              },
              {
                path: 'client/:id',
                element: <AdminClientDetail />
              },
              {
                path: 'client/:id/tickets',
                element: <ClientTickets />
              },
            ]
          },
          {
            path: 'copy',
            children: [
              {
                path: 'copy-request',
                element: <CopyPage />
              },
              {
                path: 'admin-master',
                element: <AdminMaster />
              },
              {
                path: 'admin-copier',
                element: <AdminCopier />
              },
              {
                path: 'admin-master-form',
                element: <AdminMasterForm />
              },
              {
                path: 'master/update/:masterId',
                element: <AdminMasterForm />
              }
            ]
          },

          {
            path: 'Botx',
            children: [
              {
                path: '',
                element: <AdminBotxManagement />
              },
              {
                path: 'summary',
                element: <AdminBotxSummary />
              }
            ]
          },

          // Admin Agents Registration
          {
            path: 'agents-registration',
            element: <AgentRegistration />
          },
          {
            path: 'mail',
            element: <MailManagement />
          },
        ]
      }
    ]
  },

  // Agent routes (protected)
  {
    element: <ProtectedRoute allowedRoles={['agent', 'admin', 'superadmin']} />,
    children: [
      {
        path: '/agent',
        element: <AgentLayout />,
        children: [
          // FIXED: Add explicit redirect from /agent to /agent/dashboard
          {
            index: true,
            element: <Navigate to="/agent/dashboard" replace />
          },

          // FIXED: Add explicit agent dashboard route
          {
            path: 'dashboard',
            element: <AdminPortal />
          },

          // Agent Support
          {
            path: 'support',
            children: [
              {
                path: 'portal',
                element: <AdminPortal />
              },
              {
                path: 'ticket/:id',
                element: <AdminTicketDetail />
              },
              {
                path: 'new-ticket',
                element: <AdminNewTicket />
              },
              {
                path: 'client/:id',
                element: <AdminClientDetail />
              },
              {
                path: 'client/:id/tickets',
                element: <ClientTickets />
              }
            ]
          }
        ]
      }
    ]
  },


  // superadmin routes (protected)
  {
    element: <ProtectedRoute allowedRoles={['superadmin']} />,
    children: [
      {
        path: '/superadmin',
        element: <SuperadminLayout />,
        children: [
          // FIXED: Add explicit redirect from /superadmin to /superadmin/dashboard
          {
            index: true,
            element: <Navigate to="/superadmin/configure" replace />
          },

          // superadmin Configure
          {
            path: 'configure',
            element: <SuperadminConfigurationPage />
          },
          // Admin Registration
          {
            path: 'admin-registration',
            element: <AdminRegistration />
          }
        ]
      }
    ]
  },

  // 404 Not Found Route

  {
    path: "*",
    element: <NotFound />
  }

];

export default createBrowserRouter(routes);