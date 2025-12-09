
// Choisissez UNE syntaxe : ES Modules (recommandé)
import express from "express";
import driverRoutes from "./src/routes/driverRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import customerRoutes from "./src/routes/customerRoutes.js";
import rideRoutes from "./src/routes/rideRoutes.js";
import morgan from "morgan";
import cors from "cors";
import functions from "firebase-functions";

const app = express();

// Configuration CORS sécurisée
const corsOptions = {
  origin: [
    'https://taxisfreressok.com',
    'https://www.taxisfreressok.com',
    // Ajoutez vos autres domaines autorisés
    ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : [])
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Appliquer CORS AVANT les autres middlewares
app.use(cors(corsOptions));

// Middleware pour gérer les requêtes preflight OPTIONS
app.options('*', cors(corsOptions));

// Autres middlewares
app.use(express.json());
app.use(morgan("dev"));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes API
app.use("/users", userRoutes);
app.use("/user", driverRoutes);
app.use("/customer", customerRoutes);
app.use("/ride", rideRoutes);

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path 
  });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Export pour Firebase Cloud Functions
export const api = functions.https.onRequest(app);