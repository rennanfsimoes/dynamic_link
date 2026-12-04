import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './app/routes';
import {
  AuthProvider,
  HasuraProvider,
  PlanProvider,
  UserManagementProvider,
  UserProvider,
} from './contexts';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <HasuraProvider>
          <PlanProvider>
            <UserProvider>
              <UserManagementProvider>
                <AppRoutes />
              </UserManagementProvider>
            </UserProvider>
          </PlanProvider>
        </HasuraProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
