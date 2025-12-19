import { useEffect, useState } from 'react';
import { useUI } from './store/useStore';
import { useMarketEngine } from './hooks/useMarketEngine';
import { useOrderFills } from './hooks/useOrderFills';
import { Header } from './components/Header';
import { NewsRoller } from './components/NewsRoller';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { AddWidgetSheet } from './components/AddWidgetSheet';
import { OrderEntrySheet } from './components/OrderEntrySheet';
import { SearchSheet } from './components/SearchSheet';
import { NewsSheet } from './components/NewsSheet';
import { AccountSheet } from './components/AccountSheet';

function App() {
  const { mode, setMode } = useUI();
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [orderEntryOpen, setOrderEntryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  
  useMarketEngine();
  useOrderFills();

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K: Instrument search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      
      // Esc: Exit modes and close overlays
      if (e.key === 'Escape') {
        if (mode !== 'normal') {
          setMode('normal');
        }
        setAddWidgetOpen(false);
        setOrderEntryOpen(false);
        setSearchOpen(false);
        setNewsOpen(false);
        setAccountOpen(false);
      }

      // Cmd/Ctrl + R: Reset layout (if needed)
      if ((e.metaKey || e.ctrlKey) && e.key === 'r') {
        e.preventDefault();
        // Reset handled by layout system
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [mode, setMode]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-background flex flex-col m-0 p-0">
      <Header 
        onOrderClick={() => setOrderEntryOpen(true)}
        onAddWidgetClick={() => setAddWidgetOpen(true)}
        onSearchClick={() => setSearchOpen(true)}
        onNewsClick={() => setNewsOpen(true)}
        onAccountClick={() => setAccountOpen(true)}
      />
      <NewsRoller />
      
      <div className="flex-1 relative overflow-hidden w-full">
        <WorkspaceLayout onAddWidgetClick={() => setAddWidgetOpen(true)} />
      </div>

      <AddWidgetSheet open={addWidgetOpen} onOpenChange={setAddWidgetOpen} />
      <OrderEntrySheet open={orderEntryOpen} onOpenChange={setOrderEntryOpen} />
      <SearchSheet open={searchOpen} onOpenChange={setSearchOpen} />
      <NewsSheet open={newsOpen} onOpenChange={setNewsOpen} />
      <AccountSheet open={accountOpen} onOpenChange={setAccountOpen} />
    </div>
  );
}

export default App;
