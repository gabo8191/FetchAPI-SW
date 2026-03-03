self.addEventListener('fetch', (fetchEvent) => {
  const url = fetchEvent.request.url;

  // 1. Interceptar la imagen main.jpg y reemplazarla por main-patas-arriba.jpg
  if (url.includes('img/main.jpg')) {
    const nuevaUrl = url.replace('img/main.jpg', 'img/main-patas-arriba.jpg');
    fetchEvent.respondWith(
      fetch(nuevaUrl).catch(() => {
        return new Response('', {
          status: 404,
          statusText: 'Imagen no encontrada',
        });
      }),
    );
    return;
  }

  // 2. Interceptar HTML para inyectar estilos de fuente y tamaño de texto
  if (
    fetchEvent.request.headers.get('Accept') &&
    fetchEvent.request.headers.get('Accept').includes('text/html')
  ) {
    fetchEvent.respondWith(
      fetch(fetchEvent.request)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
          }
          return response.text().then((html) => {
            const estiloInyectado = `
              <style>
                body {
                  font-family: 'Georgia', 'Times New Roman', serif !important;
                  font-size: 20px !important;
                }
                h1, h3 {
                  font-family: 'Courier New', monospace !important;
                  font-size: 2rem !important;
                }
                h3 {
                  font-size: 1.4rem !important;
                }
              </style>
            `;
            const htmlModificado = html.replace(
              '</head>',
              `${estiloInyectado}</head>`,
            );
            return new Response(htmlModificado, {
              status: response.status,
              statusText: response.statusText,
              headers: response.headers,
            });
          });
        })
        .catch(() => {
          return new Response(
            `<html>
              <head><title>Error</title></head>
              <body>
                <h1>No se pudo cargar la página</h1>
                <p>Verifique su conexión a internet e intente de nuevo.</p>
              </body>
            </html>`,
            {
              headers: { 'Content-Type': 'text/html' },
              status: 500,
            },
          );
        }),
    );
    return;
  }

  // 3. Para cualquier otro recurso, hacer fetch con manejo de errores
  fetchEvent.respondWith(
    fetch(fetchEvent.request).catch((error) => {
      console.error('Error en fetch:', error);
      return new Response('', {
        status: 408,
        statusText: 'Recurso no disponible',
      });
    }),
  );
});
