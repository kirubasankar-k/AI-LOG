import json
from typing import Dict, Any, List
from datetime import date
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from app.config.config import settings
from app.langgraph.state import AgentState
from app.tools.crm_tools import (
    log_interaction_tool,
    edit_interaction_tool,
    search_hcp_tool,
    summarize_interaction_tool,
    generate_follow_up_tool,
    product_recommendation_tool,
    schedule_visit_tool,
    groq_client
)

# Node 1: Intent Detection
def detect_intent_node(state: AgentState) -> Dict[str, Any]:
    messages = state.get("messages", [])
    if not messages:
        return {"intent": "general_chat"}
        
    last_user_message = messages[-1].content
    
    prompt = f"""
    Analyze the following user input in a Healthcare/Pharmaceutical CRM context.
    Classify the intent into exactly one of these categories:
    - log_interaction: The user is describing a meeting, call, visit, or interaction with a doctor/HCP and wants to record it.
    - search_hcp: The user wants to search for a doctor, find their hospital, check their profile or past interactions.
    - schedule_visit: The user wants to schedule a future visit, meeting, or appointment.
    - edit_interaction: The user is asking to modify or update an existing interaction log.
    - general_chat: None of the above. Friendly chit-chat or generic questions.

    User Input: "{last_user_message}"

    Respond with ONLY the classification string. Do not include markdown or explanations.
    """
    try:
        completion = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=settings.GROQ_MODEL,
            temperature=0.1
        )
        intent = completion.choices[0].message.content.strip().lower()
        # Fallbacks
        valid_intents = ["log_interaction", "search_hcp", "schedule_visit", "edit_interaction", "general_chat"]
        for valid in valid_intents:
            if valid in intent:
                return {"intent": valid}
        return {"intent": "general_chat"}
    except Exception as e:
        print(f"Error detecting intent: {e}")
        return {"intent": "general_chat"}

# Node 2: Select Tool
def select_tool_node(state: AgentState) -> Dict[str, Any]:
    intent = state.get("intent", "general_chat")
    
    if intent == "log_interaction":
        selected_tool = "log_interaction_tool"
    elif intent == "search_hcp":
        selected_tool = "search_hcp_tool"
    elif intent == "schedule_visit":
        selected_tool = "schedule_visit_tool"
    elif intent == "edit_interaction":
        selected_tool = "edit_interaction_tool"
    else:
        selected_tool = None
        
    return {"selected_tool": selected_tool}

# Node 3: Execute Tool
def execute_tool_node(state: AgentState) -> Dict[str, Any]:
    selected_tool = state.get("selected_tool")
    messages = state.get("messages", [])
    last_user_message = messages[-1].content
    hcp_id = state.get("hcp_id")
    
    if not selected_tool:
        return {"tool_output": None}
        
    db_conn = None
    try:
        if selected_tool == "search_hcp_tool":
            # Extract name query
            prompt = f"Extract the name of the doctor or hospital to search for from this text: '{last_user_message}'. Return ONLY the name. If no name found, return ''."
            comp = groq_client.chat.completions.create(messages=[{"role": "user", "content": prompt}], model=settings.GROQ_MODEL, temperature=0.1)
            name_query = comp.choices[0].message.content.strip()
            if not name_query:
                name_query = last_user_message
            output = search_hcp_tool.invoke({"name_query": name_query})
            return {"tool_output": output}
            
        elif selected_tool == "schedule_visit_tool":
            # Extract parameters
            prompt = f"""
            Extract scheduling details from this user query: '{last_user_message}'
            Return a JSON object with:
            - hcp_id: The ID of the doctor (use default {hcp_id or 1} if not specified)
            - days_from_now: number of days from today to schedule the visit (default to 7 if not specified)
            - time_str: meeting time in HH:MM format (default to '10:00' if not specified)
            
            Return ONLY valid JSON.
            """
            comp = groq_client.chat.completions.create(messages=[{"role": "user", "content": prompt}], model=settings.GROQ_MODEL, response_format={"type": "json_object"}, temperature=0.1)
            params = json.loads(comp.choices[0].message.content)
            output = schedule_visit_tool.invoke({
                "hcp_id": params.get("hcp_id", hcp_id or 1),
                "days_from_now": params.get("days_from_now", 7),
                "time_str": params.get("time_str", "10:00")
            })
            return {"tool_output": output}
            
        elif selected_tool == "edit_interaction_tool":
            prompt = f"""
            Extract details for editing a CRM interaction from this query: '{last_user_message}'
            Return a JSON object with:
            - interaction_id: The ID of the interaction being edited
            - updates: A JSON string (as dictionary) containing fields and their new values. Allowed fields are: interaction_type, date, time, topics, summary, sentiment, materials, samples, outcome, follow_up.
            
            Return ONLY valid JSON.
            """
            comp = groq_client.chat.completions.create(messages=[{"role": "user", "content": prompt}], model=settings.GROQ_MODEL, response_format={"type": "json_object"}, temperature=0.1)
            params = json.loads(comp.choices[0].message.content)
            output = edit_interaction_tool.invoke({
                "interaction_id": params.get("interaction_id", 1),
                "updates_json": json.dumps(params.get("updates", {}))
            })
            return {"tool_output": output}
            
        elif selected_tool == "log_interaction_tool":
            # This tool is run, but we will also run LLM node extraction first.
            # We will return a placeholder since the LLM node will do extraction and save.
            return {"tool_output": "Ready to log interaction via LLM node."}
            
    except Exception as e:
        return {"tool_output": f"Tool execution failed: {str(e)}"}
        
    return {"tool_output": None}

