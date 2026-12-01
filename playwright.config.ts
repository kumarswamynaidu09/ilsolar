import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir:"./tests",
  testMatch:"**/*.spec.ts",
  timeout:60000,
  use:{baseURL:"http://localhost:3100", channel:process.env.PLAYWRIGHT_CHANNEL || undefined},
  webServer:{command:"npm run dev -- --port 3100",url:"http://localhost:3100",reuseExistingServer:!process.env.CI,timeout:120000},
  projects:[{name:"desktop",use:{...devices["Desktop Chrome"]}},{name:"mobile",use:{...devices["Pixel 7"]}}],
});
