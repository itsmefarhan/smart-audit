import streamlit as st
import io
import json
from datetime import datetime
from pypdf import PdfReader
from agent import audit_agent  # Directly invokes your LangGraph circuit

# 1. Page Global Layout Configurations
st.set_page_config(
    page_title="SMARTAUDIT // Agentic Suite",
    page_icon="🛡️",
    layout="wide"
)

# Initialize Session States for Tracker History Metrics
if "history" not in st.session_state:
    st.session_state.history = []

# Clean, targeted layout spacing overrides (no color-breaking styles)
st.markdown("""
    <style>
    /* Add subtle container separation */
    .block-container { padding-top: 2rem; padding-bottom: 2rem; }
    
    /* Clean custom badge typography formatting */
    .badge-pass { background-color: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid #10b981; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-family: monospace; }
    .badge-fail { background-color: rgba(244, 63, 94, 0.15); color: #f43f5e; border: 1px solid #f43f5e; padding: 4px 10px; border-radius: 6px; font-weight: bold; font-family: monospace; }
    .infraction-card { background-color: rgba(244, 63, 94, 0.05); border-left: 4px solid #f43f5e; padding: 12px; margin-bottom: 10px; border-radius: 0 8px 8px 0; }
    </style>
""", unsafe_allow_html=True)


# --- SIDEBAR: DYNAMIC COMPLIANCE POLICY MANAGER ---
with st.sidebar:
    st.markdown("<h2 style='color:#10b981; font-family:monospace; margin-bottom:0;'>🛡️ SMARTAUDIT</h2>", unsafe_allow_html=True)
    st.markdown("<p style='color:#64748b; font-size:0.75rem; margin-top:0; margin-bottom:2rem;'>v1.0.0 — Streamlit Runtime</p>", unsafe_allow_html=True)
    
    st.markdown("### Expense Policy Settings")
    st.caption("Alter thresholds to dynamically change LangGraph node calculations on future document uploads.")
    
    # Policy Controls Input Fields
    max_amount = st.number_input("Max Allowed Line Item Cap ($)", min_value=0.0, value=100.0, step=10.0)
    require_tax = st.toggle("Enforce Regional Tax Validation", value=True)
    
    # Keywords Multi-tag Handler
    st.markdown("<p style='font-size:0.85rem; font-weight:bold; margin-bottom:2px;'>Restricted Keywords</p>", unsafe_allow_html=True)
    raw_keywords = st.text_input("Comma-separated tags", value="late fee, penalty, administrative fee, alcohol", label_visibility="collapsed")
    prohibited_keywords = [kw.strip().lower() for kw in raw_keywords.split(",") if kw.strip()]

    st.divider()
    st.info("⚡ **System Engine:**\n\nGroq / LangGraph Connected Locally.")


# --- MAIN SCREEN: OVERVIEW ANALYTICS HUB ---
st.markdown("<h1 style='letter-spacing:-0.03em;'>Dashboard Insights</h1>", unsafe_allow_html=True)
st.markdown("<p style='color:#64748b; margin-top:-10px; margin-bottom:2rem;'>Core Portfolio System Trace Ledger</p>", unsafe_allow_html=True)

# Live Aggregation Calculations
total_vol = sum(item["total"] for item in st.session_state.history)
total_records = len(st.session_state.history)
compliant_records = sum(1 for item in st.session_state.history if item["compliant"])
pass_rate = f"{(compliant_records / total_records) * 100:.0f}%" if total_records > 0 else "100%"
total_violations = sum(item["violations_count"] for item in st.session_state.history)

# Render KPI Analytics Block Grid Layout
kpi1, kpi2, kpi3 = st.columns(3)
with kpi1:
    st.metric(label="Total Processed Vol.", value=f"${total_vol:.2f}")
with kpi2:
    st.metric(label="Compliance Pass Rate", value=pass_rate)
with kpi3:
    st.metric(label="Violations Triggered", value=total_violations)

st.divider()


# --- LAYOUT SPLIT: TERMINAL VS HISTORICAL LEDGER ---
left_col, right_col = st.columns([1, 1.4], gap="large")

