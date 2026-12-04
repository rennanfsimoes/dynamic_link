import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

import { AppRoutes } from './routes';

describe('App', () => {
  it('should render successfully', () => {
    const { baseElement } = render(
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    );
    expect(baseElement).toBeTruthy();
  });

  it('should have a greeting as the title', () => {
    const { getAllByText } = render(
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    );
    expect(getAllByText(new RegExp('Dashboard', 'gi')).length > 0).toBeTruthy();
  });
});
