import asyncio
from uuid import uuid4

import httpx
from api.routers.api.v1 import critters as critters_module
from api.routers.api.v1.critters import Critter, as_critter, fetch_critters
from fastapi.testclient import TestClient
from mistralai.vibe_agents.agents_client.api_models import AgentResponse, ListAgentsResponse


def make_agent(*, name: str = "researcher", active: bool = True, source: str = "workspace", default: bool = True) -> AgentResponse:
    return AgentResponse(
        agent_id=uuid4(),
        agent_name=name,
        workflow_name="project-workflow",
        deployment_name="project-deployment",
        source=source,
        is_active=active,
        managed=True,
        is_default=default,
    )


def test_as_critter_maps_worker_status() -> None:
    running = as_critter(make_agent(active=True))
    stopped = as_critter(make_agent(name="writer", active=False))

    assert running.name == "researcher"
    assert running.project == "project-workflow"
    assert running.status == "running"
    assert stopped.name == "writer"
    assert stopped.status == "stopped"


def test_fetch_critters_filters_and_paginates(monkeypatch) -> None:
    class FakeAgentsClient:
        def __init__(self, **kwargs) -> None:
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args) -> None:
            pass

        async def list_agents(self, *, limit: int, cursor: str | None = None) -> ListAgentsResponse:
            if cursor is None:
                return ListAgentsResponse(
                    items=[
                        make_agent(),
                        make_agent(name="builtin", source="builtin"),
                        make_agent(name="version", default=False),
                    ],
                    next_cursor="next",
                )
            return ListAgentsResponse(items=[make_agent(name="writer", active=False)], next_cursor=None)

    monkeypatch.setattr(critters_module, "AgentsClient", FakeAgentsClient)
    monkeypatch.setattr(critters_module, "mistral_app_token", lambda: "key")
    monkeypatch.setattr(critters_module, "mistral_api_url", lambda: "https://api.test")

    critters = asyncio.run(fetch_critters())

    assert [(critter.name, critter.status) for critter in critters] == [
        ("researcher", "running"),
        ("writer", "stopped"),
    ]


def test_list_critters_returns_agents(monkeypatch, client: TestClient) -> None:
    async def fake_fetch() -> list[Critter]:
        return [Critter(id="agent-1", name="researcher", project="project-workflow", status="running")]

    monkeypatch.setattr(critters_module, "mistral_credential_configured", lambda: True)
    monkeypatch.setattr(critters_module, "fetch_critters", fake_fetch)

    response = client.get("/api/v1/critters", headers={"x-apps-token": "test"})

    assert response.status_code == 200
    assert response.json() == {
        "agents": [{"id": "agent-1", "name": "researcher", "project": "project-workflow", "status": "running"}],
        "error": None,
    }


def test_list_critters_explains_missing_api_key(monkeypatch, client: TestClient) -> None:
    monkeypatch.setattr(critters_module, "mistral_credential_configured", lambda: False)

    response = client.get("/api/v1/critters", headers={"x-apps-token": "test"})

    assert response.status_code == 200
    assert response.json()["agents"] == []
    assert "MISTRAL_API_KEY" in response.json()["error"]


def test_list_critters_hides_api_errors(monkeypatch, client: TestClient) -> None:
    async def fake_fetch() -> list[Critter]:
        raise httpx.ConnectError("connection failed")

    monkeypatch.setattr(critters_module, "mistral_credential_configured", lambda: True)
    monkeypatch.setattr(critters_module, "fetch_critters", fake_fetch)

    response = client.get("/api/v1/critters", headers={"x-apps-token": "test"})

    assert response.status_code == 200
    assert response.json() == {
        "agents": [],
        "error": "Could not read agent worker statuses. Check your API key and connection.",
    }
