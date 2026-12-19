// Tries the MCP server without an agent: starts server.js, asks which
// tools it has, and calls speler_overzicht for one player.
// Use: node mcp/probeer.js Emma

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const folder = path.dirname(fileURLToPath(import.meta.url));
const name = process.argv[2] || 'Emma';

const transport = new StdioClientTransport({
  command: 'node',
  args: [path.join(folder, 'server.js')],
  stderr: 'ignore',
});
const client = new Client({ name: 'probeer', version: '1.0.0' });
await client.connect(transport);

const result = await client.listTools();
console.log('Tools van de server:');
for (const tool of result.tools) {
  console.log('- ' + tool.name + ': ' + tool.description);
}

console.log('');
console.log('speler_overzicht met naam ' + name + ':');
const overview = await client.callTool({ name: 'speler_overzicht', arguments: { naam: name } });
console.log(overview.content[0].text);

await client.close();
