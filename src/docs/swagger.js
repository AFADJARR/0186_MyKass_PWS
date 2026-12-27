const paths = require("./paths");

module.exports = {
  openapi: "3.0.0",
  info: {
    title: "MyKass API",
    version: "1.0.0",
    description: "Backend kas kelas",
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  security: [{ bearerAuth: [] }],
  paths,
};
