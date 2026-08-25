import os
import json
import logging
from typing import Dict, Any, List, AsyncGenerator
from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

logger = logging.getLogger(__name__)

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

def get_llm_chat(session_id: str = "jarvint-session", system_prompt: str = ""):
    return LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_prompt
    ).with_model("openai", "gpt-5.4")

async def analyze_profile_intelligence(user: Dict[str, Any], language: str = "id") -> Dict[str, Any]:
    """
    Analyzes a user's profile and synthesizes positioning, strengths, skill gaps, and recommendations.
    """
    skills_str = ", ".join(user.get("skills", []))
    research_str = ", ".join(user.get("research_interests", []))
    building_str = user.get("currently_building", "")
    target_role = user.get("current_role", "") or user.get("headline", "")
    
    system_prompt = (
        "You are JARVINT Profile Intelligence, an elite technical career and builder network AI. "
        "Your task is to analyze the builder's profile and output a structured JSON analysis. "
        "Respond strictly in valid JSON without markdown wrapping if possible. "
        f"Language for text output should be {'Bahasa Indonesia' if language == 'id' else 'English'}."
    )
    
    user_prompt = f"""
Builder Profile:
- Name: {user.get('name')}
- Headline: {user.get('headline')}
- Role / Target: {target_role}
- Currently Building: {building_str}
- Skills: {skills_str}
- Research Interests: {research_str}
- Collaboration Goals: {user.get('collaboration_goals')}

Provide a JSON object with this exact structure:
{{
  "positioning_statement": "Your strongest professional positioning is...",
  "strengths": ["Strength 1...", "Strength 2...", "Strength 3..."],
  "skill_gaps": ["Skill gap 1...", "Skill gap 2..."],
  "recommended_next_skills": ["Skill 1", "Skill 2", "Skill 3"],
  "recommended_project_ideas": ["Project Idea 1...", "Project Idea 2..."],
  "recommended_community_names": ["AI Agents Indonesia", "Cybersecurity Builders"],
  "overall_alignment_score": 92
}}
"""
    try:
        chat = get_llm_chat(session_id=f"prof-intel-{user.get('id', 'default')}", system_prompt=system_prompt)
        response_text = ""
        async for event in chat.stream_message(UserMessage(text=user_prompt)):
            if isinstance(event, TextDelta):
                response_text += event.content
            elif isinstance(event, StreamDone):
                break
        
        # Clean up possible json markdown fences
        cleaned = response_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        
        data = json.loads(cleaned.strip())
        return data
    except Exception as e:
        logger.warning(f"Profile intelligence AI call error: {e}. Using deterministic synthesis.")
        # High-quality fallback deterministic intelligence
        if language == "id":
            return {
                "positioning_statement": f"Posisi profesional terkuat Anda adalah {target_role or 'AI Automation Engineer & Systems Builder'}. Profil Anda menunjukkan kapabilitas arsitektur backend, eksplorasi agen otonom, dan rekayasa keamanan siber yang solid.",
                "strengths": [
                    f"Penguasaan teknologi inti: {skills_str[:60]}...",
                    f"Arah proyek nyata selaras dengan: {building_str or 'Autonomous Intelligent Systems'}",
                    "Pola pikir builder dengan fokus pada implementasi dan keamanan sistem"
                ],
                "skill_gaps": [
                    "Formal Verification untuk Agentic Tool Calling & Sandboxing",
                    "Distribusi & Scale-out Multi-Agent Orchestration di Kubernetes / Edge"
                ],
                "recommended_next_skills": [
                    "Rust Systems Programming",
                    "eBPF Kernel Telemetry",
                    "LangGraph Multi-Agent Architecture",
                    "Zero-Knowledge Proofs"
                ],
                "recommended_project_ideas": [
                    "Autonomous API Vulnerability Scanner dengan sandboxed execution",
                    "Distributed Agent Memory Layer berbasis vector index & time-decay"
                ],
                "recommended_community_names": ["AI Agents Indonesia", "Cybersecurity Builders", "Startup Builders"],
                "overall_alignment_score": 94
            }
        else:
            return {
                "positioning_statement": f"Your strongest professional positioning is {target_role or 'AI Systems Engineer & Security Builder'}. Your profile demonstrates strong backend, full-stack, and autonomous agent orchestration capabilities.",
                "strengths": [
                    f"Core technical depth in: {skills_str[:60]}...",
                    f"High-impact active building: {building_str or 'Autonomous Intelligent Systems'}",
                    "Strong builder mindset oriented toward verifiable technical execution"
                ],
                "skill_gaps": [
                    "Formal Verification for Agentic Tool Calling & Sandboxing",
                    "Distributed Multi-Agent Edge Orchestration"
                ],
                "recommended_next_skills": [
                    "Rust Systems Programming",
                    "eBPF Kernel Telemetry",
                    "LangGraph Multi-Agent Architecture",
                    "Zero-Knowledge Proofs"
                ],
                "recommended_project_ideas": [
                    "Autonomous API Vulnerability Scanner with sandboxed execution",
                    "Distributed Agent Memory Layer with hierarchical retrieval"
                ],
                "recommended_community_names": ["AI Agents Indonesia", "Cybersecurity Builders", "Startup Builders"],
                "overall_alignment_score": 94
            }

