import { Center, Loader } from '@mantine/core';
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminRoute } from './AdminRoute';
import { GuestRoute } from './GuestRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { ScrollRestoration } from './ScrollRestoration';
import { SellerRoute } from './SellerRoute';

const HomePage = lazy(() => import('@/pages/home'));
const CatalogPage = lazy(() => import('@/pages/catalog'));
const ProductDetailPage = lazy(() => import('@/pages/product-detail'));
const LoginPage = lazy(() => import('@/pages/login'));
const RegisterPage = lazy(() => import('@/pages/register'));
const RegisterSellerPage = lazy(() => import('@/pages/register-seller'));
const ProfilePage = lazy(() => import('@/pages/profile'));
const SellerProductsPage = lazy(() => import('@/pages/seller-products'));
const SellerProductFormPage = lazy(() => import('@/pages/seller-product-form'));
const AdminProductsPage = lazy(() => import('@/pages/admin-products'));
const AdminProductFormPage = lazy(() => import('@/pages/admin-product-form'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));

function PageFallback() {
  return (
    <Center mih={240}>
      <Loader size="sm" color="brandBlue" />
    </Center>
  );
}

export function AppRouter() {
  return (
    <>
      <ScrollRestoration />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/seller" element={<RegisterSellerPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route element={<SellerRoute />}>
            <Route path="/seller/products" element={<SellerProductsPage />} />
            <Route path="/seller/products/new" element={<SellerProductFormPage />} />
            <Route path="/seller/products/:id/edit" element={<SellerProductFormPage />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
            <Route path="/admin/products/:id/edit" element={<AdminProductFormPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRouter;
