import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components/providers/ToastProvider';
import { AuthProvider } from './components/providers/AuthProvider';
import { TenantProvider } from './components/providers/TenantProvider';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
        <AuthProvider>
            <QueryClientProvider client={queryClient}>
                {/* <TenantProvider> */}
                    <ToastProvider>
                        <App />
                    </ToastProvider>
                {/* </TenantProvider> */}
            </QueryClientProvider>
        </AuthProvider>
  </StrictMode>,
)

