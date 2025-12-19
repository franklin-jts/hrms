import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";

import { ThemeProvider } from "./themeContext";
import "./App.css";

import routes from "./routes"; // ✅ KEEP NORMAL IMPORT
import useGlobalSelectStyling from "./utils/SelectOption";
import { SnackBar as AppSnackBar } from "./components/shared";

// ✅ Lazy load ONLY components
const PublicRoutes = lazy(() => import("./routes/publicRoutes"));
const PrivateRoutes = lazy(() => import("./routes/privateRoutes"));

const AppLoader = () => (
  <div
    style={{
      height: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "16px",
      color: "#ffffffff"
    }}
  >
    Loading application…
  </div>
);

function App() {
  useGlobalSelectStyling();
  const { isLoggedIn, superAdmin } = useSelector((state) => state.auth);

  const routeConfig = routes(); // ✅ valid again

  return (
    <ThemeProvider>
      <Suspense fallback={<AppLoader />}>
        <Routes>
          {/* ---------- PUBLIC ROUTES ---------- */}
          <Route
            element={
              <PublicRoutes
                isLoggedIn={isLoggedIn}
                superAdmin={superAdmin}
              />
            }
          >
            {routeConfig.publicRoutes.map(
              ({ path, Component, children }, index) => (
                <Route key={index} path={path} element={Component}>
                  {children?.map(({ path, element }, i) => (
                    <Route key={i} path={path} element={element} />
                  ))}
                </Route>
              )
            )}
          </Route>

          {/* ---------- ONBOARDING ROUTES ---------- */}
          <Route>
            {routeConfig.onboardingRoute.map(
              ({ path, Component, children }, index) => (
                <Route key={index} path={path} element={Component}>
                  {children?.map(({ path, element }, i) => (
                    <Route key={i} path={path} element={element} />
                  ))}
                </Route>
              )
            )}
          </Route>

          {/* ---------- PRIVATE ROUTES ---------- */}
          <Route
            element={
              <PrivateRoutes
                isLoggedIn={isLoggedIn}
                superAdmin={superAdmin}
              />
            }
          >
            {routeConfig.privateRoutes.map(
              ({ path, Component, children }, index) => (
                <Route key={index} path={path} element={Component}>
                  {children?.map(({ path, Component, children }, i) => (
                    <Route key={i} path={path} element={Component}>
                      {children?.map(({ path, Component }, j) => (
                        <Route key={j} path={path} element={Component} />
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
    </ThemeProvider>
  );
}

export default App;
