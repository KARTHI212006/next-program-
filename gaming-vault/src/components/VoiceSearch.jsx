import React, { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

const VoiceSearch = ({ onSearch }) => {
    const [listening, setListening] = useState(false);

    const handleVoiceSearch = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Voice search is not supported on this browser version.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onstart = () => setListening(true);
        recognition.onend = () => setListening(false);
        recognition.onerror = () => setListening(false);

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (onSearch && transcript) {
                onSearch(transcript);
            }
        };

        recognition.start();
    };

    return (
        <button
            type="button"
            onClick={handleVoiceSearch}
            title="Voice Search"
            style={{
                background: listening ? 'rgba(255, 0, 85, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                border: listening ? '1px solid #ff0055' : '1px solid rgba(255, 255, 255, 0.1)',
                color: listening ? '#ff0055' : '#00ffcc',
                borderRadius: '10px',
                padding: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
            }}
        >
            {listening ? <MicOff size={18} className="animate-pulse" /> : <Mic size={18} />}
        </button>
    );
};

export default VoiceSearch;
