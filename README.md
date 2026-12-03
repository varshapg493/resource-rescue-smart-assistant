# ResourceRescue — Smart Assistant Edition

A lightweight ResourceRescue demo built with HTML, CSS, browser JavaScript and a native Node.js HTTP server. No Express, MongoDB, Gemini/OpenAI account, API key or paid service is required.

## Run locally

1. Install Node.js.
2. Open a terminal in this folder.
3. Run `npm start` (Windows PowerShell: `npm.cmd start`).
4. Open `http://localhost:5000`.

## Smart features included

- **RescueBot:** A floating, rule-based help assistant that answers common questions about the four support categories and how to submit requests.
- **Request Assistant:** Keyword-based category suggestions and a simple urgency flag when the user clicks “Analyze my request”. The user can review and change the suggestion.
- **Smart Resource Matching:** Ranks illustrative sample resource cards against the selected category and words in the request.
- **Local request storage:** Demo requests and demo sign-in remain stored in the current browser using localStorage.

## Deploy to Render

Create or update a Render Web Service connected to this project. Use build command `npm install` (no dependencies are required) and start command `npm start`. Render supplies the `PORT` environment variable automatically.

## Important limitations

These smart features are **rule-based browser functionality, not a generative AI model**. They work without an external API, but they do not learn, call an LLM, or understand arbitrary questions like ChatGPT. Suggested urgency is only a keyword-based hint and must not be treated as an emergency assessment.

The resource cards are sample/demo listings, not verified live donors or availability. True donor-to-recipient matching across different users requires a shared backend database or another shared data service. Login is a front-end demo only; requests and sign-in are stored only in the current browser and do not sync across devices. Do not enter sensitive personal or medical information.
