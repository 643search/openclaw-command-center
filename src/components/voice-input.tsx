"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, Volume2 } from "lucide-react";

interface VoiceInputProps {
  onTranscript: (transcript: string) => void;
  isEnabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export default function VoiceInput({ onTranscript, isEnabled, onToggle }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if Web Speech API is supported
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.webkitSpeechRecognition || (window as any).SpeechRecognition;
      if (SpeechRecognition) {
        setIsSupported(true);
        
        recognitionRef.current = new SpeechRecognition();
        const recognition = recognitionRef.current;
        
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          setTranscript(interimTranscript || finalTranscript);
          
          if (finalTranscript) {
            onTranscript(finalTranscript.trim());
            setTranscript("");
            setIsListening(false);
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          setTranscript("");
        };

        recognition.onend = () => {
          setIsListening(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onTranscript]);

  const startListening = () => {
    if (recognitionRef.current && isSupported) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      setTranscript("");
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const toggleVoiceFeature = () => {
    const newState = !isEnabled;
    onToggle(newState);
    
    if (!newState && isListening) {
      stopListening();
    }
  };

  if (!isSupported) {
    return (
      <div className="flex items-center space-x-2">
        <div className="text-xs text-white/40">
          Voice input not supported
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2">
      {/* Voice Feature Toggle */}
      <motion.button
        onClick={toggleVoiceFeature}
        className={`p-2 rounded-lg transition-colors ${
          isEnabled
            ? "bg-blue-500/20 text-blue-400"
            : "bg-white/[0.05] text-white/60 hover:bg-white/[0.1]"
        }`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title={isEnabled ? "Disable voice input" : "Enable voice input"}
      >
        <Volume2 className="w-4 h-4" />
      </motion.button>

      {/* Microphone Button */}
      {isEnabled && (
        <motion.button
          onClick={toggleListening}
          className={`p-2 rounded-lg transition-all duration-200 ${
            isListening
              ? "bg-red-500/20 text-red-400 animate-pulse"
              : "bg-white/[0.05] text-white/70 hover:bg-white/[0.1] hover:text-white"
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={isListening ? "Stop listening" : "Start voice input"}
        >
          {isListening ? (
            <MicOff className="w-4 h-4" />
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </motion.button>
      )}

      {/* Live Transcript Preview */}
      {transcript && (
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          className="max-w-xs"
        >
          <div className="text-xs text-white/60 bg-white/[0.05] px-2 py-1 rounded border border-white/[0.1]">
            {transcript}...
          </div>
        </motion.div>
      )}

      {/* Listening Indicator */}
      {isListening && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex items-center space-x-1"
        >
          <div className="w-1 h-1 bg-red-400 rounded-full animate-pulse" />
          <div className="w-1 h-1 bg-red-400 rounded-full animate-pulse delay-75" />
          <div className="w-1 h-1 bg-red-400 rounded-full animate-pulse delay-150" />
        </motion.div>
      )}
    </div>
  );
}