import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlaygroundPage } from '@/pages/playground';
import '../styles/index.css';

const queryClient = new QueryClient();

const root = document.getElementById('root');
if (!root) throw new Error('#root 요소가 없습니다');

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <PlaygroundPage />
    </QueryClientProvider>
  </StrictMode>
);
