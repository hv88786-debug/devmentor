"""
Response schema for the AI Blueprint Generation Engine.

The shape here intentionally mirrors what the DevMentor frontend
(Blueprint Result / Path Tracker / Export Center screens) already
renders, so the LLM output can be handed to the client with no
remapping on either side.
"""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class Overview(BaseModel):
    summary: str
    estimated_time: str = Field(alias="estimatedTime")
    difficulty: str
    complexity: str
    recommended_stack: list[str] = Field(alias="recommendedStack")
    expected_outcome: str = Field(alias="expectedOutcome")

    model_config = {"populate_by_name": True}


class TechStackItem(BaseModel):
    id: str
    label: str
    role: str


class ArchitectureLayer(BaseModel):
    title: str
    body: str


class Architecture(BaseModel):
    layers: list[ArchitectureLayer]


class FolderNode(BaseModel):
    name: str
    file: bool = False
    children: Optional[list["FolderNode"]] = None


FolderNode.model_rebuild()


class DatabaseTable(BaseModel):
    name: str
    fields: list[str]
    relation: str


class Database(BaseModel):
    tables: list[DatabaseTable]


class ApiEndpoint(BaseModel):
    method: str
    path: str
    description: str


class FrontendPage(BaseModel):
    path: str
    desc: str


class Frontend(BaseModel):
    pages: list[FrontendPage]
    components: list[str]
    protected_routes: list[str] = Field(alias="protectedRoutes")
    state_management: str = Field(alias="stateManagement")

    model_config = {"populate_by_name": True}


class Role(BaseModel):
    role: str
    access: str


class Authentication(BaseModel):
    login_flow: list[str] = Field(alias="loginFlow")
    jwt: str
    roles: list[Role]

    model_config = {"populate_by_name": True}


class DeployTarget(BaseModel):
    title: str
    body: str


class EnvVar(BaseModel):
    name: str
    desc: str


class Deployment(BaseModel):
    targets: list[DeployTarget]
    env_vars: list[EnvVar] = Field(alias="envVars")

    model_config = {"populate_by_name": True}


class PathStep(BaseModel):
    id: str
    label: str
    status: str  # "done" | "current" | "todo"
    time: str
    difficulty: str
    tasks: list[str]
    mistakes: list[str]
    tips: list[str]


class BlueprintResponse(BaseModel):
    overview: Overview
    tech_stack: list[TechStackItem] = Field(alias="techStack")
    architecture: Architecture
    folder_structure: FolderNode = Field(alias="folderStructure")
    database: Database
    apis: list[ApiEndpoint]
    frontend: Frontend
    authentication: Authentication
    security: list[str]
    deployment: Deployment
    path_tracker: list[PathStep] = Field(alias="pathTracker")

    model_config = {"populate_by_name": True}
