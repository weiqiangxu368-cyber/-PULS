import { UserProvider } from '@/stores/user';
import { PropsWithChildren } from 'react';
import { LucideTaroProvider } from 'lucide-react-taro';
import '@/app.css';
import { Preset } from './presets';

const App = ({ children }: PropsWithChildren) => {
  return (
    <LucideTaroProvider defaultColor="#000" defaultSize={24}>
      <UserProvider>
        <Preset>{children}</Preset>
      </UserProvider>
    </LucideTaroProvider>
  );
};

export default App;
