"""
Request schema for the AI Blueprint Generation Engine.
"""

from enum import Enum

from pydantic import BaseModel, Field, field_validator


class ExperienceLevel(str, Enum):
    BEGINNER = "Beginner"
    INTERMEDIATE = "Intermediate"
    ADVANCED = "Advanced"


class BlueprintRequest(BaseModel):
    """Payload the client sends to /api/blueprint/generate."""

    idea: str = Field(
        ...,
        min_length=10,
        max_length=4000,
        description="Free-text description of the project idea.",
    )
    experience: ExperienceLevel = Field(
        ...,
        description="Self-reported experience level of the developer.",
    )
    preferred_stack: str = Field(
        ...,
        alias="preferredStack",
        min_length=1,
        max_length=200,
        description="Comma-separated or free-text preferred technologies (e.g. 'React, Firebase').",
    )
    project_type: str = Field(
        ...,
        alias="projectType",
        min_length=1,
        max_length=120,
        description="High level category of the project (e.g. 'Web app', 'Mobile app', 'API service').",
    )

    model_config = {
        "populate_by_name": True,
        "str_strip_whitespace": True,
    }

    @field_validator("idea")
    @classmethod
    def idea_must_have_content(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("idea must not be empty")
        return v
