import { renderToString } from 'react-dom/server';
import { App } from './App';
export { profile } from './config';

export function render() {
  return renderToString(<App />);
}
