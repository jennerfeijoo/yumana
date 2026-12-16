import { once } from 'node:events';
export default async function setup() {
  process.env.PORT = '4189';
  process.argv.push('--dev', '--test');
  const { server } = await import('../scripts/server.js');
  if (!server.listening) await once(server, 'listening');
  return () => server.close();
}
