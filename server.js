const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const countryRoutes = require("./Routes/countryRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use("/api/countries", countryRoutes);

// Ruta base
app.get("/", (req, res) => {
  res.send("API de Países funcionando correctamente con PostgreSQL");
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});