export async function onRequestGet({ request, env }) {
  const clientId = env.GITHUB_CLIENT_ID;
  const clientSecret = env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return new Response(
      'Missing GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET in Cloudflare Pages Environment Variables.',
      { status: 500 }
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  if (!code) {
    return new Response('Missing GitHub OAuth code parameter.', { status: 400 });
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  });

  const data = await tokenRes.json();
  const payload = data.access_token
    ? { token: data.access_token, provider: 'github' }
    : { error: data.error_description || data.error || 'OAuth exchange failed' };

  const status = data.access_token ? 'success' : 'error';
  const postMsgContent = `authorization:github:${status}:${JSON.stringify(payload)}`;

  const html = `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Decap CMS GitHub Auth</title></head>
  <body>
    <script>
      (function () {
        function receiveMessage(e) {
          window.opener.postMessage(${JSON.stringify(postMsgContent)}, e.origin);
          window.removeEventListener('message', receiveMessage, false);
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
  </body>
</html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
