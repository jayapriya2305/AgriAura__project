import { AppRoutes } from './routes/AppRoutes';
import { AuthProvider } from './store/AuthContext';
import { GardenPlannerProvider } from './store/GardenPlannerContext';
import { ToastProvider } from './store/ToastContext';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <GardenPlannerProvider>
          <AppRoutes />
        </GardenPlannerProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
