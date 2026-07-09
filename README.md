# AuraCRM: AI-First Healthcare CRM (HCP Module)

AuraCRM is an interview-quality, production-ready, AI-First Customer Relationship Management (CRM) application designed specifically for pharmaceutical sales representatives and healthcare professionals (HCP). 

The primary feature is the **Log Interaction Screen**, which offers a side-by-side view containing a traditional CRM form on the left and an AI Conversational Chat Assistant on the right. Reps can either type or dictate meeting notes. The LangGraph agent automatically extracts interaction details, maps sentiments, recommends medical follow-ups/products, and provides a smart autofill feature for the form.

---

## Architecture Diagram

```mermaid
graph TD
    User([Sales Rep]) -->|Access Interface| Frontend[React + Redux + Material UI]
    Frontend -->|Send Structured Form| FastAPI[FastAPI Backend]
    Frontend -->|Voice Dictation / Audio| FastAPI
    Frontend -->|Conversational Chat| FastAPI
    
    subgraph AI Agent Workflow
        FastAPI -->|Query| LangGraph[LangGraph Agent]
        LangGraph -->|Intent Classification| Node1[Intent Node]
        Node1 -->|Select Tool| Node2[Tool Router]
        Node2 -->|Execute CRM Tool| Node3[Action Node]
        Node3 -->|Entity Extraction| Node4[LLM Node via Groq]
        Node4 -->|Verify Database Status| Node5[DB Node]
    end
    
    Node4 -.->|Inference| Groq[Groq API: Llama-3.3-70b]
    Node3 <-->|Read/Write| PostgreSQL[(PostgreSQL Database)]
    FastAPI <-->|ORM / Queries| PostgreSQL
```

---

## Tech Stack

### Frontend
- **Framework:** React.js (Vite)
- **State Management:** Redux Toolkit (auth, interaction, HCP, chat, and UI slices)
- **Routing:** React Router v6
- **API Client:** Axios (with request/response interceptors for JWT tokens)
- **UI Design System:** Material UI (MUI) v5 + Custom Tailwind CSS style values
- **Typography:** Google Inter Font

### Backend
- **Framework:** FastAPI (Python 3.12)
- **Asynchronous Execution:** Asyncio & Uvicorn
- **AI Agent Framework:** LangGraph (State Graph workflow)
- **Inference Service:** Groq API
- **AI Models:** 
  - `llama-3.3-70b-versatile` (Primary entity extraction & summaries)
  - `llama-3.1-8b-instant` (Intent detection & tool routing)
- **ORM:** SQLAlchemy v2

### Database & Security
- **Database:** PostgreSQL (with `psycopg2`)
- **Authentication:** JWT (JSON Web Tokens) with cryptographically secure password hashing (using direct `bcrypt` module)

---

## Folder Structure

```text
ai-log/
│
├── backend/
│   ├── app/
│   │   ├── api/             # API Router definitions
│   │   ├── config/          # Environment & settings configuration (config.py)
│   │   ├── database/        # DB connection & SessionLocal provider (connection.py)
│   │   ├── langgraph/       # LangGraph agent state machine (state.py, graph.py)
│   │   ├── models/          # SQLAlchemy schemas (models.py)
│   │   ├── schemas/         # Pydantic validation schemas (schemas.py)
│   │   ├── services/        # Auth, seeder and business logics (auth.py, db_seeder.py)
│   │   └── tools/           # The 7 CRM Tools executed by LangGraph (crm_tools.py)
│   │
│   ├── database/
│   │   └── schema.sql       # Raw SQL script reference for PostgreSQL schema
│   │
│   ├── main.py              # FastAPI app startup and routers integration
│   └── requirements.txt     # Python backend dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared components (Layout, HCP selectors)
│   │   ├── pages/           # React pages (Login, Dashboard, LogInteraction, History, Details, Edit, Settings, Profile)
│   │   ├── redux/           # Redux Toolkit store & slices (auth, hcp, chat, interaction, ui)
│   │   ├── services/        # Axios API Client with interceptors
│   │   ├── App.jsx          # Protected route definitions
│   │   ├── main.jsx         # App mounting, Redux and Theme providers
│   │   └── index.css        # Stylesheet containing premium themes and animations
│   │
│   ├── index.html           # HTML wrapper
│   └── package.json         # Node.js dependencies
│
└── README.md
```

---

## Environment Variables

### Backend Configuration
Create a `.env` file inside `backend/` or configure env variables:

```ini
DB_USER=postgres
DB_PASSWORD=123456
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=healthcare_crm
JWT_SECRET=8c12a838531086a9f5d3419089201f80145efbde892e8fa4109823f7d83818e9
GROQ_API_KEY=your_groq_api_key_here
```

---

## Installation & Setup

### 1. PostgreSQL Database
Ensure your PostgreSQL service is running on `127.0.0.1:5432`.
The backend features an automatic database builder. If the database `healthcare_crm` does not exist, the startup code connects to default `postgres` and creates it automatically.

### 2. Backend Setup
1. Open a terminal in `backend/` directory.
2. Initialize virtual environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic-settings PyJWT passlib bcrypt langchain-core langchain-groq langgraph
   ```
4. Run FastAPI Backend:
   ```bash
   python -m uvicorn main:app --host 127.0.0.1 --port 8000
   ```
   *Note: On startup, the backend automatically seeds a default sales representative user (`rep@crm.com` / `password123`), 5 medical doctors, and 4 pharmaceutical products.*

### 3. Frontend Setup
1. Open another terminal in `frontend/` directory.
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:5173`.

---

## LangGraph Explanation

AuraCRM utilizes LangGraph to create a stateful agent. The agent resolves queries based on user intent and executes specific actions:

1. **Intent Detection:** Analyzes the latest message and categorizes intent (`log_interaction`, `search_hcp`, `schedule_visit`, `edit_interaction`, or `general_chat`).
2. **Select Tool:** Maps intent to one of the 7 CRM tools.
3. **Execute Tool:** Runs the selected tool with arguments generated by the LLM.
4. **LLM Node:** Invokes Groq (`llama-3.3-70b-versatile`) to extract entities from dictations/notes, format details into valid JSON, compute extraction confidence, and build a reply.
5. **Database Node:** Logs actions or retrieves histories.
6. **Return Response:** Passes the formatted state payload back to FastAPI.

### Implementations of the Seven Tools
1. **Log Interaction:** Stores structured interaction data directly in the database.
2. **Edit Interaction:** Modifies a historical interaction log.
3. **Search HCP:** Finds profiles and recent visits for doctors.
4. **Summarize Interaction:** Generates a professional CRM summary of raw transcripts.
5. **Generate Follow-up:** Recommends next steps and reminders.
6. **Product Recommendation:** Matches physician specialization to current products.
7. **Schedule Visit:** Generates calendar invites and schedules appointments.
