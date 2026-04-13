import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { memo, useState, useCallback, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Building,
  CircleCheck,
  Clock,
  X,
  Upload,
  FileText,
  Phone,
  Mail,
  MapPin,
  CircleAlert,
  Loader
} from 'lucide-react-taro';
import { Network } from '@/network';

/**
 * 企业认证页面
 * 功能：查看认证状态、提交/修改认证信息
 */

// 认证状态
type CertificationStatus = 'not_submitted' | 'pending' | 'approved' | 'rejected';

// 企业类型
type CompanyType = 'state_owned' | 'private' | 'foreign' | 'joint_venture';

// 企业规模
type CompanyScale = '0-50' | '50-150' | '150-500' | '500-1000' | '1000+';

// 认证信息
interface CertificationInfo {
  id?: number;
  status: CertificationStatus;
  companyName: string;
  creditCode: string;
  companyType?: CompanyType;
  industry?: string;
  scale?: CompanyScale;
  legalPerson?: string;
  phone: string;
  email: string;
  address: string;
  province?: string;
  city?: string;
  description?: string;
  website?: string;
  businessLicense: string;
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
}

// 状态配置
const statusConfig: Record<CertificationStatus, {
  label: string;
  className: string;
  icon: typeof CircleCheck;
  color: string;
}> = {
  not_submitted: { label: '未提交', className: 'bg-gray-50 text-gray-600', icon: Clock, color: '#6B7280' },
  pending: { label: '审核中', className: 'bg-yellow-50 text-yellow-600', icon: Clock, color: '#EAB308' },
  approved: { label: '已认证', className: 'bg-green-50 text-green-600', icon: CircleCheck, color: '#22C55E' },
  rejected: { label: '已驳回', className: 'bg-red-50 text-red-600', icon: X, color: '#EF4444' }
};

// 企业类型选项
const companyTypeOptions: { value: CompanyType; label: string }[] = [
  { value: 'state_owned', label: '国有企业' },
  { value: 'private', label: '民营企业' },
  { value: 'foreign', label: '外资企业' },
  { value: 'joint_venture', label: '合资企业' },
];

// 企业规模选项
const scaleOptions: { value: CompanyScale; label: string }[] = [
  { value: '0-50', label: '0-50人' },
  { value: '50-150', label: '50-150人' },
  { value: '150-500', label: '150-500人' },
  { value: '500-1000', label: '500-1000人' },
  { value: '1000+', label: '1000人以上' },
];

