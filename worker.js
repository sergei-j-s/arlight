const ports = new Set();
let currentTheme = 'light';

self.onconnect = function (event) {
  const port = event.ports[0];
  ports.add(port);

  broadcast({ type: 'tabs', count: ports.size });
  port.postMessage({ type: 'theme', theme: currentTheme });

  port.onmessage = function (e) {
    const { type } = e.data;

    if (type === 'theme') {
      currentTheme = e.data.theme;
      broadcast({ type: 'theme', theme: currentTheme });
    }

    if (type === 'disconnect') {
      ports.delete(port);
      broadcast({ type: 'tabs', count: ports.size });
    }
  };

  port.start();
};

function broadcast(msg) {
  for (const p of ports) {
    p.postMessage(msg);
  }
}
