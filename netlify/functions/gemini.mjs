
export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Gemini API key missing." },
        { status: 500 }
      );
    }

    const { message } = await req.json();

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 4000
    ) {
      return Response.json(
        { error: "Invalid message." },
        { status: 400 }
      );
    }

    const result = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: "gemini-3.5-flash-lite",
          input:
            "You are JARVIS, a helpful personal AI assistant. " +
            "Reply naturally in the same language as the user. " +
            "Support Hindi, English and Hinglish. " +
            "Be clear and concise.\n\nUser: " + message
        })
      }
    );

    const data = await result.json();

    if (!result.ok) {
      return Response.json(
        {
          error:
            data.error?.message ||
            "Gemini request failed."
        },
        { status: result.status }
      );
    }

    const reply =
      data.output_text ||
      data.steps
        ?.filter(step => step.type === "model_output")
        ?.flatMap(step => step.content || [])
        ?.filter(item => item.type === "text")
        ?.map(item => item.text)
        ?.join("\n") ||
      "No response received.";

    return Response.json({ reply });

  } catch (error) {
    return Response.json(
      { error: error.message || "Server error." },
      { status: 500 }
    );
  }
};

