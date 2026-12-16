from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class UserProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    email: EmailStr | None = None
    organization_name: str | None = Field(default=None, min_length=2, max_length=160)


class AccountDeleteRequest(BaseModel):
    password: str = Field(min_length=1)
    confirm_permanent_deletion: bool = True


class ProjectCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    description: str = ""
    environment: str = "production"
    tags: list[str] = []
    primary_source_type: str | None = "website_url"
    primary_target: str | None = None


class ProjectUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = None
    environment: str | None = None
    tags: list[str] | None = None


class AuditCreateRequest(BaseModel):
    project_id: str
    environment: str = "production"
    sources: list[str]
    module_ids: list[str]
    target_url: str | None = None


class FindingStatusUpdate(BaseModel):
    status: str


class ReportCreateRequest(BaseModel):
    project_id: str
    audit_id: str
    report_type: str = "complete_enterprise"
