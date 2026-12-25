import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Sprite from "./components/Sprite";
import AuthPage from "./pages/AuthPage";
import CheckoutPage from "./pages/CheckoutPage";
import LandingPage from "./pages/LandingPage";
import PaymentPage from "./pages/PaymentPage";
import StorePage from "./pages/StorePage";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Sprite />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/cuenta" element={<AuthPage />} />
        <Route path="/tienda" element={<StorePage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/checkout/pago/:orderId" element={<PaymentPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
