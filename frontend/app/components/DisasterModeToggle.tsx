'use client';

import React from 'react';
import { Button } from './ui/Button';
import { useAppStore } from '../lib/useAppStore';
import { AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

export function DisasterModeToggle() {
  const { disasterMode, setDisasterMode } = useAppStore();
  const [loading, setLoading] = React.useState(false);

  const toggleMode = async () => {
    try {
      setLoading(true);
      if (!disasterMode) {
        // Activate disaster mode
        await axios.post('http://localhost:8000/api/v1/dashboard/disaster-scenario');
        setDisasterMode(true);
        toast.error("DISASTER MODE ACTIVATED", { description: "Mass casualty simulation initialized across Bengaluru network.", duration: 10000 });
      } else {
        // Deactivate (mock for now, or real endpoint if exists)
        setDisasterMode(false);
        toast.success("Disaster mode deactivated.", { description: "Systems returning to normal operations." });
      }
    } catch (error) {
      console.error('Failed to toggle disaster mode:', error);
      // Fallback for demo
      setDisasterMode(!disasterMode);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      variant={disasterMode ? "destructive" : "outline"}
      className={disasterMode ? "animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.6)]" : "border-red-900/50 text-red-400 hover:bg-red-900/20 hover:text-red-300"}
      onClick={toggleMode}
      disabled={loading}
    >
      <AlertTriangle className="mr-2 h-4 w-4" />
      {disasterMode ? "DISASTER MODE ACTIVE" : "Activate Disaster Scenario"}
    </Button>
  );
}
