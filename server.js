import express from "express";
import http from "http";
import driverRoutes from "./src/routes/driverRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";

import customerRoutes from "./src/routes/customerRoutes.js";
import rideRoutes from "./src/routes/rideRoutes.js";
import morgan from "morgan";
import cors from "cors"; // Import CORS middleware

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(cors()); // This will allow all origins

const server = http.createServer(app);
app.use("/users", userRoutes);
app.use("/user", driverRoutes);
app.use("/customer", customerRoutes);
app.use("/ride", rideRoutes);

const port = process.env.PORT || 4002;
server.listen(port, () => console.log(`Server running on port ${port}`));
