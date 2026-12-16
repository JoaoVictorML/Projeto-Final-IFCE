const express = require('express');
const router = express.Router();
const garantiaController = require("../controller/GarantiaController.js");

router.get("/garantias", (req, res) => {
  return garantiaController.findAll(req, res);
});

router.get("/garantias/:id", (req, res) => {
  return garantiaController.findById(req, res);
});

router.post("/garantias", (req, res) => {
  return garantiaController.create(req, res);
});

router.put("/garantias/:id", (req, res) => {
  return garantiaController.update(req, res);
});

router.delete("/garantias/:id", (req, res) => {
  return garantiaController.delete(req, res);
});

module.exports = router;