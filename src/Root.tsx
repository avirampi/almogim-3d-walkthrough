import { useEffect, useState } from 'react';
import App from './App';
import { onRemoteApplied } from './services/cloudSync';

/** Remounts the app when a sign-in brought newer data from another device, so it re-reads storage. */
export function Root() {
  const [dataVersion, setDataVersion] = useState(0);
  useEffect(() => onRemoteApplied(() => setDataVersion((v) => v + 1)), []);
  return <App key={dataVersion} />;
}
