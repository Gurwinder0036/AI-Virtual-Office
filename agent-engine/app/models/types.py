"""Shared request/context/usage schemas matching the cross-service contract."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

Strategy = Literal[
    "local_first", "cloud_first", "cost_optimized", "performance_optimized", "manual"
]
Classification = Literal["public", "internal", "confidential"]


class ContractModel(BaseModel):
    model_config = ConfigDict(extra="ignore")


class ModelCandidate(ContractModel):
    id: int | None = None
    provider: str = "ollama"
    model_name: str = ""
    base_url: str | None = None
    api_key: str | None = None
    is_local: bool = False
    is_enabled: bool = True
    supports_tools: bool = True
    input_cost_per_1m: float = 0.0
    output_cost_per_1m: float = 0.0
    timeout_seconds: int = 120

    def safe_dict(self) -> dict[str, Any]:
        """Serializable view safe for HTTP responses (never includes raw api_key)."""
        data = self.model_dump(exclude={"api_key"})
        data["has_api_key"] = bool(self.api_key)
        return data


class RoutingContext(ContractModel):
    strategy: Strategy = "local_first"
    fallback_enabled: bool = True
    allow_cloud: bool = False
    allow_confidential_cloud: bool = False
    data_classification: Classification = "internal"
    manual_model_id: int | None = None


class AgentContext(ContractModel):
    id: int = 0
    employee_code: str = ""
    name: str = ""
    designation: str = ""
    department: str = ""
    department_id: int | None = None
    description: str = ""
    system_prompt: str = ""
    personality: dict[str, Any] = Field(default_factory=dict)
    skills: list[Any] = Field(default_factory=list)
    allowed_tools: list[str] = Field(default_factory=list)
    memory_config: dict[str, Any] = Field(default_factory=dict)
    memory: list[dict[str, Any]] = Field(default_factory=list)
    assigned_model: str | None = None
    preferred_model: str | None = None
    routing_policy: str | None = None
    allowed_cloud: bool = False
    runtime_state: str = "running"

    def skill_names(self) -> list[str]:
        names: list[str] = []
        for item in self.skills:
            if isinstance(item, str):
                names.append(item)
            elif isinstance(item, dict):
                value = item.get("name") or item.get("skill")
                if value:
                    names.append(str(value))
        return names


class TaskContext(ContractModel):
    id: int = 0
    title: str = ""
    description: str = ""
    instructions: str = ""
    deliverable_spec: str = ""
    priority: str = "medium"
    complexity: str = "medium"
    status: str = "IN_PROGRESS"
    project_id: int = 0
    metadata: dict[str, Any] = Field(default_factory=dict)
    approval_required: bool = False


class ProjectContext(ContractModel):
    id: int = 0
    name: str = ""
    description: str = ""
    objective: str = ""
    priority: str = "medium"
    deadline: str | None = None
    data_classification: Classification = "internal"
    allow_cloud: bool = False
    requires_approval: bool = True
    allow_confidential_cloud: bool = False


class ModelCallUsage(ContractModel):
    provider: str
    model_name: str
    is_local: bool = False
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    estimated_cost: float = 0.0
    latency_ms: int | None = None
    status: str = "success"
    error_message: str | None = None


class ChatMessage(ContractModel):
    role: str = "user"
    content: str = ""
    tool_calls: list[dict[str, Any]] = Field(default_factory=list)
    tool_call_id: str | None = None
    name: str | None = None

    def to_provider_dict(self) -> dict[str, Any]:
        out: dict[str, Any] = {"role": self.role, "content": self.content}
        if self.tool_call_id:
            out["tool_call_id"] = self.tool_call_id
        if self.name:
            out["name"] = self.name
        if self.tool_calls:
            out["tool_calls"] = self.tool_calls
        return out


class ChatResponse(ContractModel):
    content: str = ""
    tool_calls: list[dict[str, Any]] = Field(default_factory=list)
    usage: ModelCallUsage
    provider: str = ""
    model_name: str = ""


class RoutingDecision(ContractModel):
    selected: ModelCandidate | None = None
    fallback_chain: list[ModelCandidate] = Field(default_factory=list)
    reason: str = ""
    policy: str = "local_first"
    cloud_permitted: bool = False


class ExecutionRequest(ContractModel):
    execution_id: str
    session_uuid: str = ""
    session_id: int | None = None
    agent: AgentContext = Field(default_factory=AgentContext)
    task: TaskContext = Field(default_factory=TaskContext)
    project: ProjectContext = Field(default_factory=ProjectContext)
    peers: list[dict[str, Any]] = Field(default_factory=list)
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)
    workspace_root: str | None = None
    manager_agent_id: int | None = None


class PlanRequest(ContractModel):
    project: ProjectContext = Field(default_factory=ProjectContext)
    employees: list[dict[str, Any]] = Field(default_factory=list)
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)
    constraints: dict[str, Any] = Field(default_factory=dict)


class ReviewRequest(ContractModel):
    reviewer: AgentContext = Field(default_factory=AgentContext)
    task: TaskContext = Field(default_factory=TaskContext)
    project: ProjectContext = Field(default_factory=ProjectContext)
    deliverables: list[dict[str, Any]] = Field(default_factory=list)
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)


class ChatRequest(ContractModel):
    agent: AgentContext = Field(default_factory=AgentContext)
    project: ProjectContext | None = None
    messages: list[dict[str, Any]] = Field(default_factory=list)
    message: str = ""
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)


class ManagerReportRequest(ContractModel):
    project: ProjectContext = Field(default_factory=ProjectContext)
    completed_tasks: list[dict[str, Any]] = Field(default_factory=list)
    deliverables: list[dict[str, Any]] = Field(default_factory=list)
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)


class MeetingRunRequest(ContractModel):
    meeting_id: int = 0
    topic: str = ""
    project: ProjectContext | None = None
    participants: list[AgentContext] = Field(default_factory=list)
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)
    max_rounds: int = 1


class ProviderTestRequest(ContractModel):
    provider: str = "ollama"
    model_name: str | None = None
    base_url: str | None = None
    api_key: str | None = None
    timeout_seconds: int = 30
    probe_generation: bool = False


class RoutePreviewRequest(ContractModel):
    complexity: str = "medium"
    employee_preference: str | None = None
    model_candidates: list[ModelCandidate] = Field(default_factory=list)
    routing: RoutingContext = Field(default_factory=RoutingContext)
