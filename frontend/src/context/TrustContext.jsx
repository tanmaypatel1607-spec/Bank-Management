import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const TrustContext = createContext();

const API_BASE_URL = 'http://localhost:4000';

export const TrustProvider = ({ children }) => {
    const [trusts, setTrusts] = useState([]);
    const [selectedTrustId, setSelectedTrustId] = useState(localStorage.getItem('selectedTrustId') || '');
    const [loading, setLoading] = useState(true);

    const fetchTrusts = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/trust/all`);
            setTrusts(response.data);

            // Check if the saved ID still exists in the fetched list
            const currentSelection = localStorage.getItem('selectedTrustId');
            const exists = currentSelection === 'all' || response.data.find(t => t._id === currentSelection);

            if (!currentSelection || !exists) {
                setSelectedTrustId('all');
                localStorage.setItem('selectedTrustId', 'all');
            } else {
                setSelectedTrustId(currentSelection);
            }
        } catch (error) {
            console.error('Error fetching trusts:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrusts();
    }, []);

    const changeTrust = (id) => {
        setSelectedTrustId(id);
        localStorage.setItem('selectedTrustId', id);
    };

    const createTrust = async (name) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/trust/create`, { name });
            const newTrust = response.data;
            await fetchTrusts();
            changeTrust(newTrust._id);
            return newTrust;
        } catch (error) {
            console.error('Error creating trust:', error);
            throw error;
        }
    };

    return (
        <TrustContext.Provider value={{ trusts, selectedTrustId, changeTrust, createTrust, loading, refreshTrusts: fetchTrusts }}>
            {children}
        </TrustContext.Provider>
    );
};

export const useTrust = () => {
    const context = useContext(TrustContext);
    if (!context) {
        throw new Error('useTrust must be used within a TrustProvider');
    }
    return context;
};
