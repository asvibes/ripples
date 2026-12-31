# Adding "Ask" to Ripples

## 1. Copy into your project
- `server/`              new folder
- `src/ask/`             new folder
- `src/styles/ask.css`   new file
- `src/main.jsx`         replaces yours (adds two lines)

## 2. Run locally (Node 20.6 or newer)
    cd server
    cp .env.example .env     # fill it in
    npm install
    npm run dev
In a second terminal, run `npm run dev` in the project root and click "Ask".
Only GEMINI_API_KEY and APP_ACCESS_CODE are required to start. Add SonarQube and Snowflake later.

## 3. Deploy on Render
- New Web Service from your repo. Root Directory: `server`
- Build command: `npm install`   Start command: `npm start`
- Add the variables from `.env.example` in the Environment tab.
- Set ALLOWED_ORIGINS to your frontend address.
- When you host the frontend, set `VITE_API_URL=https://<your-service>.onrender.com` and rebuild.

## 4. SonarQube
- Render must be able to reach SONAR_URL over the internet. localhost or a company-only address will not work.
- Scan the project first. SONAR_PROJECT_KEY is shown on the project's page.
- Create a token of type "User" for an account that can only browse that project.

## 5. Snowflake
Ask your Snowflake admin for something like this (change the names):

    CREATE ROLE RIPPLES_READER;
    GRANT USAGE ON WAREHOUSE MY_WH TO ROLE RIPPLES_READER;
    GRANT USAGE ON DATABASE MY_DB TO ROLE RIPPLES_READER;
    GRANT USAGE ON SCHEMA MY_DB.PUBLIC TO ROLE RIPPLES_READER;
    GRANT SELECT ON ALL TABLES IN SCHEMA MY_DB.PUBLIC TO ROLE RIPPLES_READER;

Then create a service user with that role and a programmatic access token restricted to it.
A service user also needs a network policy. Allow Render's outbound IP addresses (and yours for local testing).
Grant only the tables that people with the access code are allowed to see.

## Before using real company data
- On Gemini's free quota, Google may use prompts and responses to improve its products, and people may review them.
  Tool results (issues, sales rows) are part of the prompt. Use a paid (billing-enabled) key for real data.
- Everyone with the access code sees the same data. It is not a per-user login.
- Update README.md: it still says the app has no server or API key.
