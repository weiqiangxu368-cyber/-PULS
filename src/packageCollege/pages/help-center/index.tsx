import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Info,
  BookOpen,
  MessageCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react-taro';

/**
 * 学院端帮助中心页面
 */

// FAQ项
interface FAQItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

const faqList: FAQItem[] = [
  { id: 1, question: '如何查看本院学生就业数据？', answer: '进入"就业统计"页面，可以查看本院各专业就业率、行业分布、薪资分布等详细数据。支持按年份、专业进行筛选。', category: '数据查看' },
  { id: 2, question: '如何审核学生提交的材料？', answer: '进入"就业材料"页面，选择待审核的材料，点击查看详情，确认材料无误后点击"通过"按钮。如需退回，请填写退回原因。', category: '材料审核' },
  { id: 3, question: '如何申请举办招聘会？', answer: '进入"招聘会"页面，点击"申请招聘会"，填写招聘会信息后提交。申请提交后等待招就处审核。', category: '招聘会' },
  { id: 4, question: '如何导出学生数据？', answer: '在学生列表页面，点击右上角的导出按钮，选择需要导出的数据范围和格式，即可导出Excel文件。', category: '数据导出' },
  { id: 5, question: '忘记密码怎么办？', answer: '在登录页面点击"忘记密码"，通过绑定的手机号或邮箱进行密码重置。如有问题请联系管理员。', category: '账号问题' }
];

const HelpCenterPage = memo(() => {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const handleBack = useCallback(() => Taro.navigateBack(), []);
  const handleContact = useCallback(() => {
    Taro.showModal({
      title: '联系客服',
      content: '电话：400-123-4567\n邮箱：support@example.com',
      showCancel: false
    });
  }, []);

  const toggleFAQ = useCallback((id: number) => {
    setExpandedId(expandedId === id ? null : id);
  }, [expandedId]);

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex flex-row items-center flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#374151" />
          <Text className="text-lg font-semibold text-gray-900">帮助中心</Text>
        </View>
      </View>

      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 快捷入口 */}
          <View className="flex flex-row gap-3 mb-4">
            <Card className="flex-1 shadow-sm rounded-2xl">
              <CardContent className="p-4 flex flex-col items-center">
                <BookOpen size={24} color="#2563EB" className="mb-2" />
                <Text className="text-sm text-gray-900">使用手册</Text>
              </CardContent>
            </Card>
            <Card className="flex-1 shadow-sm rounded-2xl" onClick={handleContact}>
              <CardContent className="p-4 flex flex-col items-center">
                <MessageCircle size={24} color="#22C55E" className="mb-2" />
                <Text className="text-sm text-gray-900">联系客服</Text>
              </CardContent>
            </Card>
          </View>

          {/* FAQ */}
          <Card className="shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <View className="flex flex-row items-center gap-2 mb-4">
                <Info size={18} color="#2563EB" />
                <Text className="text-base font-semibold text-gray-900">常见问题</Text>
              </View>

              <View className="flex flex-col gap-2">
                {faqList.map(faq => (
                  <View 
                    key={faq.id}
                    className="border border-gray-100 rounded-xl overflow-hidden"
                  >
                    <View 
                      className="flex flex-row items-center justify-between p-3 bg-gray-50"
                      onClick={() => toggleFAQ(faq.id)}
                    >
                      <View className="flex flex-row items-center gap-2 flex-1">
                        <Badge className="bg-blue-50 text-blue-600 rounded text-xs">{faq.category}</Badge>
                        <Text className="text-sm text-gray-900 flex-1">{faq.question}</Text>
                      </View>
                      {expandedId === faq.id ? (
                        <ChevronUp size={16} color="#9CA3AF" />
                      ) : (
                        <ChevronDown size={16} color="#9CA3AF" />
                      )}
                    </View>
                    {expandedId === faq.id && (
                      <View className="p-3 bg-white">
                        <Text className="text-sm text-gray-600 leading-6">{faq.answer}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
});

HelpCenterPage.displayName = 'HelpCenterPage';

export default HelpCenterPage;
