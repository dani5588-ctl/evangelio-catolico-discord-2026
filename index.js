
const express = require("express");


const app = express();
const PORT = process.env.PORT || 3000;

const nombresTiempos = {
  ADVENT: "Adviento",
  CHRISTMAS_TIME: "Tiempo de Navidad",
  LENT: "Cuaresma",
  PASCHAL_TRIDUUM: "Triduo Pascual",
  EASTER_TIME: "Tiempo de Pascua",
  ORDINARY_TIME: "Tiempo Ordinario"
};

app.get("/", (req, res) => {
  res.json({
    estado: "funcionando",
    mensaje: "API del Evangelio Católico"
  });
});

app.get("/evangelio", async (req, res) => {
  try {
const { Breviarium } = await import("breviarium");
    const ahora = new Date();

    const partes = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Santo_Domingo",
      year: "numeric",
      month: "numeric",
      day: "numeric"
    }).formatToParts(ahora);

    const obtener = (tipo) =>
      Number(partes.find(p => p.type === tipo).value);

    const fecha = new Date(
      obtener("year"),
      obtener("month") - 1,
      obtener("day"),
      12
    );

    const breviarium = new Breviarium(fecha);

    const [info, resultado] = await Promise.all([
      breviarium.getLiturgyInformation(),
      breviarium.getEvangelium()
    ]);

    const evangelios =
      resultado?.evangelium_lectiones?.filter(e => e.texto) || [];

    if (evangelios.length === 0) {
      return res.status(404).json({
        error: "No se encontró el Evangelio para esta fecha."
      });
    }

    const evangelio = evangelios.find(e => e.type === "GOSPEL")
      || evangelios[0];

    const tiempos = (info.seasons || [])
      .map(t => nombresTiempos[t] || t);

    res.json({
      fecha: fecha.toLocaleDateString("es-DO"),
      celebracion: info.celebration || "",
      tiempo: tiempos.join(" / "),
      cita: evangelio.ref || "",
      evangelio: evangelio.texto
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "No se pudo obtener el Evangelio."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API activa en el puerto ${PORT}`);
});
