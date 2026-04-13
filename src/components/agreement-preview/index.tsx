import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Copy, Share } from 'lucide-react-taro';

/**
 * 协议预览模板组件
 * 用于展示和导出就业协议
 */

interface AgreementPreviewProps {
  // 协议数据
  data: {
    agreementNo: string;
    position: string;
    salaryMin?: number;
    salaryMax?: number;
    salaryType?: string;
    workPlace?: string;
    startDate?: string;
    endDate?: string;
    studentSignedAt?: string;
    companySignedAt?: string;
    student?: {
      name: string;
      studentNo?: string;
      major?: string;
      educationLevel?: string;
      phone?: string;
    };
    company?: {
      name: string;
      industry?: string;
      contactPerson?: string;
      contactPhone?: string;
    };
    createdAt: string;
  };
  // 学生签名图片
  studentSignature?: string;
  // 企业签名图片
  companySignature?: string;
  // 是否显示操作按钮
  showActions?: boolean;
  // 导出回调
  onExport?: () => void;
}

// 格式化时间
const formatDate = (time?: string) => {
  if (!time) return '____年____月____日';
  const date = new Date(time);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
};

// 格式化薪资
const formatSalary = (min?: number, max?: number, type?: string) => {
  if (!min && !max) return '面议';
  const unit = type === 'yearly' ? '万元/年' : '千元/月';
  if (min && max) {
    const minVal = type === 'yearly' ? min : Math.floor(min / 1000);
    const maxVal = type === 'yearly' ? max : Math.floor(max / 1000);
    return `${minVal}-${maxVal}${unit}`;
  }
  return `${min || max}${unit}`;
};

