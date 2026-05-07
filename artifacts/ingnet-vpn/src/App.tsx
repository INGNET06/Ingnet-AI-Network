import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-context";
import { VipProvider } from "@/lib/vip-context";
import { LangProvider } from "@/lib/lang-context";
import { MainLayout } from "@/components/main-layout";

import MainPage from "@/pages/main";
import EngineerPage from "@/pages/engineer";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30000 } },
});

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={MainPage} />
        <Route path="/engineer" component={EngineerPage} />
        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LangProvider>
        <ThemeProvider>
          <VipProvider>
            <TooltipProvider>
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
              </WouterRouter>
              <Toaster />
            </TooltipProvider>
          </VipProvider>
        </ThemeProvider>
      </LangProvider>
    </QueryClientProvider>
  );
}
