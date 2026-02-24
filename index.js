const express = require('express');
const { getAllDestinationsFromDestinationService } = require('@sap-cloud-sdk/connectivity');
const e = require('express');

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

async function getDestinationByName(name) {
    try {
        const destinations = await getAllDestinationsFromDestinationService();
        const destination = destinations.find(dest => dest.name === name);
        if (!destination) {
            throw new Error(`Destination with name "${name}" not found`);
        }
        console.log(`Destination "${name}":`, JSON.stringify(destination, null, 2));
        return destination;
    } catch (error) {
        console.error(`Error fetching destination "${name}":`, error.message);
        throw error;
    }
}

app.get('/', (req, res) => {
    res.send('Welcome to the Kyma Destination POC app using SAP Cloud SDK. Use /destinations to fetch all destinations.');
});

app.get('/destinations/:name', async (req, res) => {
    const { name } = req.params; // Extract `name` from route parameters
    console.log(`Received request for destination with name: ${name}`); // Debug log
    try {
        if (name) {
            // If `name` is provided, fetch the specific destination
            console.log(`Fetching destination with name: ${name}`); // Debug log
            const destination = await getDestinationByName(name);
            res.json(destination);
        } else {
            // If `name` is not provided, fetch all destinations
            console.log('Fetching all destinations'); // Debug log
            const destinations = await getAllDestinations();
            res.json(destinations);
        }
    } catch (error) {
        console.error('Error fetching destinations:', error.message); // Debug log
        res.status(500).json({ error: 'Failed to fetch destinations', details: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
