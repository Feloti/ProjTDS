import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { LoginPage } from './auth/LoginPage';
import { PrivateRoute } from './auth/PrivateRoute';
import { RegisterPage } from './auth/RegisterPage';
import { Sidebar } from './components/Sidebar';
import { CategoryRegister } from './pages/categories/CategoryRegister';
import { CategorySearch } from './pages/categories/CategorySearch';
import { FavoritesPage } from './pages/favorites/FavoritesPage';
import { FeedPage } from './pages/feed/FeedPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { HistoryPage } from './pages/history/HistoryPage';
import { NewsImport } from './pages/import/NewsImport';
import { NewsRegister } from './pages/news/NewsRegister';
import { NewsSearch } from './pages/news/NewsSearch';
import { NotFoundPage } from './pages/NotFoundPage';
import { PreferencesPage } from './pages/preferences/PreferencesPage';
import { SourceRegister } from './pages/sources/SourceRegister';
import { SourceSearch } from './pages/sources/SourceSearch';

function Layout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function HomeRedirect() {
  const { hasPermission } = useAuth();
  return <Navigate to={hasPermission('ROLE_PERSONAL_AREA') ? '/feed' : '/news'} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<Layout />}>
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <HomeRedirect />
                </PrivateRoute>
              }
            />
            <Route
              path="/feed"
              element={
                <PrivateRoute roles={['ROLE_PERSONAL_AREA']}>
                  <FeedPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/news"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_NEWS', 'ROLE_REMOVE_NEWS']}>
                  <NewsSearch />
                </PrivateRoute>
              }
            />
            <Route
              path="/news/new"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_NEWS']}>
                  <NewsRegister />
                </PrivateRoute>
              }
            />
            <Route
              path="/news/:id"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_NEWS']}>
                  <NewsRegister />
                </PrivateRoute>
              }
            />
            <Route
              path="/categories"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_CATEGORY', 'ROLE_REMOVE_CATEGORY']}>
                  <CategorySearch />
                </PrivateRoute>
              }
            />
            <Route
              path="/categories/new"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_CATEGORY']}>
                  <CategoryRegister />
                </PrivateRoute>
              }
            />
            <Route
              path="/categories/:id"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_CATEGORY']}>
                  <CategoryRegister />
                </PrivateRoute>
              }
            />
            <Route
              path="/sources"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_SOURCE', 'ROLE_REMOVE_SOURCE']}>
                  <SourceSearch />
                </PrivateRoute>
              }
            />
            <Route
              path="/sources/new"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_SOURCE']}>
                  <SourceRegister />
                </PrivateRoute>
              }
            />
            <Route
              path="/sources/:id"
              element={
                <PrivateRoute roles={['ROLE_REGISTER_SOURCE']}>
                  <SourceRegister />
                </PrivateRoute>
              }
            />
            <Route
              path="/favorites"
              element={
                <PrivateRoute roles={['ROLE_PERSONAL_AREA']}>
                  <FavoritesPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute roles={['ROLE_PERSONAL_AREA']}>
                  <HistoryPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/preferences"
              element={
                <PrivateRoute roles={['ROLE_PERSONAL_AREA']}>
                  <PreferencesPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/import"
              element={
                <PrivateRoute roles={['ROLE_IMPORT_NEWS']}>
                  <NewsImport />
                </PrivateRoute>
              }
            />
            <Route
              path="/forbidden"
              element={
                <PrivateRoute>
                  <ForbiddenPage />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