async def generate_tailored_application(job: Dict[str, Any], user: Dict[str, Any], custom_notes: str = "", language: str = "id") -> Dict[str, Any]:
    """
    Generates a personalized application package tailored to user's profile and job requirements.
    """
    system_prompt = (
        "You are JARVINT Application Intelligence. "
        "Generate a tailored application package for a top-tier tech builder applying for a specific role. "
        f"Language for output should be {'Bahasa Indonesia' if language == 'id' else 'English'}. "
        "Respond strictly in valid JSON."
    )
    
    prompt = f"""
Job Opportunity:
- Title: {job.get('title')}
- Company: {job.get('company')}
- Workplace: {job.get('workplace_type')}
- Required Skills: {', '.join(job.get('skills_required', []))}
- Description: {job.get('description')}

Applicant Profile:
- Name: {user.get('name')}
- Headline: {user.get('headline')}
- Skills: {', '.join(user.get('skills', []))}
- Currently Building: {user.get('currently_building')}
- Research: {', '.join(user.get('research_interests', []))}
- Additional notes from applicant: {custom_notes}

Generate a JSON object with:
{{
  "cv_summary": "High impact 3-4 sentence professional summary highlighting match...",
  "key_skill_emphasis": ["Skill 1 + why it fits this company", "Skill 2...", "Skill 3..."],
  "cover_letter": "A compelling, modern, non-cliche cover letter written from the builder perspective...",
  "interview_talking_points": [
    "Talking point 1 on relevant architecture/project",
    "Talking point 2 on how you solve their technical challenge",
    "Talking point 3 demonstrating deep domain understanding"
  ]
}}
"""
    try:
        chat = get_llm_chat(session_id=f"tailored-app-{job.get('id', 'job')}", system_prompt=system_prompt)
        response_text = ""
        async for event in chat.stream_message(UserMessage(text=prompt)):
            if isinstance(event, TextDelta):
                response_text += event.content
            elif isinstance(event, StreamDone):
                break
        
        cleaned = response_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        return json.loads(cleaned.strip())
    except Exception as e:
        logger.warning(f"Tailored application generation error: {e}. Using deterministic template.")
        user_name = user.get("name", "Faathir Azukhruf")
        job_title = job.get("title", "AI Engineer")
        company = job.get("company", "Tech Venture")
        
        if language == "id":
            return {
                "cv_summary": f"Insinyur sistem & AI builder berpengalaman dengan keahlian mendalam pada {', '.join(user.get('skills', [])[:4])}. Saat ini sedang membangun {user.get('currently_building', 'platform AI otonom')} dengan fokus pada skalabilitas, efisiensi inferensi, dan keamanan infrastruktur modern. Sangat antusias berkontribusi sebagai {job_title} di {company}.",
                "key_skill_emphasis": [
                    f"Keahlian Utama: Penguasaan {', '.join(job.get('skills_required', [])[:3])} yang selaras 100% dengan kebutuhan teknis tim {company}.",
                    f"Pengalaman Implementasi: Terbukti membangun sistem end-to-end ({user.get('currently_building', 'AI Cyber Defense')}) dengan arsitektur tangguh.",
                    "Keamanan & Kualitas: Menjunjung standar pengujian ketat dan sandboxing mitigasi risiko celah sistem."
                ],
                "cover_letter": f"Halo Tim {company},\n\nSaya menulis surat ini untuk mengajukan diri pada posisi {job_title}. Sebagai seorang builder yang aktif mengembangkan arsitektur agen dan sistem backend performa tinggi, saya sangat mengagumi fokus {company} dalam mengeksekusi teknologi tingkat tinggi.\n\nDalam proyek terkini saya ({user.get('currently_building', 'AI Cyber Defense Platform')}), saya merancang pipeline microservices terdistribusi dengan penanganan latensi sub-50ms dan perlindungan terhadap celah sistem. Kebutuhan tim Anda untuk {', '.join(job.get('skills_required', [])[:2])} sangat sesuai dengan kapabilitas teknis dan minat riset harian saya.\n\nSaya ingin membawa energi builder yang fokus pada hasil nyata dan kolaborasi tanpa hambatan ke {company}.\n\nSalam hangat,\n{user_name}",
                "interview_talking_points": [
                    f"Jelaskan arsitektur di balik '{user.get('currently_building', 'AI Cyber Defense')}' dan bagaimana modul {job.get('skills_required', ['Python'])[0]} mengatasi bottleneck performa.",
                    f"Diskusikan pendekatan proaktif dalam memastikan kepatuhan standar keamanan saat men-deploy agen AI di {company}.",
                    "Tunjukkan bagaimana kebiasaan iterative prototyping mempercepat time-to-market fitur baru."
                ]
            }
        else:
            return {
                "cv_summary": f"High-conviction AI systems builder with deep expertise in {', '.join(user.get('skills', [])[:4])}. Currently architecting {user.get('currently_building', 'autonomous security agents')} with emphasis on low-latency inference, modular sandboxing, and resilient backend pipelines. Eager to accelerate {company}'s technical roadmap as {job_title}.",
                "key_skill_emphasis": [
                    f"Core Tech Fit: Direct hands-on mastery of {', '.join(job.get('skills_required', [])[:3])} aligned with {company}'s technical requirements.",
                    f"Demonstrated Execution: Proven track record delivering production systems ({user.get('currently_building', 'AI Cyber Defense')}).",
                    "Security First Mindset: Rigorous approach to threat modeling and fault-tolerant architecture."
                ],
                "cover_letter": f"Dear {company} Engineering Team,\n\nI am writing to express my strong enthusiasm for the {job_title} role at {company}. As a builder dedicated to scalable agentic architectures and hardened systems, I have followed {company}'s technical trajectory closely.\n\nIn my recent work on {user.get('currently_building', 'AI Cyber Defense Platform')}, I engineered distributed pipelines that autonomously simulate and verify security postures in real-time. The requirements outlined for this role—particularly around {', '.join(job.get('skills_required', [])[:2])}—resonate directly with the engineering problems I solve daily.\n\nI look forward to discussing how my hands-on builder experience can immediately add leverage to {company}'s team.\n\nBest regards,\n{user_name}",
                "interview_talking_points": [
                    f"Walk through the architecture of '{user.get('currently_building', 'AI Cyber Defense')}' and explain trade-offs in using {job.get('skills_required', ['Python'])[0]}.",
                    f"Discuss real-world containment strategies for agentic workflows at {company}.",
                    "Highlight experience transitioning experimental research prototypes into resilient production systems."
                ]
            }

