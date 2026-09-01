import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes/AppRouter'
import Toast from './components/others/Toast';
import { useToast } from './components/others/ToastProvider';


function App() {
    const { success, error, info, clearToast } = useToast();
    
    return <>
        <RouterProvider router={router} />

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
}

export default App;