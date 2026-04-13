import { relations } from "drizzle-orm/relations";
import { users, adminUsers, jobs, applications, students, resumes, careerTestResults } from "./schema";

export const adminUsersRelations = relations(adminUsers, ({one}) => ({
	user: one(users, {
		fields: [adminUsers.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	adminUsers: many(adminUsers),
	careerTestResults: many(careerTestResults),
}));

export const applicationsRelations = relations(applications, ({one}) => ({
	job: one(jobs, {
		fields: [applications.jobId],
		references: [jobs.id]
	}),
	student: one(students, {
		fields: [applications.studentId],
		references: [students.id]
	}),
	resume: one(resumes, {
		fields: [applications.resumeId],
		references: [resumes.id]
	}),
}));

export const jobsRelations = relations(jobs, ({many}) => ({
	applications: many(applications),
}));

export const studentsRelations = relations(students, ({many}) => ({
	applications: many(applications),
}));

export const resumesRelations = relations(resumes, ({many}) => ({
	applications: many(applications),
}));

export const careerTestResultsRelations = relations(careerTestResults, ({one}) => ({
	user: one(users, {
		fields: [careerTestResults.userId],
		references: [users.id]
	}),
}));