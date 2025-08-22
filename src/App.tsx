import { RouterProvider } from 'react-router-dom';
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import router from './router';
import { Toaster } from 'sonner';
import { AuthProvider } from "./hooks/useAuth";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';


// Add this near the top of your file
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (previously cacheTime)
    },
  },
});

function AppContent() {
  const { theme } = useTheme(); // Get the current theme from context

  return (
    <>
      <Toaster
        richColors
        position="top-center"
        theme={theme === 'dark' ? 'dark' : 'light'} // Apply the theme from context
        toastOptions={{
          classNames: {
            success: 'bg-green-500 text-white dark:bg-green-700',
            error: 'bg-red-500 text-white dark:bg-red-700',
            warning: 'bg-yellow-500 text-black dark:bg-yellow-600',
            info: 'bg-blue-500 text-white dark:bg-blue-700',
          },
        }}
      />
      <RouterProvider router={router} />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;