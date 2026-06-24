import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fetchGBIFOccurrences } from "./src/lib/gbif";
import { analyzeGBIFData } from "./src/lib/analysis";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parser
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Endpoint: Analyze GBIF Data
  app.all("/api/analyze", async (req, res) => {
    try {
      console.log(`[API] /api/analyze called with method: ${req.method}`);
      
      // Parse parameters from POST JSON body or GET query string
      let latRaw: any;
      let lonRaw: any;
      let radiusRaw: any;
      let langRaw: any;

      if (req.method === "POST") {
        latRaw = req.body?.lat;
        lonRaw = req.body?.lon;
        radiusRaw = req.body?.radius;
        langRaw = req.body?.lang;
      } else {
        latRaw = req.query?.lat;
        lonRaw = req.query?.lon;
        radiusRaw = req.query?.radius;
        langRaw = req.query?.lang;
      }

      // Default fallback or error handling
      const lat = parseFloat(latRaw);
      const lon = parseFloat(lonRaw);
      const radius = parseFloat(radiusRaw) || 10; // Default to 10km radius if invalid
      const lang = (langRaw === "en" || langRaw === "id") ? langRaw : "id";

      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({
          error: "Invalid input",
          message: "latitude (lat) and longitude (lon) numerical fields are required.",
        });
      }

      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        return res.status(400).json({
          error: "Invalid coordinates",
          message: "Coordinates out of bounds. Latitude must be between -90 and 90. Longitude must be between -180 and 180.",
        });
      }

      console.log(`[API] Analyzing coordinates: lat=${lat}, lon=${lon}, radius=${radius}km, lang=${lang}`);

      // 1. Fetch GBIF occurrences in the bounding box
      const gbifResponse = await fetchGBIFOccurrences(lat, lon, radius);

      // 2. Compute Coverage, grouping, gaps, recommendations
      const analysis = analyzeGBIFData(gbifResponse.results, lat, lon, radius, lang);

      // 3. Respond with complete computed dashboard data
      return res.json(analysis);

    } catch (err: any) {
      console.error("[API ERROR] Error running /api/analyze:", err);
      return res.status(500).json({
        error: "Server Error",
        message: err.message || "An unexpected error occurred during analysis.",
      });
    }
  });

  // Hot Middleware Setup for Dev/Production
  if (process.env.NODE_ENV !== "production") {
    console.log("[SERVER] Starting in DEVELOPMENT mode using Vite middleware.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[SERVER] Starting in PRODUCTION mode with static file serve.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GBIF SERVER] Service running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("[CRITICAL ERROR] Failed to start backend server:", error);
});
