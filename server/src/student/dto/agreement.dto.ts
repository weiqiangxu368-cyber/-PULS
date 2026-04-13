/**
 * 就业协议相关 DTO
 */

// 协议状态枚举
export enum AgreementStatus {
  DRAFT = 'draft',           // 草稿
  STUDENT_SIGNED = 'student_signed',  // 学生已签
  COMPANY_SIGNED = 'company_signed',  // 企业已签
  SCHOOL_SIGNED = 'school_signed',    // 学校已签（完成）
  REJECTED = 'rejected',     // 已拒绝
  EXPIRED = 'expired'        // 已过期
}

// 协议基础信息
export interface AgreementBase {
  id: number;
  companyName: string;
  position: string;
  salary: string;
  workLocation: string;
  status: AgreementStatus;
  createdAt: string;
  updatedAt: string;
  studentSignedAt?: string;
  companySignedAt?: string;
  schoolSignedAt?: string;
}

// 协议详情
export interface AgreementDetail extends AgreementBase {
  companyAddress: string;
  companyContact: string;
  companyPhone: string;
  companyEmail: string;
  workHours: string;
  probation: string;
  contractPeriod: string;
  socialInsurance: string;
  otherBenefits: string;
  studentInfo: {
    name: string;
    idNumber: string;
    phone: string;
    email: string;
    school: string;
    major: string;
    degree: string;
    graduationYear: string;
  };
}

// 创建协议请求
export interface CreateAgreementRequest {
  jobId: number;
  salary: string;
  workLocation: string;
  workHours?: string;
  probation?: string;
  contractPeriod?: string;
  socialInsurance?: string;
  otherBenefits?: string;
}

// 签署协议请求
export interface SignAgreementRequest {
  role: 'student' | 'company' | 'school';
  comment?: string;
}

// 协议列表响应
export interface AgreementListResponse {
  list: AgreementBase[];
  total: number;
}
