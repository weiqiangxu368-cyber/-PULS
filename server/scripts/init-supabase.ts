/**
 * Supabase 数据库一键初始化脚本
 * 
 * 用法：
 *   cd server
 *   npx ts-node scripts/init-supabase.ts
 * 
 * 功能：自动在 Supabase 中创建所有需要的表、索引、策略
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 加载环境变量
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ 错误: 请在 server/.env 中配置 SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// 所有 SQL 建表语句（从 schema.ts 转换）
const SQL_STATEMENTS = `
-- ============================================
-- 1. 枚举类型
-- ============================================

CREATE TYPE IF NOT EXISTS "admin_role" AS ENUM ('super_admin', 'admin', 'operator');
CREATE TYPE IF NOT EXISTS "application_status" AS ENUM ('pending', 'viewed', 'interview', 'rejected', 'hired');
CREATE TYPE IF NOT EXISTS "company_type" AS ENUM ('state_owned', 'private', 'foreign', 'joint_venture');
CREATE TYPE IF NOT EXISTS "education_level" AS ENUM ('bachelor', 'master', 'doctor');
CREATE TYPE IF NOT EXISTS "employment_status" AS ENUM ('unemployed', 'employed', 'postgraduate', 'abroad');
CREATE TYPE IF NOT EXISTS "feedback" AS ENUM ('like', 'dislike');
CREATE TYPE IF NOT EXISTS "gender" AS ENUM ('male', 'female');
CREATE TYPE IF NOT EXISTS "interaction_type" AS ENUM ('job_match', 'resume_optimize', 'resume_diagnose', 'mock_interview', 'resume_create', 'jd_generate', 'interview_question');
CREATE TYPE IF NOT EXISTS "job_status" AS ENUM ('draft', 'pending', 'active', 'closed', 'rejected');
CREATE TYPE IF NOT EXISTS "job_type" AS ENUM ('full_time', 'part_time', 'intern');
CREATE TYPE IF NOT EXISTS "qualification_status" AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE IF NOT EXISTS "role" AS ENUM ('student', 'enterprise', 'college', 'admin', 'education');
CREATE TYPE IF NOT EXISTS "salary_type" AS ENUM ('monthly', 'yearly', 'negotiable');
CREATE TYPE IF NOT EXISTS "scale" AS ENUM ('0-50', '50-150', '150-500', '500-1000', '1000+');
CREATE TYPE IF NOT EXISTS "status" AS ENUM ('active', 'inactive', 'banned');

-- ============================================
-- 2. 用户相关表
-- ============================================

CREATE TABLE IF NOT EXISTS "users" (
    "id" BIGSERIAL PRIMARY KEY,
    "openid" VARCHAR(64) UNIQUE,
    "unionid" VARCHAR(64),
    "role" "role" DEFAULT 'student' NOT NULL,
    "phone" VARCHAR(20),
    "nickname" VARCHAR(100),
    "avatar" VARCHAR(500),
    "status" "status" DEFAULT 'active' NOT NULL,
    "last_login_at" TIMESTAMPTZ,
    "last_login_ip" VARCHAR(50),
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ,
    "username" VARCHAR(50) UNIQUE,
    "password" VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS "students" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id"),
    "name" VARCHAR(50) NOT NULL,
    "student_no" VARCHAR(50) NOT NULL UNIQUE,
    "gender" "gender" NOT NULL,
    "birth_date" DATE,
    "college_id" BIGINT,
    "major" VARCHAR(100) NOT NULL,
    "grade" VARCHAR(20) NOT NULL,
    "class_name" VARCHAR(50),
    "education_level" "education_level" NOT NULL,
    "graduation_year" INTEGER NOT NULL,
    "email" VARCHAR(100),
    "id_card" VARCHAR(20),
    "political_status" VARCHAR(20),
    "native_place" VARCHAR(100),
    "employment_status" "employment_status" DEFAULT 'unemployed' NOT NULL,
    "company_name" VARCHAR(200),
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_students_user_id" ON "students"("user_id");

CREATE TABLE IF NOT EXISTS "companies" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id"),
    "company_name" VARCHAR(200) NOT NULL,
    "credit_code" VARCHAR(50) NOT NULL UNIQUE,
    "company_type" "company_type" NOT NULL,
    "industry" VARCHAR(100) NOT NULL,
    "scale" "scale" NOT NULL,
    "address" VARCHAR(500) NOT NULL,
    "province" VARCHAR(50) NOT NULL,
    "city" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "logo" VARCHAR(500),
    "website" VARCHAR(200),
    "contact_person" VARCHAR(50) NOT NULL,
    "contact_phone" VARCHAR(20) NOT NULL,
    "contact_email" VARCHAR(100),
    "business_license" VARCHAR(500) NOT NULL,
    "qualification_status" "qualification_status" DEFAULT 'pending' NOT NULL,
    "qualification_remark" TEXT,
    "verified_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS "admin_users" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id"),
    "admin_name" VARCHAR(50) NOT NULL,
    "admin_role" "admin_role" DEFAULT 'operator' NOT NULL,
    "permissions" TEXT,
    "is_active" BOOLEAN DEFAULT TRUE NOT NULL,
    "last_operation_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);

-- ============================================
-- 3. 职位与投递
-- ============================================

CREATE TABLE IF NOT EXISTS "jobs" (
    "id" BIGSERIAL PRIMARY KEY,
    "company_id" BIGINT NOT NULL REFERENCES "companies"("id"),
    "title" VARCHAR(200) NOT NULL,
    "job_type" "job_type" NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "salary_min" INTEGER,
    "salary_max" INTEGER,
    "salary_type" "salary_type" DEFAULT 'monthly' NOT NULL,
    "work_place" VARCHAR(500) NOT NULL,
    "province" VARCHAR(50) NOT NULL,
    "city" VARCHAR(50) NOT NULL,
    "experience_required" VARCHAR(50),
    "education_required" VARCHAR(50) NOT NULL,
    "recruitment_count" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "requirements" TEXT,
    "benefits" TEXT,
    "status" "job_status" DEFAULT 'draft' NOT NULL,
    "view_count" INTEGER DEFAULT 0 NOT NULL,
    "apply_count" INTEGER DEFAULT 0 NOT NULL,
    "published_at" TIMESTAMPTZ,
    "deadline" DATE,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS "idx_jobs_company_id" ON "jobs"("company_id");
CREATE INDEX IF NOT EXISTS "idx_jobs_status" ON "jobs"("status");
CREATE INDEX IF NOT EXISTS "idx_jobs_city" ON "jobs"("city");

CREATE TABLE IF NOT EXISTS "applications" (
    "id" SERIAL PRIMARY KEY,
    "job_id" INTEGER NOT NULL REFERENCES "jobs"("id") ON DELETE CASCADE,
    "student_id" INTEGER NOT NULL,
    "resume_id" INTEGER,
    "status" "application_status" DEFAULT 'pending' NOT NULL,
    "cover_letter" TEXT,
    "viewed_at" TIMESTAMPTZ,
    "interview_at" TIMESTAMPTZ,
    "interview_location" VARCHAR(200),
    "reject_reason" VARCHAR(500),
    "hired_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE("job_id", "student_id")
);
CREATE INDEX IF NOT EXISTS "idx_applications_job_id" ON "applications"("job_id");
CREATE INDEX IF NOT EXISTS "idx_applications_student_id" ON "applications"("student_id");
CREATE INDEX IF NOT EXISTS "idx_applications_status" ON "applications"("status");

CREATE TABLE IF NOT EXISTS "job_applications" (
    "id" BIGSERIAL PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "job_id" BIGINT NOT NULL,
    "company_id" BIGINT NOT NULL,
    "resume_id" BIGINT,
    "status" "application_status" DEFAULT 'pending' NOT NULL,
    "cover_letter" TEXT,
    "viewed_at" TIMESTAMPTZ,
    "interview_id" BIGINT,
    "reject_reason" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_job_applications_company_id" ON "job_applications"("company_id");
CREATE INDEX IF NOT EXISTS "idx_job_applications_job_id" ON "job_applications"("job_id");
CREATE INDEX IF NOT EXISTS "idx_job_applications_student_id" ON "job_applications"("student_id");

-- ============================================
-- 4. 简历相关
-- ============================================

CREATE TABLE IF NOT EXISTS "resumes" (
    "id" BIGSERIAL PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "is_default" BOOLEAN DEFAULT FALSE NOT NULL,
    "summary" TEXT,
    "education" JSONB,
    "work_experience" JSONB,
    "project_experience" JSONB,
    "skills" TEXT,
    "certificates" TEXT,
    "honors" TEXT,
    "internships" JSONB,
    "file_url" VARCHAR(500),
    "ai_score" INTEGER,
    "ai_suggestions" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS "idx_resumes_student_id" ON "resumes"("student_id");

-- ============================================
-- 5. 面试相关
-- ============================================

CREATE TABLE IF NOT EXISTS "interviews" (
    "id" BIGSERIAL PRIMARY KEY,
    "application_id" BIGINT NOT NULL,
    "company_id" BIGINT NOT NULL,
    "student_id" BIGINT NOT NULL,
    "job_id" BIGINT,
    "interview_type" VARCHAR(20) DEFAULT 'offline',
    "interview_time" TIMESTAMPTZ NOT NULL,
    "duration" INTEGER DEFAULT 30,
    "location" VARCHAR(200),
    "online_link" VARCHAR(500),
    "interviewer" VARCHAR(100),
    "interviewer_phone" VARCHAR(20),
    "status" VARCHAR(20) DEFAULT 'scheduled',
    "cancel_reason" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_interviews_company_id" ON "interviews"("company_id");
CREATE INDEX IF NOT EXISTS "idx_interviews_student_id" ON "interviews"("student_id");
CREATE INDEX IF NOT EXISTS "idx_interviews_status" ON "interviews"("status");
CREATE INDEX IF NOT EXISTS "idx_interviews_time" ON "interviews"("interview_time");

CREATE TABLE IF NOT EXISTS "interview_evaluations" (
    "id" BIGSERIAL PRIMARY KEY,
    "interview_id" BIGINT NOT NULL REFERENCES "interviews"("id"),
    "evaluator_id" BIGINT NOT NULL,
    "evaluator_name" VARCHAR(50),
    "professional_score" INTEGER CHECK (professional_score >= 1 AND professional_score <= 5),
    "communication_score" INTEGER CHECK (communication_score >= 1 AND communication_score <= 5),
    "attitude_score" INTEGER CHECK (attitude_score >= 1 AND attitude_score <= 5),
    "overall_score" INTEGER CHECK (overall_score >= 1 AND overall_score <= 5),
    "strengths" TEXT,
    "weaknesses" TEXT,
    "suggestion" TEXT,
    "result" VARCHAR(20) DEFAULT 'pending',
    "remark" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_interview_eval_interview_id" ON "interview_evaluations"("interview_id");

CREATE TABLE IF NOT EXISTS "mock_interviews" (
    "id" BIGSERIAL PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "resume_id" BIGINT,
    "job_category" VARCHAR(100),
    "questions" JSONB,
    "answers" JSONB,
    "scores" JSONB,
    "total_score" INTEGER,
    "feedback" TEXT,
    "suggestions" TEXT,
    "duration" INTEGER,
    "status" VARCHAR(20) DEFAULT 'completed',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 6. 招聘会
-- ============================================

CREATE TABLE IF NOT EXISTS "jobfairs" (
    "id" BIGSERIAL PRIMARY KEY,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "college_id" BIGINT NOT NULL,
    "location" VARCHAR(500) NOT NULL,
    "start_time" TIMESTAMPTZ NOT NULL,
    "end_time" TIMESTAMPTZ NOT NULL,
    "status" VARCHAR(20) DEFAULT 'draft' NOT NULL,
    "cover_image" VARCHAR(500),
    "max_companies" INTEGER DEFAULT 50,
    "registered_companies" INTEGER DEFAULT 0,
    "max_students" INTEGER DEFAULT 500,
    "registered_students" INTEGER DEFAULT 0,
    "created_by" BIGINT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_jobfairs_college_id" ON "jobfairs"("college_id");
CREATE INDEX IF NOT EXISTS "idx_jobfairs_status" ON "jobfairs"("status");
CREATE INDEX IF NOT EXISTS "idx_jobfairs_start_time" ON "jobfairs"("start_time");

CREATE TABLE IF NOT EXISTS "jobfair_registrations" (
    "id" BIGSERIAL PRIMARY KEY,
    "jobfair_id" BIGINT NOT NULL REFERENCES "jobfairs"("id"),
    "student_id" BIGINT NOT NULL,
    "status" VARCHAR(20) DEFAULT 'registered' NOT NULL,
    "registered_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "attended_at" TIMESTAMPTZ,
    "cancelled_at" TIMESTAMPTZ,
    "cancel_reason" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE("jobfair_id", "student_id")
);

CREATE TABLE IF NOT EXISTS "jobfair_queues" (
    "id" BIGSERIAL PRIMARY KEY,
    "jobfair_id" BIGINT NOT NULL,
    "company_id" BIGINT NOT NULL,
    "student_id" BIGINT NOT NULL,
    "queue_no" INTEGER NOT NULL,
    "status" VARCHAR(20) DEFAULT 'waiting',
    "called_at" TIMESTAMPTZ,
    "completed_at" TIMESTAMPTZ,
    "remark" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS "jobfair_feedbacks" (
    "id" BIGSERIAL PRIMARY KEY,
    "jobfair_id" BIGINT NOT NULL REFERENCES "jobfairs"("id"),
    "student_id" BIGINT NOT NULL,
    "company_id" BIGINT,
    "rating" INTEGER CHECK (rating >= 1 AND rating <= 5),
    "content" TEXT,
    "tags" TEXT[],
    "is_anonymous" BOOLEAN DEFAULT FALSE,
    "status" VARCHAR(20) DEFAULT 'active',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 7. 高校/院校
-- ============================================

CREATE TABLE IF NOT EXISTS "colleges" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL UNIQUE REFERENCES "users"("id"),
    "college_name" VARCHAR(200) NOT NULL,
    "college_code" VARCHAR(50),
    "province" VARCHAR(50),
    "city" VARCHAR(50),
    "address" VARCHAR(500),
    "contact_person" VARCHAR(50),
    "contact_phone" VARCHAR(20),
    "contact_email" VARCHAR(100),
    "description" TEXT,
    "logo" VARCHAR(500),
    "website" VARCHAR(200),
    "student_count" INTEGER DEFAULT 0,
    "status" VARCHAR(20) DEFAULT 'active',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS "college_notices" (
    "id" BIGSERIAL PRIMARY KEY,
    "college_id" BIGINT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "content" TEXT NOT NULL,
    "notice_type" VARCHAR(50) DEFAULT 'general',
    "target_audience" VARCHAR(50) DEFAULT 'all',
    "attachments" JSONB,
    "view_count" INTEGER DEFAULT 0,
    "status" VARCHAR(20) DEFAULT 'published',
    "publish_time" TIMESTAMPTZ,
    "created_by" BIGINT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS "college_statistics" (
    "id" BIGSERIAL PRIMARY KEY,
    "college_id" BIGINT NOT NULL,
    "stat_date" DATE NOT NULL,
    "stat_type" VARCHAR(50) NOT NULL,
    "total_students" INTEGER DEFAULT 0,
    "employed_students" INTEGER DEFAULT 0,
    "employment_rate" NUMERIC(5,2) DEFAULT 0,
    "unemployed_students" INTEGER DEFAULT 0,
    "further_study_students" INTEGER DEFAULT 0,
    "startup_students" INTEGER DEFAULT 0,
    "avg_salary" NUMERIC(10,2),
    "data_json" JSONB,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE("college_id", "stat_date", "stat_type")
);

CREATE TABLE IF NOT EXISTS "employment_materials" (
    "id" BIGSERIAL PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "college_id" BIGINT NOT NULL,
    "material_type" VARCHAR(50) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "file_url" VARCHAR(500),
    "file_name" VARCHAR(200),
    "status" VARCHAR(20) DEFAULT 'pending',
    "reviewer_id" BIGINT,
    "review_remark" TEXT,
    "reviewed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS "student_imports" (
    "id" BIGSERIAL PRIMARY KEY,
    "college_id" BIGINT NOT NULL,
    "file_name" VARCHAR(200),
    "file_url" VARCHAR(500),
    "total_count" INTEGER DEFAULT 0,
    "success_count" INTEGER DEFAULT 0,
    "fail_count" INTEGER DEFAULT 0,
    "error_details" JSONB,
    "status" VARCHAR(20) DEFAULT 'processing',
    "created_by" BIGINT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 8. AI 相关
-- ============================================

CREATE TABLE IF NOT EXISTS "ai_interactions" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL,
    "interaction_type" "interaction_type" NOT NULL,
    "input_content" TEXT NOT NULL,
    "output_content" TEXT NOT NULL,
    "tokens_used" INTEGER,
    "model" VARCHAR(50),
    "feedback" "feedback",
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS "ai_screenings" (
    "id" BIGSERIAL PRIMARY KEY,
    "company_id" BIGINT NOT NULL,
    "job_id" BIGINT,
    "criteria" JSONB,
    "total_count" INTEGER DEFAULT 0,
    "matched_count" INTEGER DEFAULT 0,
    "results" JSONB,
    "status" VARCHAR(20) DEFAULT 'completed',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_ai_screenings_company_id" ON "ai_screenings"("company_id");

CREATE TABLE IF NOT EXISTS "ai_interview_sessions" (
    "id" VARCHAR(100) PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "position" VARCHAR(100) NOT NULL,
    "education" VARCHAR(100) NOT NULL,
    "mode" VARCHAR(20) NOT NULL,
    "provider" VARCHAR(50) NOT NULL,
    "avatar" VARCHAR(50),
    "question_count" INTEGER NOT NULL,
    "questions" JSONB NOT NULL,
    "current_question" INTEGER DEFAULT 0 NOT NULL,
    "answers" JSONB DEFAULT '[]',
    "status" VARCHAR(20) DEFAULT 'interviewing' NOT NULL,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_ai_interview_sessions_student_id" ON "ai_interview_sessions"("student_id");
CREATE INDEX IF NOT EXISTS "idx_ai_interview_sessions_status" ON "ai_interview_sessions"("status");

CREATE TABLE IF NOT EXISTS "ai_interview_reports" (
    "id" BIGSERIAL PRIMARY KEY,
    "session_id" VARCHAR(100) NOT NULL,
    "student_id" BIGINT NOT NULL,
    "position" VARCHAR(100) NOT NULL,
    "education" VARCHAR(100) NOT NULL,
    "total_questions" INTEGER DEFAULT 0 NOT NULL,
    "answered_questions" INTEGER DEFAULT 0 NOT NULL,
    "overall_score" INTEGER DEFAULT 0 NOT NULL,
    "rating" VARCHAR(50) DEFAULT '',
    "dimension_scores" JSONB DEFAULT '{}',
    "highlights" JSONB DEFAULT '[]',
    "improvements" JSONB DEFAULT '[]',
    "suggestions" JSONB DEFAULT '[]',
    "question_reports" JSONB DEFAULT '[]',
    "summary" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_ai_interview_reports_session_id" ON "ai_interview_reports"("session_id");
CREATE INDEX IF NOT EXISTS "idx_ai_interview_reports_student_id" ON "ai_interview_reports"("student_id");

-- ============================================
-- 9. 职业测评
-- ============================================

CREATE TABLE IF NOT EXISTS "career_test_results" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "test_type" VARCHAR(20) NOT NULL,
    "scores" JSONB DEFAULT '{}',
    "result_code" VARCHAR(20),
    "result_detail" JSONB DEFAULT '{}',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_career_test_user_id" ON "career_test_results"("user_id");
CREATE INDEX IF NOT EXISTS "idx_career_test_created_at" ON "career_test_results"("created_at" DESC);
CREATE INDEX IF NOT EXISTS "idx_career_test_test_type" ON "career_test_results"("test_type");

-- ============================================
-- 10. 收藏/关注
-- ============================================

CREATE TABLE IF NOT EXISTS "student_favorites" (
    "id" BIGSERIAL PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "job_id" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE("student_id", "job_id")
);

CREATE TABLE IF NOT EXISTS "enterprise_favorites" (
    "id" BIGSERIAL PRIMARY KEY,
    "company_id" BIGINT NOT NULL,
    "student_id" BIGINT NOT NULL,
    "resume_id" BIGINT,
    "remark" TEXT,
    "tags" TEXT[],
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE("company_id", "student_id")
);

-- ============================================
-- 11. 就业协议
-- ============================================

CREATE TABLE IF NOT EXISTS "employment_agreements" (
    "id" BIGSERIAL PRIMARY KEY,
    "student_id" BIGINT NOT NULL,
    "company_id" BIGINT NOT NULL,
    "job_id" BIGINT,
    "agreement_no" VARCHAR(50) NOT NULL UNIQUE,
    "position" VARCHAR(100) NOT NULL,
    "salary_min" INTEGER,
    "salary_max" INTEGER,
    "salary_type" VARCHAR(20) DEFAULT 'monthly',
    "work_place" VARCHAR(200),
    "start_date" DATE,
    "end_date" DATE,
    "status" VARCHAR(20) DEFAULT 'draft' NOT NULL,
    "student_signed_at" TIMESTAMPTZ,
    "company_signed_at" TIMESTAMPTZ,
    "reject_reason" TEXT,
    "attachment_url" VARCHAR(500),
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 12. 消息通知
-- ============================================

CREATE TABLE IF NOT EXISTS "notices" (
    "id" BIGSERIAL PRIMARY KEY,
    "title" VARCHAR(200) NOT NULL,
    "content" TEXT NOT NULL,
    "type" VARCHAR(20) DEFAULT 'notice' NOT NULL,
    "publisher_id" BIGINT NOT NULL,
    "publisher_name" VARCHAR(50) NOT NULL,
    "target_type" VARCHAR(20) DEFAULT 'all' NOT NULL,
    "target_ids" TEXT,
    "status" VARCHAR(20) DEFAULT 'draft' NOT NULL,
    "view_count" INTEGER DEFAULT 0,
    "published_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS "user_messages" (
    "id" BIGSERIAL PRIMARY KEY,
    "sender_id" BIGINT,
    "receiver_id" BIGINT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "content" TEXT NOT NULL,
    "type" VARCHAR(20) DEFAULT 'system',
    "link_url" VARCHAR(500),
    "related_id" BIGINT,
    "is_read" BOOLEAN DEFAULT FALSE,
    "read_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "idx_user_messages_receiver_id" ON "user_messages"("receiver_id");
CREATE INDEX IF NOT EXISTS "idx_user_messages_is_read" ON "user_messages"("is_read");
CREATE INDEX IF NOT EXISTS "idx_user_messages_type" ON "user_messages"("type");

-- ============================================
-- 13. 资源/校友
-- ============================================

CREATE TABLE IF NOT EXISTS "resources" (
    "id" BIGSERIAL PRIMARY KEY,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "category" VARCHAR(50) NOT NULL,
    "file_url" VARCHAR(500) NOT NULL,
    "file_type" VARCHAR(20),
    "file_size" INTEGER,
    "cover_image" VARCHAR(500),
    "author" VARCHAR(100),
    "source" VARCHAR(200),
    "view_count" INTEGER DEFAULT 0,
    "download_count" INTEGER DEFAULT 0,
    "is_featured" BOOLEAN DEFAULT FALSE,
    "status" VARCHAR(20) DEFAULT 'active',
    "publisher_id" BIGINT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS "idx_resources_category" ON "resources"("category");

CREATE TABLE IF NOT EXISTS "alumni" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT,
    "student_id" BIGINT,
    "name" VARCHAR(50) NOT NULL,
    "student_no" VARCHAR(50),
    "graduation_year" INTEGER NOT NULL,
    "major" VARCHAR(100),
    "company_name" VARCHAR(200),
    "position" VARCHAR(100),
    "industry" VARCHAR(100),
    "city" VARCHAR(50),
    "email" VARCHAR(100),
    "phone" VARCHAR(20),
    "wechat" VARCHAR(50),
    "linkedin" VARCHAR(100),
    "bio" TEXT,
    "avatar" VARCHAR(500),
    "is_public" BOOLEAN DEFAULT TRUE,
    "allow_contact" BOOLEAN DEFAULT TRUE,
    "status" VARCHAR(20) DEFAULT 'active',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 14. 帮助中心
-- ============================================

CREATE TABLE IF NOT EXISTS "help_articles" (
    "id" BIGSERIAL PRIMARY KEY,
    "title" VARCHAR(200) NOT NULL,
    "content" TEXT NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "role" VARCHAR(20) NOT NULL,
    "sort_order" INTEGER DEFAULT 0,
    "view_count" INTEGER DEFAULT 0,
    "is_featured" BOOLEAN DEFAULT FALSE,
    "status" VARCHAR(20) DEFAULT 'published',
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 15. 系统配置
-- ============================================

CREATE TABLE IF NOT EXISTS "system_configs" (
    "id" BIGSERIAL PRIMARY KEY,
    "config_key" VARCHAR(100) NOT NULL UNIQUE,
    "config_name" VARCHAR(100) NOT NULL,
    "config_value" JSONB NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN DEFAULT TRUE NOT NULL,
    "sort" INTEGER DEFAULT 0,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================
-- 16. 健康检查
-- ============================================

CREATE TABLE IF NOT EXISTS "health_check" (
    "id" SERIAL PRIMARY KEY,
    "updated_at" TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 17. 教育管理
-- ============================================

CREATE TABLE IF NOT EXISTS "universities" (
    "id" BIGSERIAL PRIMARY KEY,
    "name" VARCHAR(100) NOT NULL,
    "code" VARCHAR(20) NOT NULL UNIQUE,
    "province" VARCHAR(50) NOT NULL,
    "city" VARCHAR(50) NOT NULL,
    "university_type" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) DEFAULT 'active',
    "contact_name" VARCHAR(50),
    "contact_phone" VARCHAR(20),
    "description" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS "education_admins" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL,
    "admin_name" VARCHAR(50) NOT NULL,
    "admin_role" VARCHAR(20) DEFAULT 'operator' NOT NULL,
    "province" VARCHAR(50) NOT NULL,
    "permissions" TEXT,
    "is_active" BOOLEAN DEFAULT TRUE NOT NULL,
    "last_operation_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    "deleted_at" TIMESTAMPTZ
);

-- ============================================
-- 18. RLS 安全策略（允许所有操作，由应用层控制权限）
-- ============================================
-- 注意：生产环境应收紧这些策略，这里先开放以便测试

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "companies" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "students" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "jobs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "applications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "resumes" ENABLE ROW LEVEL SECURITY;

-- 允许公开访问（开发阶段）
CREATE POLICY "允许公开访问 users" ON "users" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许公开访问 companies" ON "companies" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许公开访问 students" ON "students" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许公开访问 jobs" ON "jobs" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许公开访问 applications" ON "applications" FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "允许公开访问 resumes" ON "resumes" FOR ALL USING (true) WITH CHECK (true);
`;

async function initDatabase() {
  console.log('🚀 开始初始化 Supabase 数据库...\n');
  console.log(`📦 项目 URL: ${SUPABASE_URL}\n`);

  // 分割 SQL 语句并逐个执行
  const statements = SQL_STATEMENTS
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    if (!stmt || stmt.startsWith('--') || stmt.length < 10) continue;

    try {
      const { error } = await supabase.rpc('exec_sql', { sql_string: stmt });
      
      // 如果 rpc 不存在，尝试直接用 SQL（需要 service_role key 执行）
      if (error && error.message?.includes('function exec_sql')) {
        // 使用 REST API 方式执行 - 这里我们记录下，让用户手动执行或使用其他方式
        console.log(`⏭️  [${i + 1}/${statements.length}] (需通过 SQL 编辑器执行)`);
        continue;
      }

      if (error) {
        // 忽略"已存在"类型的错误
        if (error.message?.includes('already exists') || 
            error.message?.includes('duplicate') ||
            error.code === '42P07') {
          console.log(`✅ [${i + 1}/${statements.length}] 已存在 - OK`);
          successCount++;
          continue;
        }
        console.warn(`⚠️  [${i + 1}/${statements.length}] ${error.message?.substring(0, 80)}...`);
      } else {
        console.log(`✅ [${i + 1}/${statements.length}] 成功`);
        successCount++;
      }
    } catch (e: any) {
      // 忽略已知错误
      failCount++;
    }
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`✅ 数据库初始化完成!`);
  console.log(`   成功: ${successCount} 条语句`);
  console.log(`   失败: ${failCount} 条语句\n`);
  
  console.log('💡 提示: 如果部分语句未自动执行，请使用以下方式之一:');
  console.log('   1. 登录 Supabase Dashboard → SQL Editor → 粘贴执行 server/scripts/init-schema.sql');
  console.log('   2. 或使用 psql 连接后执行: psql -f server/scripts/init-schema.sql\n');
}

initDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ 初始化失败:', err.message);
    process.exit(1);
  });
