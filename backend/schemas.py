from pydantic import BaseModel, Field
from typing import List, Optional

class InvoiceItem(BaseModel):
    """Schema for individual line items extracted from the invoice."""
    description: str = Field(
        description="The clear textual description of the product, service, or line item."
    )
    amount: float = Field(
        description="The individual line item cost or total line price before taxes."
    )

class InvoiceData(BaseModel):
    """The structured contract that the Groq model must satisfy."""
    vendor: str = Field(
        description="The official legal or trading name of the company issuing the invoice."
    )
    date: str = Field(
        description="The invoice or billing date extracted from the document, normalized to YYYY-MM-DD."
    )
    items: List[InvoiceItem] = Field(
        description="A comprehensive list of all explicit item rows found on the receipt."
    )
    subtotal: float = Field(
        description="Calculated sum of all invoice items before taxes and operational fees."
    )
    tax: float = Field(
        description="The explicit sales tax, VAT, or SST charge listed on the invoice."
    )
    total: float = Field(
        description="The grand total payable amount listed on the invoice document."
    )

class ComplianceFlag(BaseModel):
    """Schema representing an individual expense rule violation."""
    type: str = Field(
        default="POLICY_VIOLATION",
        description="The category of the violation (e.g., POLICY_VIOLATION, BUDGET_EXCEEDED)."
    )
    item: str = Field(
        description="The specific line item description or key field that triggered the flag."
    )
    message: str = Field(
        description="An informative explanation detailing exactly why this item violates company policy."
    )

class AuditResults(BaseModel):
    """The final verification evaluation output."""
    compliant: bool = Field(
        description="True if the invoice complies completely with company policies, False otherwise."
    )
    flags: List[ComplianceFlag] = Field(
        default=[],
        description="A list containing detail summaries of all detected policy or budget violations."
    )

class FinalAuditResponse(BaseModel):
    """The master JSON payload object sent directly back to the Next.js client UI."""
    invoice_data: InvoiceData
    audit_results: AuditResults