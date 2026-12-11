import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfirmProvider, SuccessProvider, ToastProvider } from './components/ui';
import { WhatsAppProvider } from './context/WhatsAppContext';
import { initAnalytics } from './lib/analytics';
import App from './App';
import './index.css';

initAnalytics();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <ConfirmProvider>
            <SuccessProvider>
              <WhatsAppProvider>
                <App />
              </WhatsAppProvider>
            </SuccessProvider>
          </ConfirmProvider>
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