# Node 4: LLM (Entity Extraction & Response Generation)
def llm_node(state: AgentState) -> Dict[str, Any]:
    intent = state.get("intent", "general_chat")
    messages = state.get("messages", [])
    last_user_message = messages[-1].content
    tool_output = state.get("tool_output")
    hcp_id = state.get("hcp_id")
    
    extracted_entities = {}
    confidence_score = 0.0
    reply = ""
    
    if intent == "log_interaction":
        # Extract structured details
        prompt = f"""
        Analyze the medical sales rep's notes and extract clinical/interaction details.
        
        Rep Notes: "{last_user_message}"
        Today's date: {date.today()}
        
        Generate a JSON object with the following fields:
        - hcp_name: Doctor's name discussed (e.g. Dr. John Watson)
        - date: Date of meeting (format: YYYY-MM-DD). If "today" is mentioned, use {date.today()}.
        - interaction_type: Type of meeting (Meeting, Phone, Email, Video, Seminar). Default to 'Meeting'.
        - topics: Products or therapies discussed (e.g. Product X).
        - sentiment: Physician's reaction (Positive, Neutral, Negative).
        - materials: Educational materials requested or shared (e.g. brochures, studies).
        - samples: Product samples distributed.
        - outcome: Key meeting outcomes, agreement, or interest.
        - follow_up: Specific tasks needed next (e.g. follow-up call in 2 weeks).
        - summary: A concise, professional, pharmaceutical sales summary of the visit (approx. 2-3 sentences).
        
        Return ONLY valid JSON. If any field is not found or not mentioned, return null for that field.
        """
        try:
            comp = groq_client.chat.completions.create(
                messages=[{"role": "user", "content": prompt}],
                model=settings.GROQ_MODEL,
                response_format={"type": "json_object"},
                temperature=0.1
            )
            extracted_entities = json.loads(comp.choices[0].message.content)
            
            # Ensure list values are joined into strings to match Pydantic schema types
            for key in ["topics", "materials", "samples"]:
                val = extracted_entities.get(key)
                if isinstance(val, list):
                    extracted_entities[key] = ", ".join(str(item) for item in val)
            
            # Compute confidence score based on non-null fields
            total_fields = 10
            filled_fields = sum(1 for k, v in extracted_entities.items() if v is not None and v != "")
            confidence_score = float(filled_fields / total_fields)
            
            reply = f"I've analyzed your notes and extracted the details. Sentiment is detected as {extracted_entities.get('sentiment') or 'Neutral'}. Click 'Auto-fill Form' to review the extracted fields."
        except Exception as e:
            reply = f"Error extracting entities from notes: {str(e)}"
            
    elif intent == "search_hcp":
        if tool_output:
            reply = f"Here is the search result:\n\n{tool_output}"
        else:
            reply = "I couldn't find any healthcare professional matching that search."
            
    elif intent == "schedule_visit":
        if tool_output:
            try:
                res = json.loads(tool_output)
                reply = f"{res.get('message')} You can add it to your calendar using this [Google Calendar link]({res.get('calendar_link')})."
            except:
                reply = tool_output
        else:
            reply = "I was unable to schedule the visit."
            
    elif intent == "edit_interaction":
        reply = tool_output or "I couldn't update the interaction."
        
    else:
        # General chat
        prompt = f"""
        You are a friendly and professional Healthcare CRM Assistant helping a pharmaceutical sales representative.
        Respond to their query: "{last_user_message}"
        Keep it brief and professional.
        """
        try:
            comp = groq_client.chat.completions.create(
                messages=[{"role": "user", "content": prompt}],
                model=settings.GROQ_MODEL,
                temperature=0.5
            )
            reply = comp.choices[0].message.content
        except Exception as e:
            reply = f"Hello! How can I assist you with your HCP interactions today?"
            
    return {
        "extracted_entities": extracted_entities,
        "confidence_score": confidence_score,
        "messages": [AIMessage(content=reply)]
    }

# Node 5: Database
def db_node(state: AgentState) -> Dict[str, Any]:
    # In our flow, the data logging tool does db writes.
    # This node acts as a verification layer. If an interaction was logged, we confirm DB state.
    intent = state.get("intent")
    extracted_entities = state.get("extracted_entities", {})
    
    db_response = "No DB actions required."
    
    if intent == "log_interaction" and extracted_entities:
        # LLM extracted entities, but we don't automatically insert it in the database 
        # until the user clicks "Save Button" on the UI.
        # This gives them absolute manual control over the autofilled form.
        # So we just log the status here.
        db_response = "Extracted entities ready for UI confirmation."
        
    return {"db_response": db_response}

# Node 6: Return Response
def return_response_node(state: AgentState) -> Dict[str, Any]:
    # Place any final formatting here
    return {}

# Define Graph
workflow = StateGraph(AgentState)

# Add Nodes
workflow.add_node("intent_detection", detect_intent_node)
workflow.add_node("select_tool", select_tool_node)
workflow.add_node("execute_tool", execute_tool_node)
workflow.add_node("llm", llm_node)
workflow.add_node("database", db_node)
workflow.add_node("return_response", return_response_node)

# Set up Edges
workflow.add_edge(START, "intent_detection")
workflow.add_edge("intent_detection", "select_tool")
workflow.add_edge("select_tool", "execute_tool")
workflow.add_edge("execute_tool", "llm")
workflow.add_edge("llm", "database")
workflow.add_edge("database", "return_response")
workflow.add_edge("return_response", END)

# Compile Graph
graph_app = workflow.compile()