const AgreementPreview = memo<AgreementPreviewProps>(({
  data,
  studentSignature,
  companySignature,
  showActions = true,
  onExport
}) => {
  // 复制协议内容
  const handleCopy = useCallback(() => {
    const content = `
高校毕业生就业协议书

协议编号：${data.agreementNo}

甲方（用人单位）：${data.company?.name || '____________'}
乙方（毕业生）：${data.student?.name || '____________'}

一、就业岗位
乙方同意到甲方工作，岗位为：${data.position}
工作地点：${data.workPlace || '____________'}

二、薪资待遇
${formatSalary(data.salaryMin, data.salaryMax, data.salaryType)}

三、协议期限
入职日期：${data.startDate || '____________'}
协议期限：${data.startDate || '____'} 至 ${data.endDate || '____'}

四、学生信息
姓名：${data.student?.name || '____________'}
学号：${data.student?.studentNo || '____________'}
专业：${data.student?.major || '____________'}
学历：${data.student?.educationLevel || '____________'}
联系电话：${data.student?.phone || '____________'}

五、企业信息
企业名称：${data.company?.name || '____________'}
所属行业：${data.company?.industry || '____________'}
联系人：${data.company?.contactPerson || '____________'}
联系电话：${data.company?.contactPhone || '____________'}

六、签署信息
学生签署日期：${formatDate(data.studentSignedAt)}
企业签署日期：${formatDate(data.companySignedAt)}

本协议一式三份，甲方、乙方、学校各执一份，具有同等法律效力。
    `.trim();

    Taro.setClipboardData({
      data: content,
      success: () => {
        Taro.showToast({ title: '已复制到剪贴板', icon: 'success' });
      }
    });
  }, [data]);

  // 分享
  const handleShare = useCallback(() => {
    Taro.showShareMenu({
      withShareTicket: true
    });
  }, []);

  return (
    <View className="bg-white">
      {/* 协议内容 */}
      <ScrollView scrollY className="px-4 py-6">
        <View className="border border-gray-200 rounded-lg p-4 bg-white">
          {/* 标题 */}
          <View className="text-center mb-6">
            <Text className="text-xl font-bold text-gray-900">高校毕业生就业协议书</Text>
          </View>

          {/* 协议编号 */}
          <View className="mb-4 pb-4 border-b border-gray-100">
            <Text className="text-sm text-gray-500">协议编号：{data.agreementNo}</Text>
          </View>

          {/* 甲乙双方 */}
          <View className="mb-6 space-y-2">
            <View className="flex flex-row">
              <Text className="text-sm text-gray-700">甲方（用人单位）：</Text>
              <Text className="text-sm font-medium text-gray-900">{data.company?.name || '____________'}</Text>
            </View>
            <View className="flex flex-row">
              <Text className="text-sm text-gray-700">乙方（毕业生）：</Text>
              <Text className="text-sm font-medium text-gray-900">{data.student?.name || '____________'}</Text>
            </View>
          </View>

          {/* 协议条款 */}
          <View className="space-y-4 text-sm text-gray-700 leading-relaxed">
            <View>
              <Text className="font-medium text-gray-900">一、就业岗位</Text>
              <Text className="mt-1">乙方同意到甲方工作，岗位为：{data.position}</Text>
              <Text className="mt-1">工作地点：{data.workPlace || '____________'}</Text>
            </View>

            <View>
              <Text className="font-medium text-gray-900">二、薪资待遇</Text>
              <Text className="mt-1">{formatSalary(data.salaryMin, data.salaryMax, data.salaryType)}</Text>
            </View>

            <View>
              <Text className="font-medium text-gray-900">三、协议期限</Text>
              <Text className="mt-1">入职日期：{data.startDate || '____________'}</Text>
              <Text className="mt-1">协议期限：{data.startDate || '____'} 至 {data.endDate || '____'}</Text>
            </View>

            <View>
              <Text className="font-medium text-gray-900">四、学生信息</Text>
              <View className="mt-1 space-y-1">
                <Text>姓名：{data.student?.name || '____________'}</Text>
                <Text>学号：{data.student?.studentNo || '____________'}</Text>
                <Text>专业：{data.student?.major || '____________'}</Text>
                <Text>学历：{data.student?.educationLevel || '____________'}</Text>
              </View>
            </View>

            <View>
              <Text className="font-medium text-gray-900">五、企业信息</Text>
              <View className="mt-1 space-y-1">
                <Text>企业名称：{data.company?.name || '____________'}</Text>
                <Text>所属行业：{data.company?.industry || '____________'}</Text>
                <Text>联系人：{data.company?.contactPerson || '____________'}</Text>
              </View>
            </View>

            <View>
              <Text className="font-medium text-gray-900">六、签署信息</Text>
              <View className="mt-1 space-y-1">
                <Text>学生签署日期：{formatDate(data.studentSignedAt)}</Text>
                <Text>企业签署日期：{formatDate(data.companySignedAt)}</Text>
              </View>
            </View>
          </View>

          {/* 签名区域 */}
          <View className="mt-8 pt-6 border-t border-gray-100">
            <View className="flex flex-row justify-between">
              <View className="flex-1">
                <Text className="text-sm text-gray-700 mb-2">乙方（毕业生）签名：</Text>
                {studentSignature ? (
                  <View className="h-16 border border-gray-200 rounded bg-gray-50">
                    <View className="w-full h-full" style={{ backgroundImage: `url(${studentSignature})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }} />
                  </View>
                ) : (
                  <View className="h-16 border border-dashed border-gray-300 rounded flex items-center justify-center">
                    <Text className="text-gray-400 text-xs">{data.studentSignedAt ? '已签署' : '待签署'}</Text>
                  </View>
                )}
                <Text className="text-xs text-gray-500 mt-1">日期：{formatDate(data.studentSignedAt)}</Text>
              </View>
              <View className="w-8" />
              <View className="flex-1">
                <Text className="text-sm text-gray-700 mb-2">甲方（企业）签名：</Text>
                {companySignature ? (
                  <View className="h-16 border border-gray-200 rounded bg-gray-50">
                    <View className="w-full h-full" style={{ backgroundImage: `url(${companySignature})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' }} />
                  </View>
                ) : (
                  <View className="h-16 border border-dashed border-gray-300 rounded flex items-center justify-center">
                    <Text className="text-gray-400 text-xs">{data.companySignedAt ? '已签署' : '待签署'}</Text>
                  </View>
                )}
                <Text className="text-xs text-gray-500 mt-1">日期：{formatDate(data.companySignedAt)}</Text>
              </View>
            </View>
          </View>

          {/* 备注 */}
          <View className="mt-6 pt-4 border-t border-gray-100">
            <Text className="text-xs text-gray-400 text-center">
              本协议一式三份，甲方、乙方、学校各执一份，具有同等法律效力。
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* 操作按钮 */}
      {showActions && (
        <View className="flex flex-row gap-3 p-4 border-t border-gray-100">
          <Button
            className="flex-1 bg-gray-100 text-gray-700 rounded-xl"
            onClick={handleCopy}
          >
            <Copy size={16} color="#374151" />
            <Text className="text-sm font-medium ml-1">复制</Text>
          </Button>
          <Button
            className="flex-1 bg-gray-100 text-gray-700 rounded-xl"
            onClick={handleShare}
          >
            <Share size={16} color="#374151" />
            <Text className="text-sm font-medium ml-1">分享</Text>
          </Button>
          {onExport && (
            <Button
              className="flex-1 bg-blue-600 text-white rounded-xl"
              onClick={onExport}
            >
              <Download size={16} color="#FFFFFF" />
              <Text className="text-sm font-medium text-white ml-1">导出</Text>
            </Button>
          )}
        </View>
      )}
    </View>
  );
});

AgreementPreview.displayName = 'AgreementPreview';

export default AgreementPreview;
