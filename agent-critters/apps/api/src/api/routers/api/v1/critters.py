import logging
from typing import Literal

import httpx
from fastapi import APIRouter
from mistralai.vibe_agents.agents_client import AgentsClient
from mistralai.vibe_agents.agents_client.api_models import AgentResponse
from mistralai.vibe_agents.agents_client.errors import AgentsAPIError
from pydantic import BaseModel, ValidationError
from utils.mistral import (
    MistralNotConfiguredError,
    mistral_api_url,
    mistral_app_token,
    mistral_credential_configured,
)

logger = logging.getLogger(__name__)
router = APIRouter()


class Critter(BaseModel):
    id: str
    name: str
    project: str
    status: Literal["running", "stopped"]


class CrittersResponse(BaseModel):
    agents: list[Critter]
    error: str | None = None


def as_critter(agent: AgentResponse) -> Critter:
    return Critter(
        id=str(agent.agent_id),
        name=agent.agent_name,
        project=agent.workflow_name or "Agent room",
        status="running" if agent.is_active else "stopped",
    )


async def fetch_critters() -> list[Critter]:
    critters: list[Critter] = []
    cursor: str | None = None
    async with AgentsClient(
        base_url=f"{mistral_api_url()}/v2/agents",
        api_key=mistral_app_token(),
    ) as client:
        while True:
            page = await client.list_agents(limit=200, cursor=cursor)
            critters.extend(
                as_critter(agent)
                for agent in page.items
                if agent.source == "workspace" and agent.is_default
            )
            if page.next_cursor is None:
                return critters
            cursor = page.next_cursor


@router.get("", operation_id="list_critters", summary="List agent worker statuses")
async def list_critters() -> CrittersResponse:
    if not mistral_credential_configured():
        return CrittersResponse(
            agents=[],
            error="Add MISTRAL_API_KEY to the app's local .env and restart.",
        )
    try:
        agents = await fetch_critters()
    except (AgentsAPIError, httpx.HTTPError, ValidationError, MistralNotConfiguredError) as error:
        logger.warning("Could not list agent worker statuses: %s", type(error).__name__)
        return CrittersResponse(
            agents=[],
            error="Could not read agent worker statuses. Check your API key and connection.",
        )
    return CrittersResponse(agents=agents)
