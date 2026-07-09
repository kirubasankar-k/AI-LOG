import json
from datetime import datetime, timedelta, date, time
from typing import Optional, Dict, Any
from langchain_core.tools import tool
from app.database.connection import SessionLocal
from app.models.models import HealthcareProfessional, Interaction, Product
from app.config.config import settings
from groq import Groq

# Initialize Groq client
groq_client = Groq(api_key=settings.GROQ_API_KEY)

@tool
def log_interaction_tool(
    hcp_id: int,
    interaction_type: str,
    date_str: str,
    time_str: str,
    topics: str,
    sentiment: str,
    outcome: str,
    summary: Optional[str] = None,
    materials: Optional[str] = None,
    samples: Optional[str] = None,
    follow_up: Optional[str] = None
) -> str:
    """
    Extracts, structures and logs an interaction with a Healthcare Professional into the CRM database.
    """
    db = SessionLocal()
    try:
        # Validate HCP exists
        hcp = db.query(HealthcareProfessional).filter(HealthcareProfessional.id == hcp_id).first()
        if not hcp:
            return f"Error: Healthcare Professional with ID {hcp_id} not found."
        
        # Parse date and time
        try:
            parsed_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            parsed_date = date.today()
            
        try:
            parsed_time = datetime.strptime(time_str, "%H:%M").time()
        except ValueError:
            parsed_time = datetime.now().time()
            
        # Create interaction
        interaction = Interaction(
            hcp_id=hcp_id,
            date=parsed_date,
            time=parsed_time,
            interaction_type=interaction_type,
            topics=topics,
            summary=summary or f"Meeting with {hcp.name} discussing {topics}.",
            sentiment=sentiment,
            materials=materials,
            samples=samples,
            outcome=outcome,
            follow_up=follow_up
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        
        return json.dumps({
            "status": "success",
            "message": f"Successfully logged interaction ID {interaction.id} with {hcp.name}.",
            "interaction_id": interaction.id
        })
    except Exception as e:
        return f"Error logging interaction: {str(e)}"
    finally:
        db.close()

@tool
def edit_interaction_tool(interaction_id: int, updates_json: str) -> str:
    """
    Modifies details of an existing logged interaction in the database.
    updates_json should be a JSON string of field-value pairs to update.
    """
    db = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return f"Error: Interaction ID {interaction_id} not found."
            
        updates = json.loads(updates_json)
        allowed_fields = [
            "interaction_type", "date", "time", "topics", "summary", 
            "sentiment", "materials", "samples", "outcome", "follow_up"
        ]
        
        for key, value in updates.items():
            if key in allowed_fields:
                if key == "date":
                    value = datetime.strptime(value, "%Y-%m-%d").date()
                elif key == "time":
                    value = datetime.strptime(value, "%H:%M").time()
                setattr(interaction, key, value)
                
        db.commit()
        db.refresh(interaction)
        return json.dumps({
            "status": "success",
            "message": f"Successfully updated interaction ID {interaction.id}."
        })
    except Exception as e:
        return f"Error updating interaction: {str(e)}"
    finally:
        db.close()

@tool
def search_hcp_tool(name_query: str) -> str:
    """
    Retrieves detailed information for a Healthcare Professional matching the name query, 
    along with their past interaction history.
    """
    db = SessionLocal()
    try:
        # Search by name (case-insensitive)
        hcps = db.query(HealthcareProfessional).filter(
            HealthcareProfessional.name.ilike(f"%{name_query}%")
        ).all()
        
        if not hcps:
            return f"No Healthcare Professionals found matching '{name_query}'."
            
        results = []
        for hcp in hcps:
            # Get last 3 interactions
            interactions = db.query(Interaction).filter(
                Interaction.hcp_id == hcp.id
            ).order_by(Interaction.date.desc()).limit(3).all()
            
            history = []
            for inter in interactions:
                history.append({
                    "date": str(inter.date),
                    "type": inter.interaction_type,
                    "topics": inter.topics,
                    "sentiment": inter.sentiment,
                    "outcome": inter.outcome
                })
                
            results.append({
                "id": hcp.id,
                "name": hcp.name,
                "specialization": hcp.specialization,
                "hospital": hcp.hospital,
                "city": hcp.city,
                "phone": hcp.phone,
                "recent_interactions": history
            })
            
        return json.dumps(results)
    except Exception as e:
        return f"Error searching HCP: {str(e)}"
    finally:
        db.close()

@tool
def summarize_interaction_tool(text: str) -> str:
    """
    Generates a professional pharmaceutical CRM summary from raw meeting notes or transcripts.
    """
    try:
        prompt = f"""
        You are a medical scribe and CRM content optimizer. Write a professional CRM summary of the following raw pharmaceutical sales meeting note. Use structured bullet points. Summarize key products, physician feedback, scientific points, and objections.

        Raw Notes:
        "{text}"
        """
        chat_completion = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=settings.GROQ_MODEL,
            temperature=0.3
        )
        summary = chat_completion.choices[0].message.content
        return summary
    except Exception as e:
        return f"Error generating summary: {str(e)}"

