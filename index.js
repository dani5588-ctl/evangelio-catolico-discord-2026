const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.json({
    mensaje: "API del Evangelio funcionando"
  });
});

app.get("/evangelio", (req, res) => {
  const fecha = new Date().toISOString().slice(0, 10);

  res.json({
    fecha: fecha,
    evangelio: "Texto del Evangelio pendiente de conectar"
  });
});

app.listen(process.env.PORT || 3000);
