const fs = require("fs");
const pdfParse = require("pdf-parse");
const Tesseract = require("tesseract.js");

exports.extractText = async (filePath, mimetype) => {
  if (mimetype === "application/pdf") {
    const data = await pdfParse(fs.readFileSync(filePath));
    return data.text;
  }

  if (mimetype.startsWith("image")) {
    const { data } = await Tesseract.recognize(filePath, "eng");
    return data.text;
  }

  return fs.readFileSync(filePath, "utf-8");
};