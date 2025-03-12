
import React from 'react';

interface PodWaveLogoProps {
  className?: string;
}

export const PodWaveLogo = ({ className = "w-full h-full" }: PodWaveLogoProps) => {
  return (
    <img 
      src="/lovable-uploads/79327c30-ec7f-40c3-b54d-6b5ba311a2a2.png"
      alt="PodWave Logo"
      className={className}
    />
  );
};