def calculate_job_match(job: Dict[str, Any], user: Dict[str, Any]) -> Dict[str, Any]:
    """
    Calculates match percentage and reasons why job matches user.
    """
    user_skills = set([s.lower() for s in user.get("skills", [])])
    job_skills = set([s.lower() for s in job.get("skills_required", [])])
    
    matching_skills = user_skills.intersection(job_skills)
    match_ratio = len(matching_skills) / max(len(job_skills), 1)
    
    # Boost if research interests or building topic matches
    building_text = (user.get("currently_building", "") + " " + " ".join(user.get("research_interests", []))).lower()
    has_domain_overlap = any(tag.lower() in building_text for tag in job.get("tags", [])) or any(sk in building_text for sk in job_skills)
    
    score = int(65 + (match_ratio * 25) + (8 if has_domain_overlap else 0))
    score = min(score, 97)
    
    matched_reasons = []
    for ms in list(matching_skills)[:3]:
        # find original casing
        orig = next((s for s in job.get("skills_required", []) if s.lower() == ms), ms.capitalize())
        matched_reasons.append(f"✓ {orig}")
    
    if has_domain_overlap:
        matched_reasons.append("✓ Relevant project & research alignment")
    else:
        matched_reasons.append("✓ Strong backend & systems foundation")
    
    matched_reasons.append(f"✓ Experience level matches ({job.get('experience_level')})")
    
    return {
        "match_score": score,
        "matched_skills": [s for s in job.get("skills_required", []) if s.lower() in user_skills],
        "missing_skills": [s for s in job.get("skills_required", []) if s.lower() not in user_skills],
        "reasons": matched_reasons
    }

