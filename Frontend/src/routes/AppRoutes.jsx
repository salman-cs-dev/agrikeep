import { Navigate, Route, Routes } from 'react-router-dom'
import GetStartedPage from '@/pages/GetStarted/GetStartedPage'
import LoginPage from '@/pages/Login/LoginPage'
import SignUpPage from '@/pages/SignUp/SignUpPage'
import ForgotPasswordPage from '@/pages/ForgotPassword/ForgotPasswordPage'
import HomePage from '@/pages/Home/HomePage'
import SettingsPage from '@/pages/Settings/SettingsPage'
import CropsPage from '@/pages/Crops/CropsPage'
import CropDetailPage from '@/pages/Crops/CropDetailPage'
import CropsRatesPage from '@/pages/CropsRates/CropsRatesPage'
import CalculatorPage from '@/pages/dailyhisab/CalculatorPage'
import CalculatorPeoplePage from '@/pages/dailyhisab/CalculatorPeoplePage'
import HisabDetailPage from '@/pages/dailyhisab/HisabDetailPage'
import GuidePage from '@/pages/Guide/GuidePage'
import GuideDetailPage from '@/pages/Guide/GuideDetailPage'
import ManageAnimalsPage from '@/pages/ManageAnimals/ManageAnimalsPage'
import AnimalDetailPage from '@/pages/ManageAnimals/AnimalDetailPage'
import AdsListingPage from '@/pages/Ads/AdsListingPage'
import AdDetailPage from '@/pages/Ads/AdDetailPage'
import MyAdsPage from '@/pages/Ads/MyAdsPage'
import MessagesPage from '@/pages/Messages/MessagesPage'
import NotFoundPage from '@/pages/NotFound/NotFoundPage'
import ProductShopPage from '@/pages/ProductShop/ProductShopPage'
import ProductDetailPage from '@/pages/ProductShop/ProductDetailPage'
import ShopDetailPage from '@/pages/ProductShop/ShopDetailPage'
import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from './ProtectedRoute'
import GuestRoute from './GuestRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/" element={<GetStartedPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/crops" element={<CropsPage />} />
          <Route path="/crops/:cropId" element={<CropDetailPage />} />
          <Route path="/crops-rates" element={<CropsRatesPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/calculator/:type" element={<CalculatorPeoplePage />} />
          <Route path="/calculator/:type/:personId" element={<HisabDetailPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/guide/:id" element={<GuideDetailPage />} />
          <Route path="/manage-animals" element={<ManageAnimalsPage />} />
          <Route path="/manage-animals/:animalId" element={<AnimalDetailPage />} />
          <Route path="/ads" element={<AdsListingPage />} />
          <Route path="/ads/create" element={<Navigate to="/ads/my-ads" replace />} />
          <Route path="/ads/:id" element={<AdDetailPage />} />
          <Route path="/ads/my-ads" element={<MyAdsPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/messages/:conversationId" element={<MessagesPage />} />
          <Route path="/chat" element={<Navigate to="/messages" replace />} />
          <Route path="/products" element={<ProductShopPage />} />
          <Route path="/products/shop-details/:shopId" element={<ShopDetailPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
