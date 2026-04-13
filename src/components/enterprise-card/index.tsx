import { View, Text, Image } from '@tarojs/components';
import { Users, Calendar, MapPin, Eye, ChevronRight, Clock, Building2 } from 'lucide-react-taro';

interface EnterpriseCardProps {
  /** 企业名称 */
  name: string;
  /** 企业Logo */
  logo?: string;
  /** 标签：宣讲会/双选会/专场 */
  tag?: string;
  /** 宣讲会时间 */
  time?: string;
  /** 企业类型 */
  type?: string;
  /** 企业规模 */
  scale?: string;
  /** 日期 */
  date?: string;
  /** 地址 */
  address?: string;
  /** 浏览量 */
  views?: number;
  /** 是否已过期 */
  isExpired?: boolean;
  /** 点击事件 */
  onClick?: () => void;
}

// 企业logo颜色映射（根据企业名生成一致的颜色）
const getLogoColors = (name: string): { bg: string; text: string } => {
  const colorSets = [
    { bg: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #4ECDC4 0%, #7EDDD6 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #667EEA 0%, #8899EE 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #F093FB 0%, #F5576C 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #FA709A 0%, #FEE140 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #30CFD0 0%, #330867 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #A18CD1 0%, #FBC2EB 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #FF9A56 0%, #FF6A00 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #00B4DB 0%, #0083B0 100%)', text: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #11998E 0%, #38EF7D 100%)', text: '#FFFFFF' },
  ];
  const index = name.charCodeAt(0) % colorSets.length;
  return colorSets[index];
};

const EnterpriseCard: React.FC<EnterpriseCardProps> = ({
  name,
  logo,
  tag = '宣讲会',
  time,
  type,
  scale,
  date,
  address,
  views = 0,
  isExpired = false,
  onClick,
}) => {
  const colors = getLogoColors(name);
  const logoText = name.slice(0, 2);

  return (
    <View
      className="flex flex-row bg-white"
      style={{ padding: '14px 16px' }}
      onClick={onClick}
    >
      {/* 左侧：企业Logo */}
      <View style={{ marginRight: '14px', flexShrink: 0 }}>
        {logo ? (
          <Image
            src={logo}
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '12px',
              border: '1px solid #F3F4F6',
            }}
            mode="aspectFit"
          />
        ) : (
          <View
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '12px',
              background: colors.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            <Text
              className="text-xl font-bold"
              style={{ color: colors.text }}
            >
              {logoText}
            </Text>
          </View>
        )}
      </View>

      {/* 右侧：企业信息 */}
      <View className="flex-1 flex flex-col justify-between overflow-hidden">
        {/* 第一行：标签 + 企业名 + 时间 */}
        <View className="flex flex-row items-center mb-2">
          <View
            style={{
              padding: '2px 8px',
              borderRadius: '4px',
              background: '#FF7A45',
              marginRight: '10px',
            }}
          >
            <Text className="text-xs text-white font-medium">{tag}</Text>
          </View>
          <Text
            className="text-base font-semibold text-gray-800 flex-1 overflow-hidden"
            style={{
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              marginRight: '8px',
            }}
          >
            {name}
          </Text>
          {time && (
            <View className="flex flex-row items-center">
              <Clock size={12} color="#666666" style={{ marginRight: '4px' }} />
              <Text className="text-sm text-gray-700 font-medium">{time}</Text>
            </View>
          )}
        </View>

        {/* 第二行：企业类型 | 人数 | 日期 */}
        <View className="flex flex-row items-center text-xs text-gray-500 mb-2">
          {type && (
            <>
              <Building2 size={12} color="#999999" style={{ marginRight: '4px' }} />
              <Text>{type}</Text>
            </>
          )}
          {type && scale && (
            <Text style={{ margin: '0 8px', color: '#E5E7EB' }}>|</Text>
          )}
          {scale && (
            <>
              <Users size={12} color="#999999" style={{ marginRight: '4px' }} />
              <Text>{scale}</Text>
            </>
          )}
          {scale && date && (
            <Text style={{ margin: '0 8px', color: '#E5E7EB' }}>|</Text>
          )}
          {date && (
            <>
              <Calendar size={12} color="#999999" style={{ marginRight: '4px' }} />
              <Text>{date}</Text>
            </>
          )}
        </View>

        {/* 第三行：地址 + 浏览量 */}
        <View className="flex flex-row items-center justify-between">
          <View className="flex flex-row items-center text-xs text-gray-400 flex-1 overflow-hidden">
            {address && (
              <>
                <MapPin size={12} color="#BBBBBB" style={{ marginRight: '4px', flexShrink: 0 }} />
                <Text
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {address}
                </Text>
              </>
            )}
          </View>
          <View className="flex flex-row items-center text-xs text-gray-400 ml-2">
            <Eye size={12} color="#BBBBBB" style={{ marginRight: '4px' }} />
            <Text>{views}</Text>
            {isExpired && (
              <View
                style={{
                  marginLeft: '8px',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  background: '#F5F5F5',
                }}
              >
                <Text className="text-xs text-gray-400">已过</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* 右侧箭头 */}
      <View
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: '8px',
        }}
      >
        <ChevronRight size={20} color="#CCCCCC" />
      </View>
    </View>
  );
};

export default EnterpriseCard;
