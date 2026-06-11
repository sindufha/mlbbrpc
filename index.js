'use strict';

const RPC = require('discord-rpc');
const clientId = '1513859244472926328'; // Ensure this matches your Discord Application ID
const rpc = new RPC.Client({ transport: 'ipc' });

// List of popular Roblox Experiences (Name and ID)
// Since a direct API call without authentication can be tricky, we'll simulate it
// with a predefined list of popular games for the dynamic feel.
const ROBLOX_EXPERIENCES = [
    { name: 'Blox Fruits', id: '2753915549' },
    { name: 'Brookhaven RP', id: '2317712696' },
    { name: 'Adopt Me!', id: '192800' },
    { name: 'Tower Defense Simulator', id: '3260590327' },
    { name: 'Murder Mystery 2', id: '177277179' },
    { name: 'Arsenal', id: '112420803' },
    { name: 'Jailbreak', id: '112420803' }
];

let currentExperience = null;
let activityStartTime = null;

// Fungsi untuk mendapatkan angka acak
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function setActivity() {
    if (!rpc) return;

    if (!currentExperience) {
         currentExperience = ROBLOX_EXPERIENCES[getRandomInt(0, ROBLOX_EXPERIENCES.length - 1)];
         activityStartTime = Math.floor(Date.now() / 1000);
         console.log(`[Roblox] Now playing: ${currentExperience.name} (ID: ${currentExperience.id})`);
    }

    const activityObj = {
        details: `Playing ${currentExperience.name}`,
        state: `Experience ID: ${currentExperience.id}`,
        largeImageKey: 'roblox_large', // You'll need to upload a Roblox icon named 'roblox_large'
        largeImageText: 'Roblox',
        startTimestamp: activityStartTime, // This makes the timer count up continuously
        instance: false,
    };

    rpc.setActivity(activityObj).catch(console.error);
}

async function cycleActivity() {
    setActivity();

    // Play each game for a random duration between 30 and 120 minutes before switching
    const playDuration = getRandomInt(30 * 60, 120 * 60); 

    console.log(`[Status] Playing for ${Math.floor(playDuration/60)} minutes...`);

    // Tunggu sesuai durasi bermain
    await new Promise(resolve => setTimeout(resolve, playDuration * 1000));

    // Reset untuk game berikutnya
    currentExperience = null;
    activityStartTime = null;

    cycleActivity(); // Ulangi terus dengan game baru
}

rpc.on('ready', () => {
    console.log('Discord RPC connected! Memulai sesi Roblox...');
    cycleActivity();
});

rpc.login({ clientId }).catch(console.error);
