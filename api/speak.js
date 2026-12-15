module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST" });
  }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return res.status(500).json({ error: "Server is missing ELEVENLABS_API_KEY" });

  const text = req.body && typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: "No text" });
  if (text.length > 1500) return res.status(400).json({ error: "Text too long (max 1500 characters)" });

  const voice = process.env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
  try {
    const r = await fetch(
      "https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voice) + "?output_format=mp3_44100_128",
      {
        method: "POST",
        headers: { "xi-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, model_id: "eleven_multilingual_v2" })
      }
    );
    if (!r.ok) {
      const msg = await r.text();
      return res.status(502).json({ error: "ElevenLabs error", status: r.status, detail: msg.slice(0, 300) });
    }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(buf);
  } catch (e) {
    return res.status(500).json({ error: "Request failed" });
  }
};
