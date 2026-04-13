import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { Book, Video, FileText, Link, ChevronLeft, Brain } from 'lucide-react-taro';

/**
 * 就业资源库页面
 * 浅蓝色清爽风格
 */

const ResourcePage = () => {
  const handleBack = () => {
    Taro.navigateBack();
  };

  const resources = [
    { icon: <Book size={24} color="#FFFFFF" />, title: '求职指南', desc: '面试技巧、简历模板', gradient: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' },
    { icon: <Video size={24} color="#FFFFFF" />, title: '视频课程', desc: '职场技能培训', gradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
    { icon: <FileText size={24} color="#FFFFFF" />, title: '政策法规', desc: '劳动法、就业政策', gradient: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' },
    { icon: <Link size={24} color="#FFFFFF" />, title: '外部链接', desc: '官方招聘平台', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' }
  ];

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 顶部标题栏 - 浅蓝色渐变 */}
      <View 
        className="px-4 pt-12 pb-4"
        style={{ background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)' }}
      >
        <View className="flex flex-row items-center gap-3">
          <View 
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white shadow-sm"
            onClick={handleBack}
          >
            <ChevronLeft size={18} color="#3B82F6" />
          </View>
          <View className="flex flex-row items-center gap-3 flex-1">
            <View className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%)' }}>
              <Brain size={24} color="#fff" />
            </View>
            <View className="flex flex-col">
              <Text className="text-xl font-bold text-gray-900">就业资源库</Text>
              <Text className="text-sm text-gray-500">精选求职资源，助力职业发展</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView scrollY className="px-4 py-4" style={{ height: 'calc(100vh - 100px)' }}>
        {resources.map((item, idx) => (
          <View 
            key={idx} 
            className="mb-3 rounded-2xl bg-white shadow-sm overflow-hidden"
          >
            <View className="p-4">
              <View className="flex flex-row items-center gap-3">
                <View style={{ width: '48px', height: '48px', borderRadius: '12px', background: item.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.icon}
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-gray-900">{item.title}</Text>
                  <Text className="text-sm text-gray-500">{item.desc}</Text>
                </View>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default ResourcePage;
