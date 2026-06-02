import { createRoot } from 'react-dom/client';
import 'zmp-ui/zaui.css';
import './css/app.css';
import App from './app';

const root = createRoot(document.getElementById('app')!);
root.render(<App />);
