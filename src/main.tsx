import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Root } from './Root';
import { initCloudSync } from './services/cloudSync';
import { SYNCED_STORAGE_KEYS } from './storageKeys';
import './index.css';

initCloudSync(SYNCED_STORAGE_KEYS);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
