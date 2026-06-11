'use strict';

const RPC = require('discord-rpc');
const clientId = '1513859244472926328'; // Replace with your application's client ID
const rpc = new RPC.Client({ transport: 'ipc' });

const gameDuration = 15 * 60; // 15 minutes in seconds
const idleDuration = 1 * 60; // 1 minute in seconds

let currentActivity = 'playing'; // 'playing', 'finishing', 'idle'
let activityStartTime;

async function setActivity() {
    if (!rpc) {
        return;
    }

    const now = Math.floor(new Date().getTime() / 1000); // Current Unix timestamp in seconds

    let details;
    let state;
    let largeImageText;
    let smallImageKey;
    let smallImageText;
    let timestamps = {};

    if (currentActivity === 'playing') {
        if (!activityStartTime) {
            activityStartTime = now;
        }
        details = 'Ranked';
        state = 'In Match';
        timestamps = { start: activityStartTime };
        largeImageText = 'Mobile Legends: Bang Bang';
        smallImageKey = 'mlbb_small'; // You'll need to upload these assets to your Discord application
        smallImageText = 'In a match';
    } else if (currentActivity === 'finishing') {
        details = 'Ranked';
        state = 'Finishing Game';
        largeImageText = 'Mobile Legends: Bang Bang';
        smallImageKey = 'mlbb_small';
        smallImageText = 'Finishing up';
    } else if (currentActivity === 'idle') {
        if (!activityStartTime) {
            activityStartTime = now; // Start idle timer if not already started
        }
        details = 'Idle';
        state = 'Waiting for next match';
        timestamps = { start: activityStartTime }; // Display elapsed idle time
        largeImageText = 'Mobile Legends: Bang Bang';
        smallImageKey = 'mlbb_idle'; // Another asset you'll need
        smallImageText = 'Idling';
    }

    rpc.setActivity({
        details: details,
        state: state,
        startTimestamp: timestamps.start,
        largeImageKey: 'mlbb_large', // You'll need to upload this asset to your Discord application
        largeImageText: largeImageText,
        smallImageKey: smallImageKey,
        smallImageText: smallImageText,
        instance: false,
    });
}

async function cycleActivity() {
    setActivity();

    let duration;
    if (currentActivity === 'playing') {
        duration = gameDuration;
    } else if (currentActivity === 'idle') {
        duration = idleDuration;
    } else {
        duration = 30; // Short duration for finishing status
    }

    // Wait for the current activity's duration
    await new Promise(resolve => setTimeout(resolve, duration * 1000));

    // Transition to the next activity
    if (currentActivity === 'playing') {
        currentActivity = 'finishing';
        activityStartTime = null; // Reset start time for finishing status
    } else if (currentActivity === 'finishing') {
        currentActivity = 'idle';
        activityStartTime = null; // Reset start time for idle status
    } else if (currentActivity === 'idle') {
        currentActivity = 'playing';
        activityStartTime = null; // Reset start time for playing status
    }

    cycleActivity(); // Loop indefinitely
}

rpc.on('ready', () => {
    console.log('Discord RPC connected!');
    cycleActivity(); // Start the activity cycling
});

rpc.login({ clientId }).catch(console.error);
