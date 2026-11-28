/// <reference types="vitest/config" />

import { defineConfig, defaultClientConditions } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

const DEFAULT_SITE_URL = "https://example.com";

export default defineConfig(({ mode }) => {
  process.env["VITE_SITE_URL"] ??= DEFAULT_SITE_URL;

  return {
    plugins: [
      react(),

      // Tests run without the compiler, so components must not rely on its
      // memoization - memoize manually where a render loop would otherwise occur
      mode !== "test" && babel({ presets: [reactCompilerPreset()] }),

      tailwindcss(),
    ],

    resolve: {
      conditions: ["@my-app/source", ...defaultClientConditions],
    },

    // Sentry fetches them to show readable stack traces; set it to "hidden"
    // to keep them off the public site
    build: {
      sourcemap: true,
      rolldownOptions: {
        output: {
          // React and the router change far less often than the app's own
          // code, so returning visitors keep this chunk cached across deploys
          codeSplitting: {
            groups: [
              {
                name: "react",
                test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              },
            ],
          },
        },
      },
    },

    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./__tests__/setup/setup.ts",
      env: {
        VITE_SERVER_URL: "http://localhost:3000",
      },

      coverage: {
        include: ["src/**/*.{ts,tsx}"],
        exclude: ["src/main.tsx"],
      },
    },
  };
});
