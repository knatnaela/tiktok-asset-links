/**
 * TikTok OAuth Callback Handler
 * This endpoint receives the authorization code from TikTok and redirects to the mobile app
 * Vercel Serverless Function
 */

export default async function handler(req, res) {
    // Only allow GET requests
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { code, state, error, error_description } = req.query;

    // Build the mobile app redirect URL
    const mobileRedirectUri = 'lakiremit://tiktok-callback';
    let redirectUrl = mobileRedirectUri;

    if (error) {
        // Redirect with error parameters
        redirectUrl += `?error=${encodeURIComponent(error)}`;
        if (error_description) {
            redirectUrl += `&error_description=${encodeURIComponent(error_description)}`;
        }
    } else if (code) {
        // Redirect with authorization code
        redirectUrl += `?code=${encodeURIComponent(code)}`;
        if (state) {
            redirectUrl += `&state=${encodeURIComponent(state)}`;
        }
    } else {
        // No code or error - invalid callback
        return res.status(400).send(`
      <html>
        <body>
          <h1>Invalid callback</h1>
          <p>No authorization code or error received.</p>
        </body>
      </html>
    `);
    }

    // Return HTML page that redirects to mobile app
    const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Redirecting...</title>
      </head>
      <body>
        <h1>Redirecting to app...</h1>
        <p>If the app doesn't open automatically, <a href="${redirectUrl}">click here</a>.</p>
        <script>
          window.location.href = '${redirectUrl}';
          setTimeout(function() {
            document.body.innerHTML = '<h1>Redirecting...</h1><p>If the app doesn\'t open, <a href="${redirectUrl}">click here</a>.</p>';
          }, 1000);
        </script>
      </body>
    </html>
  `;

    res.status(200).send(html);
}

