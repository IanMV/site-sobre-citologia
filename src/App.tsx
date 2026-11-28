import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/pages/HomePage';
import { ExplorerPage } from '@/pages/ExplorerPage';
import { EukaryotesProkaryotesPage } from '@/pages/EukaryotesProkaryotesPage';
import { CellDivisionPage } from '@/pages/CellDivisionPage';
import { CellJunctionsPage } from '@/pages/CellJunctionsPage';
import { ReferencesPage } from '@/pages/ReferencesPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explorar" element={<ExplorerPage />} />
          <Route
            path="/eucariontes-procariontes"
            element={<EukaryotesProkaryotesPage />}
          />
          <Route path="/divisao-celular" element={<CellDivisionPage />} />
          <Route path="/juncoes-celulares" element={<CellJunctionsPage />} />
          <Route path="/referencias" element={<ReferencesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