const CertificationPage = memo(() => {
  const [certInfo, setCertInfo] = useState<CertificationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  // 表单数据
  const [formData, setFormData] = useState({
    companyName: '',
    creditCode: '',
    companyType: 'private' as CompanyType,
    industry: '',
    scale: '0-50' as CompanyScale,
    address: '',
    province: '',
    city: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    description: '',
    website: '',
    businessLicense: '',
  });

  // 加载数据
  useEffect(() => {
    loadCertification();
  }, []);

  const loadCertification = useCallback(async () => {
    try {
      setLoading(true);
      const res = await Network.request({
        url: '/api/enterprise/certification',
        method: 'GET',
      });

      console.log('[Certification] Response:', res.data);

      if (res.data.code === 200) {
        const data = res.data.data;
        setCertInfo(data);
        
        // 填充表单
        setFormData({
          companyName: data.companyName || '',
          creditCode: data.creditCode || '',
          companyType: data.companyType || 'private',
          industry: data.industry || '',
          scale: data.scale || '0-50',
          address: data.address || '',
          province: data.province || '',
          city: data.city || '',
          contactPerson: data.contactPerson || '',
          contactPhone: data.contactPhone || '',
          contactEmail: data.contactEmail || '',
          description: data.description || '',
          website: data.website || '',
          businessLicense: data.businessLicense || '',
        });
      }
    } catch (error) {
      console.error('[Certification] Load error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  }, []);

  // 返回
  const handleBack = useCallback(() => {
    if (editMode) {
      setEditMode(false);
    } else {
      const pages = Taro.getCurrentPages();
      if (pages.length > 1) {
        Taro.navigateBack();
      } else {
        Taro.switchTab({ url: '/packageEnterprise/pages/index/index' });
      }
    }
  }, [editMode]);

  // 上传营业执照
  const handleUploadLicense = useCallback(() => {
    Taro.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const tempFilePath = res.tempFilePaths[0];
        Taro.showLoading({ title: '上传中...' });
        
        try {
          // TODO: 对接真实上传接口
          // const uploadRes = await Network.uploadFile({
          //   url: '/api/upload',
          //   filePath: tempFilePath,
          //   name: 'file',
          // });
          
          // 模拟上传成功
          setTimeout(() => {
            setFormData(prev => ({ ...prev, businessLicense: tempFilePath }));
            Taro.hideLoading();
            Taro.showToast({ title: '上传成功', icon: 'success' });
          }, 500);
        } catch (error) {
          Taro.hideLoading();
          Taro.showToast({ title: '上传失败', icon: 'none' });
        }
      },
    });
  }, []);

  // 提交认证
  const handleSubmit = useCallback(async () => {
    // 表单验证
    if (!formData.companyName.trim()) {
      Taro.showToast({ title: '请输入企业名称', icon: 'none' });
      return;
    }
    if (!formData.creditCode.trim() || formData.creditCode.length !== 18) {
      Taro.showToast({ title: '请输入正确的统一社会信用代码', icon: 'none' });
      return;
    }
    if (!formData.industry.trim()) {
      Taro.showToast({ title: '请输入所属行业', icon: 'none' });
      return;
    }
    if (!formData.address.trim()) {
      Taro.showToast({ title: '请输入企业地址', icon: 'none' });
      return;
    }
    if (!formData.contactPerson.trim()) {
      Taro.showToast({ title: '请输入联系人', icon: 'none' });
      return;
    }
    if (!formData.contactPhone.trim() || !/^1[3-9]\d{9}$/.test(formData.contactPhone)) {
      Taro.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }
    // 邮箱格式验证
    if (formData.contactEmail && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.contactEmail)) {
      Taro.showToast({ title: '请输入正确的邮箱格式', icon: 'none' });
      return;
    }
    if (!formData.businessLicense) {
      Taro.showToast({ title: '请上传营业执照', icon: 'none' });
      return;
    }

    try {
      setSubmitting(true);
      Taro.showLoading({ title: '提交中...' });

      const res = await Network.request({
        url: '/api/enterprise/certification',
        method: 'POST',
        data: {
          companyName: formData.companyName,
          creditCode: formData.creditCode,
          companyType: formData.companyType,
          industry: formData.industry,
          scale: formData.scale,
          address: formData.address,
          province: formData.province || '北京市',
          city: formData.city || '北京市',
          contactPerson: formData.contactPerson,
          contactPhone: formData.contactPhone,
          contactEmail: formData.contactEmail || undefined,
          description: formData.description || undefined,
          website: formData.website || undefined,
          businessLicense: formData.businessLicense,
        },
      });

      Taro.hideLoading();

      if (res.data.code === 200) {
        Taro.showToast({ title: '提交成功', icon: 'success' });
        setEditMode(false);
        loadCertification();
      } else {
        Taro.showToast({ title: res.data.message || '提交失败', icon: 'none' });
      }
    } catch (error) {
      Taro.hideLoading();
      console.error('[Certification] Submit error:', error);
      Taro.showToast({ title: '提交失败', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  }, [formData, loadCertification]);

  // 联系客服
  const handleContact = useCallback(() => {
    Taro.makePhoneCall({ phoneNumber: '400-123-4567' });
  }, []);

  // 状态图标和文本
  const statusDisplay = certInfo ? statusConfig[certInfo.status] : null;

  if (loading) {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white ml-3">企业认证</Text>
          </View>
        </View>
        <View className="flex-1 flex items-center justify-center">
          <Loader size={32} color="#2563EB" className="animate-spin" />
        </View>
      </View>
    );
  }

  // 编辑模式
  if (editMode || certInfo?.status === 'not_submitted') {
    return (
      <View className="min-h-screen bg-gray-50 flex flex-col">
        {/* 顶部导航 - 企业端风格 */}
        <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
          <View className="flex flex-row items-center" onClick={handleBack}>
            <ArrowLeft size={20} color="#FFFFFF" />
            <Text className="text-lg font-semibold text-white ml-3">
              {certInfo?.status === 'not_submitted' ? '企业认证' : '修改认证信息'}
            </Text>
          </View>
        </View>

        <ScrollView scrollY className="flex-1">
          <View className="p-4 pb-24">
            {/* 基本信息 */}
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-4">基本信息</Text>
                
                <View className="flex flex-col gap-4">
                  {/* 企业名称 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">企业名称 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        placeholder="请输入营业执照上的企业名称"
                        value={formData.companyName}
                        onInput={(e) => setFormData(prev => ({ ...prev, companyName: e.detail.value }))}
                        maxlength={100}
                      />
                    </View>
                  </View>

                  {/* 统一社会信用代码 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">统一社会信用代码 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        placeholder="请输入18位统一社会信用代码"
                        maxlength={18}
                        value={formData.creditCode}
                        onInput={(e) => setFormData(prev => ({ ...prev, creditCode: e.detail.value.toUpperCase() }))}
                      />
                    </View>
                  </View>

                  {/* 企业类型 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">企业类型 <Text className="text-red-500">*</Text></Text>
                    <View className="flex flex-row flex-wrap gap-2">
                      {companyTypeOptions.map(opt => (
                        <Badge
                          key={opt.value}
                          className={`rounded-full ${formData.companyType === opt.value ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
                          onClick={() => setFormData(prev => ({ ...prev, companyType: opt.value }))}
                        >
                          {opt.label}
                        </Badge>
                      ))}
                    </View>
                  </View>

                  {/* 所属行业 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">所属行业 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        placeholder="如：互联网/电子商务"
                        value={formData.industry}
                        onInput={(e) => setFormData(prev => ({ ...prev, industry: e.detail.value }))}
                        maxlength={50}
                      />
                    </View>
                  </View>

                  {/* 企业规模 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">企业规模</Text>
                    <View className="flex flex-row flex-wrap gap-2">
                      {scaleOptions.map(opt => (
                        <Badge
                          key={opt.value}
                          className={`rounded-full ${formData.scale === opt.value ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}
                          onClick={() => setFormData(prev => ({ ...prev, scale: opt.value }))}
                        >
                          {opt.label}
                        </Badge>
                      ))}
                    </View>
                  </View>

                  {/* 企业地址 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">企业地址 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        placeholder="请输入详细地址"
                        value={formData.address}
                        onInput={(e) => setFormData(prev => ({ ...prev, address: e.detail.value }))}
                      />
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 联系信息 */}
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-4">联系信息</Text>
                
                <View className="flex flex-col gap-4">
                  {/* 联系人 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">联系人 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        placeholder="请输入联系人姓名"
                        value={formData.contactPerson}
                        onInput={(e) => setFormData(prev => ({ ...prev, contactPerson: e.detail.value }))}
                        maxlength={20}
                      />
                    </View>
                  </View>

                  {/* 联系电话 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">联系电话 <Text className="text-red-500">*</Text></Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        type="number"
                        placeholder="请输入手机号"
                        maxlength={11}
                        value={formData.contactPhone}
                        onInput={(e) => setFormData(prev => ({ ...prev, contactPhone: e.detail.value }))}
                      />
                    </View>
                  </View>

                  {/* 企业邮箱 */}
                  <View className="flex flex-col gap-2">
                    <Text className="text-sm text-gray-700">企业邮箱</Text>
                    <View className="bg-gray-50 rounded-lg px-4 py-3">
                      <Input
                        className="bg-transparent border-0 p-0 h-auto"
                        placeholder="请输入企业邮箱"
                        value={formData.contactEmail}
                        onInput={(e) => setFormData(prev => ({ ...prev, contactEmail: e.detail.value }))}
                      />
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>

            {/* 营业执照 */}
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-4">营业执照 <Text className="text-red-500">*</Text></Text>
                
                {formData.businessLicense ? (
                  <View className="bg-gray-50 rounded-xl p-3">
                    <View 
                      className="w-full h-40 bg-gray-200 rounded-lg flex items-center justify-center mb-3 overflow-hidden"
                      onClick={() => Taro.previewImage({ urls: [formData.businessLicense] })}
                    >
                      {formData.businessLicense.startsWith('http') ? (
                        <FileText size={32} color="#9CA3AF" />
                      ) : (
                        <FileText size={32} color="#9CA3AF" />
                      )}
                    </View>
                    <View className="flex flex-row items-center justify-between">
                      <Text className="text-xs text-gray-500">点击查看大图</Text>
                      <Button size="sm" variant="outline" onClick={handleUploadLicense}>
                        更换
                      </Button>
                    </View>
                  </View>
                ) : (
                  <View 
                    className="border-2 border-dashed border-gray-200 rounded-xl h-40 flex flex-col items-center justify-center"
                    onClick={handleUploadLicense}
                  >
                    <Upload size={32} color="#9CA3AF" />
                    <Text className="text-sm text-gray-400 mt-2">点击上传营业执照</Text>
                    <Text className="text-xs text-gray-300 mt-1">支持 jpg、png 格式</Text>
                  </View>
                )}
              </CardContent>
            </Card>

            {/* 认证须知 */}
            <Card className="shadow-sm rounded-2xl mb-4">
              <CardContent className="p-4">
                <Text className="text-base font-semibold text-gray-900 mb-3">认证须知</Text>
                <View className="flex flex-col gap-2">
                  <Text className="text-xs text-gray-500">1. 请确保上传的营业执照清晰可见，信息完整</Text>
                  <Text className="text-xs text-gray-500">2. 企业信息需与营业执照信息一致</Text>
                  <Text className="text-xs text-gray-500">3. 认证审核时间为1-3个工作日</Text>
                  <Text className="text-xs text-gray-500">4. 如有疑问请联系客服：400-123-4567</Text>
                </View>
              </CardContent>
            </Card>
          </View>
        </ScrollView>

        {/* 底部提交按钮 */}
        <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4" style={{ paddingBottom: '34px' }}>
          <Button 
            className="w-full" 
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? '提交中...' : '提交认证'}
          </Button>
        </View>
      </View>
    );
  }

  // 查看模式
  return (
    <View className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部导航 - 企业端风格 */}
      <View className="bg-[#2563EB] px-4 pt-3 pb-4 rounded-b-2xl flex-shrink-0">
        <View className="flex flex-row items-center" onClick={handleBack}>
          <ArrowLeft size={20} color="#FFFFFF" />
          <Text className="text-lg font-semibold text-white ml-3">企业认证</Text>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView scrollY className="flex-1">
        <View className="p-4">
          {/* 认证状态卡片 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <View className="flex flex-row items-center justify-between mb-4">
                <View className="flex flex-row items-center gap-2">
                  <Building size={20} color="#2563EB" />
                  <Text className="text-base font-semibold text-gray-900">认证状态</Text>
                </View>
                {statusDisplay && (
                  <Badge className={statusDisplay.className}>
                    <statusDisplay.icon size={12} color={statusDisplay.color} className="mr-1" />
                    {statusDisplay.label}
                  </Badge>
                )}
              </View>

              {/* 已认证 */}
              {certInfo?.status === 'approved' && (
                <View className="flex flex-col items-center py-4">
                  <View className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-3">
                    <CircleCheck size={32} color="#22C55E" />
                  </View>
                  <Text className="text-base font-semibold text-gray-900 mb-1">认证通过</Text>
                  <Text className="text-sm text-gray-500">
                    审核时间：{certInfo.reviewedAt}
                  </Text>
                </View>
              )}

              {/* 审核中 */}
              {certInfo?.status === 'pending' && (
                <View className="flex flex-col items-center py-4">
                  <View className="w-16 h-16 rounded-full bg-yellow-50 flex items-center justify-center mb-3">
                    <Clock size={32} color="#EAB308" />
                  </View>
                  <Text className="text-base font-semibold text-gray-900 mb-1">审核中</Text>
                  <Text className="text-sm text-gray-500">
                    提交时间：{certInfo.submittedAt}
                  </Text>
                  <Text className="text-xs text-gray-400 mt-2">预计1-3个工作日内完成审核</Text>
                </View>
              )}

              {/* 已驳回 */}
              {certInfo?.status === 'rejected' && (
                <View className="py-4">
                  <View className="flex flex-col items-center mb-4">
                    <View className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-3">
                      <X size={32} color="#EF4444" />
                    </View>
                    <Text className="text-base font-semibold text-gray-900 mb-1">认证未通过</Text>
                  </View>
                  {certInfo.rejectionReason && (
                    <View className="bg-red-50 rounded-xl p-3">
                      <View className="flex flex-row items-start gap-2">
                        <CircleAlert size={16} color="#EF4444" />
                        <View className="flex-1">
                          <Text className="text-xs font-medium text-red-600 mb-1">驳回原因</Text>
                          <Text className="text-xs text-red-500">{certInfo.rejectionReason}</Text>
                        </View>
                      </View>
                    </View>
                  )}
                </View>
              )}
            </CardContent>
          </Card>

          {/* 企业基本信息 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-4">企业信息</Text>
              
              <View className="flex flex-col gap-3">
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">企业名称</Text>
                  <Text className="text-sm text-gray-900">{certInfo?.companyName}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                <View className="flex flex-row items-center justify-between py-2">
                  <Text className="text-sm text-gray-500">统一社会信用代码</Text>
                  <Text className="text-sm text-gray-900">{certInfo?.creditCode}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                {certInfo?.industry && (
                  <>
                    <View className="flex flex-row items-center justify-between py-2">
                      <Text className="text-sm text-gray-500">所属行业</Text>
                      <Text className="text-sm text-gray-900">{certInfo.industry}</Text>
                    </View>
                    <View className="h-px bg-gray-100" />
                  </>
                )}
                
                <View className="flex flex-row items-center justify-between py-2">
                  <View className="flex flex-row items-center gap-1">
                    <Phone size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-500">联系电话</Text>
                  </View>
                  <Text className="text-sm text-gray-900">{certInfo?.phone}</Text>
                </View>
                <View className="h-px bg-gray-100" />
                
                {certInfo?.email && (
                  <>
                    <View className="flex flex-row items-center justify-between py-2">
                      <View className="flex flex-row items-center gap-1">
                        <Mail size={14} color="#6B7280" />
                        <Text className="text-sm text-gray-500">企业邮箱</Text>
                      </View>
                      <Text className="text-sm text-gray-900">{certInfo.email}</Text>
                    </View>
                    <View className="h-px bg-gray-100" />
                  </>
                )}
                
                <View className="flex flex-row items-start justify-between py-2">
                  <View className="flex flex-row items-center gap-1">
                    <MapPin size={14} color="#6B7280" />
                    <Text className="text-sm text-gray-500">企业地址</Text>
                  </View>
                  <Text className="text-sm text-gray-900 text-right flex-1 ml-4">
                    {certInfo?.address}
                  </Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* 营业执照 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-4">营业执照</Text>
              
              {certInfo?.businessLicense ? (
                <View className="bg-gray-50 rounded-xl p-3">
                  <View 
                    className="w-full h-40 bg-gray-200 rounded-lg flex items-center justify-center mb-3 overflow-hidden"
                    onClick={() => Taro.previewImage({ urls: [certInfo.businessLicense] })}
                  >
                    <FileText size={32} color="#9CA3AF" />
                  </View>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-xs text-gray-500">点击查看大图</Text>
                    {(certInfo.status === 'rejected' || certInfo.status === 'approved') && (
                      <Button size="sm" variant="outline" onClick={() => setEditMode(true)}>
                        更换
                      </Button>
                    )}
                  </View>
                </View>
              ) : (
                <View 
                  className="border-2 border-dashed border-gray-200 rounded-xl h-40 flex flex-col items-center justify-center"
                  onClick={handleUploadLicense}
                >
                  <Upload size={32} color="#9CA3AF" />
                  <Text className="text-sm text-gray-400 mt-2">点击上传营业执照</Text>
                  <Text className="text-xs text-gray-300 mt-1">支持 jpg、png 格式</Text>
                </View>
              )}
            </CardContent>
          </Card>

          {/* 认证须知 */}
          <Card className="shadow-sm rounded-2xl mb-4">
            <CardContent className="p-4">
              <Text className="text-base font-semibold text-gray-900 mb-3">认证须知</Text>
              <View className="flex flex-col gap-2">
                <Text className="text-xs text-gray-500">1. 请确保上传的营业执照清晰可见，信息完整</Text>
                <Text className="text-xs text-gray-500">2. 企业信息需与营业执照信息一致</Text>
                <Text className="text-xs text-gray-500">3. 认证审核时间为1-3个工作日</Text>
                <Text className="text-xs text-gray-500">4. 如有疑问请联系客服：400-123-4567</Text>
              </View>
            </CardContent>
          </Card>

          {/* 操作按钮 */}
          <View className="flex flex-col gap-3 pb-8">
            {certInfo?.status === 'rejected' && (
              <Button className="w-full" onClick={() => setEditMode(true)}>
                重新提交
              </Button>
            )}
            
            {certInfo?.status === 'pending' && (
              <Button className="w-full" variant="outline" onClick={handleContact}>
                联系客服
              </Button>
            )}
            
            {certInfo?.status === 'approved' && (
              <>
                <Button className="w-full" variant="outline" onClick={() => setEditMode(true)}>
                  修改认证信息
                </Button>
                <Button className="w-full" variant="outline" onClick={handleContact}>
                  联系客服
                </Button>
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
});

CertificationPage.displayName = 'CertificationPage';

export default CertificationPage;
