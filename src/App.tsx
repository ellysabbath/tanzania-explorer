import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { HostProvider } from './context/HostContext';
import { ActivityProvider } from './context/ActivityContext';
import { PaymentProvider } from './context/PaymentContext';
import { ChatProvider } from './context/ChatContext';
import { TouristPaymentProvider } from './context/TouristPaymentContext';
import { GuideBillingProvider } from './context/GuideBillingContext';
import { UsersProvider } from './context/UsersContext';
import { TithePaymentProvider } from './context/TithePaymentContext';
import { NotificationProvider } from './context/NotificationContext';
import AdminTithes from './pages/admin/AdminTithes';
import { ContributionProvider } from './context/ContributionContext';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Protected from './components/Protected';

/* ------------------------------------------------------------------ */
/*  PUBLIC PAGES                                                       */
/* ------------------------------------------------------------------ */

import Home from './pages/Home';
import Discover from './pages/Discover';
import PlaceDetail from './pages/PlaceDetail';
import BudgetPlanner from './pages/BudgetPlanner';
import ItineraryPage from './pages/Itinerary';
import Guides from './pages/Guides';
import GuideDetail from './pages/GuideDetail';
import AccommodationPage from './pages/Accommodation';
import StayDetail from './pages/StayDetail';
import TravelInfo from './pages/TravelInfo';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Signup from './pages/Signup';

/* ------------------------------------------------------------------ */
/*  DASHBOARDS (Tourist / Guide / Host)                                */
/* ------------------------------------------------------------------ */
import GuideOverview from './pages/guide/GuideOverview';
import GuideVisitors from './pages/guide/GuideVisitors';
import GuideRequests from './pages/guide/GuideRequests';
import GuidePlaces from './pages/guide/GuidePlaces';
import GuidePayments from './pages/guide/GuidePayments';
import GuideEarnings from './pages/guide/GuideEarnings';
import GuideBilling from './pages/guide/GuideBilling';
import DashboardRouter from './pages/dashboard';
import TouristDashboard from './pages/dashboard/TouristDashboard';
import GuideDashboard from './pages/dashboard/GuideDashboard';

/* ------------------------------------------------------------------ */
/*  HOST SUB-PAGES (each is a standalone page)                         */
/* ------------------------------------------------------------------ */

import HostOverview from './pages/host/HostOverview';
import HostFinance from './pages/host/HostFinance';
import HostProperties from './pages/host/HostProperties';
import HostBookings from './pages/host/HostBookings';
import HostWorkers from './pages/host/HostWorkers';
import HostInfo from './pages/host/HostInfo';
import HostMessages from './pages/host/HostMessages';
import HostPayments from './pages/host/HostPayments';

/* ------------------------------------------------------------------ */
/*  ADMIN SUB-PAGES (each is a standalone page)                        */
/* ------------------------------------------------------------------ */

import AdminOverview from './pages/admin/AdminOverview';
import AdminHosts from './pages/admin/AdminHosts';
import AdminProperties from './pages/admin/AdminProperties';
import AdminBookings from './pages/admin/AdminBookings';
import AdminPayments from './pages/admin/AdminPayments';
import AdminGuides from './pages/admin/AdminGuides';
import AdminPlaces from './pages/admin/AdminPlaces';
import HostBillingHistory from './pages/host/HostBillingHistory';
import AdminBillingHistory from './pages/admin/AdminBillingHistory';
import AdminUsers from './pages/admin/AdminUsers';
import TouristBillingHistory from './pages/tourist/TouristBillingHistory';
import TouristPayments from './pages/tourist/TouristPayments';
import TouristMakePayment from './pages/tourist/TouristMakePayment';
import AdminHostVerification from './pages/admin/AdminHostVerification';

/* ------------------------------------------------------------------ */
/*  LAYOUT                                                             */
/* ------------------------------------------------------------------ */

