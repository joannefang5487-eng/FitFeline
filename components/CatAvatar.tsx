import React, { useState, useEffect } from 'react';
import { CatConfig } from '../types';

interface CatAvatarProps {
  config: CatConfig;
  bmi?: number; // Dynamic sizing based on BMI
  className?: string;
}

type IdleAction = 'idle' | 'purr' | 'stretch' | 'look-left' | 'look-right';

export const CatAvatar: React.FC<CatAvatarProps> = ({ config, bmi = 22, className }) => {
  const { variant, accessory, accessoryColor } = config;
  const [idleAction, setIdleAction] = useState<IdleAction>('idle');

  // Random Idle Animation Logic
  useEffect(() => {
    const triggerRandomAction = () => {
      const actions: IdleAction[] = ['purr', 'stretch', 'look-left', 'look-right', 'idle', 'idle'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      
      setIdleAction(randomAction);

      // Return to idle after animation duration
      const duration = randomAction === 'purr' ? 3000 : randomAction === 'stretch' ? 2000 : 1500;
      
      if (randomAction !== 'idle') {
        setTimeout(() => setIdleAction('idle'), duration);
      }
    };

    // Trigger every 4-8 seconds
    const intervalTime = Math.random() * 4000 + 4000;
    const timer = setInterval(triggerRandomAction, intervalTime);

    return () => clearInterval(timer);
  }, []); // Empty dependency array means this runs once on mount + the internal timer loops

  // Determine colors based on variant
  let bodyColor = '#ffffff';
  let earColor = '#ffffff';
  let tailColor = '#ffffff';
  let leftEyeColor = '#3b82f6'; // Blue default
  let rightEyeColor = '#3b82f6'; // Blue default
  let patternType: 'none' | 'stripes' | 'calico' | 'ragdoll' = 'none';

  switch (variant) {
    case 'tabby-orange':
      bodyColor = '#fdba74'; // Orange-300
      earColor = '#fdba74';
      tailColor = '#fdba74';
      leftEyeColor = '#166534'; // Green
      rightEyeColor = '#166534';
      patternType = 'stripes';
      break;
    case 'white-odd-eye':
      bodyColor = '#ffffff';
      earColor = '#ffffff';
      tailColor = '#ffffff';
      leftEyeColor = '#3b82f6'; // Blue
      rightEyeColor = '#eab308'; // Yellow
      patternType = 'none';
      break;
    case 'ragdoll':
      bodyColor = '#f5f5f5'; // Off-white
      earColor = '#5d4037'; // Dark brown
      tailColor = '#5d4037'; // Dark brown
      leftEyeColor = '#3b82f6';
      rightEyeColor = '#3b82f6';
      patternType = 'ragdoll';
      break;
    case 'calico':
      bodyColor = '#ffffff';
      earColor = '#1f2937'; // Black ear
      tailColor = '#f97316'; // Orange tail
      leftEyeColor = '#eab308';
      rightEyeColor = '#eab308';
      patternType = 'calico';
      break;
  }

  // BMI Sizing Logic
  const widthScale = Math.min(Math.max(0.75, 0.85 + (bmi - 18.5) * 0.04), 1.5);

  // Animation Class Helpers
  const isPurring = idleAction === 'purr';
  const isStretching = idleAction === 'stretch';
  const isLookingLeft = idleAction === 'look-left';
  const isLookingRight = idleAction === 'look-right';
  
  return (
    <div className={`relative ${className}`} role="img" aria-label={`Your pet cat ${config.name}, a ${variant} breed wearing ${accessory === 'none' ? 'nothing' : accessory}.`}>
      <style>{`
        /* Standard Animations */
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes tailWag {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }

        /* Idle Action Animations */
        @keyframes purrShiver {
          0% { transform: translate(0, 0); }
          25% { transform: translate(1px, 1px); }
          50% { transform: translate(-1px, 0); }
          75% { transform: translate(0, -1px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes bodyStretch {
          0% { transform: scale(1, 1); }
          50% { transform: scale(1.05, 0.95) translateY(5px); }
          100% { transform: scale(1, 1); }
        }
        
        /* Classes */
        .animate-blink {
          transform-origin: center;
          animation: blink 4s infinite;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-tail {
          transform-origin: 50px 140px;
          animation: tailWag 3s ease-in-out infinite;
        }
        
        .action-purr {
          animation: purrShiver 0.1s infinite;
        }
        .action-stretch-body {
          transform-origin: center bottom;
          animation: bodyStretch 2s ease-in-out;
        }
        .action-look-left {
          transform: translateX(-6px);
          transition: transform 0.5s ease;
        }
        .action-look-right {
          transform: translateX(6px);
          transition: transform 0.5s ease;
        }
        .action-look-reset {
          transform: translateX(0);
          transition: transform 0.5s ease;
        }
      `}</style>
      
      {/* Container SVG */}
      <svg viewBox="0 0 200 200" className={`w-full h-full drop-shadow-lg ${isPurring ? 'action-purr' : ''}`} aria-hidden="true">
        
        {/* Tail - Pointing Upwards (Behind body) */}
        <path 
          d="M45,140 Q25,80 50,40" 
          stroke={tailColor} 
          strokeWidth="18" 
          fill="none" 
          strokeLinecap="round" 
          className="animate-tail" 
        />

        {/* Main Floating Group */}
        <g className={`${!isStretching ? 'animate-float' : ''}`}>
          
          {/* Body Group - Scales horizontally based on BMI AND Stretches vertically on idle */}
          {/* Complex transform logic: We need to combine BMI scale + Stretch scale */}
          <g transform={`translate(100, 135) scale(${widthScale}, 1) translate(-100, -135)`} className={isStretching ? 'action-stretch-body' : ''}>
            
            {/* Main Body Shape */}
            <ellipse cx="100" cy="135" rx="58" ry="45" fill={bodyColor} />
            
            {/* Body Patterns (Only visible if no hoodie) */}
            {accessory !== 'hoodie' && (
              <>
                {patternType === 'stripes' && (
                  <g opacity="0.6" stroke="#c2410c" strokeWidth="4" strokeLinecap="round">
                    <path d="M75,130 Q100,120 125,130" strokeWidth="5" fill="none" />
                    <path d="M75,145 Q100,135 125,145" strokeWidth="5" fill="none" />
                    <path d="M90,115 L110,115" />
                  </g>
                )}
                {patternType === 'calico' && (
                  <g>
                    <path d="M60,130 Q80,110 90,135 Q70,160 55,140 Z" fill="#f97316" />
                    <path d="M110,120 Q130,110 145,130 Q125,150 110,135 Z" fill="#1f2937" />
                    <path d="M90,150 Q110,160 100,175 Q80,170 90,150 Z" fill="#f97316" />
                  </g>
                )}
              </>
            )}

            {/* Accessory: Hoodie Body */}
            {accessory === 'hoodie' && (
              <g>
                <path 
                  d="M45,135 Q45,100 100,98 Q155,100 155,135 Q155,175 100,178 Q45,175 45,135" 
                  fill={accessoryColor} 
                />
                {/* Hoodie Pocket */}
                <path 
                  d="M80,145 L120,145 Q125,160 100,165 Q75,160 80,145" 
                  fill="rgba(0,0,0,0.1)" 
                />
                {/* Hoodie Strings */}
                <path d="M92,110 L92,130" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <path d="M108,110 L108,130" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
          </g>

          {/* Head Group (Does not stretch horizontally) */}
          <g className={isStretching ? 'action-stretch-body' : ''}>
            {/* Accessory: Hoodie Hood Back (Behind head) */}
            {accessory === 'hoodie' && (
               <path d="M50,90 Q50,30 100,30 Q150,30 150,90" stroke={accessoryColor} strokeWidth="10" fill="none" strokeLinecap="round" />
            )}

            {/* Ears */}
            <path d="M65,75 Q45,25 90,60" fill={earColor} stroke={earColor} strokeWidth="2" strokeLinejoin="round" />
            <path d="M135,75 Q155,25 110,60" fill={variant === 'calico' ? '#f97316' : earColor} stroke={variant === 'calico' ? '#f97316' : earColor} strokeWidth="2" strokeLinejoin="round" />
            
            {/* Head Shape */}
            <circle cx="100" cy="90" r="44" fill={bodyColor} />
            
            {/* Ragdoll Face Mask */}
            {patternType === 'ragdoll' && (
              <g opacity="0.8">
                 <ellipse cx="100" cy="90" rx="36" ry="26" fill="#5d4037" opacity="0.2" />
                 <ellipse cx="100" cy="95" rx="16" ry="10" fill="#5d4037" opacity="0.3" />
              </g>
            )}

            {/* Tabby Head Stripes */}
            {patternType === 'stripes' && (
              <g opacity="0.6" stroke="#c2410c" strokeWidth="3" strokeLinecap="round">
                <path d="M100,55 L100,65" />
                <path d="M90,58 L90,68" />
                <path d="M110,58 L110,68" />
              </g>
            )}
            
            {/* Calico Head Patch */}
            {patternType === 'calico' && (
               <path d="M110,55 Q130,45 135,75 Q120,85 110,55 Z" fill="#1f2937" opacity="0.9" />
            )}

            {/* Face Group - Moves when looking around */}
            <g className={isLookingLeft ? 'action-look-left' : isLookingRight ? 'action-look-right' : 'action-look-reset'}>
                
                {/* Eyes Container */}
                <g className="animate-blink">
                  {/* Eyes */}
                  <circle cx="85" cy="95" r="7.5" fill={leftEyeColor} />
                  <circle cx="115" cy="95" r="7.5" fill={rightEyeColor} />
                  <circle cx="87" cy="92" r="2.5" fill="white" />
                  <circle cx="117" cy="92" r="2.5" fill="white" />
                </g>

                {/* Nose/Mouth */}
                <path d="M96,105 Q100,108 104,105" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round" />
                
                {/* Blush */}
                <circle cx="72" cy="105" r="5" fill="#ffb7b2" opacity="0.6" />
                <circle cx="128" cy="105" r="5" fill="#ffb7b2" opacity="0.6" />

                {/* Whiskers */}
                <g opacity="0.4" stroke="#333" strokeWidth="1.5" strokeLinecap="round">
                  <line x1="130" y1="100" x2="155" y2="96" />
                  <line x1="130" y1="106" x2="155" y2="108" />
                  <line x1="70" y1="100" x2="45" y2="96" />
                  <line x1="70" y1="106" x2="45" y2="108" />
                </g>

                {/* Accessory: Glasses (Moves with face) */}
                {accessory === 'glasses' && (
                  <g stroke={accessoryColor} strokeWidth="3" fill="none">
                     <circle cx="85" cy="95" r="12" fill="rgba(255,255,255,0.2)" />
                     <circle cx="115" cy="95" r="12" fill="rgba(255,255,255,0.2)" />
                     <line x1="97" y1="95" x2="103" y2="95" /> {/* Bridge */}
                     <line x1="73" y1="95" x2="60" y2="90" /> {/* Left Arm */}
                     <line x1="127" y1="95" x2="140" y2="90" /> {/* Right Arm */}
                  </g>
                )}
            </g>

            {/* Accessory: Scarf (Does not move with face look, but moves with body) */}
            {accessory === 'scarf' && (
              <g>
                 <path d="M70,120 Q100,135 130,120" stroke={accessoryColor} strokeWidth="14" fill="none" strokeLinecap="round" />
                 <path d="M110,125 L115,145" stroke={accessoryColor} strokeWidth="10" strokeLinecap="round" />
              </g>
            )}
          </g>
        </g>
      </svg>
      {/* Name tag */}
      <div className={`absolute -bottom-8 w-full text-center font-bold text-xl text-sky-800 tracking-wide transition-transform ${isStretching ? 'translate-y-1' : ''}`}>
        {config.name}
      </div>
    </div>
  );
};