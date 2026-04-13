import { pgTable, bigint, text, integer, varchar, timestamp, serial, unique, pgPolicy, date, index, bigserial, boolean, jsonb, foreignKey, check, numeric, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const adminRole = pgEnum("admin_role", ['super_admin', 'admin', 'operator'])
export const applicationStatus = pgEnum("application_status", ['pending', 'viewed', 'interview', 'rejected', 'hired'])
export const companyType = pgEnum("company_type", ['state_owned', 'private', 'foreign', 'joint_venture'])
export const educationLevel = pgEnum("education_level", ['bachelor', 'master', 'doctor'])
export const employmentStatus = pgEnum("employment_status", ['unemployed', 'employed', 'postgraduate', 'abroad'])
export const feedback = pgEnum("feedback", ['like', 'dislike'])
export const gender = pgEnum("gender", ['male', 'female'])
export const interactionType = pgEnum("interaction_type", ['job_match', 'resume_optimize', 'resume_diagnose', 'mock_interview', 'resume_create', 'jd_generate', 'interview_question'])
export const jobStatus = pgEnum("job_status", ['draft', 'pending', 'active', 'closed', 'rejected'])
export const jobType = pgEnum("job_type", ['full_time', 'part_time', 'intern'])
export const qualificationStatus = pgEnum("qualification_status", ['pending', 'approved', 'rejected'])
export const role = pgEnum("role", ['student', 'enterprise', 'college', 'admin', 'education'])
export const salaryType = pgEnum("salary_type", ['monthly', 'yearly', 'negotiable'])
export const scale = pgEnum("scale", ['0-50', '50-150', '150-500', '500-1000', '1000+'])
export const status = pgEnum("status", ['active', 'inactive', 'banned'])


export const aiInteractions = pgTable("ai_interactions", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	interactionType: interactionType("interaction_type").notNull(),
	inputContent: text("input_content").notNull(),
	outputContent: text("output_content").notNull(),
	tokensUsed: integer("tokens_used"),
	model: varchar({ length: 50 }),
	feedback: feedback(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const companies = pgTable("companies", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	companyName: varchar("company_name", { length: 200 }).notNull(),
	creditCode: varchar("credit_code", { length: 50 }).notNull(),
	companyType: companyType("company_type").notNull(),
	industry: varchar({ length: 100 }).notNull(),
	scale: scale().notNull(),
	address: varchar({ length: 500 }).notNull(),
	province: varchar({ length: 50 }).notNull(),
	city: varchar({ length: 50 }).notNull(),
	description: text(),
	logo: varchar({ length: 500 }),
	website: varchar({ length: 200 }),
	contactPerson: varchar("contact_person", { length: 50 }).notNull(),
	contactPhone: varchar("contact_phone", { length: 20 }).notNull(),
	contactEmail: varchar("contact_email", { length: 100 }),
	businessLicense: varchar("business_license", { length: 500 }).notNull(),
	qualificationStatus: qualificationStatus("qualification_status").default('pending').notNull(),
	qualificationRemark: text("qualification_remark"),
	verifiedAt: timestamp("verified_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	unique("companies_credit_code_unique").on(table.creditCode),
	pgPolicy("companies_允许公开删除", { as: "permissive", for: "delete", to: ["public"], using: sql`true` }),
	pgPolicy("companies_允许公开更新", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("companies_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("companies_允许公开读取", { as: "permissive", for: "select", to: ["public"] }),
]);

export const jobs = pgTable("jobs", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	title: varchar({ length: 200 }).notNull(),
	jobType: jobType("job_type").notNull(),
	category: varchar({ length: 100 }).notNull(),
	salaryMin: integer("salary_min"),
	salaryMax: integer("salary_max"),
	salaryType: salaryType("salary_type").default('monthly').notNull(),
	workPlace: varchar("work_place", { length: 500 }).notNull(),
	province: varchar({ length: 50 }).notNull(),
	city: varchar({ length: 50 }).notNull(),
	experienceRequired: varchar("experience_required", { length: 50 }),
	educationRequired: varchar("education_required", { length: 50 }).notNull(),
	recruitmentCount: integer("recruitment_count").notNull(),
	description: text().notNull(),
	requirements: text(),
	benefits: text(),
	status: jobStatus().default('draft').notNull(),
	viewCount: integer("view_count").default(0).notNull(),
	applyCount: integer("apply_count").default(0).notNull(),
	publishedAt: timestamp("published_at", { withTimezone: true, mode: 'string' }),
	deadline: date(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	pgPolicy("jobs_允许公开删除", { as: "permissive", for: "delete", to: ["public"], using: sql`true` }),
	pgPolicy("jobs_允许公开更新", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("jobs_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("jobs_允许公开读取", { as: "permissive", for: "select", to: ["public"] }),
]);

export const studentFavorites = pgTable("student_favorites", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobId: bigint("job_id", { mode: "number" }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_student_favorites_job").using("btree", table.jobId.asc().nullsLast().op("int8_ops")),
	index("idx_student_favorites_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	unique("student_favorites_student_id_job_id_key").on(table.studentId, table.jobId),
]);

export const users = pgTable("users", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
	openid: varchar({ length: 64 }),
	unionid: varchar({ length: 64 }),
	role: role().default('student').notNull(),
	phone: varchar({ length: 20 }),
	nickname: varchar({ length: 100 }),
	avatar: varchar({ length: 500 }),
	status: status().default('active').notNull(),
	lastLoginAt: timestamp("last_login_at", { withTimezone: true, mode: 'string' }),
	lastLoginIp: varchar("last_login_ip", { length: 50 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
	username: varchar({ length: 50 }),
	password: varchar({ length: 255 }),
}, (table) => [
	unique("users_openid_unique").on(table.openid),
	unique("users_username_key").on(table.username),
	pgPolicy("users_允许公开删除", { as: "permissive", for: "delete", to: ["public"], using: sql`true` }),
	pgPolicy("users_允许公开更新", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("users_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("users_允许公开读取", { as: "permissive", for: "select", to: ["public"] }),
]);

export const userMessages = pgTable("user_messages", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	senderId: bigint("sender_id", { mode: "number" }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	receiverId: bigint("receiver_id", { mode: "number" }).notNull(),
	title: varchar({ length: 200 }).notNull(),
	content: text().notNull(),
	type: varchar({ length: 20 }).default('system'),
	linkUrl: varchar("link_url", { length: 500 }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	relatedId: bigint("related_id", { mode: "number" }),
	isRead: boolean("is_read").default(false),
	readAt: timestamp("read_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_user_messages_is_read").using("btree", table.isRead.asc().nullsLast().op("bool_ops")),
	index("idx_user_messages_receiver").using("btree", table.receiverId.asc().nullsLast().op("int8_ops")),
	index("idx_user_messages_sender").using("btree", table.senderId.asc().nullsLast().op("int8_ops")),
	index("idx_user_messages_type").using("btree", table.type.asc().nullsLast().op("text_ops")),
]);

export const resumes = pgTable("resumes", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	title: varchar({ length: 100 }).notNull(),
	isDefault: boolean("is_default").default(false).notNull(),
	summary: text(),
	education: jsonb(),
	workExperience: jsonb("work_experience"),
	projectExperience: jsonb("project_experience"),
	skills: text(),
	certificates: text(),
	honors: text(),
	internships: jsonb(),
	fileUrl: varchar("file_url", { length: 500 }),
	aiScore: integer("ai_score"),
	aiSuggestions: text("ai_suggestions"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	pgPolicy("resumes_允许公开删除", { as: "permissive", for: "delete", to: ["public"], using: sql`true` }),
	pgPolicy("resumes_允许公开更新", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("resumes_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("resumes_允许公开读取", { as: "permissive", for: "select", to: ["public"] }),
]);

export const adminUsers = pgTable("admin_users", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	adminName: varchar("admin_name", { length: 50 }).notNull(),
	adminRole: adminRole("admin_role").default('operator').notNull(),
	permissions: text(),
	isActive: boolean("is_active").default(true).notNull(),
	lastOperationAt: timestamp("last_operation_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "admin_users_user_id_fkey"
		}),
]);

export const universities = pgTable("universities", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	name: varchar({ length: 100 }).notNull(),
	code: varchar({ length: 20 }).notNull(),
	province: varchar({ length: 50 }).notNull(),
	city: varchar({ length: 50 }).notNull(),
	universityType: varchar("university_type", { length: 20 }).notNull(),
	status: varchar({ length: 20 }).default('active').notNull(),
	contactName: varchar("contact_name", { length: 50 }),
	contactPhone: varchar("contact_phone", { length: 20 }),
	description: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	unique("universities_code_key").on(table.code),
]);

export const educationAdmins = pgTable("education_admins", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	adminName: varchar("admin_name", { length: 50 }).notNull(),
	adminRole: varchar("admin_role", { length: 20 }).default('operator').notNull(),
	province: varchar({ length: 50 }).notNull(),
	permissions: text(),
	isActive: boolean("is_active").default(true).notNull(),
	lastOperationAt: timestamp("last_operation_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
});

export const notices = pgTable("notices", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	title: varchar({ length: 200 }).notNull(),
	content: text().notNull(),
	type: varchar({ length: 20 }).default('notice').notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	publisherId: bigint("publisher_id", { mode: "number" }).notNull(),
	publisherName: varchar("publisher_name", { length: 50 }).notNull(),
	targetType: varchar("target_type", { length: 20 }).default('all').notNull(),
	targetIds: text("target_ids"),
	status: varchar({ length: 20 }).default('draft').notNull(),
	viewCount: integer("view_count").default(0).notNull(),
	publishedAt: timestamp("published_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
});

export const employmentAgreements = pgTable("employment_agreements", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobId: bigint("job_id", { mode: "number" }),
	agreementNo: varchar("agreement_no", { length: 50 }).notNull(),
	position: varchar({ length: 100 }).notNull(),
	salaryMin: integer("salary_min"),
	salaryMax: integer("salary_max"),
	salaryType: varchar("salary_type", { length: 20 }).default('monthly'),
	workPlace: varchar("work_place", { length: 200 }),
	startDate: date("start_date"),
	endDate: date("end_date"),
	status: varchar({ length: 20 }).default('draft').notNull(),
	studentSignedAt: timestamp("student_signed_at", { withTimezone: true, mode: 'string' }),
	companySignedAt: timestamp("company_signed_at", { withTimezone: true, mode: 'string' }),
	rejectReason: text("reject_reason"),
	attachmentUrl: varchar("attachment_url", { length: 500 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_agreements_company").using("btree", table.companyId.asc().nullsLast().op("int8_ops")),
	index("idx_agreements_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_agreements_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	unique("employment_agreements_agreement_no_key").on(table.agreementNo),
]);

export const resources = pgTable("resources", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	title: varchar({ length: 200 }).notNull(),
	description: text(),
	category: varchar({ length: 50 }).notNull(),
	fileUrl: varchar("file_url", { length: 500 }).notNull(),
	fileType: varchar("file_type", { length: 20 }),
	fileSize: integer("file_size"),
	coverImage: varchar("cover_image", { length: 500 }),
	author: varchar({ length: 100 }),
	source: varchar({ length: 200 }),
	viewCount: integer("view_count").default(0),
	downloadCount: integer("download_count").default(0),
	isFeatured: boolean("is_featured").default(false),
	status: varchar({ length: 20 }).default('active'),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	publisherId: bigint("publisher_id", { mode: "number" }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_resources_category").using("btree", table.category.asc().nullsLast().op("text_ops")),
]);

export const alumni = pgTable("alumni", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }),
	name: varchar({ length: 50 }).notNull(),
	studentNo: varchar("student_no", { length: 50 }),
	graduationYear: integer("graduation_year").notNull(),
	major: varchar({ length: 100 }),
	companyName: varchar("company_name", { length: 200 }),
	position: varchar({ length: 100 }),
	industry: varchar({ length: 100 }),
	city: varchar({ length: 50 }),
	email: varchar({ length: 100 }),
	phone: varchar({ length: 20 }),
	wechat: varchar({ length: 50 }),
	linkedin: varchar({ length: 100 }),
	bio: text(),
	avatar: varchar({ length: 500 }),
	isPublic: boolean("is_public").default(true),
	allowContact: boolean("allow_contact").default(true),
	status: varchar({ length: 20 }).default('active'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_alumni_company").using("btree", table.companyName.asc().nullsLast().op("text_ops")),
	index("idx_alumni_graduation_year").using("btree", table.graduationYear.asc().nullsLast().op("int4_ops")),
]);

export const jobfairFeedbacks = pgTable("jobfair_feedbacks", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobfairId: bigint("jobfair_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }),
	rating: integer(),
	content: text(),
	tags: text().array(),
	isAnonymous: boolean("is_anonymous").default(false),
	status: varchar({ length: 20 }).default('active'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_feedback_jobfair").using("btree", table.jobfairId.asc().nullsLast().op("int8_ops")),
	check("jobfair_feedbacks_rating_check", sql`(rating >= 1) AND (rating <= 5)`),
]);

export const jobfairQueues = pgTable("jobfair_queues", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobfairId: bigint("jobfair_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	queueNo: integer("queue_no").notNull(),
	status: varchar({ length: 20 }).default('waiting'),
	calledAt: timestamp("called_at", { withTimezone: true, mode: 'string' }),
	completedAt: timestamp("completed_at", { withTimezone: true, mode: 'string' }),
	remark: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_queue_jobfair_company").using("btree", table.jobfairId.asc().nullsLast().op("int8_ops"), table.companyId.asc().nullsLast().op("int8_ops")),
	index("idx_queue_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
]);

export const mockInterviews = pgTable("mock_interviews", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	resumeId: bigint("resume_id", { mode: "number" }),
	jobCategory: varchar("job_category", { length: 100 }),
	questions: jsonb(),
	answers: jsonb(),
	scores: jsonb(),
	totalScore: integer("total_score"),
	feedback: text(),
	suggestions: text(),
	duration: integer(),
	status: varchar({ length: 20 }).default('completed'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_mock_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
]);

export const jobfairs = pgTable("jobfairs", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	title: varchar({ length: 200 }).notNull(),
	description: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	collegeId: bigint("college_id", { mode: "number" }).notNull(),
	location: varchar({ length: 500 }).notNull(),
	startTime: timestamp("start_time", { withTimezone: true, mode: 'string' }).notNull(),
	endTime: timestamp("end_time", { withTimezone: true, mode: 'string' }).notNull(),
	status: varchar({ length: 20 }).default('draft').notNull(),
	coverImage: varchar("cover_image", { length: 500 }),
	maxCompanies: integer("max_companies").default(50),
	registeredCompanies: integer("registered_companies").default(0),
	maxStudents: integer("max_students").default(500),
	registeredStudents: integer("registered_students").default(0),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createdBy: bigint("created_by", { mode: "number" }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_jobfairs_college").using("btree", table.collegeId.asc().nullsLast().op("int8_ops")),
	index("idx_jobfairs_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_jobfairs_time").using("btree", table.startTime.asc().nullsLast().op("timestamptz_ops")),
]);

export const enterpriseFavorites = pgTable("enterprise_favorites", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	resumeId: bigint("resume_id", { mode: "number" }),
	remark: text(),
	tags: text().array(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_enterprise_favorites_company").using("btree", table.companyId.asc().nullsLast().op("int8_ops")),
	index("idx_enterprise_favorites_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	unique("enterprise_favorites_company_id_student_id_key").on(table.companyId, table.studentId),
]);

export const interviews = pgTable("interviews", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	applicationId: bigint("application_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobId: bigint("job_id", { mode: "number" }),
	interviewType: varchar("interview_type", { length: 20 }).default('offline'),
	interviewTime: timestamp("interview_time", { withTimezone: true, mode: 'string' }).notNull(),
	duration: integer().default(30),
	location: varchar({ length: 200 }),
	onlineLink: varchar("online_link", { length: 500 }),
	interviewer: varchar({ length: 100 }),
	interviewerPhone: varchar("interviewer_phone", { length: 20 }),
	status: varchar({ length: 20 }).default('scheduled'),
	cancelReason: text("cancel_reason"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_interviews_company").using("btree", table.companyId.asc().nullsLast().op("int8_ops")),
	index("idx_interviews_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_interviews_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	index("idx_interviews_time").using("btree", table.interviewTime.asc().nullsLast().op("timestamptz_ops")),
]);

export const interviewEvaluations = pgTable("interview_evaluations", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	interviewId: bigint("interview_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	evaluatorId: bigint("evaluator_id", { mode: "number" }).notNull(),
	evaluatorName: varchar("evaluator_name", { length: 50 }),
	professionalScore: integer("professional_score"),
	communicationScore: integer("communication_score"),
	attitudeScore: integer("attitude_score"),
	overallScore: integer("overall_score"),
	strengths: text(),
	weaknesses: text(),
	suggestion: text(),
	result: varchar({ length: 20 }).default('pending'),
	remark: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_interview_eval_interview").using("btree", table.interviewId.asc().nullsLast().op("int8_ops")),
	check("interview_evaluations_professional_score_check", sql`(professional_score >= 1) AND (professional_score <= 5)`),
	check("interview_evaluations_communication_score_check", sql`(communication_score >= 1) AND (communication_score <= 5)`),
	check("interview_evaluations_attitude_score_check", sql`(attitude_score >= 1) AND (attitude_score <= 5)`),
	check("interview_evaluations_overall_score_check", sql`(overall_score >= 1) AND (overall_score <= 5)`),
]);

export const applications = pgTable("applications", {
	id: serial().primaryKey().notNull(),
	jobId: integer("job_id").notNull(),
	studentId: integer("student_id").notNull(),
	resumeId: integer("resume_id"),
	status: varchar({ length: 20 }).default('pending').notNull(),
	coverLetter: text("cover_letter"),
	viewedAt: timestamp("viewed_at", { withTimezone: true, mode: 'string' }),
	interviewAt: timestamp("interview_at", { withTimezone: true, mode: 'string' }),
	interviewLocation: varchar("interview_location", { length: 200 }),
	rejectReason: varchar("reject_reason", { length: 500 }),
	hiredAt: timestamp("hired_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_applications_job_id").using("btree", table.jobId.asc().nullsLast().op("int4_ops")),
	index("idx_applications_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_applications_student_id").using("btree", table.studentId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.jobId],
			foreignColumns: [jobs.id],
			name: "applications_job_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.studentId],
			foreignColumns: [students.id],
			name: "applications_student_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.resumeId],
			foreignColumns: [resumes.id],
			name: "applications_resume_id_fkey"
		}).onDelete("set null"),
	unique("applications_job_id_student_id_key").on(table.jobId, table.studentId),
]);

export const students = pgTable("students", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	name: varchar({ length: 50 }).notNull(),
	studentNo: varchar("student_no", { length: 50 }).notNull(),
	gender: gender().notNull(),
	birthDate: date("birth_date"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	collegeId: bigint("college_id", { mode: "number" }),
	major: varchar({ length: 100 }).notNull(),
	grade: varchar({ length: 20 }).notNull(),
	className: varchar("class_name", { length: 50 }),
	educationLevel: educationLevel("education_level").notNull(),
	graduationYear: integer("graduation_year").notNull(),
	email: varchar({ length: 100 }),
	idCard: varchar("id_card", { length: 20 }),
	politicalStatus: varchar("political_status", { length: 20 }),
	nativePlace: varchar("native_place", { length: 100 }),
	employmentStatus: employmentStatus("employment_status").default('unemployed').notNull(),
	companyName: varchar("company_name", { length: 200 }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("students_student_no_unique").on(table.studentNo),
	pgPolicy("students_允许公开删除", { as: "permissive", for: "delete", to: ["public"], using: sql`true` }),
	pgPolicy("students_允许公开更新", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("students_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("students_允许公开读取", { as: "permissive", for: "select", to: ["public"] }),
]);

export const aiScreenings = pgTable("ai_screenings", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobId: bigint("job_id", { mode: "number" }),
	criteria: jsonb(),
	totalCount: integer("total_count").default(0),
	matchedCount: integer("matched_count").default(0),
	results: jsonb(),
	status: varchar({ length: 20 }).default('completed'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_ai_screenings_company").using("btree", table.companyId.asc().nullsLast().op("int8_ops")),
]);

export const helpArticles = pgTable("help_articles", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	title: varchar({ length: 200 }).notNull(),
	content: text().notNull(),
	category: varchar({ length: 50 }).notNull(),
	role: varchar({ length: 20 }).notNull(),
	sortOrder: integer("sort_order").default(0),
	viewCount: integer("view_count").default(0),
	isFeatured: boolean("is_featured").default(false),
	status: varchar({ length: 20 }).default('published'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_help_articles_category").using("btree", table.category.asc().nullsLast().op("text_ops")),
	index("idx_help_articles_role").using("btree", table.role.asc().nullsLast().op("text_ops")),
]);

export const jobApplications = pgTable("job_applications", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobId: bigint("job_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	companyId: bigint("company_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	resumeId: bigint("resume_id", { mode: "number" }),
	status: varchar({ length: 20 }).default('pending').notNull(),
	coverLetter: text("cover_letter"),
	viewedAt: timestamp("viewed_at", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	interviewId: bigint("interview_id", { mode: "number" }),
	rejectReason: text("reject_reason"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_job_applications_company").using("btree", table.companyId.asc().nullsLast().op("int8_ops")),
	index("idx_job_applications_job").using("btree", table.jobId.asc().nullsLast().op("int8_ops")),
	index("idx_job_applications_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_job_applications_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
]);

export const jobfairRegistrations = pgTable("jobfair_registrations", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	jobfairId: bigint("jobfair_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	status: varchar({ length: 20 }).default('registered').notNull(),
	registeredAt: timestamp("registered_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	attendedAt: timestamp("attended_at", { withTimezone: true, mode: 'string' }),
	cancelledAt: timestamp("cancelled_at", { withTimezone: true, mode: 'string' }),
	cancelReason: text("cancel_reason"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_jobfair_registrations_jobfair").using("btree", table.jobfairId.asc().nullsLast().op("int8_ops")),
	index("idx_jobfair_registrations_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	unique("jobfair_registrations_jobfair_id_student_id_key").on(table.jobfairId, table.studentId),
]);

export const colleges = pgTable("colleges", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	collegeName: varchar("college_name", { length: 200 }).notNull(),
	collegeCode: varchar("college_code", { length: 50 }),
	province: varchar({ length: 50 }),
	city: varchar({ length: 50 }),
	address: varchar({ length: 500 }),
	contactPerson: varchar("contact_person", { length: 50 }),
	contactPhone: varchar("contact_phone", { length: 20 }),
	contactEmail: varchar("contact_email", { length: 100 }),
	description: text(),
	logo: varchar({ length: 500 }),
	website: varchar({ length: 200 }),
	studentCount: integer("student_count").default(0),
	status: varchar({ length: 20 }).default('active'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_colleges_user").using("btree", table.userId.asc().nullsLast().op("int8_ops")),
	unique("colleges_user_id_key").on(table.userId),
]);

export const employmentMaterials = pgTable("employment_materials", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	collegeId: bigint("college_id", { mode: "number" }).notNull(),
	materialType: varchar("material_type", { length: 50 }).notNull(),
	title: varchar({ length: 200 }).notNull(),
	fileUrl: varchar("file_url", { length: 500 }),
	fileName: varchar("file_name", { length: 200 }),
	status: varchar({ length: 20 }).default('pending'),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	reviewerId: bigint("reviewer_id", { mode: "number" }),
	reviewRemark: text("review_remark"),
	reviewedAt: timestamp("reviewed_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_employment_materials_college").using("btree", table.collegeId.asc().nullsLast().op("int8_ops")),
	index("idx_employment_materials_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_employment_materials_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
]);

export const collegeNotices = pgTable("college_notices", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	collegeId: bigint("college_id", { mode: "number" }).notNull(),
	title: varchar({ length: 200 }).notNull(),
	content: text().notNull(),
	noticeType: varchar("notice_type", { length: 50 }).default('general'),
	targetAudience: varchar("target_audience", { length: 50 }).default('all'),
	attachments: jsonb(),
	viewCount: integer("view_count").default(0),
	status: varchar({ length: 20 }).default('published'),
	publishTime: timestamp("publish_time", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createdBy: bigint("created_by", { mode: "number" }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_college_notices_college").using("btree", table.collegeId.asc().nullsLast().op("int8_ops")),
	index("idx_college_notices_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
]);

export const studentImports = pgTable("student_imports", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	collegeId: bigint("college_id", { mode: "number" }).notNull(),
	fileName: varchar("file_name", { length: 200 }),
	fileUrl: varchar("file_url", { length: 500 }),
	totalCount: integer("total_count").default(0),
	successCount: integer("success_count").default(0),
	failCount: integer("fail_count").default(0),
	errorDetails: jsonb("error_details"),
	status: varchar({ length: 20 }).default('processing'),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	createdBy: bigint("created_by", { mode: "number" }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_student_imports_college").using("btree", table.collegeId.asc().nullsLast().op("int8_ops")),
]);

export const collegeStatistics = pgTable("college_statistics", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	collegeId: bigint("college_id", { mode: "number" }).notNull(),
	statDate: date("stat_date").notNull(),
	statType: varchar("stat_type", { length: 50 }).notNull(),
	totalStudents: integer("total_students").default(0),
	employedStudents: integer("employed_students").default(0),
	employmentRate: numeric("employment_rate", { precision: 5, scale:  2 }).default('0'),
	unemployedStudents: integer("unemployed_students").default(0),
	furtherStudyStudents: integer("further_study_students").default(0),
	startupStudents: integer("startup_students").default(0),
	avgSalary: numeric("avg_salary", { precision: 10, scale:  2 }),
	dataJson: jsonb("data_json"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_college_statistics_college").using("btree", table.collegeId.asc().nullsLast().op("int8_ops")),
	index("idx_college_statistics_date").using("btree", table.statDate.asc().nullsLast().op("date_ops")),
	unique("college_statistics_college_id_stat_date_stat_type_key").on(table.collegeId, table.statDate, table.statType),
]);

export const careerTestResults = pgTable("career_test_results", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	userId: bigint("user_id", { mode: "number" }).notNull(),
	testType: varchar("test_type", { length: 20 }).notNull(),
	scores: jsonb().default({}),
	resultCode: varchar("result_code", { length: 20 }),
	resultDetail: jsonb("result_detail").default({}),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_career_test_created").using("btree", table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	index("idx_career_test_type").using("btree", table.testType.asc().nullsLast().op("text_ops")),
	index("idx_career_test_user_id").using("btree", table.userId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "career_test_results_user_id_fkey"
		}).onDelete("cascade"),
]);

export const systemConfigs = pgTable("system_configs", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	configKey: varchar("config_key", { length: 100 }).notNull(),
	configName: varchar("config_name", { length: 100 }).notNull(),
	configValue: jsonb("config_value").notNull(),
	description: text(),
	isActive: boolean("is_active").default(true).notNull(),
	sort: integer().default(0),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_system_configs_key").using("btree", table.configKey.asc().nullsLast().op("text_ops")),
	unique("system_configs_config_key_key").on(table.configKey),
]);

export const aiInterviewSessions = pgTable("ai_interview_sessions", {
	id: varchar({ length: 100 }).primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	position: varchar({ length: 100 }).notNull(),
	education: varchar({ length: 100 }).notNull(),
	mode: varchar({ length: 20 }).notNull(),
	provider: varchar({ length: 50 }).notNull(),
	avatar: varchar({ length: 50 }),
	questionCount: integer("question_count").notNull(),
	questions: jsonb().notNull(),
	currentQuestion: integer("current_question").default(0).notNull(),
	answers: jsonb().default([]),
	status: varchar({ length: 20 }).default('interviewing').notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_ai_interview_sessions_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	index("idx_ai_interview_sessions_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_ai_interview_sessions_created").using("btree", table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
]);

export const aiInterviewReports = pgTable("ai_interview_reports", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	sessionId: varchar("session_id", { length: 100 }).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	studentId: bigint("student_id", { mode: "number" }).notNull(),
	position: varchar({ length: 100 }).notNull(),
	education: varchar({ length: 100 }).notNull(),
	totalQuestions: integer("total_questions").default(0).notNull(),
	answeredQuestions: integer("answered_questions").default(0).notNull(),
	overallScore: integer("overall_score").default(0).notNull(),
	rating: varchar({ length: 50 }).default(''),
	dimensionScores: jsonb("dimension_scores").default({}),
	highlights: jsonb().default([]),
	improvements: jsonb().default([]),
	suggestions: jsonb().default([]),
	questionReports: jsonb("question_reports").default([]),
	summary: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_ai_interview_reports_session").using("btree", table.sessionId.asc().nullsLast().op("text_ops")),
	index("idx_ai_interview_reports_student").using("btree", table.studentId.asc().nullsLast().op("int8_ops")),
	index("idx_ai_interview_reports_created").using("btree", table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
]);
