from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid

def generate_uuid():
    return str(uuid.uuid4())

def current_time():
    return datetime.now(timezone.utc).isoformat()

class SocialLinks(BaseModel):
    github: Optional[str] = ""
    portfolio: Optional[str] = ""
    twitter: Optional[str] = ""
    linkedin: Optional[str] = ""

class ExperienceItem(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    role: str
    company: str
    period: str
    description: str

class ProjectItem(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    title: str
    description: str
    role: str
    skills: List[str] = []
    link: Optional[str] = ""

class UserProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=generate_uuid)
    email: str
    name: str
    avatar: str
    headline: str
    bio: str
    location: str
    current_role: str
    skills: List[str] = []
    research_interests: List[str] = []
    learning_interests: List[str] = []
    career_goals: str
    collaboration_goals: str
    availability: str = "10-20 hrs/week"
    currently_building: str = ""
    looking_for: List[str] = []
    communities: List[str] = []
    achievements: List[str] = []
    social_links: SocialLinks = Field(default_factory=SocialLinks)
    experiences: List[ExperienceItem] = []
    featured_projects: List[ProjectItem] = []
    profile_strength: int = 85
    is_demo_user: bool = False
    preferred_language: str = "id"
    created_at: str = Field(default_factory=current_time)
    updated_at: str = Field(default_factory=current_time)

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    avatar: Optional[str] = None
    headline: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    current_role: Optional[str] = None
    skills: Optional[List[str]] = None
    research_interests: Optional[List[str]] = None
    learning_interests: Optional[List[str]] = None
    career_goals: Optional[str] = None
    collaboration_goals: Optional[str] = None
    availability: Optional[str] = None
    currently_building: Optional[str] = None
    looking_for: Optional[List[str]] = None
    social_links: Optional[SocialLinks] = None
    preferred_language: Optional[str] = None

class OnboardingRequest(BaseModel):
    target_role: str
    interests: List[str]
    currently_building: str
    skills: List[str]
    availability: str = "15-20 hrs/week"
    name: Optional[str] = "Faathir Azukhruf"
    bio: Optional[str] = None

class ProfileIntelligenceAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    user_id: str
    positioning_statement: str
    positioning_statement_id: Optional[str] = None
    strengths: List[str]
    skill_gaps: List[str]
    recommended_next_skills: List[str]
    recommended_projects: List[Dict[str, Any]]
    recommended_communities: List[Dict[str, Any]]
    recommended_people_ids: List[str]
    recommended_jobs_ids: List[str]
    overall_alignment_score: int
    analyzed_at: str = Field(default_factory=current_time)

class JobOpportunity(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=generate_uuid)
    company: str
    company_logo: Optional[str] = ""
    company_type: str = "AI Startup"
    title: str
    location: str
    workplace_type: str = "Remote"
    salary_range: str
    experience_level: str = "Mid - Senior"
    skills_required: List[str]
    description: str
    description_id: Optional[str] = None
    responsibilities: List[str] = []
    requirements: List[str] = []
    posted_at: str = "2 days ago"
    applications_count: int = 14
    tags: List[str] = []
    is_active: bool = True

class TailoredApplicationRequest(BaseModel):
    job_id: str
    user_id: str
    custom_notes: Optional[str] = ""
    language: str = "id"

class Community(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=generate_uuid)
    slug: str
    name: str
    tagline: str
    tagline_id: Optional[str] = None
    description: str
    description_id: Optional[str] = None
    avatar: str
    banner_gradient: str
    category: str
    member_count: int = 0
    members: List[str] = []
    created_at: str = Field(default_factory=current_time)

class DiscussionComment(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    author_id: str
    author_name: str
    author_avatar: str
    author_role: str
    content: str
    created_at: str = Field(default_factory=current_time)
    upvotes: int = 0
    upvoted_by: List[str] = []

class CommunityDiscussion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=generate_uuid)
    community_id: str
    author_id: str
    author_name: str
    author_avatar: str
    author_role: str
    title: str
    content: str
    tags: List[str] = []
    upvotes: int = 0
    upvoted_by: List[str] = []
    comments_count: int = 0
    comments: List[DiscussionComment] = []
    is_ai_answered: bool = False
    ai_answer: Optional[Dict[str, Any]] = None
    created_at: str = Field(default_factory=current_time)

class ProjectMember(BaseModel):
    user_id: str
    name: str
    avatar: str
    role: str
    joined_at: str = Field(default_factory=current_time)

class ProjectJoinRequest(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    user_id: str
    name: str
    avatar: str
    role: str
    pitch_message: str
    status: str = "pending"
    created_at: str = Field(default_factory=current_time)

class BuilderProject(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=generate_uuid)
    title: str
    tagline: str
    description: str
    description_id: Optional[str] = None
    creator_id: str
    creator_name: str
    creator_avatar: str
    creator_role: str
    category: str
    status: str = "Building"
    team_current: int = 1
    team_max: int = 4
    looking_for_roles: List[str] = []
    skills_needed: List[str] = []
    members: List[ProjectMember] = []
    join_requests: List[ProjectJoinRequest] = []
    repo_url: Optional[str] = ""
    demo_url: Optional[str] = ""
    created_at: str = Field(default_factory=current_time)

class ChatMessage(BaseModel):
    id: str = Field(default_factory=generate_uuid)
    sender: str
    content: str
    timestamp: str = Field(default_factory=current_time)
    structured_payload: Optional[Dict[str, Any]] = None

class ChatRequest(BaseModel):
    user_id: str
    message: str
    language: str = "id"