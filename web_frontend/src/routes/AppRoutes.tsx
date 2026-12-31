import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { CardSkeleton } from '../components/ui';
import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { GuestRoute, ProtectedRoute } from './RouteGuards';

const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const OtpVerificationPage = lazy(() =>
  import('../pages/auth/OtpVerificationPage').then((m) => ({ default: m.OtpVerificationPage }))
);
const ResetPasswordPage = lazy(() =>
  import('../pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const PasswordUpdatedPage = lazy(() =>
  import('../pages/auth/PasswordUpdatedPage').then((m) => ({ default: m.PasswordUpdatedPage }))
);

const DashboardPage = lazy(() =>
  import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const DesignSystemPage = lazy(() =>
  import('../pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage }))
);
const MyGardenPage = lazy(() =>
  import('../pages/garden/MyGardenPage').then((m) => ({ default: m.MyGardenPage }))
);
const TerraceIntroPage = lazy(() =>
  import('../pages/garden/TerraceIntroPage').then((m) => ({ default: m.TerraceIntroPage }))
);
const SpaceSelectionPage = lazy(() =>
  import('../pages/garden/SpaceSelectionPage').then((m) => ({ default: m.SpaceSelectionPage }))
);
const PlanSpacePage = lazy(() =>
  import('../pages/garden/PlanSpacePage').then((m) => ({ default: m.PlanSpacePage }))
);
const ContainerSelectionPage = lazy(() =>
  import('../pages/garden/ContainerSelectionPage').then((m) => ({
    default: m.ContainerSelectionPage,
  }))
);
const WhatToGrowPage = lazy(() =>
  import('../pages/garden/WhatToGrowPage').then((m) => ({ default: m.WhatToGrowPage }))
);
const PlantRecommendationsPage = lazy(() =>
  import('../pages/garden/PlantRecommendationsPage').then((m) => ({
    default: m.PlantRecommendationsPage,
  }))
);
const AddPlantPage = lazy(() =>
  import('../pages/garden/AddPlantPage').then((m) => ({ default: m.AddPlantPage }))
);
const SoilAnalysisPage = lazy(() =>
  import('../pages/soil/SoilAnalysisPage').then((m) => ({ default: m.SoilAnalysisPage }))
);
const SoilResultsPage = lazy(() =>
  import('../pages/soil/SoilResultsPage').then((m) => ({ default: m.SoilResultsPage }))
);
const CropsCatalogPage = lazy(() =>
  import('../pages/crops/CropsCatalogPage').then((m) => ({ default: m.CropsCatalogPage }))
);
const CropDetailPage = lazy(() =>
  import('../pages/crops/CropDetailPage').then((m) => ({ default: m.CropDetailPage }))
);
const DiseaseDetectionPage = lazy(() =>
  import('../pages/DiseaseDetectionPage').then((m) => ({ default: m.DiseaseDetectionPage }))
);
const CalendarPage = lazy(() =>
  import('../pages/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const TipsHubPage = lazy(() =>
  import('../pages/tips/TipsHubPage').then((m) => ({ default: m.TipsHubPage }))
);
const TipsDetailPage = lazy(() =>
  import('../pages/tips/TipsDetailPage').then((m) => ({ default: m.TipsDetailPage }))
);
const ProfilePage = lazy(() =>
  import('../pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const DeleteAccountPage = lazy(() =>
  import('../pages/DeleteAccountPage').then((m) => ({ default: m.DeleteAccountPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Guest-only auth screens */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
        </Route>

        {/* Password recovery flow */}
        <Route element={<AuthLayout />}>
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-otp" element={<OtpVerificationPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/password-updated" element={<PasswordUpdatedPage />} />
        </Route>

        {/* Frontend-protected routes (UX guard only; PHP backend does not verify sessions/tokens) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/design-system" element={<DesignSystemPage />} />

            {/* Garden & Planner Wizard */}
            <Route path="/my-garden" element={<MyGardenPage />} />
            <Route path="/garden/planner" element={<TerraceIntroPage />} />
            <Route path="/garden/planner/space" element={<SpaceSelectionPage />} />
            <Route path="/garden/planner/dimensions/:spaceType" element={<PlanSpacePage />} />
            <Route path="/garden/planner/containers" element={<ContainerSelectionPage />} />
            <Route path="/garden/planner/categories" element={<WhatToGrowPage />} />
            <Route path="/garden/planner/recommendations" element={<PlantRecommendationsPage />} />
            <Route path="/garden/add-plant" element={<AddPlantPage />} />

            {/* Soil Analysis & Crops */}
            <Route path="/soil-analysis" element={<SoilAnalysisPage />} />
            <Route path="/soil-analysis/results" element={<SoilResultsPage />} />
            <Route path="/crops" element={<CropsCatalogPage />} />
            <Route path="/crops/:cropName" element={<CropDetailPage />} />

            {/* AI Plant Disease Detection (lazy-loaded TFLite WASM runtime) */}
            <Route path="/disease-detection" element={<DiseaseDetectionPage />} />

            {/* Calendar & Tips */}
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/tips" element={<TipsHubPage />} />
            <Route path="/tips/:topic" element={<TipsDetailPage />} />

            {/* Profile & Account */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings/delete-account" element={<DeleteAccountPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
