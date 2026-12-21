import { CalendarDays, ListChecks, ShoppingBasket, BookOpen, Dumbbell, UserRound } from 'lucide-react';

const TABS = [
  { id: 'week', label: 'Week', Icon: CalendarDays },
  { id: 'prep', label: 'Prep', Icon: ListChecks },
  { id: 'groceries', label: 'Groceries', Icon: ShoppingBasket },
  { id: 'recipes', label: 'Recipes', Icon: BookOpen },
  { id: 'train', label: 'Train', Icon: Dumbbell },
  { id: 'profile', label: 'Profile', Icon: UserRound },
];

export default function BottomNav({ tab, setTab }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[440px] -translate-x-1/2 border-t border-line bg-canvas/95 pb-safe backdrop-blur-md sm:bottom-6 sm:rounded-b-[28px]">
      <div className="grid grid-cols-6">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => {
                setTab(id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-semibold transition ${
                active ? 'text-terracotta' : 'text-ink-faint hover:text-ink-soft'
              }`}
            >
              <span className={`absolute top-0 h-[2px] rounded-full bg-terracotta transition-all duration-300 ${active ? 'w-8' : 'w-0'}`} />
              <Icon size={20} strokeWidth={active ? 2.2 : 1.7} />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
