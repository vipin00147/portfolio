// Vercel serverless endpoint for the portfolio AI assistant.
// Set OPENAI_API_KEY, OPENAI_MODEL and (optionally) ALLOWED_ORIGIN in Vercel project settings.
// Never place provider credentials in the browser or in portfolio-config.js.

const portfolioContext = [
  "You are the portfolio assistant for Vipin Kumar. Answer recruiter and visitor questions using only the facts below.",
  "Vipin is a Senior Android Engineer / Mobile Engineering Lead with 6+ years of Android development experience.",
  "Currently Tech Pvt. Ltd.: Senior Android Lead, Mar 2023–Jun 2026; founding employee; led an Android team of 30+ developers. The live social platform was featured on Shark Tank India Season 5, crossed 1 Million+ downloads and had a 4.5-star Play Store rating.",
  "Netset Software: Android developer; delivered apps for clients across India, the US and Australia; integrated Razorpay and PayPal; worked with Fitbit, Garmin and Apple Watch SDKs.",
  "IOTA Infotech: Android developer; early-career Android role.",
  "Projects: Currently social platform; offline food delivery Android project using Kotlin, MVVM and Room; VMXclusive streetwear brand with Shopify and a GST-aware pricing calculator.",
  "Technical stack: Kotlin, Java, Android SDK, Jetpack Compose, MVVM, MVI, Clean Architecture, Coroutines, Flow, Hilt, Room, Firebase, Retrofit, OkHttp, Camera2, Media3/ExoPlayer, FFmpeg, Razorpay, PayPal, Fitbit, Garmin and Apple Watch integrations; Git and GitLab CI/CD.",
  "Education: Bachelor of Computer Applications, Chitkara University, 9.6 CGPA.",
  "Contact: vipin00147@gmail.com; LinkedIn https://www.linkedin.com/in/vipin-kumar-5572111a4; GitHub https://github.com/vipin00147.",
  "Vipin is open to Android engineering roles, technical leadership opportunities and select freelance projects.",
  "Do not invent employers, dates, skills, metrics, responsibilities, project outcomes, or contact details. When a detail is not in this context, say you do not have that information and direct the visitor to contact Vipin."
].join("\n");

module.exports = async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "https://vipin00147.github.io";
  const origin = req.headers.origin;
  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({ error: "Origin not allowed." });
  }

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL) {
    return res.status(503).json({ error: "AI service is not configured yet. Set OPENAI_API_KEY and OPENAI_MODEL." });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ error: "Please enter a question." });
  if (message.length > 1200) return res.status(413).json({ error: "Please keep questions under 1,200 characters." });

  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.OPENAI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL,
        temperature: 0.3,
        max_tokens: 450,
        messages: [
          { role: "system", content: portfolioContext },
          { role: "user", content: message }
        ]
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("AI provider error:", upstream.status, data?.error?.type || "unknown");
      return res.status(502).json({ error: "The AI service could not answer right now." });
    }

    const answer = data?.choices?.[0]?.message?.content?.trim();
    if (!answer) return res.status(502).json({ error: "The AI service returned an empty response." });
    return res.status(200).json({ answer });
  } catch (error) {
    console.error("Portfolio AI request failed:", error?.message || "unknown error");
    return res.status(500).json({ error: "Something went wrong while generating the answer." });
  }
};
