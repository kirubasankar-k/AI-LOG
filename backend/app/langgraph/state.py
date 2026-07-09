from typing import TypedDict, Annotated, Sequence, Optional, List
from langchain_core.messages import BaseMessage
import operator

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]
    extracted_entities: dict
    confidence_score: float
    intent: str
    selected_tool: Optional[str]
    tool_output: Optional[str]
    db_response: Optional[str]
    hcp_id: Optional[int]
