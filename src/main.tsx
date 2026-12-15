import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/space-grotesk';
import { App } from './App';
import './style.css';

const root = document.getElementById('root')!;
if (root.children.length) {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