function Layout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-savanna-50">
      <TopBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex min-w-0">
        <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

        <div
          className={`flex-1 flex flex-col min-w-0 transition-[margin] duration-300 ${
            user ? (sidebarOpen ? 'lg:ml-64' : 'lg:ml-[68px]') : ''
          }`}
        >
          {/* pb-16 reserves space for the fixed footer */}
          <main className="flex-1 min-w-0 pb-16">
            <Routes>
              {/* ============ PUBLIC ROUTES ============ */}
              <Route path="/" element={<Home />} />
              <Route path="/discover" element={<Discover />} />
              <Route path="/place/:id" element={<PlaceDetail />} />
              <Route path="/planner" element={<BudgetPlanner />} />
              <Route path="/itinerary" element={<ItineraryPage />} />
              <Route path="/guides" element={<Guides />} />
              <Route path="/guides/:id" element={<GuideDetail />} />
              <Route path="/stays" element={<AccommodationPage />} />
              <Route path="/stays/:id" element={<StayDetail />} />
              <Route path="/info" element={<TravelInfo />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />


              <Route path="/guide/overview" element={<Protected role="guide"><GuideOverview /></Protected>} />
<Route path="/guide/visitors" element={<Protected role="guide"><GuideVisitors /></Protected>} />
<Route path="/guide/requests" element={<Protected role="guide"><GuideRequests /></Protected>} />
<Route path="/guide/places" element={<Protected role="guide"><GuidePlaces /></Protected>} />
<Route path="/guide/payments" element={<Protected role="guide"><GuidePayments /></Protected>} />
<Route path="/guide/earnings" element={<Protected role="guide"><GuideEarnings /></Protected>} />
<Route path="/guide/billing" element={<Protected role="guide"><GuideBilling /></Protected>} />


              {/* ============ PROTECTED — ANY LOGGED-IN USER ============ */}
              <Route
                path="/profile"
                element={
                  <Protected>
                    <Profile />
                  </Protected>
                }
              />

              {/* ============ SMART DASHBOARD ROUTER ============ */}
              <Route
                path="/dashboard"
                element={
                  <Protected>
                    <DashboardRouter />
                  </Protected>
                }
              />

              {/* ============ ROLE-SPECIFIC DASHBOARDS ============ */}
              <Route
                path="/dashboard/tourist"
                element={
                  <Protected role="tourist">
                    <TouristDashboard />
                  </Protected>
                }
              />
              <Route
  path="/tourist/payments"
  element={
    <Protected role="tourist">
      <TouristPayments />
    </Protected>
  }
/>

<Route
  path="/tourist/pay/:bookingId"
  element={
    <Protected role="tourist">
      <TouristMakePayment />
    </Protected>
  }
/>
<Route
  path="/tourist/billing"
  element={
    <Protected role="tourist">
      <TouristBillingHistory />
    </Protected>
  }
/>
              <Route
                path="/dashboard/guide"
                element={
                  <Protected role="guide">
                    <GuideDashboard />
                  </Protected>
                }
              />
              <Route
                path="/dashboard/host"
                element={
                  <Protected role="host">
                    <Navigate to="/host/overview" replace />
                  </Protected>
                }
              />

              {/* ============ HOST PAGES — FLAT ROUTES ============ */}
              <Route
                path="/host"
                element={
                  <Protected role="host">
                    <HostOverview />
                  </Protected>
                }
              />
              <Route
                path="/host/overview"
                element={
                  <Protected role="host">
                    <HostOverview />
                  </Protected>
                }
              />
              <Route
  path="/host/billing"
  element={
    <Protected role="host">
      <HostBillingHistory />
    </Protected>
  }
/>
              <Route
                path="/host/finance"
                element={
                  <Protected role="host">
                    <HostFinance />
                  </Protected>
                }
              />
              <Route
                path="/host/properties"
                element={
                  <Protected role="host">
                    <HostProperties />
                  </Protected>
                }
              />
              <Route
                path="/host/bookings"
                element={
                  <Protected role="host">
                    <HostBookings />
                  </Protected>
                }
              />
              <Route
                path="/host/workers"
                element={
                  <Protected role="host">
                    <HostWorkers />
                  </Protected>
                }
              />
              <Route
                path="/host/messages"
                element={
                  <Protected role="host">
                    <HostMessages />
                  </Protected>
                }
              />
              <Route
                path="/host/payments"
                element={
                  <Protected role="host">
                    <HostPayments />
                  </Protected>
                }
              />
              <Route
                path="/host/info"
                element={
                  <Protected role="host">
                    <HostInfo />
                  </Protected>
                }
              />

              {/* ============ ADMIN PAGES — FLAT ROUTES ============ */}
              <Route
                path="/admin"
                element={
                  <Protected role="admin">
                    <AdminOverview />
                  </Protected>
                }
              />
              <Route
  path="/admin/billing"
  element={
    <Protected role="admin">
      <AdminBillingHistory />
    </Protected>
  }
/>
              <Route
                path="/admin/overview"
                element={
                  <Protected role="admin">
                    <AdminOverview />
                  </Protected>
                }
              />
              <Route
                path="/admin/hosts"
                element={
                  <Protected role="admin">
                    <AdminHosts />
                  </Protected>
                }
              />
              <Route
                path="/admin/properties"
                element={
                  <Protected role="admin">
                    <AdminProperties />
                  </Protected>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <Protected role="admin">
                    <AdminBookings />
                  </Protected>
                }
              />
              <Route
                path="/admin/payments"
                element={
                  <Protected role="admin">
                    <AdminPayments />
                  </Protected>
                }
              />

              <Route
  path="/admin/users"
  element={
    <Protected role="admin">
      <AdminUsers />
    </Protected>
  }
/>

<Route
  path="/admin/host-verification"
  element={
    <Protected role="admin">
      <AdminHostVerification />
    </Protected>
  }
/>
              <Route
                path="/admin/guides"
                element={
                  <Protected role="admin">
                    <AdminGuides />
                  </Protected>
                }
              />
              <Route
                path="/admin/places"
                element={
                  <Protected role="admin">
                    <AdminPlaces />
                  </Protected>
                }
              />
              <Route
  path="/admin/tithes"
  element={
    <Protected role="admin">
      <AdminTithes />
    </Protected>
  }
/>

              {/* ============ CATCH-ALL ============ */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer sidebarOpen={sidebarOpen} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  APP — providers wrapped around the router                         */
/* ------------------------------------------------------------------ */

export default function App() {
  return (
   <AuthProvider>
      <AppProvider>
        <HostProvider>
          <ActivityProvider>
            <ChatProvider>
              <NotificationProvider>
                <PaymentProvider>
                  <ContributionProvider>
                    <TithePaymentProvider>
                      <UsersProvider>
                        <TouristPaymentProvider>
                          <GuideBillingProvider>
                            <BrowserRouter>
                              <Layout />
                            </BrowserRouter>
                          </GuideBillingProvider>
                        </TouristPaymentProvider>
                      </UsersProvider>
                    </TithePaymentProvider>
                  </ContributionProvider>
                </PaymentProvider>
              </NotificationProvider>
            </ChatProvider>
          </ActivityProvider>
        </HostProvider>
      </AppProvider>
    </AuthProvider>
  );
}