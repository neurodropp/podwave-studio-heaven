
import React from 'react';
import { Info, AlertTriangle, CheckCircle, Bug } from "lucide-react";

interface InfoBoxProps {
  title: string;
  description: string;
  variant?: 'info' | 'warning' | 'success' | 'error';
}

export function InfoBox({ 
  title, 
  description, 
  variant = 'info' 
}: InfoBoxProps) {
  const getStyle = () => {
    switch (variant) {
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          icon: <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />,
          text: 'text-yellow-700'
        };
      case 'success':
        return {
          bg: 'bg-green-50',
          icon: <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />,
          text: 'text-green-700'
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          icon: <Bug className="h-5 w-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />,
          text: 'text-red-700'
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-50',
          icon: <Info className="h-5 w-5 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />,
          text: 'text-blue-700'
        };
    }
  };

  const style = getStyle();

  return (
    <div className={`${style.bg} p-4 rounded-md flex items-start`}>
      {style.icon}
      <div className={`text-sm ${style.text}`}>
        <p className="font-medium mb-1">{title}</p>
        <p>{description}</p>
      </div>
    </div>
  );
}
