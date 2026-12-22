# uc97 change one
from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator
from typing import Annotated, Optional

TITLE_MAX_LENGTH = 200
DESCRIPTION_MAX_LENGTH = 2000

Title = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=TITLE_MAX_LENGTH),
]

class TodoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    title: str
    description: str
    completed: bool

class TodoCreate(BaseModel):
    title: Title
    description: Optional[str] = Field(default='', max_length=DESCRIPTION_MAX_LENGTH)

class TodoUpdate(BaseModel):
    title: Optional[Title] = None
    description: Optional[str] = Field(default=None, max_length=DESCRIPTION_MAX_LENGTH)
    completed: Optional[bool] = None

    @model_validator(mode='after')
    def require_at_least_one_field(self):
        if not self.model_fields_set:
            raise ValueError('At least one field must be provided')
        return self
