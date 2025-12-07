import axios from "axios";

export const getLanguageById = (lang) => {
  const language = {
    "c++": 54,
    java: 62,
    javascript: 63,
    python: 71,
  };
  return language[lang.toLowerCase()];
};

export const submitCode = async (submissions) => {
  const options = {
    method: "POST",
    url: "https://judge0-ce.p.rapidapi.com/submissions/batch",
    params: { base64_encoded: "false" },
    headers: {
      "x-rapidapi-key": process.env.JUDGE0_API_KEY,
      "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
      "Content-Type": "application/json",
    },
    data: { submissions },
  };

  const response = await axios.request(options);
  return response.data;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const submitToken = async (resultToken) => {
  const options = {
    method: "GET",
    url: "https://judge0-ce.p.rapidapi.com/submissions/batch",
    params: {
      tokens: resultToken.join(","),
      base64_encoded: "false",
      fields: "*",
    },
    headers: {
      "x-rapidapi-key": process.env.JUDGE0_API_KEY,
      "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
    },
  };

  while (true) {
    const response = await axios.request(options);
    const result = response.data;
    const allDone = result.submissions.every((r) => r.status.id > 2);
    if (allDone) return result.submissions;
    await wait(2000); 
  }
};
