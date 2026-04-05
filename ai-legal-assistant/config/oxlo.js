const axios = require("axios");

const oxloCall = async (prompt) => {
  try {
    const res = await axios.post(
      "https://api.oxlo.ai/v1/chat/completions", // ✅ FIXED
      {
        model: "oxlo-base",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 500,
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OXLO_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return res.data.choices[0].message.content;
  } catch (err) {
    console.error("FULL ERROR:", err.response?.data || err.message);
    throw new Error("AI processing failed");
  }
};

module.exports = oxloCall;