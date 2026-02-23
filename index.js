const express = require('express');
const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');

const app = express();
const port = process.env.PORT || 3000;

async function getAllDestinations() {
    try {
        const destinations = await getAllDestinationsFromDestinationService();
        console.log('Destinations:', JSON.stringify(destinations, null, 2));
        return destinations;
    } catch (error) {
        console.error('Error fetching destinations:', error.message);
        throw error;
    }
}

app.get('/', (req, res) => {
    res.send('Welcome to the Kyma Destination POC app using SAP Cloud SDK. Use /destinations to fetch all destinations.');
});

app.get('/destinations', async (req, res) => {
    try {
        const destinations = await getAllDestinations();
        res.json(destinations);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch destinations', details: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
