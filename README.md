# SmartAudit: Intelligent Invoice & Expense Policy Agent

SmartAudit is a portfolio-grade, full-stack automated compliance auditing platform. The application couples an asynchronous **FastAPI** backend orchestrating a deterministic **LangGraph multi-agent circuit** with a high-fidelity **Next.js** dashboard. It extracts structural textual layout data from binary invoice PDFs, analyzes line-item metrics via high-speed LLMs (**Llama 3.3 70B via Groq**), and judges operational expenditures against dynamic corporate policy constraints managed entirely from the user interface.

## 🚀 Key Architectural Features

* **Multi-Agent State Workflows:** Utilizes `langgraph` to structure a state-machine data pipeline, splitting invoice data extraction and policy compliance evaluation into isolated, deterministic graph nodes.
* **In-Memory Binary PDF Stream Parsing:** Processes file uploads cleanly in-memory via `pypdf` and binary byte buffers (`io.BytesIO`), extracting layout text streams without persisting raw documents to disk.
* **Dynamic Frontend Policy Injection:** Intercepts runtime configurations (maximum allowable line-item budgets, regional tax enforcement toggles, and prohibited keyword tag lists) in the UI and pipes them into the graph state engine at invocation.
* **Unified Global State Management:** Powered by a customized `zustand` store tracking interface navigation states, current active payloads, and an aggregated historical trace ledger repository.
* **Production-Ready Interface:** Designed with a sleek, dark-mode terminal layout built using Next.js, TypeScript, and TailwindCSS, incorporating clear infraction layouts, visual badges, and aggregate metrics.


📊 **Core Application Capabilities**
1. **Dashboard Insights (Overview Panel)**: Computes real-time dynamic aggregate spend volumes, global compliance system pass rates, and logs individual processing records into an audit repository trace table.

2. **Intelligent Audit Terminal**: Handles direct upload of .txt or .pdf documents. Emits structured JSON outputs side-by-side with localized policy alignment logs.

3. **Expense Policies Setup**: Dynamically sets transactional constraints. Changes made here completely reshape how the underlying LangGraph AI nodes evaluate documents on future runs.

**Environment Variables**: Create .env in backend and add **GROQ_API_KEY**

---

## 📂 System Architecture Directory Structure

```text
smartaudit/
├── backend/                  # FastAPI + LangGraph Python Microservice
│   ├── main.py               # API Gateway router, multi-part form parsers
│   ├── agent.py              # LangGraph compilation circuit, state dictionaries, nodes
│   ├── schemas.py            # Strict Pydantic interface validation contracts
│   └── .env                  # Backend infrastructure secret tokens (GROQ_API_KEY)
│
├── client/                 # Next.js 16 App Router Workspace
│   ├── app/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx           # Primary lifecycle tab navigation matrix
│   │   │   ├── AuditTerminal.tsx     # Drag-and-drop file upload zone + output viewer
│   │   │   ├── DashboardOverview.tsx # Metrics aggregator cards + audit trace table
│   │   │   └── PolicyPanel.tsx       # Interactive rule settings & keyword tag form
│   │   ├── layout.tsx                # Base application view shell configurations
│   │   └── page.tsx                  # Tab condition router component mounting
│   ├── store/
│   │   └── useAuditStore.ts          # Zustand master global application store
│   └── package.json
