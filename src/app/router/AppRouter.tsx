import { Center, Loader } from '@mantine/core';
import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminRoute } from './AdminRoute';
import { BuyerRoute } from './BuyerRoute';
import { GuestRoute } from './GuestRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { ScrollRestoration } from './ScrollRestoration';
import { SellerRoute } from './SellerRoute';

const HomePage = lazy(() => import('@/pages/home'));
const CatalogPage = lazy(() => import('@/pages/catalog'));
const ProductDetailPage = lazy(() => import('@/pages/product-detail'));
const FavoritesPage = lazy(() => import('@/pages/favorites'));
const SellerShopPage = lazy(() => import('@/pages/seller-shop'));
const CartPage = lazy(() => import('@/pages/cart'));
const WalletPage = lazy(() => import('@/pages/wallet'));
const OrdersPage = lazy(() => import('@/pages/orders'));
const OrderDetailPage = lazy(() => import('@/pages/order-detail'));
const LoginPage = lazy(() => import('@/pages/login'));
const RegisterPage = lazy(() => import('@/pages/register'));
const RegisterSellerPage = lazy(() => import('@/pages/register-seller'));
const ProfilePage = lazy(() => import('@/pages/profile'));
const SellerProductsPage = lazy(() => import('@/pages/seller-products'));
const SellerProductFormPage = lazy(() => import('@/pages/seller-product-form'));
const SellerOrdersPage = lazy(() => import('@/pages/seller-orders'));
const SellerOrderDetailPage = lazy(() => import('@/pages/seller-order-detail'));
const AdminProductsPage = lazy(() => import('@/pages/admin-products'));
const AdminProductFormPage = lazy(() => import('@/pages/admin-product-form'));
const AdminOrdersPage = lazy(() => import('@/pages/admin-orders'));
const AdminOrderDetailPage = lazy(() => import('@/pages/admin-order-detail'));
const AdminReviewsPage = lazy(() => import('@/pages/admin-reviews'));
const AdminModerationPage = lazy(() => import('@/pages/admin-moderation'));
const AdminModerationCasePage = lazy(() => import('@/pages/admin-moderation-case'));
const AdminUsersPage = lazy(() => import('@/pages/admin-users'));
const AdminReportsPage = lazy(() => import('@/pages/admin-reports'));
const SellerModerationCasePage = lazy(() => import('@/pages/seller-moderation-case'));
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
          <Route path="/sellers/:sellerId" element={<SellerShopPage />} />
          <Route path="/cart" element={<CartPage />} />

          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/register/seller" element={<RegisterSellerPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
          </Route>

          <Route element={<BuyerRoute />}>
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
          </Route>

          <Route element={<SellerRoute />}>
            <Route path="/seller/products" element={<SellerProductsPage />} />
            <Route path="/seller/products/new" element={<SellerProductFormPage />} />
            <Route path="/seller/products/:id/edit" element={<SellerProductFormPage />} />
            <Route path="/seller/orders" element={<SellerOrdersPage />} />
            <Route path="/seller/orders/:id" element={<SellerOrderDetailPage />} />
            <Route path="/seller/moderation/:caseId" element={<SellerModerationCasePage />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
            <Route path="/admin/products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="/admin/moderation" element={<AdminModerationPage />} />
            <Route path="/admin/moderation/:caseId" element={<AdminModerationCasePage />} />
            <Route path="/admin/reviews" element={<AdminReviewsPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/orders/:id" element={<AdminOrderDetailPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRouter;
