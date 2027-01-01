from typing import Literal
from pydantic import BaseModel, Field

Area = Literal["Pages", "Features", "Content", "Design", "Deadline", "Budget", "Hosting", "Definition of done"]
AREAS = list(Area.__args__)

class Point(BaseModel):
    area: Area
    status: Literal["Confirmed", "Unclear", "Missing", "Unverified"]
    text: str
    quote: str  # empty for Missing

class Analysis(BaseModel):  # what Gemini must return
    points: list[Point]
    questions: list[str]
    extras: list[str]  # things not requested
    risks: list[str]

class Update(BaseModel):
    index: int  # which open point the reply answers
    text: str
    quote: str

class Updates(BaseModel):
    updates: list[Update]

class AnalyseIn(BaseModel):
    message: str = Field(min_length=10, max_length=4000)

class MergeIn(BaseModel):
    reply: str = Field(min_length=2, max_length=4000)
    open_points: list[Point] = Field(max_length=40)