@tool
def generate_follow_up_tool(interaction_summary: str) -> str:
    """
    Analyzes an interaction summary and generates structured follow-up recommendations, next visit dates, and reminders.
    """
    try:
        prompt = f"""
        Analyze the following pharmaceutical CRM meeting summary and generate a structured JSON list of actionable follow-up items.
        Each follow-up item should contain:
        - description: what action is needed (e.g. deliver pricing brochures, send clinical trial pdf)
        - recommended_date: date by which action should be done (formatted as YYYY-MM-DD)
        - priority: High, Medium, or Low
        
        Summary:
        "{interaction_summary}"
        
        Return ONLY valid JSON. Example:
        [
          {{"description": "Send Clinical Study X", "recommended_date": "2026-07-23", "priority": "High"}}
        ]
        """
        chat_completion = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=settings.GROQ_MODEL,
            response_format={"type": "json_object"},
            temperature=0.2
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        return f"Error generating follow-ups: {str(e)}"

@tool
def product_recommendation_tool(specialization: str, topics_discussed: str) -> str:
    """
    Suggests relevant pharmaceutical products, educational booklets, and samples 
    based on the HCP's specialization and topics of discussion.
    """
    db = SessionLocal()
    try:
        # Retrieve all products
        products = db.query(Product).all()
        
        # Query LLM to match products based on inputs
        prod_list = [{"id": p.id, "name": p.name, "category": p.category, "description": p.description} for p in products]
        
        prompt = f"""
        Given the following list of pharmaceutical products:
        {json.dumps(prod_list)}
        
        Suggest the top 2 products that fit an HCP with specialization "{specialization}" who is discussing topics: "{topics_discussed}".
        Include a recommendation reason for each, and which educational materials/samples to distribute.
        Return the result as a JSON string with format:
        [
          {{"product_name": "Product A", "reason": "Fits specialization and topic", "materials": "Clinical pamphlet", "samples": "1 pack of 10mg tablets"}}
        ]
        """
        
        chat_completion = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=settings.GROQ_MODEL,
            response_format={"type": "json_object"},
            temperature=0.2
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        return f"Error generating product recommendations: {str(e)}"
    finally:
        db.close()

@tool
def schedule_visit_tool(hcp_id: int, days_from_now: int, time_str: str) -> str:
    """
    Schedules a follow-up meeting with an HCP, generates a calendar event reminder, and records scheduling details.
    """
    db = SessionLocal()
    try:
        hcp = db.query(HealthcareProfessional).filter(HealthcareProfessional.id == hcp_id).first()
        if not hcp:
            return f"Error: HCP ID {hcp_id} not found."
            
        visit_date = (datetime.now() + timedelta(days=days_from_now)).date()
        
        # Simulate generating a Calendar event link (Google Calendar syntax)
        event_title = f"Follow-up: {hcp.name} - CRM Visit"
        details = f"Follow-up visit regarding products discussed."
        start_time_iso = f"{visit_date.strftime('%Y%m%d')}T{time_str.replace(':', '')}00Z"
        end_time_iso = f"{visit_date.strftime('%Y%m%d')}T{(datetime.strptime(time_str, '%H:%M') + timedelta(hours=1)).strftime('%H%M')}00Z"
        
        calendar_link = f"https://calendar.google.com/calendar/render?action=TEMPLATE&text={event_title.replace(' ', '+')}&dates={start_time_iso}/{end_time_iso}&details={details.replace(' ', '+')}"
        
        return json.dumps({
            "status": "success",
            "message": f"Successfully scheduled next visit with {hcp.name} on {visit_date} at {time_str}.",
            "visit_date": str(visit_date),
            "visit_time": time_str,
            "calendar_link": calendar_link
        })
    except Exception as e:
        return f"Error scheduling visit: {str(e)}"
    finally:
        db.close()
