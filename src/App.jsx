import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext"
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";

// Lazy load route components for code splitting
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Inventory = lazy(() => import("./pages/Inventory"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Reports = lazy(() => import("./pages/Reports"));
const Users = lazy(() => import("./pages/Users"));
const Upload = lazy(() => import("./pages/Upload"));
const OutOfStock = lazy(() => import("./pages/OutOfStock"));

// Loading fallback component
const RouteLoader = () => <div style={{ padding: "2rem", textAlign: "center" }}>Loading...</div>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <Dashboard />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/inventory" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <Inventory />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/tasks" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <Tasks />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoader />}>
                <Reports />
              </Suspense>
            </ProtectedRoute>
          } />
          <Route path="/users" element={
            <ProtectedRoute roles={["superuser", "admin"]}>
              <Suspense fallback={<RouteLoader />}>
                <Users />
              </Suspense>
            </ProtectedRoute>
          } />
<Route path="/upload" element={
  <ProtectedRoute>
    <Suspense fallback={<RouteLoader />}>
      <Upload />
    </Suspense>
  </ProtectedRoute>
} />
<Route path="/out-of-stock" element={
  <ProtectedRoute>
    <Suspense fallback={<RouteLoader />}>
      <OutOfStock />
    </Suspense>
  </ProtectedRoute>
} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