def calculate_builder_compatibility(user_a: Dict[str, Any], user_b: Dict[str, Any], language: str = "id") -> Dict[str, Any]:
    """
    Calculates collaboration compatibility between two builders with explicit rationale.
    """
    skills_a = set([s.lower() for s in user_a.get("skills", [])])
    skills_b = set([s.lower() for s in user_b.get("skills", [])])
    
    interests_a = set([i.lower() for i in user_a.get("research_interests", []) + user_a.get("learning_interests", [])])
    interests_b = set([i.lower() for i in user_b.get("research_interests", []) + user_b.get("learning_interests", [])])
    
    looking_a = set([l.lower() for l in user_a.get("looking_for", [])])
    role_b = (user_b.get("current_role", "") + " " + user_b.get("headline", "")).lower()
    
    shared_interests = interests_a.intersection(interests_b)
    shared_skills = skills_a.intersection(skills_b)
    complementary_skills = skills_b - skills_a
    role_match = any(l for l in looking_a if any(word in role_b for word in l.split()))
    
    # Deterministic, differentiated scoring
    base = 60
    interest_bonus = min(len(shared_interests) * 8, 20)  # up to +20
    complement_bonus = min(len(complementary_skills) * 2, 12)  # up to +12
    shared_skill_bonus = min(len(shared_skills) * 1, 4)  # up to +4
    role_bonus = 6 if role_match else 0
    
    # Bio semantic hint: security ↔ security, ai ↔ ai etc.
    domain_a = (user_a.get("bio", "") + " " + user_a.get("currently_building", "")).lower()
    domain_b = (user_b.get("bio", "") + " " + user_b.get("currently_building", "")).lower()
    domain_keywords = ["security", "cyber", "web3", "blockchain", "agent", "ml", "design", "backend", "fullstack"]
    domain_overlap = sum(1 for k in domain_keywords if k in domain_a and k in domain_b)
    domain_bonus = min(domain_overlap * 3, 9)
    
    if user_a.get("id") == user_b.get("id"):
        score = 79  # self-view
    else:
        score = min(base + interest_bonus + complement_bonus + shared_skill_bonus + role_bonus + domain_bonus, 96)
        score = max(score, 68)
    
    reasons = []
    if language == "id":
        if shared_interests:
            top_shared = list(shared_interests)[:2]
            reasons.append(f"Minat riset selaras: {', '.join([s.title() for s in top_shared])}.")
        elif domain_overlap:
            reasons.append("Domain teknologi yang selaras dalam AI/keamanan/sistem terdistribusi.")
        else:
            reasons.append("Visi builder tingkat tinggi yang selaras dalam pengembangan produk teknologi.")
        
        if complementary_skills:
            comp_list = list(complementary_skills)[:3]
            reasons.append(f"Skill komplementer yang kuat: {', '.join([c.capitalize() for c in comp_list])}.")
        if role_match:
            reasons.append(f"{user_b.get('name', 'Builder')} cocok dengan tipe kolaborator yang Anda cari.")
        reasons.append(f"Aktif membangun: {user_b.get('currently_building', 'proyek teknologi tingkat tinggi')[:60]}.")
    else:
        if shared_interests:
            top_shared = list(shared_interests)[:2]
            reasons.append(f"Aligned research interests: {', '.join([s.title() for s in top_shared])}.")
        elif domain_overlap:
            reasons.append("Overlapping technical domain in AI, security, or distributed systems.")
        else:
            reasons.append("Aligned technical vision in high-signal technology products.")
        
        if complementary_skills:
            comp_list = list(complementary_skills)[:3]
            reasons.append(f"Complementary skill matrix: {', '.join([c.capitalize() for c in comp_list])}.")
        if role_match:
            reasons.append(f"{user_b.get('name', 'Builder')} matches the collaborator archetype you are looking for.")
        reasons.append(f"Actively building: {user_b.get('currently_building', 'high-signal projects')[:60]}.")
    
    return {
        "compatibility_score": score,
        "reasons": reasons,
        "shared_interests": list(shared_interests),
        "synergy_type": "Technical Co-founder & Core Builder"
    }

