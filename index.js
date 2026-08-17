const { Client, GatewayIntentBits, ActivityType } = require('discord.js');
require('dotenv').config();

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

const CFX_CODE = 'p4gjdy';
const MAX_PLAYERS = 48;
const UPDATE_INTERVAL = 60000;

async function updateStatus() {
    try {
        const response = await fetch(
            `https://frontend.cfx-services.net/api/servers/single/${CFX_CODE}`,
            {
                headers: {
                    'User-Agent': 'Mozilla/5.0'
                }
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const json = await response.json();

        const count =
            json?.Data?.clients ??
            json?.Data?.selfReportedClients ??
            0;

        client.user.setActivity(`${count}/${MAX_PLAYERS} igrača`, {
            type: ActivityType.Watching
        });

        client.user.setStatus('online');

        console.log(`[ATILA STATUS] Igrača: ${count}/${MAX_PLAYERS}`);

    } catch (error) {
        console.error(
            '[ATILA STATUS] Greška pri Cfx provjeri:',
            error.message
        );

        client.user.setActivity(`0/${MAX_PLAYERS} igrača`, {
            type: ActivityType.Watching
        });

        client.user.setStatus('online');
    }
}

client.once('clientReady', async () => {
    console.log(`BOT ONLINE: ${client.user.tag}`);
    console.log(`CFX JOIN: ${CFX_CODE}`);

    await updateStatus();

    setInterval(updateStatus, UPDATE_INTERVAL);
});

client.on('error', console.error);

process.on('unhandledRejection', console.error);

if (!process.env.DISCORD_TOKEN) {
    console.error('DISCORD_TOKEN nije pronađen u .env fajlu.');
    process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);