import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";

import { ThemeProvider } from "./themeContext";
import "./App.css";
// import "./styles/toast.css"; // Add custom toast styles

import routes from "./routes";
import useGlobalSelectStyling from "./utils/SelectOption";
import { SnackBar as AppSnackBar } from "./components/shared";

//  Import Toast Provider and Global Toast Initializer
import { ToastProvider } from "../src/CustomToast/ToastContext";
import { useGlobalToast } from "./hooks/useGlobalToast";

// Lazy load routes with improved loading
const PublicRoutes = lazy(() => 
  import("./routes/publicRoutes").then(module => ({
    default: module.default
  }))
);

const PrivateRoutes = lazy(() => 
  import("./routes/privateRoutes").then(module => ({
    default: module.default
  }))
);

// Improved Loader Component
const AppLoader = () => (
  <div className="app-loader">
    <div className="loader-spinner">
      <div className="spinner"></div>
    </div>
    <div className="loader-text">Loading application...</div>
  </div>
);

//  Route Loader Component for individual routes
const RouteLoader = () => (
  <div className="route-loader">
    <div className="loader-spinner">
      <div className="spinner"></div>
    </div>
  </div>
);

//  Create a wrapper component to initialize global toast
const AppContent = ({ children }) => {
  useGlobalToast(); // Initialize global toast
  return children;
};

//  Preload critical components for better UX
const preloadComponents = () => {
  // Preload auth-related components
  import("./routes/publicRoutes");
  import("./routes/privateRoutes");
};

function App() {
  useGlobalSelectStyling();
  const { isLoggedIn, superAdmin } = useSelector((state) => state.auth);
  
  // Preload components on app initialization


  const routeConfig = routes();

  return (
    <ThemeProvider>
      <ToastProvider>
        <AppContent>
          <Suspense fallback={<AppLoader />}>
            <Routes>
              {/* ---------- PUBLIC ROUTES ---------- */}
              <Route
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <PublicRoutes
                      isLoggedIn={isLoggedIn}
                      superAdmin={superAdmin}
                    />
                  </Suspense>
                }
              >
                {routeConfig.publicRoutes.map(
                  ({ path, Component, children }, index) => (
                    <Route key={index} path={path} element={
                      <Suspense fallback={<RouteLoader />}>
                        {Component}
                      </Suspense>
                    }>
                      {children?.map(({ path, element }, i) => (
                        <Route 
                          key={i} 
                          path={path} 
                          element={
                            <Suspense fallback={<RouteLoader />}>
                              {element}
                            </Suspense>
                          } 
                        />
                      ))}
                    </Route>
                  )
                )}
              </Route>

              {/* ---------- ONBOARDING ROUTES ---------- */}
              <Route>
                {routeConfig.onboardingRoute.map(
                  ({ path, Component, children }, index) => (
                    <Route key={index} path={path} element={
                      <Suspense fallback={<RouteLoader />}>
                        {Component}
                      </Suspense>
                    }>
                      {children?.map(({ path, element }, i) => (
                        <Route 
                          key={i} 
                          path={path} 
                          element={
                            <Suspense fallback={<RouteLoader />}>
                              {element}
                            </Suspense>
                          } 
                        />
                      ))}
                    </Route>
                  )
                )}
              </Route>

              {/* ---------- PRIVATE ROUTES ---------- */}
              <Route
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <PrivateRoutes
                      isLoggedIn={isLoggedIn}
                      superAdmin={superAdmin}
                    />
                  </Suspense>
                }
              >
                {routeConfig.privateRoutes.map(
                  ({ path, Component, children }, index) => (
                    <Route key={index} path={path} element={
                      <Suspense fallback={<RouteLoader />}>
                        {Component}
                      </Suspense>
                    }>
                      {children?.map(({ path, Component, children }, i) => (
                        <Route key={i} path={path} element={
                          <Suspense fallback={<RouteLoader />}>
                            {Component}
                          </Suspense>
                        }>
                          {children?.map(({ path, Component }, j) => (
                            <Route 
                              key={j} 
                              path={path} 
                              element={
                                <Suspense fallback={<RouteLoader />}>
                                  {Component}
                                </Suspense>
                              } 
                            />
                          ))}
                        </Route>
                      ))}
                    </Route>
                  )
                )}
              </Route>
            </Routes>
            <AppSnackBar />
          </Suspense>
        </AppContent>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;