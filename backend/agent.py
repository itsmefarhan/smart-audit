import os
from typing import Dict, Any, TypedDict, Optional, List
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END
from schemas import InvoiceData, AuditResults, ComplianceFlag, FinalAuditResponse

load_dotenv()

# Ensure API Key exists
if not os.getenv("GROQ_API_KEY"):
    raise ValueError("GROQ_API_KEY is not set in the environment variables.")


# 1. Define the Graph State Shape (Cleaned up and strictly typed)
class AuditState(TypedDict):
    """The state object passed along each node of our LangGraph pipeline."""
    # Dynamic runtime configurations streamed across from the frontend layout
    max_amount: float
    require_tax: bool
    prohibited_keywords: List[str]

    # Core engine pipeline processing matrices
    raw_text: str
    extracted_invoice: Optional[InvoiceData]
    audit_results: Optional[AuditResults]
    final_output: Optional[FinalAuditResponse]


# 2. Node: Extract unstructured OCR text into strict Pydantic JSON
def extract_invoice_node(state: AuditState) -> Dict[str, Any]:
    # Initialize high-speed Groq model
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.0)
    structured_llm = llm.with_structured_output(InvoiceData)
    
    system_prompt = (
        "You are an expert financial OCR parser. Your job is to extract explicit data points "
        "from the unstructured text of an invoice or receipt into the required structured format. "
        "Normalize all dates to YYYY-MM-DD format. Do not guess fields; provide structured accuracy."
    )
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("user", "Here is the raw extracted invoice text:\n\n{raw_text}")
    ])
    
    # Run chains
    extractor_chain = prompt | structured_llm
    result = extractor_chain.invoke({"raw_text": state["raw_text"]})
    
    return {"extracted_invoice": result}


# 3. Node: Audit structured data against corporate compliance rules
def audit_policy_node(state: AuditState) -> Dict[str, Any]:
    invoice = state["extracted_invoice"]
    flags = []
    is_compliant = True
    
    if not invoice:
        return {"audit_results": AuditResults(compliant=False, flags=[
            ComplianceFlag(item="System", message="Invoice extraction step failed.")
        ])}

    # 🔥 Read live parameters directly out of our active graph state context
    max_allowable = state.get("max_amount", 100.0)
    tax_enforced = state.get("require_tax", True)
    forbidden_terms = state.get("prohibited_keywords", [])

    # Rule Check A & B: Evaluate individual items against dynamic constraints
    for item in invoice.items:
        desc_lower = item.description.lower()
        
        # Check forbidden keywords submitted from frontend tag list
        for forbidden in forbidden_terms:
            if forbidden.lower() in desc_lower:
                is_compliant = False
                flags.append(ComplianceFlag(
                    type="POLICY_VIOLATION",
                    item=item.description,
                    message=f"Company guidelines explicitly forbid reimbursement for items matching: '{forbidden}'."
                ))
                
        # Check single item budget boundaries
        if item.amount > max_allowable:
            is_compliant = False
            flags.append(ComplianceFlag(
                type="BUDGET_EXCEEDED",
                item=item.description,
                message=f"Line item cost exceeds individual transactional cap of ${max_allowable:.2f}."
            ))

    # Rule Check C: Conditional tax tracking validation
    if tax_enforced and invoice.tax <= 0.0:
        is_compliant = False
        flags.append(ComplianceFlag(
            type="TAX_MISSING",
            item="Sales Tax Field",
            message="Explicit tax values must be registered for regional accounting compliance audits."
        ))

    return {"audit_results": AuditResults(compliant=is_compliant, flags=flags)}


# 4. Node: Combine outputs into final verified response contract
def finalize_response_node(state: AuditState) -> Dict[str, Any]:
    final_payload = FinalAuditResponse(
        invoice_data=state["extracted_invoice"],
        audit_results=state["audit_results"]
    )
    return {"final_output": final_payload}


# 5. Compile the LangGraph Circuit Workflow
workflow = StateGraph(AuditState)

# Add our independent processing units
workflow.add_node("extract_invoice", extract_invoice_node)
workflow.add_node("audit_policy", audit_policy_node)
workflow.add_node("finalize_response", finalize_response_node)

# Map edge connections explicitly
workflow.set_entry_point("extract_invoice")
workflow.add_edge("extract_invoice", "audit_policy")
workflow.add_edge("audit_policy", "finalize_response")
workflow.add_edge("finalize_response", END)

# Expose compiled app execution interface
audit_agent = workflow.compile()