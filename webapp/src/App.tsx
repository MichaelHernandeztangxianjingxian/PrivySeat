console.log("🚀 [APP] Starting app initialization at:", Date.now());

import '@rainbow-me/rainbowkit/styles.css';
console.log("✅ [APP] RainbowKit styles loaded");

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
console.log("✅ [APP] UI components imported");

import { BrowserRouter, Routes, Route } from "react-router-dom";
console.log("✅ [APP] React Router imported");

import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
console.log("✅ [APP] Web3 providers imported");

import { config } from '@/config/wagmi';
console.log("✅ [APP] Wagmi config loaded");

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import BookTicket from "./pages/BookTicket";
import MyTickets from "./pages/MyTickets";
import ValidateTicket from "./pages/ValidateTicket";
import TransferTicket from "./pages/TransferTicket";
import Docs from "./pages/Docs";
console.log("✅ [APP] All page components imported");

const queryClient = new QueryClient();
console.log("✅ [APP] QueryClient created");

console.log("🎯 [APP] Total import time:", Date.now());

const App = () => {
  console.log("🔄 [APP] Rendering App component");
  return (
  <WagmiProvider config={config}>
    <QueryClientProvider client={queryClient}>
      <RainbowKitProvider locale="en-US">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/book" element={<BookTicket />} />
              <Route path="/my-tickets" element={<MyTickets />} />
              <Route path="/validate" element={<ValidateTicket />} />
              <Route path="/transfer" element={<TransferTicket />} />
              <Route path="/docs" element={<Docs />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </RainbowKitProvider>
    </QueryClientProvider>
  </WagmiProvider>
  );
};

console.log("✅ [APP] App component defined");

export default App;
