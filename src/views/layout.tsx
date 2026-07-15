import type { FC, PropsWithChildren } from 'hono/jsx';

const STYLE = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    background: #f6f7f9;
    color: #1f2530;
  }
  header.site {
    background: #1f2530;
    color: #fff;
    padding: 16px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  header.site a { color: #fff; text-decoration: none; font-weight: 600; font-size: 1.1rem; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    background: #000;
    border-radius: 4px;
    flex-shrink: 0;
  }
  header.site nav a { color: #c7ccd6; margin-left: 16px; font-weight: 400; font-size: 0.95rem; }
  main { max-width: 780px; margin: 0 auto; padding: 24px; }
  .card {
    background: #fff;
    border: 1px solid #e3e6eb;
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 16px;
  }
  .banner {
    border-radius: 8px;
    padding: 20px;
    margin-bottom: 24px;
    font-size: 1.25rem;
    font-weight: 600;
    color: #fff;
  }
  .component-row, .incident-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #eef0f3;
  }
  .component-row:last-child, .incident-row:last-child { border-bottom: none; }
  .chip {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
  }
  h1 { font-size: 1.4rem; }
  h2 { font-size: 1.1rem; margin-top: 0; }
  .muted { color: #6b7280; font-size: 0.9rem; }
  .timeline-item { border-left: 3px solid #dfe3e8; padding-left: 16px; margin-bottom: 20px; }
  .timeline-item:last-child { margin-bottom: 0; }
  a.incident-link { color: #1f2530; text-decoration: none; font-weight: 600; }
  a.incident-link:hover { text-decoration: underline; }
  form.inline { display: inline; }
  label { display: block; margin-bottom: 4px; font-weight: 600; font-size: 0.9rem; }
  input[type="text"], select, textarea {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #d3d7de;
    border-radius: 6px;
    font-size: 0.95rem;
    margin-bottom: 14px;
  }
  fieldset { border: 1px solid #d3d7de; border-radius: 6px; margin-bottom: 14px; }
  button {
    background: #1f2530;
    color: #fff;
    border: none;
    padding: 9px 16px;
    border-radius: 6px;
    font-size: 0.95rem;
    cursor: pointer;
  }
  button.secondary { background: #6b7280; }
  .checkbox-row { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .checkbox-row input { width: auto; margin: 0; }
`;

export const Layout: FC<PropsWithChildren<{ title: string }>> = ({ title, children }) => (
  <html lang="en">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title} · Status</title>
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
    </head>
    <body>
      <header class="site">
        <a href="/" class="brand">
          <span class="brand-mark">
            <svg viewBox="0 0 40 40" width="16" height="16" fill="#fff">
              <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M40 39.9962H0V0H40V39.9962ZM31.0691 37.1188H37.1226V2.87615H2.87865V37.1188H28.1892V29.2345H31.0691V37.1188ZM12.955 7.01093H16.1298L22.0088 22.1446H18.9671L17.4022 17.9006H11.7039L10.1165 22.1446H7.07723L12.955 7.01093ZM14.5424 10.0715L12.5911 15.3382H16.4711L14.5424 10.0715Z"
              />
            </svg>
          </span>
          Status
        </a>
        <nav>
          <a href="/history">History</a>
          <a href="/admin">Manage</a>
        </nav>
      </header>
      <main>{children}</main>
    </body>
  </html>
);
