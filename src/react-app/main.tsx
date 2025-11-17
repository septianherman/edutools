import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/react-app/index.css";
import App from "@/react-app/App.tsx";

// ============================================
// Backend Route Handler - SEBELUM React Render
// ============================================

function isBackendRoute(): boolean {
  const pathname = window.location.pathname;
  
  // Check untuk /s/:code (short links)
  const isShortLink = pathname.startsWith('/s/') && pathname.length > 3;
  
  // Check untuk /api/* (API endpoints)
  const isApi = pathname.startsWith('/api/');
  
  // Check untuk direct worker endpoints
  const isWorkerEndpoint = pathname.startsWith('/oauth/') || 
                          pathname.startsWith('/midtrans/') ||
                          pathname.startsWith('/admin/setup');
  
  return isShortLink || isApi || isWorkerEndpoint;
}

function showBackendLoading(): void {
  const root = document.getElementById("root");
  if (!root) return;
  
  root.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%)">
      <div style="text-align:center;background:white;padding:40px 50px;border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,0.2);max-width:500px;margin:20px">
        <div style="font-size:64px;margin-bottom:20px;animation:spin 1s linear infinite">🔗</div>
        <div style="font-size:24px;color:#374151;font-weight:700;margin-bottom:12px">Processing Request</div>
        <div style="font-size:16px;color:#6b7280;margin-bottom:8px">Connecting to backend...</div>
        <div style="font-size:14px;color:#9ca3af;margin-top:20px">Powered by EduTools Pro</div>
        <div style="margin-top:24px;width:100%;height:4px;background:#e5e7eb;border-radius:2px;overflow:hidden">
          <div style="height:100%;background:linear-gradient(135deg,#8b5cf6,#3b82f6);border-radius:2px;animation:progress 2s ease-in-out infinite"></div>
        </div>
      </div>
    </div>
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      @keyframes progress {
        0% { width: 0%; transform: translateX(-100%); }
        50% { width: 100%; transform: translateX(0%); }
        100% { width: 100%; transform: translateX(100%); }
      }
    </style>
  `;
}

async function handleBackendRoute(): Promise<void> {
  const pathname = window.location.pathname;
  const search = window.location.search;
  const hash = window.location.hash;
  const fullPath = `${pathname}${search}${hash}`;
  
  console.log('🔗 Backend route detected:', pathname);
  console.log('📍 Full path:', fullPath);
  console.log('🌍 Environment:', import.meta.env.DEV ? 'development' : 'production');
  
  // Show loading screen immediately
  showBackendLoading();
  
  try {
    
      // Development: Try workers server first, then fallback
      console.log('🔄 Development mode - checking Workers server');
      
      try {
        // Test if workers server is available
        const healthCheck = await fetch('http://localhost:8787/api/health', { 
          method: 'GET',
          signal: AbortSignal.timeout(3000) // 3 second timeout
        });
        
        if (healthCheck.ok || healthCheck.status === 404) {
          // Workers server is running (even if health endpoint doesn't exist)
          console.log('✅ Workers server detected, redirecting');
          const workersUrl = `http://localhost:8787${fullPath}`;
          window.location.href = workersUrl;
          return;
        }
      } catch (error) {
        console.log('⚠️ Workers server not available:', error);
      }
      
      // Fallback: Try to handle via current server
      console.log('🔄 Trying current server backend');
      try {
        const response = await fetch(fullPath, {
          method: 'GET',
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
          },
          signal: AbortSignal.timeout(5000)
        });
        
        if (response.ok) {
          // Got a successful response, handle the content
          const contentType = response.headers.get('content-type') || '';
          
          if (contentType.includes('text/html')) {
            // HTML response - replace current page
            const html = await response.text();
            document.open();
            document.write(html);
            document.close();
            return;
          } else if (response.url !== window.location.href) {
            // Redirect occurred
            window.location.href = response.url;
            return;
          }
        }
      } catch (fetchError) {
        console.log('⚠️ Current server fetch failed:', fetchError);
      }
    
    
    
  } catch (error) {
    console.error('❌ Backend route handling failed:', error);
    
    // Final fallback: Force reload after short delay
    setTimeout(() => {
      window.location.replace(fullPath);
    }, 1000);
  }
}

// ============================================
// React App Initialization
// ============================================

async function initializeApp(): Promise<void> {
  // Add error boundary for debugging
  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
  });

  // Check if this is a backend route
  if (isBackendRoute()) {
    console.log('🎯 Backend route detected, handling...');
    await handleBackendRoute();
    return; // Don't render React app
  }

  // Regular frontend route - render React app
  console.log('⚛️ Frontend route detected, rendering React app');
  
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    console.error('❌ Root element not found');
    return;
  }

  try {
    const root = createRoot(rootElement);
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
    console.log('✅ React app rendered successfully');
  } catch (error) {
    console.error('❌ Failed to render React app:', error);
    
    // Show error page
    rootElement.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:system-ui;background:#fef2f2">
        <div style="text-align:center;background:white;padding:40px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,0.1);border:1px solid #fecaca">
          <div style="font-size:48px;margin-bottom:16px">⚠️</div>
          <h1 style="color:#dc2626;margin-bottom:16px;font-size:24px">Aplikasi Error</h1>
          <p style="color:#6b7280;margin-bottom:24px">Terjadi kesalahan saat memuat aplikasi.</p>
          <button onclick="window.location.reload()" style="background:#8b5cf6;color:white;padding:12px 24px;border:none;border-radius:8px;cursor:pointer;font-weight:600">
            🔄 Muat Ulang
          </button>
        </div>
      </div>
    `;
  }
}

// ============================================
// App Entry Point
// ============================================

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
