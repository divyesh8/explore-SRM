import { HUD } from './components/UI/HUD';
import { LoadingScreen } from './components/UI/LoadingScreen';
import { MobileControls } from './components/UI/MobileControls';
import { PauseMenu } from './components/UI/PauseMenu';
import { WebGLErrorBoundary } from './components/UI/WebGLFallback';
import { CampusScene } from './scenes/CampusScene';
import { CharacterSelection } from './scenes/CharacterSelection';
import { MainMenu } from './scenes/MainMenu';
import { useGameStore } from './store/gameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);

  return (
    <WebGLErrorBoundary>
      {screen === 'customize' && <CharacterSelection />}

      {(screen === 'menu' || screen === 'settings' || screen === 'about') && <MainMenu />}

      {screen === 'playing' && (
        <>
          <CampusScene />
          <HUD />
          <MobileControls />
          <PauseMenu />
          <LoadingScreen />
        </>
      )}
    </WebGLErrorBoundary>
  );
}
