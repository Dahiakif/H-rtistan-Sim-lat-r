import { useEffect, useRef, useState } from 'react';
import { HUD } from './components/HUD';
import {
  DeadModal,
  DialogueModal,
  EmotesModal,
  HouseEditorDock,
  NotebookModal,
  RobberyModal,
  SettingsModal,
  ShopModal,
  VictoryModal,
} from './components/Modals';
import { MapModal } from './components/MapModal';
import { RealEstateModal } from './components/RealEstateModal';
import { TitleScreen } from './components/TitleScreen';
import { HirtistanEngine } from './game/engine';
import { HudSnapshot, ShopId } from './game/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HirtistanEngine | null>(null);

  const [snap, setSnap] = useState<HudSnapshot | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);
  const [showEmotes, setShowEmotes] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showRealEstate, setShowRealEstate] = useState(false);
  const [titleShop, setTitleShop] = useState<ShopId | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new HirtistanEngine(el, (nextSnap) => {
      setSnap(nextSnap);
    });
    engine.onHotkey = (action) => {
      if (action === 'settings') {
        setShowSettings((v) => !v);
        setShowNotebook(false);
        setShowEmotes(false);
        setShowMap(false);
      } else if (action === 'notebook') {
        setShowNotebook((v) => !v);
        setShowSettings(false);
        setShowEmotes(false);
        setShowMap(false);
      } else if (action === 'emotes') {
        setShowEmotes((v) => !v);
        setShowSettings(false);
        setShowNotebook(false);
        setShowMap(false);
      } else if (action === 'map') {
        setShowMap((v) => !v);
        setShowSettings(false);
        setShowNotebook(false);
        setShowEmotes(false);
      } else if (action === 'escape') {
        setShowSettings(false);
        setShowNotebook(false);
        setShowEmotes(false);
        setShowMap(false);
        setTitleShop(null);
      }
    };
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const activeShop = snap?.activeShop ?? titleShop;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e1116]">
      {/* Isolated WebGL canvas mount container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Title Screen overlay over live sunlit Hırtistan */}
      {snap?.screen === 'title' && (
        <TitleScreen
          money={snap.money}
          remainingGangs={snap.remainingGangMembers}
          totalGangs={snap.totalGangMembers}
          onStart={() => {
            setTitleShop(null);
            engineRef.current?.startGame();
          }}
          onResetGame={() => {
            setTitleShop(null);
            engineRef.current?.resetGame();
            engineRef.current?.startGame();
          }}
          onOpenSettings={() => setShowSettings(true)}
          onOpenShopCatalog={() => setTitleShop('market')}
          onOpenRealEstate={() => setShowRealEstate(true)}
          onOpenNotebook={() => setShowNotebook(true)}
        />
      )}

      {/* Active Gameplay HUD */}
      {snap?.screen === 'playing' && (
        <HUD
          snap={snap}
          onOpenSettings={() => {
            setShowSettings((v) => !v);
            setShowNotebook(false);
            setShowEmotes(false);
            setShowMap(false);
          }}
          onOpenNotebook={() => {
            setShowNotebook((v) => !v);
            setShowSettings(false);
            setShowEmotes(false);
            setShowMap(false);
          }}
          onOpenMap={() => {
            setShowMap((v) => !v);
            setShowSettings(false);
            setShowNotebook(false);
            setShowEmotes(false);
          }}
          onClearWaypoint={() => engineRef.current?.clearWaypoint()}
          onOpenEmotes={() => {
            setShowEmotes((v) => !v);
            setShowSettings(false);
            setShowNotebook(false);
            setShowMap(false);
          }}
          onOpenMarket={() => engineRef.current?.openShop('market')}
          onOpenRealEstate={() => {
            setShowRealEstate((v) => !v);
            setShowSettings(false);
            setShowNotebook(false);
            setShowEmotes(false);
            setShowMap(false);
          }}
          onToggleCamera={() => engineRef.current?.toggleCameraMode()}
          onToggleMobileControls={() =>
            engineRef.current?.updateSettings({ showMobileControls: !snap.settings.showMobileControls })
          }
          onJump={() => engineRef.current?.triggerJump()}
          onInteract={() => engineRef.current?.triggerInteract()}
          onAttack={() => engineRef.current?.triggerAttack()}
          onHoldAttack={(holding) => engineRef.current?.setHoldingAttack(holding)}
          onBikeTrick={(k) => engineRef.current?.performBikeTrick(k)}
          onEquipWeapon={(id) => engineRef.current?.equipWeapon(id)}
          onJoystick={(x, y) => engineRef.current?.setJoystick(x, y)}
          onToggleHouseEditor={() => engineRef.current?.toggleHouseEditor()}
          onExitHouse={() => engineRef.current?.exitHouse()}
          onSleepHouse={() => engineRef.current?.sleepInHouse()}
          onExitShop={() => engineRef.current?.exitShop()}
          onOpenCurrentShop={() => {
            if (snap.insideShopId) engineRef.current?.openShop(snap.insideShopId);
          }}
          onReturnToTitle={() => {
            setShowSettings(false);
            setShowNotebook(false);
            setShowEmotes(false);
            setShowMap(false);
            setShowRealEstate(false);
            setTitleShop(null);
            engineRef.current?.returnToTitle();
          }}
        />
      )}

      {/* House Interior Editor Dock */}
      {snap && (
        <HouseEditorDock
          snap={snap}
          onAddFurniture={(id) => engineRef.current?.addFurniture(id)}
          onMoveFurniture={(uid, dx, dz, dr) => engineRef.current?.moveFurniture(uid, dx, dz, dr)}
          onRemoveFurniture={(uid) => engineRef.current?.removeFurniture(uid)}
          onSetColors={(w, f) => engineRef.current?.setHouseColors(w, f)}
          onClose={() => engineRef.current?.toggleHouseEditor()}
        />
      )}

      {/* Modals */}
      {snap && activeShop && (
        <ShopModal
          snap={snap}
          shopId={activeShop}
          onSelectShop={(id) => {
            if (snap.activeShop) engineRef.current?.openShop(id);
            else setTitleShop(id);
          }}
          onBuy={(itemId) => engineRef.current?.buyItem(itemId)}
          onStartJob={(sId, kind) => {
            if (snap.screen === 'title') {
              engineRef.current?.startGame();
              setTitleShop(null);
            }
            engineRef.current?.startJob(sId, kind);
          }}
          onClose={() => {
            engineRef.current?.closeShop();
            setTitleShop(null);
          }}
        />
      )}

      {snap && showNotebook && (
        <NotebookModal snap={snap} onClose={() => setShowNotebook(false)} />
      )}

      {snap && showMap && (
        <MapModal
          snap={snap}
          onSetWaypoint={(x, z, label) => {
            engineRef.current?.setWaypoint(x, z, label);
          }}
          onClearWaypoint={() => engineRef.current?.clearWaypoint()}
          onClose={() => setShowMap(false)}
        />
      )}

      {snap && showRealEstate && (
        <RealEstateModal
          snap={snap}
          onBuy={(id) => {
            if (snap.screen === 'title') engineRef.current?.startGame();
            engineRef.current?.buyHouse(id);
          }}
          onSell={(id) => engineRef.current?.sellHouse(id)}
          onEnter={(id) => {
            if (snap.screen === 'title') engineRef.current?.startGame();
            engineRef.current?.enterHouse(id);
          }}
          onDecorate={(id) => {
            if (snap.screen === 'title') engineRef.current?.startGame();
            engineRef.current?.decorateHouse(id);
          }}
          onSetWaypoint={(x, z, label) => engineRef.current?.setWaypoint(x, z, label)}
          onClose={() => setShowRealEstate(false)}
        />
      )}

      {snap && showSettings && (
        <SettingsModal
          snap={snap}
          onUpdate={(patch) => engineRef.current?.updateSettings(patch)}
          onReturnToTitle={() => {
            setShowSettings(false);
            setShowNotebook(false);
            setShowEmotes(false);
            setShowMap(false);
            setShowRealEstate(false);
            setTitleShop(null);
            engineRef.current?.returnToTitle();
          }}
          onReset={() => engineRef.current?.resetGame()}
          onClose={() => setShowSettings(false)}
        />
      )}

      {snap && showEmotes && (
        <EmotesModal
          activeEmote={snap.activeEmote}
          onTrigger={(id) => engineRef.current?.triggerEmote(id)}
          onClose={() => setShowEmotes(false)}
        />
      )}

      {snap?.dialogue && (
        <DialogueModal
          snap={snap}
          onOption={(optId) => engineRef.current?.handleDialogueOption(optId)}
          onClose={() => engineRef.current?.closeDialogue()}
        />
      )}

      {snap?.robbery && (
        <RobberyModal
          snap={snap}
          onGrab={(id) => engineRef.current?.grabRobberyLoot(id)}
          onFinish={(caught) => engineRef.current?.finishRobbery(caught)}
          onClose={() => engineRef.current?.closeRobbery()}
        />
      )}

      {snap?.victoryModal && (
        <VictoryModal onClose={() => engineRef.current?.closeVictory()} />
      )}

      {snap?.deadModal && (
        <DeadModal onRespawn={() => engineRef.current?.respawnAfterDeath()} />
      )}
    </div>
  );
}
