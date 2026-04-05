const Document = require("../models/Document");
const { extractText } = require("../services/documentService");
const chunkText = require("../utils/chunkText");
const { processDocument } = require("../services/aiService");
const { chatWithDocument } = require("../services/chatService");

exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "File is required"
      });
    }

    const text = await extractText(
      req.file.path,
      req.file.mimetype
    );

    const chunks = chunkText(text);
    const result = await processDocument(chunks);

    const doc = await Document.create({
      originalText: text,
      ...result
    });

    res.json(doc);
  } catch (err) {
    next(err);
  }
};
exports.getDocument = async (req, res) => {
  const doc = await Document.findById(req.params.id);
  res.json(doc);
};

exports.chat = async (req, res) => {
  const { docId, question } = req.body;

  const doc = await Document.findById(docId);

  const answer = await chatWithDocument(
    question,
    doc.originalText
  );

  res.json({ answer });
};

exports.history = async (req, res) => {
  const docs = await Document.find().sort({ createdAt: -1 });
  res.json(docs);
};