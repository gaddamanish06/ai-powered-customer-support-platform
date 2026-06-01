import axios from "axios";

export async function getAIResponse(message) {

  try {

    const response = await axios.post(
      "http://127.0.0.1:8000/chat",
      {
        text: message
      },
      {
        timeout: 5000
      }
    );

    return response.data;

  } catch (error) {

    console.error("AI SERVICE ERROR:");
    console.error(error.response?.data || error.message);

    return {
      reply: "AI service is not responding right now. Please make sure the FastAPI service and MongoDB are running.",
      products: []
    };

  }

}
