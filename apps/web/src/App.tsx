import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/AppRouter'
import Toast from './components/ui/Toast';
import { useToast } from './components/providers/ToastProvider';
import { AuthProvider } from './components/providers/AuthProvider';


function App() {
    const { success, error, info, clearToast } = useToast();
    
    return (
        <>
            <AuthProvider>
                <RouterProvider router={router} />
            </AuthProvider>

            {success && (
                <Toast type="success" message={success} onClose={clearToast}/>
            )}

            {error && (
                <Toast type="danger" message={error} onClose={clearToast}/>
            )}
            
            {info && (
                <Toast type="primary" message={info} onClose={clearToast}/>
            )}
        </>
    )
}

export default App;