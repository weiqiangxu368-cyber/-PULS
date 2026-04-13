import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Search,
  CircleAlert,
  Briefcase,
  FileText,
  MessageCircle,
  Phone,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Settings
} from 'lucide-react-taro';

/**
 * 企业端帮助中心页面
 */

// FAQ分类
interface FAQCategory {
  id: string;
  name: string;
  icon: typeof Briefcase;
  color: string;
  count: number;
}

// FAQ问题
interface FAQItem {
  id: number;
  categoryId: string;
  question: string;
  answer: string;
  isExpanded?: boolean;
}

// FAQ分类
const faqCategories: FAQCategory[] = [
  { id: 'account', name: '账号相关', icon: Settings, color: 'bg-blue-50 text-blue-600', count: 5 },
  { id: 'job', name: '发布职位', icon: Briefcase, color: 'bg-green-50 text-green-600', count: 8 },
  { id: 'resume', name: '简历管理', icon: FileText, color: 'bg-purple-50 text-purple-600', count: 6 },
  { id: 'interview', name: '面试安排', icon: MessageCircle, color: 'bg-orange-50 text-orange-600', count: 7 },
  { id: 'other', name: '其他问题', icon: CircleAlert, color: 'bg-gray-50 text-gray-600', count: 4 }
];

// FAQ数据
const faqItems: FAQItem[] = [
  {
    id: 1,
    categoryId: 'account',
    question: '如何修改企业信息？',
    answer: '进入"我的"->"企业信息"页面，点击右上角"编辑"按钮即可修改企业基本信息、联系方式等内容。修改后需等待审核通过才会生效。'
  },
  {
    id: 2,
    categoryId: 'account',
    question: '如何进行企业认证？',
    answer: '进入"我的"->"企业认证"页面，填写企业信息并上传营业执照，提交后等待审核。审核时间一般为1-3个工作日。'
  },
  {
    id: 3,
    categoryId: 'job',
    question: '如何发布招聘职位？',
    answer: '进入"职位管理"页面，点击右下角"+"按钮，填写职位名称、薪资范围、工作地点、职位描述等信息，完成后点击发布即可。'
  },
  {
    id: 4,
    categoryId: 'job',
    question: '职位发布后多久生效？',
    answer: '职位发布后立即生效，学生可以立即看到并投递简历。如需修改职位信息，可在职位详情页点击"编辑"按钮进行修改。'
  },
  {
    id: 5,
    categoryId: 'job',
    question: '如何下架职位？',
    answer: '进入职位详情页，点击"下架"按钮即可。下架后学生将无法看到该职位，但已投递的简历仍可查看。'
  },
  {
    id: 6,
    categoryId: 'resume',
    question: '如何查看投递的简历？',
    answer: '进入"简历管理"页面，可查看所有投递的简历。支持按职位、学历、经验等条件筛选，也可搜索候选人姓名或学校。'
  },
  {
    id: 7,
    categoryId: 'resume',
    question: '如何筛选简历？',
    answer: '在简历详情页可查看候选人的完整简历，包括基本信息、教育经历、工作经历等。可进行"通过"、"拒绝"、"安排面试"等操作。'
  },
  {
    id: 8,
    categoryId: 'interview',
    question: '如何安排面试？',
    answer: '在简历详情页点击"安排面试"按钮，选择面试时间、地点、面试官等信息，确认后系统将自动发送面试邀请通知给候选人。'
  },
  {
    id: 9,
    categoryId: 'interview',
    question: '如何修改面试时间？',
    answer: '进入"面试日程"页面，找到需要修改的面试记录，点击进入详情页后可修改面试时间、地点等信息，修改后会重新发送通知。'
  },
  {
    id: 10,
    categoryId: 'other',
    question: '如何联系平台客服？',
    answer: '您可以通过以下方式联系客服：\n1. 拨打客服电话：400-123-4567\n2. 发送邮件至：support@example.com\n3. 在线客服：工作日9:00-18:00'
  }
];

