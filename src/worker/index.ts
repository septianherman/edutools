import { Hono } from "hono";
import { quizApi } from "./quiz-api";
import { assessmentApi } from "./assessment-api";
import { mochaAuthApi } from "./mocha-auth-api";
import { shortLinkApi } from "./short-link-api";

const app = new Hono<{ Bindings: Env }>();

// CRITICAL: Short link redirect handler MUST be FIRST - before any other routes
// This ensures /s/:code patterns are caught before API routes
app.get("/s/:code", async (c) => {
  const code = c.req.param("code");
  
  console.log(`=== SHORT LINK REDIRECT HANDLER ===`);
  console.log(`Code: ${code}`);
  console.log(`Full URL: ${c.req.url}`);
  console.log(`Path: ${c.req.path}`);
  console.log(`Method: ${c.req.method}`);
  
  // Validate code
  if (!code || code.length === 0) {
    console.log(`ERROR: Empty short code`);
    return c.text('Invalid short code', 400);
  }
  
  if (code.length > 50) {
    console.log(`ERROR: Short code too long: ${code.length} characters`);
    return c.text('Invalid short code', 400);
  }
  
  try {
    console.log(`=== DATABASE LOOKUP ===`);
    
    // Check database availability
    if (!c.env.DB) {
      console.error(`CRITICAL: Database not available`);
      return c.text('Database error', 500);
    }
    
    // Query for active short link
    const link = await c.env.DB.prepare(
      "SELECT * FROM short_links WHERE short_code = ? AND is_active = 1"
    ).bind(code).first();

    console.log(`=== DATABASE RESULT ===`);
    console.log(`Link found: ${link ? 'YES' : 'NO'}`);
    
    if (link) {
      console.log(`Link details:`, {
        id: link.id,
        original_url: link.original_url,
        title: link.title,
        is_active: link.is_active,
        expires_at: link.expires_at
      });
    } else {
      // Debug: Show available links
      console.log(`=== DEBUG: AVAILABLE LINKS ===`);
      const allLinks = await c.env.DB.prepare(
        "SELECT short_code, original_url, title, is_active FROM short_links ORDER BY created_at DESC LIMIT 10"
      ).bind().all();
      
      console.log(`Available links in database:`, allLinks.results);
    }

    if (!link) {
      // Get all available links for debug display
      const allLinks = await c.env.DB.prepare(
        "SELECT short_code, original_url, title, is_active FROM short_links ORDER BY created_at DESC LIMIT 20"
      ).bind().all();

      return c.html(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Short Link Tidak Ditemukan - EduTools Pro</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
              margin: 0; padding: 20px; 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
              min-height: 100vh; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
            }
            .container { 
              max-width: 600px; 
              margin: 0 auto; 
              background: white; 
              padding: 40px; 
              border-radius: 16px; 
              box-shadow: 0 10px 30px rgba(0,0,0,0.2); 
              text-align: center; 
            }
            .logo { 
              width: 64px; 
              height: 64px; 
              margin: 0 auto 20px; 
              border-radius: 12px;
            }
            h1 { 
              color: #374151; 
              margin-bottom: 10px; 
              font-size: 24px; 
              font-weight: 700;
            }
            p { 
              color: #6b7280; 
              margin-bottom: 30px; 
              line-height: 1.5; 
            }
            .debug { 
              background: #f3f4f6; 
              padding: 20px; 
              border-radius: 8px; 
              margin: 20px 0; 
              text-align: left; 
              font-size: 14px; 
            }
            .available-links { 
              margin: 20px 0; 
            }
            .available-links h3 { 
              color: #374151; 
              margin-bottom: 15px; 
              font-size: 18px;
            }
            .link-item { 
              background: #f9fafb; 
              border: 1px solid #e5e7eb;
              padding: 12px; 
              border-radius: 8px; 
              margin: 8px 0; 
              text-align: left; 
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .link-item a { 
              color: #3b82f6; 
              text-decoration: none; 
              font-weight: 600; 
              font-family: 'Monaco', 'Consolas', monospace;
            }
            .link-item a:hover {
              text-decoration: underline;
            }
            .link-item .desc { 
              color: #6b7280; 
              font-size: 12px; 
              margin-top: 4px; 
            }
            .link-item .status {
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 11px;
              font-weight: 500;
            }
            .status.active {
              background: #dcfce7;
              color: #16a34a;
            }
            .status.inactive {
              background: #fee2e2;
              color: #dc2626;
            }
            .btn { 
              background: linear-gradient(135deg, #8b5cf6, #3b82f6); 
              color: white; 
              padding: 12px 24px; 
              border-radius: 8px; 
              text-decoration: none; 
              display: inline-block; 
              transition: transform 0.2s; 
              margin: 10px 5px; 
              font-weight: 600;
            }
            .btn:hover { 
              transform: translateY(-2px); 
            }
            .warning {
              background: #fef3c7;
              color: #92400e;
              padding: 12px 16px;
              border-radius: 8px;
              margin: 20px 0;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
            <h1>🔗 Short Link Tidak Ditemukan</h1>
            <p>Short link <strong>/s/${code}</strong> tidak ada atau telah dinonaktifkan.</p>
            
            <div class="debug">
              <strong>Debug Info:</strong><br>
              Requested: /s/${code}<br>
              Time: ${new Date().toISOString()}<br>
              Total Links: ${allLinks.results?.length || 0}
            </div>

            ${allLinks.results?.length === 0 ? 
              '<div class="warning">⚠️ Tidak ada short link yang tersedia dalam database</div>' : 
              `<div class="available-links">
                <h3>🔗 Short Links Tersedia:</h3>
                ${allLinks.results?.map((l: any) => `
                  <div class="link-item">
                    <div>
                      <a href="/s/${l.short_code}" target="_blank">/s/${l.short_code}</a>
                      <div class="desc">${l.title || new URL(l.original_url).hostname}</div>
                    </div>
                    <div class="status ${l.is_active ? 'active' : 'inactive'}">
                      ${l.is_active ? 'Aktif' : 'Nonaktif'}
                    </div>
                  </div>
                `).join('')}
              </div>`
            }
            
            <div style="margin-top: 30px;">
              <a href="https://edutools.id" class="btn">🏠 Beranda EduTools Pro</a>
              <a href="https://edutools.id/short-links" class="btn">🔧 Kelola Short Links</a>
            </div>
          </div>
        </body>
        </html>
      `, 404);
    }

    // Check if expired
    if (link.expires_at && new Date(link.expires_at as string) < new Date()) {
      console.log(`Link expired: ${link.expires_at}`);
      return c.html(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Link Kadaluwarsa - EduTools Pro</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: 'Inter', sans-serif; 
              margin: 0; padding: 0; 
              background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); 
              min-height: 100vh; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
            }
            .container { 
              max-width: 500px; 
              margin: 0 auto; 
              background: white; 
              padding: 40px; 
              border-radius: 16px; 
              box-shadow: 0 10px 30px rgba(0,0,0,0.2); 
              text-align: center; 
            }
            .logo { 
              width: 64px; 
              height: 64px; 
              margin: 0 auto 20px; 
            }
            h1 { 
              color: #374151; 
              margin-bottom: 10px; 
              font-size: 24px; 
            }
            p { 
              color: #6b7280; 
              margin-bottom: 30px; 
              line-height: 1.5; 
            }
            .btn { 
              background: linear-gradient(135deg, #8b5cf6, #3b82f6); 
              color: white; 
              padding: 12px 24px; 
              border-radius: 8px; 
              text-decoration: none; 
              display: inline-block; 
              transition: transform 0.2s; 
            }
            .btn:hover { 
              transform: translateY(-2px); 
            }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
            <h1>⏰ Link Kadaluwarsa</h1>
            <p>Short link ini telah kadaluwarsa pada ${new Date(link.expires_at as string).toLocaleDateString('id-ID')} dan tidak tersedia lagi.</p>
            <a href="https://edutools.id" class="btn">🏠 Kembali ke EduTools Pro</a>
          </div>
        </body>
        </html>
      `, 410);
    }

    // Log click analytics
    const ipAddress = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'unknown';
    const userAgent = c.req.header('User-Agent') || 'unknown';
    const referer = c.req.header('Referer') || null;

    console.log(`=== LOGGING CLICK ===`);
    console.log(`IP: ${ipAddress}`);
    console.log(`User-Agent: ${userAgent}`);
    console.log(`Referer: ${referer}`);

    // Insert click record
    await c.env.DB.prepare(
      `INSERT INTO short_link_clicks (short_link_id, ip_address, user_agent, referer, clicked_at)
       VALUES (?, ?, ?, ?, datetime('now'))`
    ).bind(link.id, ipAddress, userAgent, referer).run();

    // Update click count
    await c.env.DB.prepare(
      "UPDATE short_links SET click_count = click_count + 1, updated_at = datetime('now') WHERE id = ?"
    ).bind(link.id).run();

    console.log(`=== CLICK LOGGED ===`);

    // Prepare redirect data
    const originalUrl = link.original_url as string;
    const linkTitle = link.title || 'Link Tujuan';
    const linkDescription = link.description || 'Anda akan diarahkan ke halaman tujuan';
    const domain = new URL(originalUrl).hostname;
    
    console.log(`=== REDIRECT INFO ===`);
    console.log(`Original URL: ${originalUrl}`);
    console.log(`Title: ${linkTitle}`);
    console.log(`Domain: ${domain}`);
    
    // Show beautiful landing page with redirect
    return c.html(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <title>${linkTitle} - EduTools Pro</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="${linkDescription}">
        <link rel="icon" href="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            min-height: 100vh; 
            display: flex; 
            align-items: center; 
            justify-content: center;
            padding: 20px;
          }
          .main-container { 
            display: grid; 
            grid-template-columns: 1fr 2fr; 
            gap: 30px; 
            max-width: 1200px; 
            width: 100%; 
            background: white; 
            border-radius: 20px; 
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0,0,0,0.15);
          }
          
          /* Left sidebar - EduTools Ad */
          .sidebar {
            background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
            padding: 40px 30px;
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          .sidebar::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="20" cy="20" r="2" fill="rgba(255,255,255,0.1)"/><circle cx="80" cy="40" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="40" cy="80" r="1.5" fill="rgba(255,255,255,0.1)"/></svg>') repeat;
            animation: float 20s infinite linear;
          }
          @keyframes float {
            0% { transform: translate(-50%, -50%) rotate(0deg); }
            100% { transform: translate(-50%, -50%) rotate(360deg); }
          }
          .sidebar-content { position: relative; z-index: 1; }
          .sidebar .logo { 
            width: 80px; 
            height: 80px; 
            margin: 0 auto 20px; 
            border-radius: 16px; 
            background: rgba(255,255,255,0.1); 
            padding: 10px; 
          }
          .sidebar h2 { 
            font-size: 28px; 
            margin-bottom: 16px; 
            font-weight: 700; 
          }
          .sidebar p { 
            font-size: 16px; 
            margin-bottom: 24px; 
            opacity: 0.9; 
            line-height: 1.6; 
          }
          .sidebar .features {
            margin: 30px 0;
            text-align: left;
          }
          .sidebar .features h3 {
            font-size: 18px;
            margin-bottom: 16px;
            color: #fbbf24;
          }
          .sidebar .feature-item {
            display: flex;
            align-items: center;
            margin-bottom: 12px;
            font-size: 14px;
          }
          .sidebar .feature-item::before {
            content: '✨';
            margin-right: 10px;
            font-size: 16px;
          }
          .sidebar .cta-btn {
            background: rgba(255,255,255,0.2);
            color: white;
            padding: 14px 28px;
            border-radius: 12px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            border: 2px solid rgba(255,255,255,0.3);
            backdrop-filter: blur(10px);
          }
          .sidebar .cta-btn:hover {
            background: rgba(255,255,255,0.3);
            transform: translateY(-2px);
          }
          
          /* Main content */
          .content {
            padding: 50px 40px;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
          .link-info {
            text-align: center;
            margin-bottom: 40px;
          }
          .link-icon {
            width: 64px;
            height: 64px;
            background: linear-gradient(135deg, #8b5cf6, #3b82f6);
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
            font-size: 24px;
          }
          .content h1 {
            font-size: 32px;
            color: #1f2937;
            margin-bottom: 16px;
            font-weight: 700;
          }
          .content .description {
            font-size: 18px;
            color: #6b7280;
            margin-bottom: 32px;
            line-height: 1.6;
          }
          .link-details {
            background: #f9fafb;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 32px;
          }
          .link-details h3 {
            font-size: 16px;
            color: #374151;
            margin-bottom: 12px;
            font-weight: 600;
          }
          .destination-url {
            font-family: 'Monaco', 'Consolas', monospace;
            background: white;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            padding: 16px;
            color: #3b82f6;
            word-break: break-all;
            font-size: 14px;
          }
          .domain-info {
            display: flex;
            align-items: center;
            margin-top: 16px;
            color: #6b7280;
            font-size: 14px;
          }
          .domain-info::before {
            content: '🌐';
            margin-right: 8px;
          }
          .actions {
            display: flex;
            gap: 16px;
            justify-content: center;
            margin-top: 32px;
          }
          .btn {
            padding: 16px 32px;
            border-radius: 12px;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
            font-size: 16px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }
          .btn-primary {
            background: linear-gradient(135deg, #8b5cf6, #3b82f6);
            color: white;
            box-shadow: 0 4px 20px rgba(139, 92, 246, 0.3);
          }
          .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 30px rgba(139, 92, 246, 0.4);
          }
          .btn-secondary {
            background: #f9fafb;
            color: #374151;
            border: 2px solid #e5e7eb;
          }
          .btn-secondary:hover {
            background: #f3f4f6;
            transform: translateY(-1px);
          }
          .countdown {
            text-align: center;
            margin-top: 24px;
            color: #6b7280;
            font-size: 14px;
          }
          .progress-bar {
            width: 100%;
            height: 4px;
            background: #e5e7eb;
            border-radius: 2px;
            margin-top: 16px;
            overflow: hidden;
          }
          .progress-fill {
            height: 100%;
            background: linear-gradient(135deg, #8b5cf6, #3b82f6);
            border-radius: 2px;
            animation: countdown 5s linear;
          }
          @keyframes countdown {
            from { width: 100%; }
            to { width: 0%; }
          }
          
          /* Mobile responsive */
          @media (max-width: 768px) {
            .main-container {
              grid-template-columns: 1fr;
              margin: 10px;
            }
            .sidebar {
              padding: 30px 20px;
              order: 2;
            }
            .content {
              padding: 30px 20px;
              order: 1;
            }
            .actions {
              flex-direction: column;
            }
            .content h1 {
              font-size: 24px;
            }
            .sidebar h2 {
              font-size: 22px;
            }
          }
        </style>
      </head>
      <body>
        <div class="main-container">
          <!-- EduTools Pro Advertisement -->
          <div class="sidebar">
            <div class="sidebar-content">
              <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
              <h2>EduTools Pro</h2>
              <p>Platform Pendidikan Terdepan dengan 5 Tools Profesional</p>
              
              <div class="features">
                <h3>Fitur Unggulan:</h3>
                <div class="feature-item">RandomizerPro - Randomisasi Peserta</div>
                <div class="feature-item">QuizMaster Pro - Kuis Interaktif</div>
                <div class="feature-item">Question Analysis - Analisis Soal</div>
                <div class="feature-item">Assessment Pro - Evaluasi Komprehensif</div>
                <div class="feature-item">Short Links - URL Shortener</div>
              </div>
              
              <a href="https://edutools.id" class="cta-btn" target="_blank">
                🚀 Coba EduTools Pro Gratis!
              </a>
            </div>
          </div>
          
          <!-- Main Content -->
          <div class="content">
            <div class="link-info">
              <div class="link-icon">🔗</div>
              <h1>${linkTitle}</h1>
              <p class="description">${linkDescription}</p>
            </div>
            
            <div class="link-details">
              <h3>🎯 Link Tujuan:</h3>
              <div class="destination-url">${originalUrl}</div>
              <div class="domain-info">Domain: ${domain}</div>
            </div>
            
            <div class="actions">
              <a href="${originalUrl}" class="btn btn-primary" target="_blank" id="continueBtn">
                ➡️ Lanjutkan ke Tujuan
              </a>
              <a href="https://edutools.id" class="btn btn-secondary">
                🏠 Kembali ke EduTools Pro
              </a>
            </div>
            
            <div class="countdown">
              <p>Atau tunggu <span id="countdown">5</span> detik untuk dialihkan otomatis</p>
              <div class="progress-bar">
                <div class="progress-fill"></div>
              </div>
            </div>
          </div>
        </div>
        
        <script>
          // Auto redirect after 5 seconds
          let timeLeft = 5;
          const countdownElement = document.getElementById('countdown');
          
          const timer = setInterval(() => {
            timeLeft--;
            countdownElement.textContent = timeLeft;
            
            if (timeLeft <= 0) {
              clearInterval(timer);
              window.location.href = '${originalUrl}';
            }
          }, 1000);
          
          // Track manual clicks
          document.getElementById('continueBtn').addEventListener('click', () => {
            clearInterval(timer);
          });
          
          // Prevent auto-redirect if user interacts with page
          let hasInteracted = false;
          document.addEventListener('mousemove', () => {
            if (!hasInteracted) {
              hasInteracted = true;
              // Don't auto-redirect if user is actively browsing
            }
          });
        </script>
      </body>
      </html>
    `);
  } catch (error) {
    console.error(`=== SHORT LINK ERROR ===`);
    console.error("Error:", error);
    console.error("Stack:", error instanceof Error ? error.stack : 'No stack');
    
    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Error - EduTools Pro</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { 
            font-family: 'Inter', sans-serif; 
            margin: 0; padding: 0; 
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); 
            min-height: 100vh; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
          }
          .container { 
            max-width: 500px; 
            margin: 0 auto; 
            background: white; 
            padding: 40px; 
            border-radius: 16px; 
            box-shadow: 0 10px 30px rgba(0,0,0,0.2); 
            text-align: center; 
          }
          .logo { 
            width: 64px; 
            height: 64px; 
            margin: 0 auto 20px; 
          }
          h1 { 
            color: #374151; 
            margin-bottom: 10px; 
            font-size: 24px; 
          }
          p { 
            color: #6b7280; 
            margin-bottom: 30px; 
            line-height: 1.5; 
          }
          .error-details {
            background: #fef2f2;
            border: 1px solid #fecaca;
            padding: 16px;
            border-radius: 8px;
            margin: 20px 0;
            font-family: monospace;
            font-size: 12px;
            text-align: left;
            color: #991b1b;
          }
          .btn { 
            background: linear-gradient(135deg, #8b5cf6, #3b82f6); 
            color: white; 
            padding: 12px 24px; 
            border-radius: 8px; 
            text-decoration: none; 
            display: inline-block; 
            transition: transform 0.2s; 
          }
          .btn:hover { 
            transform: translateY(-2px); 
          }
        </style>
      </head>
      <body>
        <div class="container">
          <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
          <h1>⚠️ Terjadi Kesalahan</h1>
          <p>Kami mengalami error saat memproses short link Anda.</p>
          <div class="error-details">
            <strong>Error Details:</strong><br>
            Code: ${code}<br>
            Error: ${error instanceof Error ? error.message : String(error)}<br>
            Time: ${new Date().toISOString()}
          </div>
          <a href="https://edutools.id" class="btn">🏠 Kembali ke EduTools Pro</a>
        </div>
      </body>
      </html>
    `, 500);
  }
});

// Auth API routes  
app.route("/", mochaAuthApi);

// API routes (including short link management API)
app.route("/api", quizApi);
app.route("/api", assessmentApi);
app.route("/api", shortLinkApi);

// Health check endpoint for frontend connectivity
app.get("/api/health", async (c) => {
  return c.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    environment: "worker",
    database: c.env.DB ? "connected" : "disconnected"
  });
});

// Fallback React app - serves the main application
app.all("*", async (c) => {
  const path = c.req.path;
  const method = c.req.method;
  
  console.log(`=== FALLBACK HANDLER ===`);
  console.log(`Method: ${method}, Path: ${path}`);
  
  // For non-GET requests to non-API paths, return 404
  if (method !== 'GET' && !path.startsWith('/api/')) {
    return c.notFound();
  }
  
  // Return React app for frontend routes
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta property="og:title" content="EduTools Pro" />
        <meta property="og:description" content="Comprehensive educational tools for randomization and question analysis" />
        <meta
          property="og:image"
          content="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png"
          type="image/png"
        />
        <meta
          property="og:url"
          content="https://getmocha.com"
        />
        <meta property="og:type" content="website" />
        <meta property="og:author" content="Mocha" />
        <meta property="og:site_name" content="Mocha" />
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:site" content="@get_mocha" />
        <meta property="twitter:title" content="EduTools Pro" />
        <meta property="twitter:description" content="Comprehensive educational tools for randomization and question analysis" />
        <meta
          property="twitter:image"
          content="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png"
          type="image/png"
        />
        <link rel="icon" type="image/png" href="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" />
        <link rel="apple-touch-icon" href="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" />
        <link rel="shortcut icon" type="image/png" href="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" />
        <title>EduTools Pro</title>
      </head>
      <body>
        <div id="root"></div>
        <script type="module" src="/src/react-app/main.tsx"></script>
      </body>
    </html>
  `);
});

export default app;
