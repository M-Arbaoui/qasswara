import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./i18n";
import { AppShell } from "./routes/AppShell";
import { Home } from "./routes/Home";
import { War } from "./routes/War";
import { Build } from "./routes/Build";
import { Economy } from "./routes/Economy";
import { Settings } from "./routes/Settings";
import { FutureModulePlaceholder } from "./routes/FutureModulePlaceholder";
import { ApiTestPage } from "./dev/ApiTestPage";
import { ApiVerificationPage } from "./dev/ApiVerificationPage";

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Dev-only, not linked from any nav — API Integration Phase verification page */}
          <Route path="dev/api" element={<ApiTestPage />} />
          <Route path="dev/api-verification" element={<ApiVerificationPage />} />
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="war" element={<War />} />
            <Route path="build" element={<Build />} />
            <Route path="economy" element={<Economy />} />
            <Route path="players" element={<FutureModulePlaceholder titleKey="players" />} />
            <Route
              path="military-unit"
              element={<FutureModulePlaceholder titleKey="militaryUnit" />}
            />
            <Route path="country" element={<FutureModulePlaceholder titleKey="country" />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
