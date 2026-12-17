import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { Skeleton, Page } from "./components/common/ui";
import { AppProvider } from "./context/AppContext";
import { useLang } from "./context/LanguageContext";
import { useAuth, AuthProvider } from "./context/AuthContext";

const L = (n) =>
  lazy(() =>
    import(`./pages/${n}.jsx`).then((m) => ({
      default: m.default,
    })),
  );

const P = {
  Home: L("Home"),
  Problem: L("Problem"),
  Solution: L("Solution"),
  HowItWorks: L("HowItWorks"),
  Impact: L("Impact"),
  Marketplace: L("Marketplace"),
  ProductDetails: L("ProductDetails"),
  AIInsights: L("AIInsights"),
  SmartMatch: L("SmartMatch"),
  Orders: L("Orders"),
  Login: L("Login"),
  About: L("About"),
  Farmer: L("FarmerDashboard"),
  Buyer: L("BuyerDashboard"),
  Admin: L("AdminDashboard"),
};

const r = (path, k) => (
  <Route
    key={path}
    path={path}
    element={
      <Suspense
        fallback={
          <Page>
            <Skeleton />
          </Page>
        }
      >
        {(() => {
          const C = P[k];
          return (
            <Guard path={path}>
              <C />
            </Guard>
          );
        })()}
      </Suspense>
    }
  />
);

export default function App() {
  const { lang } = useLang();

  return (
    <AuthProvider>
      <AppProvider>
        <Routes key={lang}>
          <Route element={<Layout />}>
            {r("/", "Home")}
            {r("/problem", "Problem")}
            {r("/solution", "Solution")}
            {r("/how-it-works", "HowItWorks")}
            {r("/impact", "Impact")}
            {r("/marketplace", "Marketplace")}
            {r("/marketplace/:productId", "ProductDetails")}
            {r("/ai-insights", "AIInsights")}
            {r("/smart-match", "SmartMatch")}
            {r("/orders", "Orders")}
            {r("/logistics", "Orders")}
            {r("/login", "Login")}
            {r("/about", "About")}
            {r("/dashboard/farmer", "Farmer")}
            {r("/dashboard/buyer", "Buyer")}
            {r("/dashboard/admin", "Admin")}

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AppProvider>
    </AuthProvider>
  );
}
function Guard({ path, children }) {
  const { loading, user } = useAuth();
  const { pathname } = useLocation();
  if (loading)
    return (
      <Page>
        <Skeleton />
      </Page>
    );
  const dashboard = path.startsWith("/dashboard/");
  if (
    !user &&
    (dashboard ||
      ["/orders", "/logistics", "/smart-match", "/ai-insights"].includes(path))
  )
    return <Navigate replace to="/login" state={{ from: pathname }} />;
  if (dashboard && path !== "/dashboard/" + user.role)
    return <Navigate replace to={"/dashboard/" + user.role} />;
  return children;
}
