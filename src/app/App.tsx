import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { GuestCartSync } from '@/features/guest-cart-sync';
import { ErrorBoundary } from '@/shared/ui';
import { Footer } from '@/widgets/footer';
import { Header } from '@/widgets/header';
import { BottomNav } from '@/widgets/navbar';
import { AppRouter } from './router';

export function App() {
  const location = useLocation();

  return (
    <div className="app-layout">
      <GuestCartSync />
      <Header />
      <main className="main-content">
        {/* Ошибка страницы не должна убивать шапку и навигацию */}
        <QueryErrorResetBoundary>
          {({ reset }) => (
            <ErrorBoundary key={location.pathname} onReset={reset}>
              <AppRouter />
            </ErrorBoundary>
          )}
        </QueryErrorResetBoundary>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}

export default App;
