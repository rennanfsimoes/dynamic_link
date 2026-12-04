import { Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AppsList } from './apps/list';
import { CreateApp } from './apps/create';
import { EditApp } from './apps/edit';
import { BillingPage } from './billing-page';
import { Dashboard } from './dashboard-home';
import { DynamicLinksList } from './dynamic-links/list';
import { CreateDynamicLink } from './dynamic-links/create';
import { EditDynamicLink } from './dynamic-links/edit';
import { HeaderWrapper } from './header-wrapper';
import { LandingPage } from './landing-page';
import { LoginPage } from './login-page';
import { PrivateRoute } from './private-route';
import { ProfilePage } from './profile-page';
import { PublicRoute } from './public-route';
import { SubscriptionCancel } from './subscription/cancel';
import { Subscribe } from './subscription/subscribe';
import { SubscriptionSuccess } from './subscription/success';
import { SubscriptionRequired } from './subscription-required';
import { UserBaseRoute } from './users/baseRoute';
import { UserEdit } from './users/edit';
import { UsersList } from './users/list';

export const AppRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Public routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/** Authenticated routes */}
        <Route path="dashboard" element={<PrivateRoute />}>
          <Route path="" element={<HeaderWrapper />}>
            <Route path="" element={<Dashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="billing" element={<BillingPage />} />

            <Route path="apps">
              <Route path="" element={<AppsList />} />
              <Route path="create" element={<CreateApp />} />
              <Route path="edit/:id" element={<EditApp />} />
            </Route>

            <Route path="dynamic-links">
              <Route path="" element={<DynamicLinksList />} />
              <Route path="create" element={<CreateDynamicLink />} />
              <Route path="edit/:id" element={<EditDynamicLink />} />
            </Route>

            <Route path="users" element={<UserBaseRoute />}>
              <Route path="" element={<UsersList />} />
              <Route path="edit/:id" element={<UserEdit />} />
            </Route>
          </Route>

          <Route path="complete-profile" element={<ProfilePage />} />
          <Route path="subscription-required" element={<SubscriptionRequired />} />
          <Route path="subscription">
            <Route path="" element={<Subscribe />} />
            <Route path="success" element={<SubscriptionSuccess />} />
            <Route path="cancel" element={<SubscriptionCancel />} />
          </Route>
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={2000} hideProgressBar />
    </>
  );
};
