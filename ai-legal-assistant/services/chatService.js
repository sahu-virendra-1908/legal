const oxloCall = require("../config/oxlo");

exports.chatWithDocument = async (question, context) => {
  return await oxloCall(`
    Answer based on legal document:

    ${context}

    Question: ${question}
  `);
};