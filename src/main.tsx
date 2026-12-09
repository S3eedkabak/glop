import {createRoot} from 'react-dom/client';
import {App} from './ui/App';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import './style.css';
if(import.meta.env.DEV && location.search.includes('studio')) {
  import('./scene/prototype').then(m=>m.prototype());
} else if(import.meta.env.DEV && location.search.includes('composition')){
  import('./scene/compositionPreview').then(m=>m.preview());
} else createRoot(document.getElementById('root')!).render(<App/>);