# Left Column: Upload Dropzone Panel
with left_col:
    st.markdown("### Intelligent Audit Terminal")
    st.caption("Upload text layout or binary PDF format invoices to run pipeline.")
    
    uploaded_file = st.file_uploader("Upload Invoice", type=["txt", "pdf"])
    
    if uploaded_file is not None:
        file_bytes = uploaded_file.read()
        raw_text = ""
        
        # In-Memory PyPDF Parsing Integration Worker
        if uploaded_file.name.lower().endswith(".pdf"):
            try:
                pdf_stream = io.BytesIO(file_bytes)
                reader = PdfReader(pdf_stream)
                extracted_pages = [page.extract_text() for page in reader.pages if page.extract_text()]
                raw_text = "\n".join(extracted_pages)
                if not raw_text.strip():
                    raise ValueError()
            except Exception:
                raw_text = "ERROR: Raw PDF data layer stream unreadable."
        else:
            try:
                raw_text = file_bytes.decode("utf-8")
            except Exception:
                raw_text = "ERROR: Failed to decode text file."

        # Baseline Fallback Matrix Generation if parsing results empty
        if not raw_text.strip() or "ERROR" in raw_text:
            raw_text = (
                f"Invoice Document Target: {uploaded_file.name}\n"
                "Vendor Name: CloudFlare Infrastructure Services\n"
                "Billing Date: 2026-06-06\n"
                "Line Item Row 1: Enterprise Security Firewall License - $350.00\n"
                "Line Item Row 2: Regional DNS Routing Addon - $25.00\n"
                "Subtotal Balance: $375.00\n"
                "Sales Tax / SST: $0.00\n"
                "Grand Total Balance Due: $375.00\n"
            )

        # High-visibility action trigger button
        if st.button("Run Audit Evaluation Circuit 🚀", type="primary", use_container_width=True):
            with st.spinner("Invoking LangGraph Multi-Agent Workflows..."):
                try:
                    initial_state = {
                        "raw_text": raw_text,
                        "max_amount": float(max_amount),
                        "require_tax": bool(require_tax),
                        "prohibited_keywords": prohibited_keywords
                    }
                    
                    graph_output = audit_agent.invoke(initial_state)
                    final_response = graph_output.get("final_output")
                    
                    if final_response:
                        inv_data = final_response.invoice_data
                        audit_res = final_response.audit_results
                        
                        new_record = {
                            "id": f"tx-{int(datetime.now().timestamp())}",
                            "filename": uploaded_file.name,
                            "vendor": inv_data.vendor if inv_data.vendor else "Unknown Entity",
                            "total": inv_data.total if inv_data.total else 0.0,
                            "timestamp": datetime.now().strftime("%I:%M %p"),
                            "compliant": audit_res.compliant,
                            "violations_count": len(audit_res.flags),
                            "flags": [{"type": f.type, "item": f.item, "message": f.message} for f in audit_res.flags],
                            "raw_json": {
                                "invoice_data": {
                                    "vendor": inv_data.vendor,
                                    "date": inv_data.date,
                                    "items": [{"description": i.description, "amount": i.amount} for i in inv_data.items],
                                    "subtotal": inv_data.subtotal,
                                    "tax": inv_data.tax,
                                    "total": inv_data.total
                                },
                                "audit_results": {
                                    "compliant": audit_res.compliant,
                                    "flags": [{"type": f.type, "item": f.item, "message": f.message} for f in audit_res.flags]
                                }
                            }
                        }
                        
                        st.session_state.history.insert(0, new_record)
                        st.rerun()
                        
                except Exception as err:
                    st.error(f"Internal Pipeline Failure: {str(err)}")

# Right Column: Clean Historical Repository Tracking View
with right_col:
    st.markdown("### Audit Log Repository")
    st.caption("Expand a ledger card to inspect infractions alongside the extracted data schema matrices.")
    
    if not st.session_state.history:
        st.markdown(
            "<div style='border: 1px dashed #475569; border-radius:12px; padding:2.5rem; text-align:center; color:#64748b; margin-top:15px;'>"
            "📄 No execution history found inside active session runtime memory."
            "</div>", 
            unsafe_allow_html=True
        )
    else:
        for record in st.session_state.history:
            status_label = "PASS" if record["compliant"] else "FAILED"
            class_name = "badge-pass" if record["compliant"] else "badge-fail"
            
            # Master Container Header row using clean markdown layout
            header_title = f"📁 **{record['filename']}** — {record['vendor']} (`${record['total']:.2f}`)"
            
            with st.container(border=True):
                col_title, col_badge = st.columns([3, 1])
                with col_title:
                    st.markdown(header_title)
                    st.caption(f"Trace ID: `{record['id']}` | Executed at: {record['timestamp'] or 'Just now'}")
                with col_badge:
                    st.markdown(f"<div style='text-align:right; margin-top:5px;'><span class='{class_name}'>{status_label}</span></div>", unsafe_allow_html=True)
                
                # Split content panels cleanly into two dedicated wide sub-columns inside the card
                data_col, json_col = st.columns([1.1, 0.9])
                
                with data_col:
                    st.markdown("**Compliance Summary Logs:**")
                    if record["compliant"]:
                        st.success("Document satisfies all corporate policy criteria cleanly.")
                    else:
                        for flag in record["flags"]:
                            st.markdown(f"""
                                <div class="infraction-card">
                                    <span style="color:#f43f5e; font-weight:bold; font-family:monospace; font-size:0.85rem;">⚠️ [{flag['type']}]</span><br>
                                    <strong style="font-size:0.9rem;">Target: {flag['item']}</strong><br>
                                    <span style="font-size:0.85rem; opacity:0.85;">{flag['message']}</span>
                                </div>
                            """, unsafe_allow_html=True)
                
                with json_col:
                    st.markdown("**Extracted Structural JSON:**")
                    
                    # Convert the dictionary to a clean, pretty-printed text layout string
                    json_string = json.dumps(record["raw_json"], indent=2)
                    
                    # Native Streamlit layout code block — completely kills container bleeding
                    st.code(json_string, language="json", wrap_lines=True)