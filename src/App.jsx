import { useMemo, useState } from 'react';
import { useAppState, plans } from './lib/store.js';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import WeekTab from './tabs/WeekTab.jsx';
import PrepTab from './tabs/PrepTab.jsx';
import GroceriesTab from './tabs/GroceriesTab.jsx';
import RecipesTab from './tabs/RecipesTab.jsx';
import TrainTab from './tabs/TrainTab.jsx';
import ProfileTab from './tabs/ProfileTab.jsx';

export default function App() {
  const app = useAppState();
  const [tab, setTab] = useState('week');
  const week = app.state.week;
  const weekMeta = useMemo(() => plans[week], [week]);

  return (
    <div className="min-h-screen sm:py-6">
      <div className="relative mx-auto min-h-screen w-full max-w-[440px] bg-canvas sm:min-h-[calc(100vh-3rem)] sm:overflow-hidden sm:rounded-[28px] sm:border sm:border-line sm:shadow-soft">
        <Header app={app} weekMeta={weekMeta} showWeek={!['train', 'profile'].includes(tab)} />
        <main key={['train', 'profile'].includes(tab) ? tab : `${tab}-${week}`} className="animate-fadeUp px-4 pb-44 pt-3">
          {tab === 'week' && <WeekTab app={app} />}
          {tab === 'prep' && <PrepTab app={app} />}
          {tab === 'groceries' && <GroceriesTab app={app} />}
          {tab === 'recipes' && <RecipesTab app={app} />}
          {tab === 'train' && <TrainTab app={app} />}
          {tab === 'profile' && <ProfileTab app={app} />}
        </main>
        <BottomNav tab={tab} setTab={setTab} />
      </div>
    </div>
  );
}
