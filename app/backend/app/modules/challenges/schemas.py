"""Pydantic schemas for Challenges (EDT 1.3.3)."""

from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class RewardInput(BaseModel):
    """Reward declaration required when publishing a challenge."""

    reward_type: Literal["economica", "reconocimiento", "mixta"]
    amount_balboas: float = Field(ge=0.0, default=0.0)
    conditions: str = Field(min_length=5, max_length=1500)


class ChallengeCreateRequest(BaseModel):
    """Payload to publish an open innovation challenge."""

    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20, max_length=5000)
    requirements: str = Field(min_length=10, max_length=3000)
    evaluation_criteria: str = Field(min_length=10, max_length=3000)
    category: str = Field(default="Tecnología", max_length=80)
    deadline: datetime
    reward: RewardInput


class RewardSummary(BaseModel):
    """Reward public representation."""

    id: int
    reward_type: str
    amount_balboas: float
    conditions: str
    status: str
    external_delivery_note: str | None = None
    winner_proposal_id: int | None = None


class ChallengeResponse(BaseModel):
    """Public challenge representation."""

    id: int
    company_id: int
    company_name: str
    title: str
    description: str
    requirements: str
    evaluation_criteria: str
    category: str
    deadline: datetime
    status: str
    created_at: datetime
    reward: RewardSummary | None = None
