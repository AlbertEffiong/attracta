"use client";

import { useEffect, useRef, useState } from "react";

const SWAGGER_CSS = "https://unpkg.com/swagger-ui-dist@5/swagger-ui.css";
const SWAGGER_JS = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js";

export default function ApiDocsPage() {
  const containerRef = useRef(null);
  const initialized = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialized.current) return;

    const init = () => {
      if (initialized.current || !containerRef.current) return;
      if (!window.SwaggerUIBundle) {
        setError("Swagger UI failed to load from the CDN..");
        return;
      }
      initialized.current = true;
      window.SwaggerUIBundle({
        url: "/openapi.json",
        domNode: containerRef.current,
        deepLinking: true,
        presets: [window.SwaggerUIBundle.presets.apis],
        layout: "BaseLayout"
      });
    };

    if (!document.getElementById("swagger-ui-css")) {
      const link = document.createElement("link");
      link.id = "swagger-ui-css";
      link.rel = "stylesheet";
      link.href = SWAGGER_CSS;
      document.head.appendChild(link);
    }

    if (window.SwaggerUIBundle) {
      init();
      return;
    }

    if (!document.getElementById("swagger-ui-js")) {
      const script = document.createElement("script");
      script.id = "swagger-ui-js";
      script.src = SWAGGER_JS;
      script.async = true;
      script.onload = init;
      script.onerror = () => setError("Swagger UI failed to load from the CDN.");
      document.body.appendChild(script);
    }

    return () => {};
  }, []);

  return (
    <main style={{ minHeight: "100vh", background: "#fafafa" }}>
      <div
        style={{
          borderBottom: "1px solid #e5e5e5",
          padding: "14px 24px",
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          alignItems: "baseline",
          gap: "16px"
        }}
      >
        <strong style={{ fontSize: "15px" }}>Attracta API Docs</strong>
        <a
          href="/openapi.json"
          download
          style={{ fontSize: "13px", color: "#4990e2", marginLeft: "auto" }}
        >
          Download OpenAPI JSON
        </a>
      </div>
      {error ? (
        <p style={{ padding: "24px", fontFamily: "system-ui, sans-serif" }}>{error}</p>
      ) : null}
      <div ref={containerRef} />
    </main>
  );
}