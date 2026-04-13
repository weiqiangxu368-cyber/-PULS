import { Injectable } from '@nestjs/common';

@Injectable()
export class CollegeStudentImportService {
  async preview() {
    return {
      code: 200,
      msg: 'success',
      data: {
        students: [
          { row: 2, name: '张三', studentId: '2020001', gender: '男', phone: '13800138001', email: 'zhangsan@example.com', major: '计算机科学与技术', className: '计科2001', grade: '2020' },
          { row: 3, name: '李四', studentId: '2020002', gender: '女', phone: '13800138002', email: 'lisi@example.com', major: '软件工程', className: '软工2001', grade: '2020' }
        ]
      }
    };
  }

  async import(students: any[]) {
    return {
      code: 200,
      msg: '导入成功',
      data: {
        successCount: students.length,
        failCount: 0
      }
    };
  }

  async getTemplate() {
    return {
      code: 200,
      msg: 'success',
      data: {
        url: '/templates/student_import_template.xlsx'
      }
    };
  }
}