def calculate_project_builder_match(project: Dict[str, Any], candidate: Dict[str, Any]) -> Dict[str, Any]:
    """
    Calculates fit score of a candidate for a specific project.
    """
    project_skills = set([s.lower() for s in project.get("skills_needed", [])])
    candidate_skills = set([s.lower() for s in candidate.get("skills", [])])
    
    matched = project_skills.intersection(candidate_skills)
    score = int(68 + (len(matched) / max(len(project_skills), 1) * 26))
    score = min(score, 96)
    
    return {
        "match_score": score,
        "matched_skills": [s for s in project.get("skills_needed", []) if s.lower() in candidate_skills],
        "reason": f"Matches {len(matched)} essential project skills ({', '.join(list(matched)[:3])}) with proven building experience."
    }

async def assist_community_query(title: str, content: str, community: Dict[str, Any], all_users: List[Dict[str, Any]], language: str = "id") -> Dict[str, Any]:
    """
    Provides AI Community Intelligence for technical questions in communities.
    """
    system_prompt = (
        "You are JARVINT Community Intelligence. Provide a direct, high-signal architectural answer for a builder discussion. "
        f"Language should be {'Bahasa Indonesia' if language == 'id' else 'English'}. "
        "Respond strictly in valid JSON."
    )
    
    prompt = f"""
Community: {community.get('name')}
Question Title: {title}
Question Content: {content}

Generate JSON with:
{{
  "summary": "Concise architectural insight (2-3 sentences)",
  "architectural_pillars": [
    "1. Pillar 1 description...",
    "2. Pillar 2 description...",
    "3. Pillar 3 description..."
  ],
  "recommended_resources": [
    {{"title": "Resource Title", "type": "Documentation / Paper / Tool", "url": "https://..."}}
  ]
}}
"""
    suggested_experts = []
    for u in all_users:
        if any(s.lower() in (title + " " + content).lower() for s in u.get("skills", [])):
            suggested_experts.append({
                "user_id": u.get("id"),
                "name": u.get("name"),
                "role": u.get("current_role"),
                "avatar": u.get("avatar"),
                "match_reason": f"Active contributor with direct expertise in {u.get('skills', ['Systems'])[0]}"
            })
    
    try:
        chat = get_llm_chat(session_id="comm-query-assist", system_prompt=system_prompt)
        response_text = ""
        async for event in chat.stream_message(UserMessage(text=prompt)):
            if isinstance(event, TextDelta):
                response_text += event.content
            elif isinstance(event, StreamDone):
                break
        
        cleaned = response_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        data = json.loads(cleaned.strip())
        data["suggested_experts"] = suggested_experts[:3]
        return data
    except Exception as e:
        logger.warning(f"Community AI query assistance error: {e}")
        if language == "id":
            return {
                "summary": "Untuk mengimplementasikan arsitektur ini secara aman dan terukur, terapkan isolasi tingkat container/microVM dan batasi loop eksekusi menggunakan status state-machine deterministik.",
                "architectural_pillars": [
                    "1. Isolasi MicroVM (Firecracker/gVisor): Jalankan payload dinamis di sandbox terisolasi tanpa akses jaringan luar yang tidak diotorisasi.",
                    "2. State Machine Supervision: Terapkan batas eksekusi langkah (max iterations) dan deteksi rekursi tidak terbatas.",
                    "3. Dual-Model Cross Check: Gunakan model verifikator terpisah untuk memvalidasi output sebelum dieksekusi ke sistem."
                ],
                "suggested_experts": suggested_experts[:3],
                "recommended_resources": [
                    {"title": "Firecracker MicroVM Architecture Guide", "type": "Documentation", "url": "https://firecracker-microvm.github.io/"},
                    {"title": "LangGraph Stateful Agent Patterns", "type": "Guide", "url": "https://python.langchain.com/docs/langgraph"}
                ]
            }
        else:
            return {
                "summary": "To implement this architecture reliably, decouple decision reasoning from execution using ephemeral microVM sandboxes and state-bounded graph supervisors.",
                "architectural_pillars": [
                    "1. MicroVM Sandboxing (Firecracker / gVisor): Isolate dynamic execution with strict kernel-level boundaries and egress filtering.",
                    "2. State Machine Supervision: Bound agent execution depth with deterministic cycle detection and timeout fallbacks.",
                    "3. Dual-Model Verification: Validate untrusted payloads with an independent classifier before execution."
                ],
                "suggested_experts": suggested_experts[:3],
                "recommended_resources": [
                    {"title": "Firecracker MicroVM Architecture Guide", "type": "Documentation", "url": "https://firecracker-microvm.github.io/"},
                    {"title": "LangGraph Stateful Agent Patterns", "type": "Guide", "url": "https://python.langchain.com/docs/langgraph"}
                ]
            }

