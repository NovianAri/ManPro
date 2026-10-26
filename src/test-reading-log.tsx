
import React from 'react';
import { createRoot } from 'react-dom/client';
import { testReadingLogDatabase } from './lib/readingLogTest';

function TestPage() {
  const [message, setMessage] = React.useState('Sedang menguji database...');
  const [success, setSuccess] = React.useState(false);

  React.useEffect(() => {
    testReadingLogDatabase()
      .then((result) => {
        setSuccess(true);
        setMessage(
          `Berhasil membaca database!\nEmail login: ${result.userEmail ?? '(tidak tersedia)'}\nJumlah catatan yang ditemukan: ${result.existingRows}`
        );
      })
      .catch((error: unknown) => {
        setSuccess(false);
        setMessage(
          error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.'
        );
      });
  }, []);

  return (
    <main style={{ fontFamily: 'Arial, sans-serif', padding: 24 }}>
      <h1>Tes Database RumaBaca</h1>
      <pre style={{ whiteSpace: 'pre-wrap', color: success ? 'green' : '#444' }}>
        {message}
      </pre>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<TestPage />);
