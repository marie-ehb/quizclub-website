// MCP server for the quiz archive.
// It gives an agent three tools, so the agent does not have to read
// the whole archive (more than 2 000 lines) to answer a question.
// The agent harness starts this file and talks to it through stdin and stdout.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod';
// The rules of the quiz, from README.md. The server has its own copy, so it
// works in every version of the project.
function getTotal(row) {
  return row.rounds[0] + row.rounds[1];
}

function hasPassed(total) {
  return total >= 20;
}

function getMedal(total) {
  if (total >= 35) {
    return 'goud';
  }
  if (total >= 30) {
    return 'zilver';
  }
  if (total >= 25) {
    return 'brons';
  }
  return null;
}

// The archive is in data/uitslagen.csv, or in the main folder of the project.
const folder = path.dirname(fileURLToPath(import.meta.url));
const candidates = [
  path.join(folder, '..', 'data', 'uitslagen.csv'),
  path.join(folder, '..', 'uitslagen.csv'),
];
const archiveFile = candidates.find((file) => fs.existsSync(file));
if (archiveFile === undefined) {
  console.error('Het archief uitslagen.csv is niet gevonden, in data/ of in de hoofdmap.');
  process.exit(1);
}

// Reads the archive. Gives one object per line.
function readArchive() {
  const lines = fs.readFileSync(archiveFile, 'utf8').trim().split(/\r?\n/);
  const rows = [];
  for (const line of lines.slice(1)) {
    const parts = line.split(',');
    rows.push({
      date: parts[0],
      name: parts[1],
      rounds: [Number(parts[2]), Number(parts[3])],
    });
  }
  return rows;
}

// Turns a text into the answer format of MCP.
function answer(text) {
  return { content: [{ type: 'text', text: text }] };
}

const server = new McpServer({ name: 'quizarchief', version: '1.0.0' });

// Tool 1: an overview of one player.
server.registerTool(
  'speler_overzicht',
  {
    description: 'Geeft een overzicht van één speler uit het archief van de quizclub: aantal quizavonden, hoogste totaal, hoe vaak geslaagd en de medailles.',
    inputSchema: z.object({
      naam: z.string().describe('De voornaam van de speler, bijvoorbeeld Emma'),
    }),
  },
  async ({ naam }) => {
    const rows = readArchive().filter((row) => row.name.toLowerCase() === naam.toLowerCase());
    if (rows.length === 0) {
      return answer('Er staat geen speler met de naam ' + naam + ' in het archief.');
    }
    let best = rows[0];
    let passed = 0;
    const medals = { goud: 0, zilver: 0, brons: 0 };
    for (const row of rows) {
      if (getTotal(row) > getTotal(best)) {
        best = row;
      }
      if (hasPassed(getTotal(row))) {
        passed++;
      }
      const medal = getMedal(getTotal(row));
      if (medal !== null) {
        medals[medal]++;
      }
    }
    return answer(
      rows[0].name + ' speelde mee op ' + rows.length + ' quizavonden.\n' +
      'Hoogste totaal: ' + getTotal(best) + ' (op ' + best.date + ').\n' +
      'Geslaagd: ' + passed + ' keer.\n' +
      'Medailles: ' + medals.goud + ' goud, ' + medals.zilver + ' zilver, ' + medals.brons + ' brons.'
    );
  }
);

// Tool 2: the dates of the quiz nights in one year.
server.registerTool(
  'lijst_avonden',
  {
    description: 'Geeft de datums van de quizavonden in één jaar, van 2017 tot 2026.',
    inputSchema: z.object({
      jaar: z.number().int().describe('Het jaar, bijvoorbeeld 2024'),
    }),
  },
  async ({ jaar }) => {
    const dates = [];
    for (const row of readArchive()) {
      if (row.date.startsWith(String(jaar)) && !dates.includes(row.date)) {
        dates.push(row.date);
      }
    }
    if (dates.length === 0) {
      return answer('Er is geen quizavond in ' + jaar + '.');
    }
    return answer('Quizavonden in ' + jaar + ': ' + dates.join(', '));
  }
);

// Tool 3: the result of one quiz night, from the highest to the lowest total.
server.registerTool(
  'avond_uitslag',
  {
    description: 'Geeft de uitslag van één quizavond: elke speler met zijn totaal en zijn medaille, van hoog naar laag.',
    inputSchema: z.object({
      datum: z.string().describe('De datum in de vorm JJJJ-MM-DD, bijvoorbeeld 2024-03-15'),
    }),
  },
  async ({ datum }) => {
    const rows = readArchive().filter((row) => row.date === datum);
    if (rows.length === 0) {
      return answer('Er is geen quizavond op ' + datum + '. Gebruik lijst_avonden om de datums te zien.');
    }
    // Highest total first. With an equal total, the highest round 2 first.
    rows.sort((a, b) => getTotal(b) - getTotal(a) || b.rounds[1] - a.rounds[1]);
    const lines = [];
    for (const row of rows) {
      const medal = getMedal(getTotal(row));
      lines.push(row.name + ': ' + getTotal(row) + (medal === null ? '' : ' (' + medal + ')'));
    }
    return answer('Uitslag van ' + datum + ':\n' + lines.join('\n'));
  }
);

// Start the server. Never use console.log in this file: stdout is the line
// to the agent harness. Use console.error for your own messages.
await server.connect(new StdioServerTransport());
console.error('De MCP server quizarchief draait.');