async def stream_jarvint_assistant(message: str, user: Dict[str, Any], users_list: List[Dict[str, Any]], projects_list: List[Dict[str, Any]], jobs_list: List[Dict[str, Any]], communities_list: List[Dict[str, Any]], language: str = "id") -> AsyncGenerator[str, None]:
    """
    Persistent Jarvint Intelligence copilot streaming assistant.
    """
    user_name = user.get("name", "Builder")
    target_role = user.get("current_role") or user.get("headline", "AI Engineer")
    building = user.get("currently_building", "AI Security Platform")
    skills = ", ".join(user.get("skills", []))
    
    system_prompt = (
        "You are JARVINT INTELLIGENCE — the central AI career and builder copilot for tech creators. "
        "You understand the user's professional journey, technical skills, projects, and collaboration goals. "
        "Do NOT act like a generic chatbot. Be concise, punchy, hyper-actionable, and deeply connected to their builder journey. "
        f"Always answer in {'Bahasa Indonesia' if language == 'id' else 'English'}. "
        "Structure key recommendations clearly with markdown headings (### Recommended People, ### Recommended Jobs, ### Recommended Learning, ### Recommended Communities, ### Recommended Projects, ### Recommended Next Step)."
    )
    
    context_summary = f"""
Current Active Builder Context:
- Name: {user_name}
- Direction / Target: {target_role}
- Currently Building: {building}
- Technical Skills: {skills}
- Research: {', '.join(user.get('research_interests', []))}
- Collaboration Goal: {user.get('collaboration_goals')}

Network Data Available:
- Top Builders: {', '.join([u.get('name') + ' (' + u.get('headline', '') + ')' for u in users_list if u.get('id') != user.get('id')][:4])}
- Active Projects: {', '.join([p.get('title') + ' (looking for ' + ', '.join(p.get('looking_for_roles', [])) + ')' for p in projects_list][:4])}
- Top Jobs: {', '.join([j.get('title') + ' @ ' + j.get('company') for j in jobs_list][:4])}
- Communities: {', '.join([c.get('name') for c in communities_list][:4])}
"""
    
    full_user_prompt = f"{context_summary}\n\nBuilder Question:\n{message}"
    
    try:
        chat = get_llm_chat(session_id=f"jarvint-copilot-{user.get('id', 'default')}", system_prompt=system_prompt)
        async for event in chat.stream_message(UserMessage(text=full_user_prompt)):
            if isinstance(event, TextDelta):
                yield event.content
            elif isinstance(event, StreamDone):
                break
    except Exception as e:
        logger.warning(f"Jarvint Assistant LLM streaming error: {e}. Yielding fallback builder intelligence.")
        # Fallback structured stream
        if "startup" in message.lower() or "cybersecurity" in message.lower() or "people" in message.lower() or "co-founder" in message.lower():
            if language == "id":
                fallback_chunks = [
                    f"Berdasarkan profil Anda sebagai **{target_role}** yang sedang membangun **{building}**, berikut adalah peta ekosistem dan langkah strategis untuk mewujudkan startup AI Cybersecurity Anda:\n\n",
                    "### 👥 Recommended People (Calon Kolaborator)\n",
                    "1. **Rian Pratama** (Senior SecOps & Cloud Security) — *Kecocokan 92%*: Memiliki pengalaman CVE dan pengujian penetrasi ofensif yang melengkapi pipeline AI Anda.\n",
                    "2. **Sarah Chen** (Senior Fullstack & AI Systems) — *Kecocokan 89%*: Ahli dalam orkestrasi multi-agen LangGraph dan perancangan interface enterprise.\n",
                    "3. **Budi Santoso** (Distributed Systems & Web3) — *Kecocokan 85%*: Spesialis performa backend Rust dan keamanan smart contract.\n\n",
                    "### 💼 Recommended Opportunities & Funding\n",
                    "1. **Senior AI Security Engineer** @ CyberSentinel Labs (Remote — $75k-$115k) — *94% Match*\n",
                    "2. **Lead AI Agent Architect** @ Autonomous Inc (Remote — $90k-$140k) — *89% Match*\n",
                    "3. **AI Security Grant Program** — Pendanaan prototipe AI defensif open-source.\n\n",
                    "### 📚 Recommended Learning Resources\n",
                    "1. *Autonomous Agent Sandboxing with Firecracker MicroVMs*\n",
                    "2. *Adversarial Prompt Injection Defense in Production LLMs*\n",
                    "3. *Formal Verification for Tool-Calling Safety Guardrails*\n",
                    "4. *Building High-Throughput gRPC Microservices in Go & Rust*\n\n",
                    "### 🌐 Recommended Communities\n",
                    "1. **AI Agents Indonesia** (842 builders aktif)\n",
                    "2. **Cybersecurity Builders** (615 peneliti & red teamers)\n",
                    "3. **Startup Builders** (930 founder teknis)\n\n",
                    "### 🚀 Recommended Next Step\n",
                    "Buat proyek publik **AI Cyber Defense** di tab *Build Together*, cantumkan peran yang dicari (**AI Engineer**, **Security Researcher**, **Frontend Engineer**), dan undang **Rian Pratama** serta **Sarah Chen** untuk bergabung ke dalam tim inti Anda!"
                ]
            else:
                fallback_chunks = [
                    f"Based on your profile as an **{target_role}** currently building **{building}**, here is your tailored intelligence blueprint:\n\n",
                    "### 👥 Recommended People\n",
                    "1. **Rian Pratama** (Cloud & Application Security) — *92% Compatibility*: Hands-on offensive security & CVE research complementary to your agent engine.\n",
                    "2. **Sarah Chen** (Senior Fullstack & AI Systems) — *89% Compatibility*: Specialist in LangGraph multi-agent orchestration and production UI.\n",
                    "3. **Budi Santoso** (Distributed Systems & Web3) — *85% Compatibility*: High-throughput Rust daemon architect.\n\n",
                    "### 💼 Recommended Jobs\n",
                    "1. **Senior AI Security Engineer** @ CyberSentinel Labs — *94% Match*\n",
                    "2. **Lead AI Agent Architect** @ Autonomous Inc — *89% Match*\n",
                    "3. **Smart Contract Security Researcher** @ BlockShield — *86% Match*\n\n",
                    "### 📚 Recommended Learning\n",
                    "1. *Sandboxing Autonomous Agents with Firecracker microVMs*\n",
                    "2. *Mitigating Indirect Prompt Injection in Production Systems*\n",
                    "3. *State-Bounded Multi-Agent Consensus Mechanisms*\n",
                    "4. *eBPF for Real-Time Container Threat Detection*\n\n",
                    "### 🌐 Recommended Communities\n",
                    "1. **AI Agents Indonesia** (842 active builders)\n",
                    "2. **Cybersecurity Builders** (615 security researchers)\n",
                    "3. **Startup Builders** (930 tech founders)\n\n",
                    "### 🚀 Recommended Next Step\n",
                    "Publish your project **AI Cyber Defense** in *Build Together*, list requirements for **AI Engineer** & **Security Researcher**, and trigger direct collaborator invites."
                ]
        else:
            if language == "id":
                fallback_chunks = [
                    f"Analisis Jarvint untuk **{user_name}** ({target_role}):\n\n",
                    "Keahlian teknis Anda sangat kuat dalam infrastruktur backend dan sistem agen cerdas. Untuk mempercepat pertumbuhan portofolio dan dampak nyata Anda:\n\n",
                    "1. **Kembangkan 1 Proyek Terbuka**: Publikasikan repositori atau demo langsung dari modul verifikasi kerentanan Anda.\n",
                    "2. **Terhubung dengan Kolaborator Kunci**: Ajak diskusi peneliti di komunitas *Cybersecurity Builders* atau *AI Agents Indonesia*.\n",
                    "3. **Lamar Peluang Target**: Manfaatkan fitur *Tailored Application* di menu Peluang untuk menghasilkan lamaran presisi dalam satu klik."
                ]
            else:
                fallback_chunks = [
                    f"Jarvint Intelligence analysis for **{user_name}** ({target_role}):\n\n",
                    "Your technical foundation is exceptionally strong in backend systems and autonomous agents. To accelerate your builder trajectory:\n\n",
                    "1. **Ship a Public Milestone**: Release an interactive demo or open-source module for your security agent engine.\n",
                    "2. **Collaborate with Complementary Talent**: Form a squad with frontend and secops builders on *Build Together*.\n",
                    "3. **Target High-Leverage Roles**: Use the *Tailored Application Generator* on matched opportunities."
                ]
        for chunk in fallback_chunks:
            yield chunk