const HelpCenterPage = memo(() => {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [faqList, setFaqList] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setFaqList(faqItems);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    Taro.navigateBack();
  }, []);

  // 搜索FAQ
  const handleSearch = useCallback((keyword: string) => {
    setSearchKeyword(keyword);
  }, []);

  // 选择分类
  const handleSelectCategory = useCallback((categoryId: string) => {
    setSelectedCategory(prev => prev === categoryId ? null : categoryId);
  }, []);

  // 展开/收起FAQ
  const toggleFaqExpand = useCallback((faqId: number) => {
    setFaqList(prev => prev.map(item =>
      item.id === faqId ? { ...item, isExpanded: !item.isExpanded } : item
    ));
  }, []);

  // 联系客服
  const handleContactService = useCallback(() => {
    Taro.showActionSheet({
      itemList: ['拨打电话', '发送邮件'],
      success: (res) => {
        if (res.tapIndex === 0) {
          Taro.makePhoneCall({ phoneNumber: '400-123-4567' });
        } else if (res.tapIndex === 1) {
          Taro.showToast({ title: '请发送邮件至 support@example.com', icon: 'none' });
        }
      }
    });
  }, []);

  // 过滤后的FAQ列表
  const filteredFaqList = useMemo(() => {
    let result = faqList;
    
    // 按分类过滤
    if (selectedCategory) {
      result = result.filter(item => item.categoryId === selectedCategory);
    }
    
    // 按关键词过滤
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter(item =>
        item.question.toLowerCase().includes(keyword) ||
        item.answer.toLowerCase().includes(keyword)
      );
    }
    
    return result;
  }, [faqList, selectedCategory, searchKeyword]);

  // 热门问题
  const hotQuestions = useMemo(() => {
    return faqList.slice(0, 3);
  }, [faqList]);

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center gap-3" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white">帮助中心</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Text className="text-gray-400">加载中...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center gap-3" onClick={handleBack}>
          <ArrowLeft size={20} color="#FFFFFF" />
          <Text className="text-lg font-semibold text-white">帮助中心</Text>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 搜索框 */}
          <View className="bg-gray-50 rounded-xl px-4 py-3 flex flex-row items-center gap-2 mb-4">
            <Search size={18} color="#9CA3AF" />
            <View className="flex-1">
              <Input
                className="bg-transparent border-0 p-0 h-auto"
                placeholder="搜索问题..."
                value={searchKeyword}
                onInput={(e) => handleSearch(e.detail.value)}
              />
            </View>
          </View>

          {/* 问题分类 */}
          <View className="flex flex-row flex-wrap gap-2 mb-4">
            <Badge
              className={`rounded-full ${!selectedCategory ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
              onClick={() => setSelectedCategory(null)}
            >
              全部
            </Badge>
            {faqCategories.map(category => (
              <Badge
                key={category.id}
                className={`rounded-full ${selectedCategory === category.id ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
                onClick={() => handleSelectCategory(category.id)}
              >
                {category.name}
              </Badge>
            ))}
          </View>

          {/* 热门问题 */}
          {!selectedCategory && !searchKeyword && (
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <View className="flex flex-row items-center gap-2 mb-3">
                  <BookOpen size={18} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">热门问题</Text>
                </View>
                <View className="flex flex-col gap-2">
                  {hotQuestions.map((item, index) => (
                    <View
                      key={item.id}
                      className="flex flex-row items-center gap-3 py-2"
                      onClick={() => toggleFaqExpand(item.id)}
                    >
                      <View className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center">
                        <Text className="text-xs text-blue-600">{index + 1}</Text>
                      </View>
                      <Text className="text-sm text-gray-900 flex-1">{item.question}</Text>
                      <ChevronRight size={16} color="#9CA3AF" />
                    </View>
                  ))}
                </View>
              </CardContent>
            </Card>
          )}

          {/* FAQ列表 */}
          <View className="flex flex-col gap-3">
            {filteredFaqList.length === 0 ? (
              <Card className="shadow-sm rounded-2xl">
                <CardContent className="p-8 flex flex-col items-center justify-center">
                  <CircleAlert size={48} color="#E5E7EB" />
                  <Text className="text-gray-400 text-sm mt-2">暂无相关问题</Text>
                </CardContent>
              </Card>
            ) : (
              filteredFaqList.map(item => (
                <Card key={item.id} className="shadow-sm rounded-2xl">
                  <CardContent className="p-4">
                    <View
                      className="flex flex-row items-start justify-between"
                      onClick={() => toggleFaqExpand(item.id)}
                    >
                      <View className="flex-1 pr-3">
                        <Text className="text-sm font-medium text-gray-900">{item.question}</Text>
                      </View>
                      {item.isExpanded ? (
                        <ChevronUp size={18} color="#9CA3AF" />
                      ) : (
                        <ChevronDown size={18} color="#9CA3AF" />
                      )}
                    </View>
                    {item.isExpanded && (
                      <View className="mt-3 pt-3 border-t border-gray-100">
                        <Text className="text-sm text-gray-600 leading-6">{item.answer}</Text>
                      </View>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </View>

          {/* 联系客服 */}
          <Card className="shadow-sm rounded-2xl mt-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between">
                <View className="flex flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <Phone size={20} color="#2563EB" />
                  </View>
                  <View>
                    <Text className="text-sm font-medium text-gray-900">联系客服</Text>
                    <Text className="text-xs text-gray-500">工作日 9:00-18:00</Text>
                  </View>
                </View>
                <Button size="sm" onClick={handleContactService}>
                  立即咨询
                </Button>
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
