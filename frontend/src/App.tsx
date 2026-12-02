
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { LoginPage } from './auth/LoginPage';
import { PrivateRoute } from './auth/PrivateRoute';
import { Navbar } from './components/Navbar';
import { CategoryRegister } from './pages/categories/CategoryRegister';
import { CategorySearch } from './pages/categories/CategorySearch';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { NewsRegister } from './pages/news/NewsRegister';
import { NewsSearch } from './pages/news/NewsSearch';
import { NotFoundPage } from './pages/NotFoundPage';
import { SourceRegister } from './pages/sources/SourceRegister';
import { SourceSearch } from './pages/sources/SourceSearch';

function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </>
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
                  <h1>Feed</h1>
                </PrivateRoute>
              }
            />
            <Route
              path="/news"
              element={
                <PrivateRoute roles={['ROLE_SEARCH_NEWS']}>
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
                <PrivateRoute roles={['ROLE_SEARCH_CATEGORY']}>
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
                <PrivateRoute roles={['ROLE_SEARCH_SOURCE']}>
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
                  <h1>Favoritos</h1>
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute roles={['ROLE_PERSONAL_AREA']}>
                  <h1>Histórico</h1>
                </PrivateRoute>
              }
            />
            <Route
              path="/preferences"
              element={
                <PrivateRoute roles={['ROLE_PERSONAL_AREA']}>
                  <h1>Preferências</h1>
                </PrivateRoute>
              }
            />
            <Route
              path="/import"
              element={
                <PrivateRoute roles={['ROLE_IMPORT_NEWS']}>
                  <h1>Importar notícias</h1>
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
