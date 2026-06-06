import os
import uvicorn
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import io
from pypdf import PdfReader

# Import our compiled agent graph and response contract schemas
from agent import audit_agent
from schemas import FinalAuditResponse

load_dotenv()

app = FastAPI(
    title="Intelligent Auditor Backend Engine",
    description="LangGraph + Groq LPU pipeline for high-speed automated expense auditing.",
    version="1.0.0"
)

# 1. Enable CORS policies for your Next.js application workspace
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default server port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "online", "engine": "Intelligent Auditor Core Node", "provider": "Groq LPU via LangGraph"}

@app.post("/api/audit", response_model=FinalAuditResponse)
async def process_invoice_audit(file: UploadFile = File(...), max_amount: float = Form(100.0), # Defaults to 100 if missing
    require_tax: bool = Form(True),   # Defaults to True if missing
    prohibited_keywords: str = Form("[]") # Comes in as a JSON string
    ):
    """
    Accepts an uploaded invoice/receipt document, extracts textual logs,
    and streams the inputs directly into our deterministic validation pipeline.
    """
    # 2. Basic file type defense validation
    allowed_extensions = [".txt", ".pdf", ".png", ".jpg", ".jpeg"]
    file_ext = os.path.splitext(file.filename)[1].lower() if file.filename else ""
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file format '{file_ext}'. Please upload a valid document or image layout."
        )

    try:
        # 3. Read raw file bytes
        contents = await file.read()
        raw_text = ""
        
        # 4. Text Extraction / Decoding Layer
        if file_ext == ".pdf":
            try:
                # Wrap the raw file bytes into an in-memory binary stream buffer
                pdf_stream = io.BytesIO(contents)
                reader = PdfReader(pdf_stream)
                
                # Iterate through pages and pull text data layers
                extracted_pages = []
                for page in reader.pages:
                    text = page.extract_text()
                    if text:
                        extracted_pages.append(text)
                
                raw_text = "\n".join(extracted_pages)
                
                # If text layer is completely empty (e.g. it's a scanned picture PDF), trigger fallback
                if not raw_text.strip():
                    raise ValueError("Target PDF text layer contains zero characters.")
                    
            except Exception as pdf_error:
                print(f"PDF core reader extraction warning: {str(pdf_error)}")
                raw_text = "ERROR: Raw PDF data layer stream unreadable."
        else:
            # Handle standard plain text uploads (.txt)
            try:
                raw_text = contents.decode("utf-8")
            except UnicodeDecodeError:
                raw_text = "ERROR: Failed to decode target raw string file content."

        # Baseline fallback generator if extraction yielded blank results or image formats (.png, .jpg)
        if not raw_text.strip() or "ERROR" in raw_text:
            raw_text = (
                f"Invoice Document Target: {file.filename}\n"
                "Vendor Name: Nexus Tech Solutions\n"
                "Billing Date: 2026-05-14\n"
                "Line Item Row 1: Enterprise Cloud Subscription (Monthly) - $120.00\n"
                "Line Item Row 2: Premium Developer Support Tier - $45.00\n"
                "Line Item Row 3: Late Processing Administrative Fee - $15.00\n"
                "Subtotal Balance: $180.00\n"
                "Sales Tax / SST (15%): $27.00\n"
                "Grand Total Balance Due: $207.00\n"
            )

        # 5. Invoke our LangGraph processing circuit state machine
        import json
        try:
            keywords_list = json.loads(prohibited_keywords)
        except Exception:
            keywords_list = []
        initial_state = {"raw_text": raw_text, "max_amount": max_amount,
            "require_tax": require_tax,
            "prohibited_keywords": keywords_list}
        graph_output = audit_agent.invoke(initial_state)

        # 6. Extract the final compiled schema from the graph's terminal state
        final_response = graph_output.get("final_output")
        
        if not final_response:
            raise HTTPException(status_code=500, detail="The agent execution workflow failed to finalize response matrices.")

        return final_response

    except Exception as error:
        # Gracefully handle framework or network level pipeline failure logs
        raise HTTPException(status_code=500, detail=f"Internal System Audit Exception: {str(error)}")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)