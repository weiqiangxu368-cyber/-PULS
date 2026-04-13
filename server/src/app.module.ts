import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { CacheModule } from '@/modules/cache/cache.module';
import { StudentModule } from '@/student/student.module';
import { JobfairModule } from '@/jobfair/jobfair.module';
import { JdAssistantModule } from '@/jd-assistant/jd-assistant.module';
import { StudentJobfairModule } from '@/student-jobfair/student-jobfair.module';
import { StudentResumeModule } from './modules/student-resume/student-resume.module';
import { StudentMessageModule } from './modules/student-message/student-message.module';
import { StudentFavoriteModule } from './modules/student-favorite/student-favorite.module';
import { StudentProfileModule } from './modules/student-profile/student-profile.module';
import { StudentAgreementModule } from './modules/student-agreement/student-agreement.module';
import { StudentDataCenterModule } from './modules/student-datacenter/student-datacenter.module';
import { StudentInterviewModule } from './modules/student-interview/student-interview.module';
import { StudentResourceModule } from './modules/student-resource/student-resource.module';
import { StudentAlumniModule } from './modules/student-alumni/student-alumni.module';
import { StudentAiAssistModule } from './modules/student-aiassist/student-aiassist.module';
import { StudentJobfairEnhanceModule } from './modules/student-jobfair-enhance/student-jobfair-enhance.module';
import { AuthModule } from './modules/auth/auth.module';
import { AiModule } from './modules/ai/ai.module';
import { ReportsModule } from './modules/reports/reports.module';
import { EducationModule } from './modules/education/education.module';
import { EnterpriseModule } from './modules/enterprise/enterprise.module';
import { AdminEnterpriseModule } from './modules/admin-enterprise/admin-enterprise.module';
import { EnterpriseJobModule } from './modules/enterprise-job/enterprise-job.module';
import { AdminJobModule } from './modules/admin-job/admin-job.module';
import { EnterpriseProfileModule } from './modules/enterprise-profile/enterprise-profile.module';
import { EnterpriseInterviewModule } from './modules/enterprise-interview/enterprise-interview.module';
import { EnterpriseFavoriteModule } from './modules/enterprise-favorite/enterprise-favorite.module';
import { EnterpriseMessageModule } from './modules/enterprise-message/enterprise-message.module';
import { EnterpriseAiModule } from './modules/enterprise-ai/enterprise-ai.module';
import { HelpCenterModule } from './modules/help-center/help-center.module';
import { ApplicationModule } from './modules/application/application.module';
import { CollegeProfileModule } from './modules/college-profile/college-profile.module';
import { CollegeJobfairModule } from './modules/college-jobfair/college-jobfair.module';
import { CollegeStudentModule } from './modules/college-student/college-student.module';
import { CollegeStudentImportModule } from './modules/college-student-import/college-student-import.module';
import { CollegeStatisticsModule } from './modules/college-statistics/college-statistics.module';
import { CollegeMaterialModule } from './modules/college-material/college-material.module';
import { CollegeMessageModule } from './modules/college-message/college-message.module';
import { AdminDashboardModule } from './modules/admin-dashboard/admin-dashboard.module';
import { AdminStatisticsModule } from './modules/admin-statistics/admin-statistics.module';
import { AdminCollegeModule } from './modules/admin-college/admin-college.module';
import { AdminStudentModule } from './modules/admin-student/admin-student.module';
import { AdminNoticeModule } from './modules/admin-notice/admin-notice.module';
import { AdminReportModule } from './modules/admin-report/admin-report.module';
import { AdminJobfairModule } from './modules/admin-jobfair/admin-jobfair.module';
import { AdminMessageModule } from './modules/admin-message/admin-message.module';
import { SystemConfigModule } from './modules/system-config/system-config.module';
import { DataImportModule } from './modules/data-import/data-import.module';
import { AdminDataQualityModule } from './modules/admin-data-quality/admin-data-quality.module';
import { AdminPermissionModule } from './modules/admin-permission/admin-permission.module';
import { AdminLogsModule } from './modules/admin-logs/admin-logs.module';
import { AdminBackupModule } from './modules/admin-backup/admin-backup.module';
import { CollegeWorkflowModule } from './modules/college-workflow/college-workflow.module';
import { StudentCareerTestModule } from './modules/student-career-test/student-career-test.module';
import { EnterpriseCampusModule } from './modules/enterprise-campus/enterprise-campus.module';
import { EnterpriseJdModule } from './modules/enterprise-jd/enterprise-jd.module';
import { StudentHomeModule } from './modules/student-home/student-home.module';
import { StudentJobModule } from './modules/student-job/student-job.module';
import { WebsocketModule } from './modules/websocket/websocket.module';
import { CompanyAgreementModule } from './modules/company-agreement/company-agreement.module';
import { EnterpriseResumeModule } from './modules/enterprise-resume/enterprise-resume.module';
import { AdminBlacklistModule } from './modules/admin-blacklist/admin-blacklist.module';
import { EnterpriseJobfairModule } from './modules/enterprise-jobfair/enterprise-jobfair.module';
import { DashboardModule } from './modules/admin/dashboard/dashboard.module';
import { DashboardStaticModule } from './modules/dashboard-static/dashboard-static.module';
import { ConversationModule } from './modules/conversation/conversation.module';
import { VisionModule } from './modules/vision/vision.module';
import { MessageModule } from './modules/message/message.module';
import { EnterpriseConversationModule } from './modules/enterprise-conversation/enterprise-conversation.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    CacheModule,
    WebsocketModule,
    StudentModule,
    JobfairModule,
    JdAssistantModule,
    StudentJobfairModule,
    StudentHomeModule,
    StudentJobModule,
    StudentResumeModule,
    StudentMessageModule,
    StudentFavoriteModule,
    StudentProfileModule,
    StudentAgreementModule,
    StudentDataCenterModule,
    StudentInterviewModule,
    StudentResourceModule,
    StudentAlumniModule,
    StudentAiAssistModule,
    StudentJobfairEnhanceModule,
    AuthModule,
    AiModule,
    ReportsModule,
    EducationModule,
    EnterpriseModule,
    AdminEnterpriseModule,
    EnterpriseJobModule,
    AdminJobModule,
    EnterpriseProfileModule,
    EnterpriseInterviewModule,
    EnterpriseFavoriteModule,
    EnterpriseMessageModule,
    EnterpriseAiModule,
    HelpCenterModule,
    ApplicationModule,
    CollegeProfileModule,
    CollegeJobfairModule,
    CollegeStudentModule,
    CollegeStudentImportModule,
    CollegeStatisticsModule,
    CollegeMaterialModule,
    CollegeMessageModule,
    AdminDashboardModule,
    AdminStatisticsModule,
    AdminCollegeModule,
    AdminStudentModule,
    AdminNoticeModule,
    AdminReportModule,
    AdminJobfairModule,
    AdminMessageModule,
    SystemConfigModule,
    DataImportModule,
    AdminDataQualityModule,
    AdminPermissionModule,
    AdminLogsModule,
    AdminBackupModule,
    CollegeWorkflowModule,
    StudentCareerTestModule,
    EnterpriseCampusModule,
    EnterpriseJdModule,
    CompanyAgreementModule,
    EnterpriseResumeModule,
    AdminBlacklistModule,
    EnterpriseJobfairModule,
    DashboardModule,
    DashboardStaticModule,
    ConversationModule,
    VisionModule,
    MessageModule,
    EnterpriseConversationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
